/**
 * 本地全息遥测与 5h 滚动用量采集器（纯只读分析 ~/.gemini/antigravity/brain 规范日志文件）
 *
 * 数据 100% 源自本机真实对话轨迹（零虚构、零内部私有 RPC 探测、零外部依赖）：
 * 1. 当前会话精确上下文（最新 PLANNER_RESPONSE 的 input_tokens + cache_read_tokens + output_tokens）
 * 2. 真实 Prompt 缓存命中率（最新轮次 & 整场会话累计）与缓存节省 Token 数
 * 3. 真实采样模型 ID、响应速率估算（TPS tok/s）与三段上下文光谱拆解（System / Conversation / Tools）
 * 4. 跨会话 5 小时滚动窗口三大模型池消耗与倒计时重置追踪 + 28 天异界远征历与冒险者阶位
 * 5. 本地轨迹缓存体积统计 & 安全清理 scratch/ 临时文件（绝不触碰用户对话与产物）
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { extractCleanUserText } from './session-tree.mjs';

const DEFAULT_CONTEXT_WINDOW = 512000;
const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// 异世界冒险者公会阶位表（完全基于本机真实累计新 Token 折算经验与等级）
const ADVENTURE_RANKS = [
  { minLv: 90, rank: 'SSS', title: '创世神话', color: '#F43F5E' },
  { minLv: 70, rank: 'SS', title: '深渊咏唱者', color: '#EC4899' },
  { minLv: 50, rank: 'S', title: '星界破晓者', color: '#F59E0B' },
  { minLv: 35, rank: 'A', title: '绯红大贤者', color: '#EF4444' },
  { minLv: 25, rank: 'B', title: '黄金讨伐者', color: '#EAB308' },
  { minLv: 16, rank: 'C', title: '秘银秘术师', color: '#A78BFA' },
  { minLv: 10, rank: 'D', title: '白银剑士', color: '#38BDF8' },
  { minLv: 5, rank: 'E', title: '青铜旅人', color: '#34D399' },
  { minLv: 1, rank: 'F', title: '见习冒险者', color: '#94A3B8' },
];

export function computeAdventureRank(totalNewTokens) {
  const xp = Math.max(0, Number(totalNewTokens) || 0);
  const level = Math.max(1, Math.floor(Math.sqrt(xp / 12000)) + 1);
  const curBase = (level - 1) * (level - 1) * 12000;
  const nextBase = level * level * 12000;
  const expPct = Math.min(
    99,
    Math.max(0, Math.round(((xp - curBase) / Math.max(1, nextBase - curBase)) * 100)),
  );
  const tier = ADVENTURE_RANKS.find((t) => level >= t.minLv) || ADVENTURE_RANKS[ADVENTURE_RANKS.length - 1];
  return {
    level,
    rank: tier.rank,
    title: tier.title,
    color: tier.color,
    expPct,
  };
}

export function computeAdventureBadges(stats = {}) {
  const cacheHit = Number(stats.overallCacheHitPct) || 0;
  const streak = Number(stats.streakDays) || 0;
  const compacts = Number(stats.totalCompacts) || 0;
  const lateNight = Number(stats.lateNightSteps) || 0;
  const sessions = Number(stats.sessions) || 0;
  const newTokens = Number(stats.totalNewTokens) || 0;
  return [
    { id: 'resonance', icon: '✦', name: '魔力共鸣', desc: `累计缓存命中 ${cacheHit.toFixed(1)}%（≥85% 解锁）`, unlocked: cacheHit >= 85 },
    { id: 'streak', icon: '◈', name: '连战骑士', desc: `连续远征 ${streak} 日（≥3 日解锁）`, unlocked: streak >= 3 },
    { id: 'spacetime', icon: '◇', name: '空间魔导', desc: `累计 /compact 压缩 ${compacts} 次（≥1 次解锁）`, unlocked: compacts >= 1 },
    { id: 'nightowl', icon: '☽', name: '深夜讨伐', desc: `凌晨 00:00–05:00 活跃 ${lateNight} 回合（≥5 回合解锁）`, unlocked: lateNight >= 5 },
    { id: 'guild', icon: '▤', name: '委托达人', desc: `累计承接 ${sessions} 场委托（≥10 场解锁）`, unlocked: sessions >= 10 },
    { id: 'archmage', icon: '✧', name: '百万咏唱', desc: `累计新增魔力 ≥ 1M 解锁`, unlocked: newTokens >= 1_000_000 },
  ];
}

// 5h & 7d 滚动参考预算池（校准贴近 Google AI Pro 实测；悬停官方 View Usage 后还会自动被动 DOM 镜像对齐）
const POOL_BUDGETS = {
  geminiPro: { id: 'geminiPro', label: 'Gemini Pro / Neon', softTokenBudget: 7_600_000, weeklySoftTokenBudget: 48_000_000, color: '#9D7BF7' },
  geminiFlash: { id: 'geminiFlash', label: 'Gemini Flash', softTokenBudget: 18_000_000, weeklySoftTokenBudget: 140_000_000, color: '#58C4DC' },
  claude: { id: 'claude', label: 'Claude Pool', softTokenBudget: 6_500_000, weeklySoftTokenBudget: 42_000_000, color: '#5E9EFF' },
};

// 按文件路径增量缓存解析状态（key -> { mtimeMs, size, parsedOffset, acc, summary }），避免重复全量读盘撑爆 V8 堆
const parseCache = new Map();
// 按 brainDir 缓存磁盘体积扫描结果（60s TTL，清理 scratch 后立即失效），避免每轮轮询递归 stat 数百个文件
const diskSizeCache = new Map();
const DISK_SIZE_TTL_MS = 60_000;
const EVENT_RETENTION_MS = 8 * 24 * 60 * 60 * 1000;

export function getDefaultBrainDir() {
  return path.join(os.homedir(), '.gemini', 'antigravity', 'brain');
}

export function classifyModelPool(modelId) {
  const m = String(modelId || '').toLowerCase();
  if (!m) return 'geminiPro';
  if (m.includes('claude') || /\bgpt\b|\bfable\b/.test(m)) return 'claude';
  if (m.includes('flash') || m.includes('hydrogen') || m.includes('lite')) return 'geminiFlash';
  return 'geminiPro';
}

export function formatModelDisplay(modelId) {
  const m = String(modelId || '').trim();
  if (!m) return '';
  return m
    .replace(/[-_]+/g, ' ')
    .replace(/\bxhigh\b/i, 'Extra High')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function createEmptyAcc() {
  return {
    latestModel: '',
    latestInput: 0,
    latestCacheRead: 0,
    latestOutput: 0,
    latestStepTs: 0,
    latestStepDurationSec: 0,
    latestTps: 0,
    firstInputBaseline: 0,
    totalInput: 0,
    totalCacheRead: 0,
    totalOutput: 0,
    plannerSteps: 0,
    userTurns: 0,
    toolSteps: 0,
    convChars: 0,
    toolChars: 0,
    compactCount: 0,
    compactedPending: false,
    compactedFromTokens: 0,
    compactedSummaryTokens: 0,
    compactedAt: 0,
    lateNightSteps: 0,
    prevEventTs: 0,
    events: [],
    dayCounts: Object.create(null),
    dayTokens: Object.create(null),
  };
}

function cloneAccForTail(acc) {
  return {
    ...acc,
    events: acc.events.slice(),
    dayCounts: Object.assign(Object.create(null), acc.dayCounts),
    dayTokens: Object.assign(Object.create(null), acc.dayTokens),
  };
}

function ingestJsonlLines(acc, lines, fallbackMtimeMs, eventCutoffMs) {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line[0] !== '{') continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch (_) {
      continue;
    }

    const ts = obj.created_at ? Date.parse(obj.created_at) : 0;
    let dayKey = '';
    if (ts > 0) {
      const dtObj = new Date(ts);
      dayKey = dtObj.toISOString().slice(0, 10);
      acc.dayCounts[dayKey] = (acc.dayCounts[dayKey] || 0) + 1;
      if ((obj.type === 'USER_INPUT' || obj.type === 'PLANNER_RESPONSE') && dtObj.getHours() >= 0 && dtObj.getHours() < 5) {
        acc.lateNightSteps++;
      }
    }

    if (obj.type === 'USER_INPUT') {
      acc.userTurns++;
      acc.convChars += typeof obj.content === 'string' ? obj.content.length : 0;
      if (ts > 0) acc.prevEventTs = ts;
      continue;
    }

    if (obj.type === 'GENERIC') {
      acc.toolSteps++;
      acc.toolChars += typeof obj.content === 'string' ? obj.content.length : 0;
      if (ts > 0) acc.prevEventTs = ts;
      continue;
    }

    if (obj.type === 'CHECKPOINT') {
      const status = String(obj.status || '').toUpperCase();
      if (status !== 'ERROR' && status !== 'FAILED') {
        acc.compactCount++;
        const cpInp = Number(obj.input_tokens) || 0;
        const cpCache = Number(obj.cache_read_tokens) || 0;
        const cpOut = Number(obj.output_tokens) || 0;
        const prevTotal = acc.latestInput + acc.latestCacheRead + acc.latestOutput;
        acc.compactedFromTokens = Math.max(cpInp + cpCache, prevTotal);
        acc.compactedSummaryTokens = cpOut;
        acc.compactedAt = ts || fallbackMtimeMs;
        acc.compactedPending = true;
        acc.convChars = typeof obj.content === 'string' ? obj.content.length : 0;
        acc.toolChars = 0;
      }
      if (ts > 0) acc.prevEventTs = ts;
      continue;
    }

    if (obj.type === 'PLANNER_RESPONSE') {
      acc.plannerSteps++;
      const inp = Number(obj.input_tokens) || 0;
      const cache = Number(obj.cache_read_tokens) || 0;
      const out = Number(obj.output_tokens) || 0;
      const mdl = typeof obj.model === 'string' ? obj.model : '';

      if (mdl) acc.latestModel = mdl;
      if (!acc.firstInputBaseline && (inp + cache) > 0) {
        acc.firstInputBaseline = Math.min(inp + cache, 48000);
      }

      acc.totalInput += inp;
      acc.totalCacheRead += cache;
      acc.totalOutput += out;
      if (dayKey && (inp + cache + out) > 0) {
        acc.dayTokens[dayKey] = (acc.dayTokens[dayKey] || 0) + inp + cache + out;
      }

      if ((inp + cache + out) > 0) {
        acc.compactedPending = false;
        acc.latestInput = inp;
        acc.latestCacheRead = cache;
        acc.latestOutput = out;
        if (ts > 0) {
          if (acc.prevEventTs > 0 && ts > acc.prevEventTs) {
            const dt = (ts - acc.prevEventTs) / 1000;
            if (dt >= 0.4 && dt <= 180 && out > 0) {
              acc.latestStepDurationSec = dt;
              acc.latestTps = Math.min(480, Math.max(4, out / dt));
            }
          }
          acc.latestStepTs = ts;
        }
        const evTs = ts || fallbackMtimeMs;
        // 仅保留最近 8 天内事件用于 5h / 7d 滚动配额池聚合，避免历史数万条事件常驻内存
        if (evTs >= eventCutoffMs) {
          acc.events.push({
            ts: evTs,
            pool: classifyModelPool(mdl),
            input: inp,
            cacheRead: cache,
            output: out,
            weightedTokens: inp + out * 3 + Math.round(cache * 0.1),
          });
        }
      }

      acc.convChars += (typeof obj.content === 'string' ? obj.content.length : 0)
        + (typeof obj.thinking === 'string' ? obj.thinking.length : 0);
      if (Array.isArray(obj.tool_calls)) {
        acc.toolChars += JSON.stringify(obj.tool_calls).length;
      }
      if (ts > 0) acc.prevEventTs = ts;
    }
  }
}

function finalizeSummary(acc, stat) {
  // 计算当前上下文三段构成（总和严格等于 currentContextTokens）
  const rawContextTokens = acc.latestInput + acc.latestCacheRead + acc.latestOutput;
  let currentContextTokens = rawContextTokens;
  let systemTokens = 0;
  let conversationTokens = 0;
  let toolsTokens = 0;

  if (acc.compactedPending) {
    const sysBaseline = acc.firstInputBaseline || Math.min(20000, Math.round(rawContextTokens * 0.14) || 15000);
    currentContextTokens = Math.min(DEFAULT_CONTEXT_WINDOW, sysBaseline + Math.max(0, acc.compactedSummaryTokens));
    systemTokens = Math.min(currentContextTokens, sysBaseline);
    conversationTokens = Math.max(0, currentContextTokens - systemTokens);
    toolsTokens = 0;
  } else if (currentContextTokens > 0) {
    systemTokens = Math.min(currentContextTokens, acc.firstInputBaseline || Math.round(currentContextTokens * 0.14));
    const remaining = Math.max(0, currentContextTokens - systemTokens);
    const totalWeight = Math.max(1, acc.convChars + acc.toolChars);
    toolsTokens = Math.round(remaining * (acc.toolChars / totalWeight));
    conversationTokens = Math.max(0, remaining - toolsTokens);
  }

  const latestPromptTotal = acc.latestInput + acc.latestCacheRead;
  const latestCacheHitPct = latestPromptTotal > 0
    ? Number(((acc.latestCacheRead / latestPromptTotal) * 100).toFixed(1))
    : 0;

  const totalPromptAll = acc.totalInput + acc.totalCacheRead;
  const sessionCacheHitPct = totalPromptAll > 0
    ? Number(((acc.totalCacheRead / totalPromptAll) * 100).toFixed(1))
    : 0;

  return {
    mtimeMs: stat.mtimeMs,
    fileBytes: stat.size,
    latestModel: acc.latestModel,
    latestInput: acc.latestInput,
    latestCacheRead: acc.latestCacheRead,
    latestOutput: acc.latestOutput,
    currentContextTokens,
    contextPct: Math.min(100, Number(((currentContextTokens / DEFAULT_CONTEXT_WINDOW) * 100).toFixed(1))),
    latestCacheHitPct,
    sessionCacheHitPct,
    latestTps: Number(acc.latestTps.toFixed(1)),
    latestStepDurationSec: Number(acc.latestStepDurationSec.toFixed(2)),
    latestStepTs: acc.latestStepTs,
    totalInput: acc.totalInput,
    totalCacheRead: acc.totalCacheRead,
    totalOutput: acc.totalOutput,
    totalTokensAll: acc.totalInput + acc.totalCacheRead + acc.totalOutput,
    plannerSteps: acc.plannerSteps,
    userTurns: acc.userTurns,
    toolSteps: acc.toolSteps,
    compactCount: acc.compactCount,
    compactedPending: acc.compactedPending,
    compactedFromTokens: acc.compactedFromTokens,
    compactedSummaryTokens: acc.compactedSummaryTokens,
    compactedAt: acc.compactedAt,
    lateNightSteps: acc.lateNightSteps,
    breakdown: {
      system: systemTokens,
      conversation: conversationTokens,
      tools: toolsTokens,
    },
    events: acc.events,
    dayCounts: acc.dayCounts,
    dayTokens: acc.dayTokens,
  };
}

/**
 * 解析单个 transcript.jsonl（按字节偏移量增量追加读取），返回该会话精确遥测摘要与 5h/每日统计。
 */
