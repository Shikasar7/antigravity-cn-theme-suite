/**
 * 会话导出与新会话交接摘要生成器（零外部依赖，纯内置模块）
 *
 * 支持三种导出形态：
 * 1. clean   — 精简问答版（元数据头 + 每轮用户提问与 AI 最终回复）
 * 2. full    — 完整审计版（附带 <details> 折叠工具步骤摘要与每轮 Token/缓存指标）
 * 3. handoff — 新会话交接包（纯本地确定性提炼原始目标、Top 10 文件、最近 3 轮进展与待确认模板）
 *
 * 默认执行路径与凭据强制脱敏（redactSensitiveText），避免导出文档泄露本机用户名与敏感 Token。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getDefaultBrainDir, formatModelDisplay } from './telemetry-collector.mjs';
import { extractCleanUserText } from './session-tree.mjs';

const SAFE_CONV_ID_RE = /^[a-zA-Z0-9_-]{4,120}$/;

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPathVariants(rawDir) {
  if (typeof rawDir !== 'string') return [];
  const trimmed = rawDir.trim().replace(/[\\/]+$/, '');
  if (!trimmed || trimmed.length < 3) return [];

  const variants = new Set();
  const forward = trimmed.replace(/\\/g, '/');
  const backward = trimmed.replace(/\//g, '\\');
  const doubleBack = backward.replace(/\\/g, '\\\\');

  variants.add(trimmed);
  variants.add(forward);
  variants.add(backward);
  variants.add(doubleBack);

  // URI 编码变体（如 c%3A/Users/Name 或 %20 空格编码）
  const encodedForward = forward
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  variants.add(encodedForward);
  variants.add(encodeURIComponent(forward));
  variants.add(encodeURIComponent(backward));

  if (/^[A-Za-z]:\//.test(forward)) {
    const drive = forward[0];
    const rest = forward.slice(2);
    const restEncoded = rest
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    variants.add(`${drive}%3A${rest}`);
    variants.add(`${drive}%3a${rest}`);
    variants.add(`${drive.toLowerCase()}%3A${rest}`);
    variants.add(`${drive.toLowerCase()}%3a${rest}`);
    variants.add(`${drive}%3A${restEncoded}`);
    variants.add(`${drive.toLowerCase()}%3A${restEncoded}`);
  }

  return Array.from(variants).filter((v) => v.length >= 3);
}

/**
 * 脱敏敏感本机路径与常见凭据字面量。
 * - 将 os.homedir()（及可选 extraHomeDir）的多种路径与 URI 编码变体统一替换为 ~
 * - 若传入 workspaceRoot，则将其路径变体替换为 <workspace>
 * - 掩码私钥块、GitHub Token、sk- API Key、Google AIza Key、AWS Key、Bearer Token 与 CSRF Token
 */
export function redactSensitiveText(text, { extraHomeDir, workspaceRoot } = {}) {
  let out = String(text ?? '');
  if (!out) return out;

  const isWin = process.platform === 'win32';
  const pathRules = [];

  if (workspaceRoot) {
    for (const v of buildPathVariants(workspaceRoot)) {
      pathRules.push({ pattern: v, replacement: '<workspace>' });
    }
  }

  const homes = [];
  try {
    const h = os.homedir();
    if (h) homes.push(h);
  } catch (_) {}
  if (extraHomeDir && !homes.includes(extraHomeDir)) {
    homes.push(extraHomeDir);
  }

  for (const h of homes) {
    for (const v of buildPathVariants(h)) {
      pathRules.push({ pattern: v, replacement: '~' });
    }
  }

  // 按字面长度降序替换，避免较短路径先匹配截断较长路径（如 workspaceRoot 位于 homedir 内部时）
  pathRules.sort((a, b) => b.pattern.length - a.pattern.length);

  for (const rule of pathRules) {
    const flags = isWin || /^[A-Za-z](?::|%3[Aa])/.test(rule.pattern) ? 'gi' : 'g';
    out = out.replace(new RegExp(escapeRegExp(rule.pattern), flags), rule.replacement);
  }

  // 脱敏常见凭据与私钥块
  out = out.replace(
    /-----BEGIN\s+(?:[A-Z0-9]+\s+)?PRIVATE\s+KEY-----[\s\S]*?-----END\s+(?:[A-Z0-9]+\s+)?PRIVATE\s+KEY-----/gi,
    '[REDACTED_PRIVATE_KEY]',
  );
  out = out.replace(/\b(?:gh[pousr]_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,})\b/g, '[REDACTED_GH_TOKEN]');
  out = out.replace(/\bsk-(?:proj-|ant-|live-|test-|svcacct-)?[A-Za-z0-9_-]{16,}\b/g, '[REDACTED_API_KEY]');
  out = out.replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, '[REDACTED_GOOGLE_KEY]');
  out = out.replace(/\bAKIA[0-9A-Z]{16}\b/g, '[REDACTED_AWS_KEY]');
  out = out.replace(/\bxox[baprs]-[A-Za-z0-9-]{16,}\b/g, '[REDACTED_SLACK_TOKEN]');
  out = out.replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi, '$1[REDACTED_TOKEN]');
  out = out.replace(
    /\bx-antigravity-csrf-token\b(?:\s*[:=]\s*["']?[^\s"',;}\]]+["']?)?/gi,
    '[REDACTED_CSRF_TOKEN]',
  );

  return out;
}

