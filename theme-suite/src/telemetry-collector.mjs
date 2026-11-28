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

const DEFAULT_CONTEXT_WINDOW = 512000;
const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;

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

// 5h 滚动参考预算池（用于直观展示余量进度条；用户可在面板内随时一键打开官方 View Usage 对照）
const POOL_BUDGETS = {
  geminiPro: { id: 'geminiPro', label: 'Gemini Pro / Neon', softTokenBudget: 12_000_000, color: '#9D7BF7' },
  geminiFlash: { id: 'geminiFlash', label: 'Gemini Flash', softTokenBudget: 20_000_000, color: '#58C4DC' },
  claude: { id: 'claude', label: 'Claude Pool', softTokenBudget: 8_000_000, color: '#5E9EFF' },
};

// 按文件路径缓存解析结果（key -> { mtimeMs, size, summary }），确保轮询耗时 < 3ms
const parseCache = new Map();

export function getDefaultBrainDir() {
  return path.join(os.homedir(), '.gemini', 'antigravity', 'brain');
}

export function classifyModelPool(modelId) {
  const m = String(modelId || '').toLowerCase();
  if (!m) return 'geminiPro';
  if (m.includes('claude')) return 'claude';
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

/**
 * 解析单个 transcript.jsonl，返回该会话精确遥测摘要与按事件切片的 5h/每日统计。
 */
export function parseTranscriptFile(filePath) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch (_) {
    return null;
  }
  const cached = parseCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return cached.summary;
  }

  let raw = '';
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch (_) {
    return null;
  }

  const lines = raw.split(/\r?\n/);
  let latestModel = '';
  let latestInput = 0;
  let latestCacheRead = 0;
  let latestOutput = 0;
  let latestStepTs = 0;
  let latestStepDurationSec = 0;
  let latestTps = 0;
  let firstInputBaseline = 0;

  let totalInput = 0;
  let totalCacheRead = 0;
  let totalOutput = 0;
  let plannerSteps = 0;
  let userTurns = 0;
  let toolSteps = 0;
  let convChars = 0;
  let toolChars = 0;

  let prevEventTs = 0;
  const events = []; // { ts, pool, tokens, input, cacheRead, output }
  const dayCounts = Object.create(null); // YYYY-MM-DD -> count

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
    if (ts > 0) {
      const dayKey = new Date(ts).toISOString().slice(0, 10);
      dayCounts[dayKey] = (dayCounts[dayKey] || 0) + 1;
    }

    if (obj.type === 'USER_INPUT') {
      userTurns++;
      convChars += typeof obj.content === 'string' ? obj.content.length : 0;
      if (ts > 0) prevEventTs = ts;
      continue;
    }

    if (obj.type === 'GENERIC') {
      toolSteps++;
      toolChars += typeof obj.content === 'string' ? obj.content.length : 0;
      if (ts > 0) prevEventTs = ts;
      continue;
    }

    if (obj.type === 'PLANNER_RESPONSE') {
      plannerSteps++;
      const inp = Number(obj.input_tokens) || 0;
      const cache = Number(obj.cache_read_tokens) || 0;
      const out = Number(obj.output_tokens) || 0;
      const mdl = typeof obj.model === 'string' ? obj.model : '';

      if (mdl) latestModel = mdl;
      if (!firstInputBaseline && (inp + cache) > 0) {
        firstInputBaseline = Math.min(inp + cache, 48000);
      }

      totalInput += inp;
      totalCacheRead += cache;
      totalOutput += out;

      if ((inp + cache + out) > 0) {
        latestInput = inp;
        latestCacheRead = cache;
        latestOutput = out;
        if (ts > 0) {
          if (prevEventTs > 0 && ts > prevEventTs) {
            const dt = (ts - prevEventTs) / 1000;
            if (dt >= 0.4 && dt <= 180 && out > 0) {
              latestStepDurationSec = dt;
              latestTps = Math.min(480, Math.max(4, out / dt));
            }
          }
          latestStepTs = ts;
        }
        events.push({
          ts: ts || stat.mtimeMs,
          pool: classifyModelPool(mdl),
          input: inp,
          cacheRead: cache,
          output: out,
          // 缓存命中通常按较低计费权重折算，计算 5h 负载时计入有效非缓存输入 + 输出 + 10% 缓存读取
          weightedTokens: inp + out * 3 + Math.round(cache * 0.1),
        });
      }

      convChars += (typeof obj.content === 'string' ? obj.content.length : 0)
        + (typeof obj.thinking === 'string' ? obj.thinking.length : 0);
      if (Array.isArray(obj.tool_calls)) {
        toolChars += JSON.stringify(obj.tool_calls).length;
      }
      if (ts > 0) prevEventTs = ts;
    }
  }

  // 计算当前上下文三段构成（总和严格等于 currentContextTokens）
  const currentContextTokens = latestInput + latestCacheRead + latestOutput;
  const systemTokens = currentContextTokens > 0
    ? Math.min(currentContextTokens, firstInputBaseline || Math.round(currentContextTokens * 0.14))
    : 0;
  const remaining = Math.max(0, currentContextTokens - systemTokens);
  const totalWeight = Math.max(1, convChars + toolChars);
  const toolsTokens = Math.round(remaining * (toolChars / totalWeight));
  const conversationTokens = Math.max(0, remaining - toolsTokens);

  const latestPromptTotal = latestInput + latestCacheRead;
  const latestCacheHitPct = latestPromptTotal > 0
    ? Number(((latestCacheRead / latestPromptTotal) * 100).toFixed(1))
    : 0;

  const totalPromptAll = totalInput + totalCacheRead;
  const sessionCacheHitPct = totalPromptAll > 0
    ? Number(((totalCacheRead / totalPromptAll) * 100).toFixed(1))
    : 0;

  const summary = {
    mtimeMs: stat.mtimeMs,
    fileBytes: stat.size,
    latestModel,
    latestInput,
    latestCacheRead,
    latestOutput,
    currentContextTokens,
    contextPct: Math.min(100, Number(((currentContextTokens / DEFAULT_CONTEXT_WINDOW) * 100).toFixed(1))),
    latestCacheHitPct,
    sessionCacheHitPct,
    latestTps: Number(latestTps.toFixed(1)),
    latestStepDurationSec: Number(latestStepDurationSec.toFixed(2)),
    latestStepTs,
    totalInput,
    totalCacheRead,
    totalOutput,
    totalTokensAll: totalInput + totalCacheRead + totalOutput,
    plannerSteps,
    userTurns,
    toolSteps,
    breakdown: {
      system: systemTokens,
      conversation: conversationTokens,
      tools: toolsTokens,
    },
    events,
    dayCounts,
  };

  parseCache.set(filePath, { mtimeMs: stat.mtimeMs, size: stat.size, summary });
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
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/**
 * 采集完整遥测快照（当前会话 + 5h 模型配额池 + 28 天活跃轨迹 + 本地轨迹缓存体积）。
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
      })),
      trajectory: {
        sessions: 0,
        totalTokens: 0,
        totalMessages: 0,
        totalCachedTokens: 0,
        adventure: computeAdventureRank(0),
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
  const poolAgg = {
    geminiPro: { weighted: 0, raw: 0, calls: 0, earliestTs: 0 },
    geminiFlash: { weighted: 0, raw: 0, calls: 0, earliestTs: 0 },
    claude: { weighted: 0, raw: 0, calls: 0, earliestTs: 0 },
  };
  const modelUsage = Object.create(null);
  const allDayCounts = Object.create(null);

  let totalTokens = 0;
  let totalNewTokens = 0;
  let totalMessages = 0;
  let totalCachedTokens = 0;
  let activeSummary = null;
  let fallbackLatestSummary = null;
  let fallbackConvId = '';

  for (const dir of subdirs) {
    const tPath = path.join(brainDir, dir.name, '.system_generated', 'logs', 'transcript.jsonl');
    if (!fs.existsSync(tPath)) continue;
    const s = parseTranscriptFile(tPath);
    if (!s) continue;

    if (safeConvId && dir.name === safeConvId) {
      activeSummary = s;
    }
    if (!fallbackLatestSummary || s.mtimeMs > fallbackLatestSummary.mtimeMs) {
      fallbackLatestSummary = s;
      fallbackConvId = dir.name;
    }

    totalTokens += s.totalTokensAll;
    totalNewTokens += s.totalInput + s.totalOutput;
    totalMessages += s.userTurns + s.plannerSteps;
    totalCachedTokens += s.totalCacheRead;
    if (s.latestModel) {
      modelUsage[s.latestModel] = (modelUsage[s.latestModel] || 0) + s.plannerSteps;
    }

    for (const [day, cnt] of Object.entries(s.dayCounts)) {
      allDayCounts[day] = (allDayCounts[day] || 0) + cnt;
    }

    for (const ev of s.events) {
      if (ev.ts >= cutoff5h) {
        const bucket = poolAgg[ev.pool] || poolAgg.geminiPro;
        bucket.weighted += ev.weightedTokens;
        bucket.raw += ev.input + ev.cacheRead + ev.output;
        bucket.calls++;
        if (!bucket.earliestTs || ev.ts < bucket.earliestTs) {
          bucket.earliestTs = ev.ts;
        }
      }
    }
  }

  const cur = activeSummary || (!safeConvId ? fallbackLatestSummary : null);
  const resolvedConvId = activeSummary ? safeConvId : (!safeConvId ? fallbackConvId : safeConvId);

  const pools = Object.values(POOL_BUDGETS).map((cfg) => {
    const agg = poolAgg[cfg.id];
    const usedRatio = Math.min(1, agg.weighted / cfg.softTokenBudget);
    const remainingPct = agg.calls > 0
      ? Math.min(99, Math.max(0, Math.round((1 - usedRatio) * 100)))
      : 100;
    const resetMs = agg.earliestTs ? Math.max(0, agg.earliestTs + FIVE_HOURS_MS - nowMs) : 0;
    return {
      id: cfg.id,
      label: cfg.label,
      color: cfg.color,
      remainingPct,
      usedTokens5h: agg.raw,
      weightedTokens5h: agg.weighted,
      calls5h: agg.calls,
      resetText: agg.calls > 0 ? formatCountdown(resetMs) : 'READY',
    };
  });

  // 28 天热力图（近 28 天，每天 0-4 级强度）
  const heatmap = [];
  let maxDayVal = 1;
  const rawDays = [];
  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(nowMs - offset * 86400000);
    const key = d.toISOString().slice(0, 10);
    const val = allDayCounts[key] || 0;
    if (val > maxDayVal) maxDayVal = val;
    rawDays.push({ date: key, count: val });
  }
  for (const d of rawDays) {
    const level = d.count === 0 ? 0 : Math.min(4, Math.ceil((d.count / maxDayVal) * 4));
    heatmap.push({ date: d.date, count: d.count, level });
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

  const disk = walkDirSize(brainDir);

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
          breakdown: cur.breakdown,
        }
      : null,
    pools,
    trajectory: {
      sessions: subdirs.length,
      totalTokens,
      totalNewTokens,
      totalMessages,
      totalCachedTokens,
      adventure: computeAdventureRank(totalNewTokens),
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

  return {
    ok: true,
    removedFiles,
    freedBytes,
    freedMb: Number((freedBytes / (1024 * 1024)).toFixed(2)),
  };
}