export function parseTranscriptFile(filePath, nowMs = Date.now()) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch (_) {
    parseCache.delete(filePath);
    return null;
  }
  const cached = parseCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return cached.summary;
  }

  const eventCutoffMs = nowMs - EVENT_RETENTION_MS;
  let parsedOffset = 0;
  let acc;
  if (cached && cached.acc && stat.size >= cached.parsedOffset) {
    parsedOffset = cached.parsedOffset;
    acc = cached.acc;
    // 定期裁剪超过保留窗口的旧事件，防止长驻进程内存缓慢增长
    if (acc.events.length > 64 && acc.events[0].ts < eventCutoffMs) {
      acc.events = acc.events.filter((ev) => ev.ts >= eventCutoffMs);
    }
  } else {
    acc = createEmptyAcc();
  }

  const deltaBytes = stat.size - parsedOffset;
  let tailLine = '';
  if (deltaBytes > 0) {
    let fd = -1;
    let buf;
    try {
      fd = fs.openSync(filePath, 'r');
      buf = Buffer.allocUnsafe(deltaBytes);
      const bytesRead = fs.readSync(fd, buf, 0, deltaBytes, parsedOffset);
      if (bytesRead < deltaBytes) buf = buf.subarray(0, bytesRead);
    } catch (_) {
      return cached ? cached.summary : null;
    } finally {
      if (fd >= 0) {
        try { fs.closeSync(fd); } catch (_) {}
      }
    }

    const lastNl = buf.lastIndexOf(0x0a);
    if (lastNl >= 0) {
      const completeStr = buf.subarray(0, lastNl).toString('utf8');
      ingestJsonlLines(acc, completeStr.split(/\r?\n/), stat.mtimeMs, eventCutoffMs);
      parsedOffset += lastNl + 1;
      if (lastNl + 1 < buf.length) {
        tailLine = buf.subarray(lastNl + 1).toString('utf8').trim();
      }
    } else {
      tailLine = buf.toString('utf8').trim();
    }
  }

  let effectiveAcc = acc;
  if (tailLine && tailLine[0] === '{') {
    effectiveAcc = cloneAccForTail(acc);
    ingestJsonlLines(effectiveAcc, [tailLine], stat.mtimeMs, eventCutoffMs);
  }

  const summary = finalizeSummary(effectiveAcc, stat);
  parseCache.set(filePath, {
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    parsedOffset,
    acc,
    summary,
  });
  return summary;
}