function resolveTranscriptTarget(conversationId, brainDir) {
  if (!brainDir || !fs.existsSync(brainDir)) {
    return { convId: '', filePath: '' };
  }

  const rawId = typeof conversationId === 'string' ? conversationId.trim() : '';
  if (rawId) {
    if (!SAFE_CONV_ID_RE.test(rawId)) {
      return { convId: '', filePath: '', error: '无效的会话 ID' };
    }
    const exact = path.join(brainDir, rawId, '.system_generated', 'logs', 'transcript.jsonl');
    if (fs.existsSync(exact)) {
      return { convId: rawId, filePath: exact };
    }
    return { convId: rawId, filePath: '', error: `未找到会话 ${rawId} 的本地轨迹文件` };
  }

  let subdirs = [];
  try {
    subdirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch (_) {
    return { convId: '', filePath: '', error: '无法读取本地轨迹目录' };
  }

  let bestConv = '';
  let bestPath = '';
  let bestMtime = -1;

  for (const dir of subdirs) {
    const candidate = path.join(brainDir, dir.name, '.system_generated', 'logs', 'transcript.jsonl');
    if (!fs.existsSync(candidate)) continue;
    try {
      const st = fs.statSync(candidate);
      if (st.mtimeMs > bestMtime) {
        bestMtime = st.mtimeMs;
        bestConv = dir.name;
        bestPath = candidate;
      }
    } catch (_) {}
  }

  return { convId: bestConv, filePath: bestPath };
}

function unquoteVal(raw) {
  let s = String(raw || '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    try {
      const parsed = JSON.parse(s);
      if (typeof parsed === 'string') s = parsed;
    } catch (_) {
      s = s.slice(1, -1);
    }
  }
  return s.trim();
}

function recordFileMention(freqMap, rawPath) {
  const clean = unquoteVal(rawPath).split('#')[0].split('?')[0];
  if (!clean || clean.length < 3 || clean.length > 320) return;
  if (/^https?:\/\//i.test(clean)) return;
  const normalized = clean.replace(/\\/g, '/');
  const base = path.posix.basename(normalized);
  if (!base || (!/\.[A-Za-z0-9]{1,12}$/.test(base) && !/^(Dockerfile|Makefile|README|LICENSE)$/i.test(base))) {
    return;
  }
  // 排除日志自身
  if (normalized.includes('.system_generated/logs/transcript')) return;
  freqMap.set(normalized, (freqMap.get(normalized) || 0) + 1);
}

function extractFilesFromText(freqMap, text) {
  if (!text) return;
  const pathRe = /(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?()\[\]{},;]{3,240}\.[A-Za-z0-9]{1,10}\b/g;
  let m;
  let count = 0;
  while ((m = pathRe.exec(text)) !== null && count < 40) {
    recordFileMention(freqMap, m[0]);
    count++;
  }
}

function extractWorkspaceInfo(text) {
  if (!text || typeof text !== 'string') return '';
  const m1 = text.match(/Active Workspaces:\s*\r?\n\s*-\s*([^\r\n]+)/i);
  if (m1 && m1[1]) return m1[1].trim();
  const m2 = text.match(/Command Working Directory:\s*([^\r\n]+)/i);
  if (m2 && m2[1]) return m2[1].trim();
  return '';
}

function compactText(text, maxLen = 280) {
  const s = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!s) return '';
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen).trimEnd() + '…';
}