function walkDirSize(dirPath, options = {}) {
  let bytes = 0;
  let scratchBytes = 0;
  let scratchFiles = 0;
  const stack = [{ dir: dirPath, inScratch: false }];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur.dir, { withFileTypes: true });
    } catch (_) {
      continue;
    }
    for (const ent of entries) {
      const full = path.join(cur.dir, ent.name);
      if (ent.isDirectory()) {
        stack.push({ dir: full, inScratch: cur.inScratch || ent.name === 'scratch' });
      } else if (ent.isFile()) {
        try {
          const sz = fs.statSync(full).size;
          bytes += sz;
          if (cur.inScratch) {
            scratchBytes += sz;
            scratchFiles++;
          }
        } catch (_) {}
      }
    }
  }
  return { bytes, scratchBytes, scratchFiles };
}

function formatCountdown(ms) {
  if (!ms || ms <= 0) return 'READY';
  const totalMin = Math.max(1, Math.ceil(ms / 60000));
  const totalHours = Math.floor(totalMin / 60);
  if (totalHours >= 24) {
    const d = Math.floor(totalHours / 24);
    const h = totalHours % 24;
    return h > 0 ? `${d}d ${h}h` : `${d}d`;
  }
  const m = totalMin % 60;
  if (totalHours > 0) return `${totalHours}h ${m}m`;
  return `${m}m`;
}