function compactOneLine(text, maxLen = 140) {
  const s = String(text || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (!s) return '';
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen) + '…';
}

function formatToolCallLine(tc) {
  if (!tc || typeof tc !== 'object') return 'tool_call';
  const name = String(tc.name || 'tool');
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {};
  const primaryArg = args.Path || args.path || args.TargetFile || args.CommandLine || args.query || args.url || '';
  if (primaryArg) {
    return `\`${name}\` — ${compactOneLine(unquoteVal(primaryArg), 110)}`;
  }
  const keys = Object.keys(args);
  if (keys.length > 0) {
    return `\`${name}\` (${keys.slice(0, 3).join(', ')})`;
  }
  return `\`${name}\``;
}

function parseSessionEvents(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/);

  const turns = [];
  const fileFreq = new Map();
  let currentTurn = null;
  let latestModel = '';
  let workspace = '';
  let totalToolSteps = 0;
  let latestContextTokens = 0;
  let latestCacheHitPct = 0;

  const ensureTurn = (startedAt = '') => {
    if (!currentTurn) {
      currentTurn = {
        index: turns.length + 1,
        startedAt,
        endedAt: startedAt,
        userText: '',
        replies: [],
        toolEntries: [],
        metrics: [],
      };
      turns.push(currentTurn);
    }
    return currentTurn;
  };

  let pendingToolCalls = [];
  let pendingIdx = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line[0] !== '{') continue;
    let obj;
    try {
      obj = JSON.parse(line);
    } catch (_) {
      continue;
    }

    const tsStr = typeof obj.created_at === 'string' ? obj.created_at : '';

    if (obj.type === 'SYSTEM_MESSAGE') {
      if (!workspace && typeof obj.content === 'string') {
        const ws = extractWorkspaceInfo(obj.content);
        if (ws) workspace = ws;
      }
      continue;
    }

    if (obj.type === 'USER_INPUT') {
      const rawContent = typeof obj.content === 'string' ? obj.content.trim() : '';
      const content = extractCleanUserText(rawContent);
      currentTurn = {
        index: turns.length + 1,
        startedAt: tsStr,
        endedAt: tsStr,
        userText: content,
        replies: [],
        toolEntries: [],
        metrics: [],
      };
      turns.push(currentTurn);
      pendingToolCalls = [];
      pendingIdx = 0;
      extractFilesFromText(fileFreq, content || rawContent);
      if (!workspace) {
        const ws = extractWorkspaceInfo(rawContent);
        if (ws) workspace = ws;
      }
      continue;
    }

    if (obj.type === 'PLANNER_RESPONSE') {
      const turn = ensureTurn(tsStr);
      if (tsStr) turn.endedAt = tsStr;

      const mdl = typeof obj.model === 'string' ? obj.model : '';
      if (mdl) latestModel = mdl;

      const inp = Number(obj.input_tokens) || 0;
      const cache = Number(obj.cache_read_tokens) || 0;
      const out = Number(obj.output_tokens) || 0;
      if (inp + cache + out > 0) {
        latestContextTokens = inp + cache + out;
        latestCacheHitPct = inp + cache > 0 ? Number(((cache / (inp + cache)) * 100).toFixed(1)) : 0;
        turn.metrics.push({ input: inp, cacheRead: cache, output: out, cacheHitPct: latestCacheHitPct });
      }

      const content = typeof obj.content === 'string' ? obj.content.trim() : '';
      if (content) {
        turn.replies.push(content);
        extractFilesFromText(fileFreq, content);
      }

      if (Array.isArray(obj.tool_calls) && obj.tool_calls.length > 0) {
        pendingToolCalls = obj.tool_calls;
        pendingIdx = 0;
        for (const tc of obj.tool_calls) {
          turn.toolEntries.push({
            kind: 'call',
            summary: formatToolCallLine(tc),
          });
          if (tc && tc.args && typeof tc.args === 'object') {
            for (const [k, v] of Object.entries(tc.args)) {
              if (typeof v === 'string' && /path|file|target|cwd/i.test(k)) {
                recordFileMention(fileFreq, v);
                if (!workspace) {
                  const candidate = unquoteVal(v).split('#')[0].split('?')[0];
                  if (candidate && !/\.gemini[\\/]antigravity/i.test(candidate) && (/^[A-Za-z]:[\\/]/.test(candidate) || candidate.startsWith('/'))) {
                    const norm = candidate.replace(/\\/g, '/');
                    const segs = norm.split('/').filter(Boolean);
                    const stopIdx = segs.findIndex((s) => /^(src|dist|tests|test|docs|scripts|installer|packages|lib|app)$/i.test(s));
                    if (stopIdx >= 2) {
                      workspace = (norm.startsWith('/') ? '/' : '') + segs.slice(0, stopIdx).join('/');
                    } else if (/cwd/i.test(k)) {
                      workspace = norm;
                    }
                  }
                }
              }
            }
          }
        }
      } else {
        pendingToolCalls = [];
        pendingIdx = 0;
      }
      continue;
    }

    if (obj.type === 'GENERIC') {
      totalToolSteps++;
      const turn = ensureTurn(tsStr);
      if (tsStr) turn.endedAt = tsStr;
      const matchedCall = pendingToolCalls[pendingIdx] || null;
      pendingIdx++;
      const rawOut = typeof obj.content === 'string' ? obj.content : '';
      const cleanedLines = rawOut
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !/^(Created At|Completed At):/i.test(l));
      const preview = compactOneLine(cleanedLines[0] || '', 110);
      const label = matchedCall && matchedCall.name ? `\`${matchedCall.name}\` 返回` : '工具结果';
      turn.toolEntries.push({
        kind: 'result',
        summary: `${label}（${rawOut.length} 字符）${preview ? `: ${preview}` : ''}`,
      });
    }
  }

  return {
    turns,
    fileFreq,
    latestModel,
    workspace,
    totalToolSteps,
    latestContextTokens,
    latestCacheHitPct,
  };
}