/**
 * 采集完整遥测快照（当前会话 + 5h/7d 模型配额池 + 28 天活跃轨迹 + 本地轨迹缓存体积）。
 */
export function collectTelemetry({ conversationId = '', brainDir = getDefaultBrainDir(), nowMs = Date.now() } = {}) {
  const safeConvId = typeof conversationId === 'string' && /^[a-zA-Z0-9_-]{8,80}$/.test(conversationId.trim())
    ? conversationId.trim()
    : '';

  if (!brainDir || !fs.existsSync(brainDir)) {
    return {
      ok: true,
      source: 'none',
      contextWindow: DEFAULT_CONTEXT_WINDOW,
      current: null,
      pools: Object.values(POOL_BUDGETS).map((p) => ({
        id: p.id,
        label: p.label,
        color: p.color,
        remainingPct: 100,
        usedTokens5h: 0,
        calls5h: 0,
        resetText: 'READY',
        remainingPct7d: 100,
        usedTokens7d: 0,
        calls7d: 0,
        resetText7d: 'READY',
      })),
      weekly: {
        remainingPct: 100,
        usedTokens7d: 0,
        weightedTokens7d: 0,
        calls7d: 0,
        resetText: 'READY',
      },
      trajectory: {
        sessions: 0,
        totalTokens: 0,
        totalMessages: 0,
        totalCachedTokens: 0,
        overallCacheHitPct: 0,
        totalCompacts: 0,
        adventure: computeAdventureRank(0),
        badges: computeAdventureBadges({}),
        streakDays: 0,
        topModel: '',
        heatmap: [],
      },
      storage: {
        brainDir,
        totalBytes: 0,
        totalMb: 0,
        scratchBytes: 0,
        scratchMb: 0,
        scratchFiles: 0,
      },
    };
  }

  let subdirs = [];
  try {
    subdirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch (_) {
    subdirs = [];
  }

  const cutoff5h = nowMs - FIVE_HOURS_MS;
  const cutoff7d = nowMs - SEVEN_DAYS_MS;
  const poolAgg = {
    geminiPro: { weighted: 0, raw: 0, calls: 0, earliestTs: 0, weighted7d: 0, raw7d: 0, calls7d: 0, earliestTs7d: 0 },
    geminiFlash: { weighted: 0, raw: 0, calls: 0, earliestTs: 0, weighted7d: 0, raw7d: 0, calls7d: 0, earliestTs7d: 0 },
    claude: { weighted: 0, raw: 0, calls: 0, earliestTs: 0, weighted7d: 0, raw7d: 0, calls7d: 0, earliestTs7d: 0 },
  };
  const modelUsage = Object.create(null);
  const allDayCounts = Object.create(null);
  const allDayTokens = Object.create(null);

  let totalTokens = 0;
  let totalInputAll = 0;
  let totalNewTokens = 0;
  let totalMessages = 0;
  let totalCachedTokens = 0;
  let totalCompacts = 0;
  let totalLateNightSteps = 0;
  let activeSummary = null;
  let fallbackLatestSummary = null;
  let fallbackConvId = '';

  for (const dir of subdirs) {
    const tPath = path.join(brainDir, dir.name, '.system_generated', 'logs', 'transcript.jsonl');
    if (!fs.existsSync(tPath)) continue;
    const s = parseTranscriptFile(tPath, nowMs);
    if (!s) continue;

    if (safeConvId && dir.name === safeConvId) {
      activeSummary = s;
    }
    if (!fallbackLatestSummary || s.mtimeMs > fallbackLatestSummary.mtimeMs) {
      fallbackLatestSummary = s;
      fallbackConvId = dir.name;
    }

    totalTokens += s.totalTokensAll;
    totalInputAll += s.totalInput;
    totalNewTokens += s.totalInput + s.totalOutput;
    totalMessages += s.userTurns + s.plannerSteps;
    totalCachedTokens += s.totalCacheRead;
    totalCompacts += s.compactCount || 0;
    totalLateNightSteps += s.lateNightSteps || 0;
    if (s.latestModel) {
      modelUsage[s.latestModel] = (modelUsage[s.latestModel] || 0) + s.plannerSteps;
    }

    for (const [day, cnt] of Object.entries(s.dayCounts)) {
      allDayCounts[day] = (allDayCounts[day] || 0) + cnt;
    }
    for (const [day, tok] of Object.entries(s.dayTokens || {})) {
      allDayTokens[day] = (allDayTokens[day] || 0) + tok;
    }

    for (const ev of s.events) {
      if (ev.ts >= cutoff7d) {
        const bucket = poolAgg[ev.pool] || poolAgg.geminiPro;
        const rawTok = ev.input + ev.cacheRead + ev.output;
        bucket.weighted7d += ev.weightedTokens;
        bucket.raw7d += rawTok;
        bucket.calls7d++;
        if (!bucket.earliestTs7d || ev.ts < bucket.earliestTs7d) {
          bucket.earliestTs7d = ev.ts;
        }
        if (ev.ts >= cutoff5h) {
          bucket.weighted += ev.weightedTokens;
          bucket.raw += rawTok;
          bucket.calls++;
          if (!bucket.earliestTs || ev.ts < bucket.earliestTs) {
            bucket.earliestTs = ev.ts;
          }
        }
      }
    }
  }

  const cur = activeSummary || (!safeConvId ? fallbackLatestSummary : null);
  const resolvedConvId = activeSummary ? safeConvId : (!safeConvId ? fallbackConvId : safeConvId);

  let weeklyWeightedTotal = 0;
  let weeklyRawTotal = 0;
  let weeklyCallsTotal = 0;
  let weeklyBudgetTotal = 0;
  let weeklyEarliestTs = 0;

  const pools = Object.values(POOL_BUDGETS).map((cfg) => {
    const agg = poolAgg[cfg.id];
    const usedRatio = Math.min(1, agg.weighted / cfg.softTokenBudget);
    const remainingPct = agg.calls > 0
      ? Math.min(99, Math.max(0, Math.round((1 - usedRatio) * 100)))
      : 100;
    const resetMs = agg.earliestTs ? Math.max(0, agg.earliestTs + FIVE_HOURS_MS - nowMs) : 0;

    const usedRatio7d = Math.min(1, agg.weighted7d / cfg.weeklySoftTokenBudget);
    const remainingPct7d = agg.calls7d > 0
      ? Math.min(99, Math.max(0, Math.round((1 - usedRatio7d) * 100)))
      : 100;
    const resetMs7d = agg.earliestTs7d ? Math.max(0, agg.earliestTs7d + SEVEN_DAYS_MS - nowMs) : 0;

    weeklyWeightedTotal += agg.weighted7d;
    weeklyRawTotal += agg.raw7d;
    weeklyCallsTotal += agg.calls7d;
    weeklyBudgetTotal += cfg.weeklySoftTokenBudget;
    if (agg.earliestTs7d && (!weeklyEarliestTs || agg.earliestTs7d < weeklyEarliestTs)) {
      weeklyEarliestTs = agg.earliestTs7d;
    }

    return {
      id: cfg.id,
      label: cfg.label,
      color: cfg.color,
      softTokenBudget: cfg.softTokenBudget,
      weeklySoftTokenBudget: cfg.weeklySoftTokenBudget,
      remainingPct,
      usedTokens5h: agg.raw,
      weightedTokens5h: agg.weighted,
      calls5h: agg.calls,
      resetText: agg.calls > 0 ? formatCountdown(resetMs) : 'READY',
      remainingPct7d,
      usedTokens7d: agg.raw7d,
      weightedTokens7d: agg.weighted7d,
      calls7d: agg.calls7d,
      resetText7d: agg.calls7d > 0 ? formatCountdown(resetMs7d) : 'READY',
    };
  });

  // 7d 周汇总改为「瓶颈池口径」（取已活跃池中余量最低者），彻底消除三池分母相加造成的 3.6x 摊薄失真
  const activeWeeklyPools = pools.filter((p) => p.calls7d > 0);
  let bottleneckPool = null;
  for (const p of activeWeeklyPools) {
    if (
      !bottleneckPool ||
      p.remainingPct7d < bottleneckPool.remainingPct7d ||
      (p.remainingPct7d === bottleneckPool.remainingPct7d && p.weightedTokens7d > bottleneckPool.weightedTokens7d)
    ) {
      bottleneckPool = p;
    }
  }
  const weeklyResetMs = weeklyEarliestTs ? Math.max(0, weeklyEarliestTs + SEVEN_DAYS_MS - nowMs) : 0;
  const weekly = {
    remainingPct: bottleneckPool ? bottleneckPool.remainingPct7d : 100,
    bottleneckPoolId: bottleneckPool ? bottleneckPool.id : '',
    bottleneckLabel: bottleneckPool ? bottleneckPool.label : '',
    usedTokens7d: weeklyRawTotal,
    weightedTokens7d: weeklyWeightedTotal,
    calls7d: weeklyCallsTotal,
    resetText: bottleneckPool ? bottleneckPool.resetText7d : (weeklyCallsTotal > 0 ? formatCountdown(weeklyResetMs) : 'READY'),
  };

  // 28 天热力图（近 28 天，每天 0-4 级强度）
  const heatmap = [];
  let maxDayVal = 1;
  const rawDays = [];
  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(nowMs - offset * 86400000);
    const key = d.toISOString().slice(0, 10);
    const val = allDayCounts[key] || 0;
    if (val > maxDayVal) maxDayVal = val;
    rawDays.push({ date: key, count: val, tokens: allDayTokens[key] || 0 });
  }
  for (const d of rawDays) {
    const level = d.count === 0 ? 0 : Math.min(4, Math.ceil((d.count / maxDayVal) * 4));
    heatmap.push({ date: d.date, count: d.count, tokens: d.tokens, level });
  }

  // 连续活跃天数
  let streakDays = 0;
  for (let offset = 0; offset < 90; offset++) {
    const key = new Date(nowMs - offset * 86400000).toISOString().slice(0, 10);
    if ((allDayCounts[key] || 0) > 0) {
      streakDays++;
    } else if (offset > 0) {
      break;
    }
  }

  let topModel = '';
  let topCount = -1;
  for (const [m, c] of Object.entries(modelUsage)) {
    if (c > topCount) {
      topModel = m;
      topCount = c;
    }
  }

  const overallCacheHitPct = (totalInputAll + totalCachedTokens) > 0
    ? Number(((totalCachedTokens / (totalInputAll + totalCachedTokens)) * 100).toFixed(1))
    : 0;
  const badges = computeAdventureBadges({
    overallCacheHitPct,
    streakDays,
    totalCompacts,
    lateNightSteps: totalLateNightSteps,
    sessions: subdirs.length,
    totalNewTokens,
  });

  let disk;
  const diskCached = diskSizeCache.get(brainDir);
  if (diskCached && (nowMs - diskCached.ts) < DISK_SIZE_TTL_MS) {
    disk = diskCached.result;
  } else {
    disk = walkDirSize(brainDir);
    diskSizeCache.set(brainDir, { ts: nowMs, result: disk });
  }

  return {
    ok: true,
    source: cur ? 'transcript' : 'dom-fallback',
    conversationId: resolvedConvId,
    contextWindow: DEFAULT_CONTEXT_WINDOW,
    current: cur
      ? {
          model: cur.latestModel,
          modelDisplay: formatModelDisplay(cur.latestModel),
          inputTokens: cur.latestInput,
          cacheReadTokens: cur.latestCacheRead,
          outputTokens: cur.latestOutput,
          contextTokens: cur.currentContextTokens,
          contextPct: cur.contextPct,
          latestCacheHitPct: cur.latestCacheHitPct,
          sessionCacheHitPct: cur.sessionCacheHitPct,
          tps: cur.latestTps,
          stepDurationSec: cur.latestStepDurationSec,
          userTurns: cur.userTurns,
          plannerSteps: cur.plannerSteps,
          toolSteps: cur.toolSteps,
          totalTokens: cur.totalTokensAll,
          totalCacheRead: cur.totalCacheRead,
          compactCount: cur.compactCount || 0,
          compactedPending: Boolean(cur.compactedPending),
          compactedFromTokens: cur.compactedFromTokens || 0,
          compactedSummaryTokens: cur.compactedSummaryTokens || 0,
          compactedAt: cur.compactedAt || 0,
          breakdown: cur.breakdown,
        }
      : null,
    pools,
    weekly,
    trajectory: {
      sessions: subdirs.length,
      totalTokens,
      totalNewTokens,
      totalMessages,
      totalCachedTokens,
      overallCacheHitPct,
      totalCompacts,
      adventure: computeAdventureRank(totalNewTokens),
      badges,
      streakDays,
      topModel,
      topModelDisplay: formatModelDisplay(topModel),
      heatmap,
    },
    storage: {
      brainDir,
      totalBytes: disk.bytes,
      totalMb: Number((disk.bytes / (1024 * 1024)).toFixed(1)),
      scratchBytes: disk.scratchBytes,
      scratchMb: Number((disk.scratchBytes / (1024 * 1024)).toFixed(2)),
      scratchFiles: disk.scratchFiles,
    },
  };
}

/**
 * 仅安全清理 brain/<id>/scratch/ 目录下的临时脚本与中间文件，绝不删除任何对话记录、产物或用户上传文件。
 */
export function cleanScratchCache({ brainDir = getDefaultBrainDir() } = {}) {
  if (!brainDir || !fs.existsSync(brainDir)) {
    return { ok: true, removedFiles: 0, freedBytes: 0, freedMb: 0 };
  }
  let removedFiles = 0;
  let freedBytes = 0;
  let subdirs = [];
  try {
    subdirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch (_) {
    return { ok: false, error: '无法读取本地轨迹目录' };
  }

  for (const dir of subdirs) {
    const scratchDir = path.join(brainDir, dir.name, 'scratch');
    if (!fs.existsSync(scratchDir)) continue;
    let items = [];
    try {
      items = fs.readdirSync(scratchDir, { withFileTypes: true });
    } catch (_) {
      continue;
    }
    for (const item of items) {
      const target = path.join(scratchDir, item.name);
      try {
        if (item.isFile()) {
          const sz = fs.statSync(target).size;
          fs.unlinkSync(target);
          removedFiles++;
          freedBytes += sz;
        }
      } catch (_) {}
    }
  }

  diskSizeCache.delete(brainDir);
  return {
    ok: true,
    removedFiles,
    freedBytes,
    freedMb: Number((freedBytes / (1024 * 1024)).toFixed(2)),
  };
}

const CONTEXT_CATEGORY_META = [
  { id: 'system', label: '系统与规则基线', color: '#818CF8' },
  { id: 'user', label: '用户提问与指令', color: '#38BDF8' },
  { id: 'model', label: '模型推理与回复', color: '#34D399' },
  { id: 'tools', label: '工具返回负载', color: '#F59E0B' },
];

function estimateTextTokens(text) {
  if (typeof text !== 'string' || !text) return 0;
  let ascii = 0;
  let nonAscii = 0;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) <= 0x7f) ascii++;
    else nonAscii++;
  }
  return Math.max(1, Math.round(ascii * 0.27 + nonAscii * 0.65));
}