function buildCleanMarkdown(convId, parsed, exportedAt) {
  const lines = [
    '# Antigravity 对话导出（精简版）',
    '',
    `- **会话 ID**: \`${convId}\``,
    `- **导出时间**: ${exportedAt}`,
    `- **使用模型**: ${formatModelDisplay(parsed.latestModel) || parsed.latestModel || '未知'}`,
    `- **对话轮次**: ${parsed.turns.length}`,
    '',
    '---',
    '',
  ];

  if (parsed.turns.length === 0) {
    lines.push('_该会话暂无可导出的对话内容。_');
    return lines.join('\n');
  }

  for (const turn of parsed.turns) {
    lines.push(`## 第 ${turn.index} 轮`);
    lines.push('');
    if (turn.userText) {
      lines.push('### 用户提问');
      lines.push('');
      lines.push(turn.userText);
      lines.push('');
    }
    const replyBody = turn.replies.length > 0 ? turn.replies.join('\n\n') : '_（本轮无文本回复）_';
    lines.push('### AI 回复');
    lines.push('');
    lines.push(replyBody);
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

function buildFullMarkdown(convId, parsed, exportedAt) {
  const lines = [
    '# Antigravity 对话导出（完整审计版）',
    '',
    `- **会话 ID**: \`${convId}\``,
    `- **导出时间**: ${exportedAt}`,
    `- **使用模型**: ${formatModelDisplay(parsed.latestModel) || parsed.latestModel || '未知'}`,
    `- **对话轮次**: ${parsed.turns.length} 轮`,
    `- **工具步骤**: ${parsed.totalToolSteps} 步`,
    `- **最新上下文**: ${parsed.latestContextTokens.toLocaleString('en-US')} tokens（缓存命中 ${parsed.latestCacheHitPct}%）`,
    '',
    '---',
    '',
  ];

  if (parsed.turns.length === 0) {
    lines.push('_该会话暂无可导出的对话内容。_');
    return lines.join('\n');
  }

  for (const turn of parsed.turns) {
    lines.push(`## 第 ${turn.index} 轮`);
    lines.push('');
    if (turn.userText) {
      lines.push('### 用户提问');
      lines.push('');
      lines.push(turn.userText);
      lines.push('');
    }

    const stepCount = turn.toolEntries.filter((e) => e.kind === 'result').length || turn.toolEntries.length;
    if (turn.toolEntries.length > 0 || turn.metrics.length > 0) {
      let durationHint = '';
      if (turn.startedAt && turn.endedAt) {
        const dtSec = Math.max(0, Math.round((Date.parse(turn.endedAt) - Date.parse(turn.startedAt)) / 1000));
        if (dtSec > 0 && dtSec < 7200) {
          durationHint = ` · 耗时 ${dtSec}s`;
        }
      }
      lines.push('<details>');
      lines.push(`<summary>工具步骤 (${stepCount} 步${durationHint})</summary>`);
      lines.push('');
      for (const entry of turn.toolEntries.slice(0, 60)) {
        lines.push(`- ${entry.summary}`);
      }
      if (turn.toolEntries.length > 60) {
        lines.push(`- _（其余 ${turn.toolEntries.length - 60} 条步骤已省略）_`);
      }
      if (turn.metrics.length > 0) {
        const lastM = turn.metrics[turn.metrics.length - 1];
        const sumOut = turn.metrics.reduce((s, m) => s + m.output, 0);
        lines.push('');
        lines.push(
          `> **本轮指标**：输入 ${lastM.input.toLocaleString('en-US')} tok · 缓存读取 ${lastM.cacheRead.toLocaleString('en-US')} tok（命中率 ${lastM.cacheHitPct}%）· 本轮输出 ${sumOut.toLocaleString('en-US')} tok`,
        );
      }
      lines.push('');
      lines.push('</details>');
      lines.push('');
    }

    const replyBody = turn.replies.length > 0 ? turn.replies.join('\n\n') : '_（本轮无文本回复）_';
    lines.push('### AI 回复');
    lines.push('');
    lines.push(replyBody);
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

function buildHandoffMarkdown(convId, parsed, exportedAt) {
  const firstUserTurn = parsed.turns.find((t) => t.userText) || parsed.turns[0];
  const recentTurns = parsed.turns.slice(-3);
  const topFiles = Array.from(parsed.fileFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const lines = [
    '# 新会话交接摘要（Handoff）',
    '',
    '> 以下内容由本地会话日志确定性提炼（零额外模型调用），可直接粘贴至新会话首句以承接当前开发上下文。',
    '',
    '## 1. 会话与工作区概况',
    `- **原会话 ID**: \`${convId}\``,
    `- **工作区**: ${parsed.workspace || '未自动识别'}`,
    `- **最近模型**: ${formatModelDisplay(parsed.latestModel) || parsed.latestModel || '未知'}`,
    `- **进度规模**: 共 ${parsed.turns.length} 轮对话 / ${parsed.totalToolSteps} 次工具执行`,
    `- **上下文快照**: ${parsed.latestContextTokens.toLocaleString('en-US')} tokens（缓存命中 ${parsed.latestCacheHitPct}%）`,
    `- **生成时间**: ${exportedAt}`,
    '',
    '## 2. 原始目标（首轮提问）',
    firstUserTurn && firstUserTurn.userText ? compactText(firstUserTurn.userText, 1200) : '_（未检测到首轮用户提问）_',
    '',
    '## 3. 高频提及 / 修改文件（Top 10）',
  ];

  if (topFiles.length > 0) {
    topFiles.forEach(([fPath, count], idx) => {
      lines.push(`${idx + 1}. \`${fPath}\`（提及 ${count} 次）`);
    });
  } else {
    lines.push('- _本会话暂无明确文件路径记录_');
  }

  lines.push('');
  lines.push('## 4. 最近 3 轮进展摘要');
  if (recentTurns.length > 0) {
    for (const t of recentTurns) {
      const qSummary = compactOneLine(t.userText || '（系统/续接轮次）', 180);
      const aSummary = compactOneLine(t.replies[t.replies.length - 1] || '（仅工具执行步骤）', 240);
      lines.push(`- **第 ${t.index} 轮**`);
      lines.push(`  - 需求：${qSummary}`);
      lines.push(`  - 结论：${aSummary}`);
    }
  } else {
    lines.push('- _暂无近期进展记录_');
  }

  lines.push('');
  lines.push('## 5. 待确认事项与下一步（交接模板）');
  lines.push('- [ ] 尚未完成的子任务：');
  lines.push('- [ ] 已确认不可触碰的约束/红线：');
  lines.push('- [ ] 希望新会话优先执行的第一步：');
  lines.push('');

  return lines.join('\n');
}

function formatFileTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    '-',
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join('');
}

/**
 * 导出本地会话为 Markdown（支持 clean / full / handoff 三模式，默认开启路径与凭据脱敏）。
 */
export function exportSessionMarkdown({
  conversationId = '',
  mode = 'clean',
  redactPaths = true,
  saveToFile = false,
  saveDir = '',
  brainDir,
} = {}) {
  const targetBrainDir = brainDir || getDefaultBrainDir();
  const normalizedMode = ['clean', 'full', 'handoff'].includes(mode) ? mode : 'clean';

  const resolved = resolveTranscriptTarget(conversationId, targetBrainDir);
  if (!resolved.filePath) {
    return {
      ok: false,
      error: resolved.error || '未找到可导出的本地会话轨迹',
      conversationId: resolved.convId || '',
      mode: normalizedMode,
      markdown: '',
      savedPath: '',
      stats: { turns: 0, toolSteps: 0, chars: 0, redacted: Boolean(redactPaths) },
    };
  }

  let parsed;
  try {
    parsed = parseSessionEvents(resolved.filePath);
  } catch (err) {
    return {
      ok: false,
      error: `读取会话日志失败: ${err?.message || String(err)}`,
      conversationId: resolved.convId,
      mode: normalizedMode,
      markdown: '',
      savedPath: '',
      stats: { turns: 0, toolSteps: 0, chars: 0, redacted: Boolean(redactPaths) },
    };
  }

  const exportedAt = new Date().toISOString();
  let markdown = '';
  if (normalizedMode === 'full') {
    markdown = buildFullMarkdown(resolved.convId, parsed, exportedAt);
  } else if (normalizedMode === 'handoff') {
    markdown = buildHandoffMarkdown(resolved.convId, parsed, exportedAt);
  } else {
    markdown = buildCleanMarkdown(resolved.convId, parsed, exportedAt);
  }

  if (redactPaths) {
    markdown = redactSensitiveText(markdown, { workspaceRoot: parsed.workspace || '' });
  }

  let savedPath = '';
  if (saveToFile) {
    const outDir = saveDir ? path.resolve(saveDir) : path.join(os.homedir(), 'Downloads');
    try {
      fs.mkdirSync(outDir, { recursive: true });
      const fileName = `antigravity-export-${normalizedMode}-${formatFileTimestamp()}.md`;
      savedPath = path.join(outDir, fileName);
      fs.writeFileSync(savedPath, markdown, 'utf8');
    } catch (err) {
      return {
        ok: false,
        error: `导出文件写入失败: ${err?.message || String(err)}`,
        conversationId: resolved.convId,
        mode: normalizedMode,
        markdown,
        savedPath: '',
        stats: {
          turns: parsed.turns.length,
          toolSteps: parsed.totalToolSteps,
          chars: markdown.length,
          redacted: Boolean(redactPaths),
        },
      };
    }
  }

  return {
    ok: true,
    conversationId: resolved.convId,
    mode: normalizedMode,
    markdown,
    savedPath: savedPath || '',
    stats: {
      turns: parsed.turns.length,
      toolSteps: parsed.totalToolSteps,
      chars: markdown.length,
      redacted: Boolean(redactPaths),
    },
  };
}