function normalizeIntegersToSum(weights, targetSum) {
  const safeTarget = Math.max(0, Math.round(Number(targetSum) || 0));
  if (safeTarget <= 0) return weights.map(() => 0);
  const totalWeight = weights.reduce((s, w) => s + Math.max(0, w), 0);
  if (totalWeight <= 0) return weights.map(() => 0);

  const exact = weights.map((w) => (Math.max(0, w) / totalWeight) * safeTarget);
  const floored = exact.map((e) => Math.floor(e));
  let remainder = safeTarget - floored.reduce((s, v) => s + v, 0);
  const order = exact
    .map((e, idx) => ({ idx, frac: e - floored[idx], w: weights[idx] }))
    .sort((a, b) => (b.frac !== a.frac ? b.frac - a.frac : b.w - a.w));

  for (let i = 0; i < remainder && i < order.length; i++) {
    floored[order[i].idx] += 1;
  }
  return floored;
}

function cleanBriefText(text, maxLen = 72) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^(Created At|Completed At):/i.test(l));
  const merged = (lines[0] || '').replace(/\s{2,}/g, ' ').trim();
  if (!merged) return '';
  if (merged.length <= maxLen) return merged;
  return merged.slice(0, maxLen) + '…';
}

function extractToolTargetHint(toolCall) {
  if (!toolCall || typeof toolCall !== 'object' || !toolCall.args || typeof toolCall.args !== 'object') {
    return '';
  }
  const args = toolCall.args;
  const raw = args.Path || args.path || args.TargetFile || args.CommandLine || args.query || args.url || '';
  if (typeof raw !== 'string' || !raw.trim()) return '';
  let s = raw.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    try {
      const parsed = JSON.parse(s);
      if (typeof parsed === 'string') s = parsed;
    } catch (_) {
      s = s.slice(1, -1);
    }
  }
  if (/[\\/]/.test(s) && !/\s/.test(s)) {
    const base = path.win32.basename(s.replace(/\//g, '\\'));
    if (base) return base;
  }
  return cleanBriefText(s, 48);
}

function resolveTranscriptForBreakdown(conversationId, brainDir) {
  if (!brainDir || !fs.existsSync(brainDir)) {
    return { convId: '', filePath: '' };
  }
  const rawId = typeof conversationId === 'string' ? conversationId.trim() : '';
  if (rawId) {
    if (!/^[a-zA-Z0-9_-]{4,120}$/.test(rawId)) {
      return { convId: '', filePath: '' };
    }
    const p = path.join(brainDir, rawId, '.system_generated', 'logs', 'transcript.jsonl');
    return fs.existsSync(p) ? { convId: rawId, filePath: p } : { convId: rawId, filePath: '' };
  }

  let subdirs = [];
  try {
    subdirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch (_) {
    return { convId: '', filePath: '' };
  }

  let bestConv = '';
  let bestPath = '';
  let bestMtime = -1;
  for (const dir of subdirs) {
    const p = path.join(brainDir, dir.name, '.system_generated', 'logs', 'transcript.jsonl');
    if (!fs.existsSync(p)) continue;
    try {
      const st = fs.statSync(p);
      if (st.mtimeMs > bestMtime) {
        bestMtime = st.mtimeMs;
        bestConv = dir.name;
        bestPath = p;
      }
    } catch (_) {}
  }
  return { convId: bestConv, filePath: bestPath };
}

/**
 * `/context` 上下文大户透视：
 * 从最近一次成功 CHECKPOINT 之后起算，按真实总上下文归一化输出四维构成（pct 精确和为 100）与 Top 5 吞噬源。
 */
export function inspectContextBreakdown({ conversationId = '', brainDir } = {}) {
  const targetBrainDir = brainDir || getDefaultBrainDir();
  const { convId, filePath } = resolveTranscriptForBreakdown(conversationId, targetBrainDir);

  const emptyResult = {
    ok: true,
    conversationId: convId,
    totalTokens: 0,
    contextWindow: DEFAULT_CONTEXT_WINDOW,
    usedPct: 0,
    hasCompacted: false,
    categories: CONTEXT_CATEGORY_META.map((m) => ({ ...m, tokens: 0, pct: 0 })),
    topConsumers: [],
    recommendCompact: false,
    reason: '',
  };

  if (!filePath) return emptyResult;

  let rawText = '';
  try {
    rawText = fs.readFileSync(filePath, 'utf8');
  } catch (_) {
    return emptyResult;
  }

  const lines = rawText.split(/\r?\n/);
  const events = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line[0] !== '{') continue;
    try {
      events.push(JSON.parse(line));
    } catch (_) {}
  }

  if (events.length === 0) return emptyResult;

  let firstInputBaseline = 0;
  let lastCheckpointIdx = -1;
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.type === 'PLANNER_RESPONSE' && !firstInputBaseline) {
      const inp = Number(ev.input_tokens) || 0;
      const cache = Number(ev.cache_read_tokens) || 0;
      if (inp + cache > 0) {
        firstInputBaseline = Math.min(inp + cache, 48000);
      }
    } else if (ev.type === 'CHECKPOINT') {
      const status = String(ev.status || '').toUpperCase();
      if (status !== 'ERROR' && status !== 'FAILED') {
        lastCheckpointIdx = i;
      }
    }
  }

  const hasCompacted = lastCheckpointIdx >= 0;
  const activeStartIdx = hasCompacted ? lastCheckpointIdx + 1 : 0;

  // 统计进入有效窗口前的用户轮次偏移，使 turnIndex 与完整会话轮次一致；同时记录压缩后可见 DOM 轮次 domTurnIndex
  let turnIndex = 0;
  for (let i = 0; i < activeStartIdx; i++) {
    if (events[i].type === 'USER_INPUT') turnIndex++;
  }
  let domTurnIndex = 0;

  let latestPlannerTokens = 0;
  let prevPlannerPromptEnd = 0;
  let intervalEstSum = 0;
  let intervalGenericConsumers = [];
  let userRaw = 0;
  let modelRaw = 0;
  let toolsRaw = 0;
  const rawConsumers = [];

  let pendingToolCalls = [];
  let pendingToolIdx = 0;

  for (let i = activeStartIdx; i < events.length; i++) {
    const ev = events[i];

    if (ev.type === 'USER_INPUT') {
      turnIndex++;
      domTurnIndex++;
      pendingToolCalls = [];
      pendingToolIdx = 0;
      const content = typeof ev.content === 'string' ? ev.content : '';
      const cleanUser = extractCleanUserText(content);
      const est = estimateTextTokens(cleanUser || content);
      userRaw += est;
      intervalEstSum += est;
      if (est > 0) {
        rawConsumers.push({
          turnIndex,
          domTurnIndex,
          type: 'user',
          label: '用户提问',
          summary: cleanBriefText(cleanUser || content, 72) || '用户输入内容',
          rawWeight: est,
        });
      }
      continue;
    }

    if (ev.type === 'PLANNER_RESPONSE') {
      const inp = Number(ev.input_tokens) || 0;
      const cache = Number(ev.cache_read_tokens) || 0;
      const out = Number(ev.output_tokens) || 0;
      const curInputTotal = inp + cache;

      // 利用相邻 PLANNER_RESPONSE 的真实输入上下文增量，还原紧凑日志中被截断的 GENERIC 工具大输出真实体量
      if (prevPlannerPromptEnd > 0 && curInputTotal > prevPlannerPromptEnd && intervalGenericConsumers.length > 0) {
        const unaccounted = Math.max(0, (curInputTotal - prevPlannerPromptEnd) - intervalEstSum);
        if (unaccounted > 0) {
          const truncatedTargets = intervalGenericConsumers.filter((c) => c._truncated);
          const targets = truncatedTargets.length > 0 ? truncatedTargets : intervalGenericConsumers;
          const weightSum = targets.reduce((s, c) => s + Math.max(1, c.rawWeight), 0);
          for (const item of targets) {
            const boost = Math.round((Math.max(1, item.rawWeight) / weightSum) * unaccounted);
            if (boost > 0) {
              item.rawWeight += boost;
              toolsRaw += boost;
            }
          }
        }
      }
      intervalEstSum = 0;
      intervalGenericConsumers = [];

      if (inp + cache + out > 0) {
        latestPlannerTokens = inp + cache + out;
        prevPlannerPromptEnd = inp + cache + out;
      }

      const content = typeof ev.content === 'string' ? ev.content : '';
      const thinking = typeof ev.thinking === 'string' ? ev.thinking : '';
      const hasTools = Array.isArray(ev.tool_calls) && ev.tool_calls.length > 0;
      // 仅统计保留在后续上下文中的模型正文（thinking 在回合结束后不进入历史，tool_calls 已单独归入 toolsRaw）
      const modelEst = content
        ? estimateTextTokens(content)
        : (hasTools ? 0 : Math.min(out || 0, estimateTextTokens(thinking) || out || 0));
      modelRaw += modelEst;
      if (modelEst > 0 && (content || (!hasTools && (thinking || out > 0)))) {
        rawConsumers.push({
          turnIndex: Math.max(1, turnIndex),
          domTurnIndex: Math.max(1, domTurnIndex),
          type: 'model',
          label: '模型回复',
          summary: cleanBriefText(content || thinking, 72) || `模型输出 (${formatModelDisplay(ev.model) || 'AI'})`,
          rawWeight: modelEst,
        });
      }

      if (hasTools) {
        pendingToolCalls = ev.tool_calls;
        pendingToolIdx = 0;
        for (const tc of ev.tool_calls) {
          const serialized = JSON.stringify(tc);
          const tcEst = estimateTextTokens(serialized);
          toolsRaw += tcEst;
          // 仅将较大工具调用入参（如 write_file/edit_file 大段内容）计入吞噬候选
          if (tcEst >= 120) {
            const hint = extractToolTargetHint(tc);
            const tName = tc && tc.name ? String(tc.name) : 'tool';
            rawConsumers.push({
              turnIndex: Math.max(1, turnIndex),
              domTurnIndex: Math.max(1, domTurnIndex),
              type: 'tools',
              label: hint ? `${tName} (${hint})` : `工具调用 · ${tName}`,
              summary: hint ? `写入/传入参数 · ${hint}` : `工具调用参数 (${serialized.length} 字符)`,
              rawWeight: tcEst,
            });
          }
        }
      } else {
        pendingToolCalls = [];
        pendingToolIdx = 0;
      }
      continue;
    }

    if (ev.type === 'GENERIC') {
      const content = typeof ev.content === 'string' ? ev.content : '';
      const isTruncated = (Array.isArray(ev.truncated_fields) && ev.truncated_fields.length > 0)
        || content.includes('output was truncated')
        || content.includes('<truncated');
      const est = Math.max(isTruncated ? 64 : 0, estimateTextTokens(content));
      toolsRaw += est;
      intervalEstSum += est;
      const matchedCall = pendingToolCalls[pendingToolIdx] || null;
      pendingToolIdx++;
      if (est > 0) {
        const tName = matchedCall && matchedCall.name ? String(matchedCall.name) : '';
        const hint = extractToolTargetHint(matchedCall);
        let label = '工具输出';
        if (tName && hint) label = `${tName} (${hint})`;
        else if (tName) label = `工具输出 · ${tName}`;
        const item = {
          turnIndex: Math.max(1, turnIndex),
          domTurnIndex: Math.max(1, domTurnIndex),
          type: 'tools',
          label,
          summary: cleanBriefText(content, 72) || `工具返回 (${content.length} 字符)`,
          rawWeight: est,
          _truncated: isTruncated,
        };
        rawConsumers.push(item);
        intervalGenericConsumers.push(item);
      }
    }
  }

  let totalTokens = latestPlannerTokens;
  let compactedPending = false;
  if (totalTokens <= 0 && hasCompacted) {
    const cp = events[lastCheckpointIdx];
    const cpInp = Number(cp.input_tokens) || 0;
    const cpCache = Number(cp.cache_read_tokens) || 0;
    const cpOut = Number(cp.output_tokens) || 0;
    const sysBase = firstInputBaseline || Math.min(20000, Math.round((cpInp + cpCache) * 0.14) || 15000);
    totalTokens = Math.min(DEFAULT_CONTEXT_WINDOW, sysBase + Math.max(0, cpOut));
    compactedPending = true;
    if (cpOut > 0 || cp.content) {
      modelRaw += Math.max(cpOut, estimateTextTokens(typeof cp.content === 'string' ? cp.content : ''));
      rawConsumers.push({
        turnIndex: Math.max(1, turnIndex),
        type: 'model',
        label: '压缩摘要 (CHECKPOINT)',
        summary: cleanBriefText(cp.content || '历史上下文压缩摘要', 72),
        rawWeight: Math.max(1, cpOut || estimateTextTokens(cp.content || '')),
      });
    }
  }

  if (totalTokens <= 0) {
    return { ...emptyResult, hasCompacted };
  }

  const systemTokens = Math.min(totalTokens, firstInputBaseline || Math.round(totalTokens * 0.14));
  const remaining = Math.max(0, totalTokens - systemTokens);
  let userTokens = 0;
  let modelTokens = 0;
  let toolsTokens = 0;

  if (compactedPending) {
    modelTokens = remaining;
  } else if (userRaw + modelRaw + toolsRaw > 0) {
    [userTokens, modelTokens, toolsTokens] = normalizeIntegersToSum([userRaw, modelRaw, toolsRaw], remaining);
  } else {
    modelTokens = remaining;
  }

  const catTokenValues = [systemTokens, userTokens, modelTokens, toolsTokens];
  const catPcts = normalizeIntegersToSum(catTokenValues, 100);
  const categories = CONTEXT_CATEGORY_META.map((meta, idx) => ({
    id: meta.id,
    label: meta.label,
    tokens: catTokenValues[idx],
    pct: catPcts[idx],
    color: meta.color,
  }));

  const rawByType = { user: userRaw, model: modelRaw, tools: toolsRaw };
  const calibratedByType = { user: userTokens, model: modelTokens, tools: toolsTokens };

  const topConsumers = rawConsumers
    .map((item) => {
      const catRaw = rawByType[item.type] || 0;
      const catCalibrated = calibratedByType[item.type] || 0;
      const scaledTokens = catRaw > 0
        ? Math.min(totalTokens, Math.max(1, Math.round((item.rawWeight / catRaw) * catCalibrated)))
        : 0;
      const pct = totalTokens > 0 ? Number(((scaledTokens / totalTokens) * 100).toFixed(1)) : 0;
      return {
        turnIndex: item.turnIndex,
        domTurnIndex: item.domTurnIndex || 1,
        type: item.type,
        label: item.label,
        summary: item.summary,
        tokens: scaledTokens,
        pct,
      };
    })
    .filter((item) => item.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, 5);

  const usedPct = Math.min(100, Number(((totalTokens / DEFAULT_CONTEXT_WINDOW) * 100).toFixed(1)));
  const toolsPct = categories.find((c) => c.id === 'tools')?.pct || 0;

  let recommendCompact = false;
  let reason = '';
  if (usedPct > 75 && toolsPct > 45) {
    recommendCompact = true;
    reason = `当前上下文占用已达 ${usedPct}% 且工具返回负载占 ${toolsPct}%，建议立即执行 /compact 释放窗口`;
  } else if (usedPct > 75) {
    recommendCompact = true;
    reason = `当前上下文占用已达 ${usedPct}%（超过 75% 警戒线），建议执行 /compact 压缩历史上下文`;
  } else if (toolsPct > 45 && usedPct >= 25) {
    recommendCompact = true;
    reason = `工具返回负载占比已达 ${toolsPct}%（超过 45%），建议执行 /compact 清理冗长工具输出`;
  }

  return {
    ok: true,
    conversationId: convId,
    totalTokens,
    contextWindow: DEFAULT_CONTEXT_WINDOW,
    usedPct,
    hasCompacted,
    categories,
    topConsumers,
    recommendCompact,
    reason,
  };
}
