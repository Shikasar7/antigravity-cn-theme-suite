/**
 * 跨会话增量全文检索与本地 Prompt 历史/模板库（零外部依赖，纯内置模块）
 *
 * 架构红线：
 * 1. 仅以只读方式增量扫描 ~/.gemini/antigravity/brain/<convId>/.system_generated/logs/transcript.jsonl；
 * 2. 跳过冗长的 GENERIC 工具原始输出，仅抽取 USER_INPUT、PLANNER_RESPONSE 正文与提及的文件基名，单会话截断上限 64KB；
 * 3. 基于 { mtimeMs, size, parsedOffset } 持久化增量索引到 suite 本地缓存目录（无写权限时自动降级纯内存）；
 * 4. 自动历史记录内置凭据/密钥检测，严禁把疑似敏感 Token 写入 prompt-vault.json。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDefaultBrainDir } from './telemetry-collector.mjs';

const INDEX_SCHEMA_VERSION = 2;
const MAX_SESSION_TEXT_CHARS = 64 * 1024;
const MAX_FILES_PER_SESSION = 80;
const MAX_HISTORY_ITEMS = 100;
const MIN_HISTORY_LENGTH = 12;
const MAX_HISTORY_TEXT_LENGTH = 4000;
const SNIPPET_RADIUS = 45;

// 按 cachePath 维度的内存缓存，避免重复读盘反序列化
const memoryIndexCache = new Map();
// 按 annotations/<id>.pbtxt 路径缓存官方会话标题（mtimeMs + size 命中零重读）
const annotationTitleCache = new Map();

function decodePbtxtTitle(escaped) {
  if (!escaped) return '';
  return escaped
    .replace(/(?:\\[0-7]{3})+/g, (seq) => {
      try {
        const bytes = seq.slice(1).split('\\').map((oct) => parseInt(oct, 8));
        return Buffer.from(bytes).toString('utf8');
      } catch (_) {
        return seq;
      }
    })
    .replace(/\\n/g, ' ')
    .replace(/\\r/g, '')
    .replace(/\\t/g, ' ')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .trim();
}

function readOfficialAnnotationTitle(annotationsDir, convId) {
  if (!annotationsDir || !convId) return '';
  const filePath = path.join(annotationsDir, `${convId}.pbtxt`);
  let st;
  try {
    st = fs.statSync(filePath);
  } catch (_) {
    annotationTitleCache.delete(filePath);
    return '';
  }
  const cached = annotationTitleCache.get(filePath);
  if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
    return cached.title;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const m = raw.match(/\btitle\s*:\s*"((?:[^"\\]|\\.)*)"/);
    const title = m ? decodePbtxtTitle(m[1]) : '';
    annotationTitleCache.set(filePath, { mtimeMs: st.mtimeMs, size: st.size, title });
    return title;
  } catch (_) {
    return '';
  }
}

const SECRET_PATTERNS = [
  /\bsk-(?:proj-|ant-|live-|test-|svcacct-)?[A-Za-z0-9_-]{16,}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{16,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\bAIza[0-9A-Za-z_-]{20,}\b/,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{12,}/i,
  /\bx-antigravity-csrf-token\b/i,
  /-----BEGIN\s+(?:[A-Z0-9]+\s+)?PRIVATE\s+KEY-----/i,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{16,}\b/,
];

/**
 * 返回 suite 本地持久化数据目录。
 * Windows 下优先使用 %LOCALAPPDATA%\AntigravityThemeSuite，否则回退 ~/.antigravity-theme-suite。
 */
export function getDefaultSuiteDataDir() {
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    return path.join(process.env.LOCALAPPDATA, 'AntigravityThemeSuite');
  }
  return path.join(os.homedir(), '.antigravity-theme-suite');
}

export function getDefaultSearchCachePath() {
  return path.join(getDefaultSuiteDataDir(), 'cache', 'search-index.json');
}

export function getDefaultPromptVaultPath() {
  return path.join(getDefaultSuiteDataDir(), 'prompt-vault.json');
}

/**
 * 检测文本中是否包含疑似 API Key、Token、CSRF Header 或私钥块等敏感凭据。
 */
export function containsPotentialSecret(text) {
  if (typeof text !== 'string' || !text) return false;
  for (let i = 0; i < SECRET_PATTERNS.length; i++) {
    if (SECRET_PATTERNS[i].test(text)) return true;
  }
  return false;
}

function cleanSingleLine(text, maxLen = 48) {
  const normalized = String(text || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= maxLen) return normalized;
  return normalized.slice(0, maxLen) + '…';
}

function appendCapped(base, addition, cap = MAX_SESSION_TEXT_CHARS) {
  const clean = String(addition || '').trim();
  if (!clean) return base;
  if (base.length >= cap) return base;
  const joined = base ? `${base}\n${clean}` : clean;
  return joined.length > cap ? joined.slice(0, cap) : joined;
}

function unquoteArg(raw) {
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

function addFileBasename(filesArr, rawPath) {
  if (!rawPath || filesArr.length >= MAX_FILES_PER_SESSION) return;
  const cleaned = unquoteArg(rawPath).split('#')[0].split('?')[0];
  if (!cleaned || cleaned.length > 512) return;
  const base = path.win32.basename(cleaned.replace(/\//g, '\\'));
  if (!base || base.length < 2 || base.length > 120) return;
  if (!/\.[A-Za-z0-9]{1,12}$/.test(base) && !/^(Dockerfile|Makefile|README|LICENSE)$/i.test(base)) {
    return;
  }
  if (!filesArr.includes(base)) {
    filesArr.push(base);
  }
}

function extractFileBasenamesFromText(filesArr, text) {
  if (!text || filesArr.length >= MAX_FILES_PER_SESSION) return;
  // 匹配常见文件路径或带扩展名的源码文件名
  const pathRe = /(?:[A-Za-z]:[\\/]|\/)[^\s"'`<>|*?()\[\]{},;]{3,240}\.[A-Za-z0-9]{1,10}\b/g;
  let m;
  let count = 0;
  while ((m = pathRe.exec(text)) !== null && count < 24) {
    addFileBasename(filesArr, m[0]);
    count++;
  }
}

function extractWorkspaceFromText(text) {
  if (!text || typeof text !== 'string') return '';
  const m1 = text.match(/Active Workspaces:\s*\r?\n\s*-\s*([^\r\n]+)/i);
  if (m1 && m1[1]) {
    const cleaned = m1[1].trim();
    const base = path.win32.basename(cleaned.replace(/\//g, '\\'));
    if (base) return base;
  }
  const m2 = text.match(/Command Working Directory:\s*([^\r\n]+)/i);
  if (m2 && m2[1]) {
    const cleaned = m2[1].trim();
    const base = path.win32.basename(cleaned.replace(/\//g, '\\'));
    if (base) return base;
  }
  return '';
}

function createEmptyEntry(convId) {
  return {
    convId,
    mtimeMs: 0,
    size: 0,
    parsedOffset: 0,
    updatedAtMs: 0,
    title: '',
    workspace: '',
    promptCount: 0,
    userText: '',
    assistantText: '',
    files: [],
  };
}

function stripUserEnvelopeTags(raw) {
  if (typeof raw !== 'string' || !raw) return '';
  const reqMatches = Array.from(raw.matchAll(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/gi));
  if (reqMatches.length > 0) {
    return reqMatches.map((m) => m[1].trim()).filter(Boolean).join('\n\n').trim();
  }
  return raw
    .replace(/<CONTEXT_SUMMARY>[\s\S]*?<\/CONTEXT_SUMMARY>/gi, '')
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/gi, '')
    .replace(/<SYSTEM_MESSAGE>[\s\S]*?<\/SYSTEM_MESSAGE>/gi, '')
    .replace(/<\/?(?:USER_REQUEST|CONTEXT_SUMMARY|ADDITIONAL_METADATA|USER_SETTINGS_CHANGE|SYSTEM_MESSAGE)>/gi, '')
    .trim();
}

function ingestEventIntoEntry(entry, obj) {
  const ts = obj.created_at ? Date.parse(obj.created_at) : 0;
  if (ts > entry.updatedAtMs) {
    entry.updatedAtMs = ts;
  }

  if (obj.type === 'SYSTEM_MESSAGE') {
    if (!entry.workspace && typeof obj.content === 'string') {
      const ws = extractWorkspaceFromText(obj.content);
      if (ws) entry.workspace = ws;
    }
    return;
  }

  if (obj.type === 'USER_INPUT') {
    entry.promptCount++;
    const rawContent = typeof obj.content === 'string' ? obj.content : '';
    const content = stripUserEnvelopeTags(rawContent);
    if (!entry.title && content) {
      entry.title = cleanSingleLine(content, 48);
    }
    if (content) {
      entry.userText = appendCapped(entry.userText, content, MAX_SESSION_TEXT_CHARS);
      extractFileBasenamesFromText(entry.files, content);
      if (!entry.workspace) {
        const ws = extractWorkspaceFromText(rawContent);
        if (ws) entry.workspace = ws;
      }
    }
    return;
  }

  if (obj.type === 'PLANNER_RESPONSE') {
    const content = typeof obj.content === 'string' ? obj.content : '';
    if (content) {
      entry.assistantText = appendCapped(entry.assistantText, content, MAX_SESSION_TEXT_CHARS);
      extractFileBasenamesFromText(entry.files, content);
    }
    if (Array.isArray(obj.tool_calls)) {
      for (const tc of obj.tool_calls) {
        if (!tc || typeof tc !== 'object' || !tc.args || typeof tc.args !== 'object') continue;
        for (const [k, v] of Object.entries(tc.args)) {
          if (typeof v !== 'string') continue;
          if (/path|file|target|cwd|dir/i.test(k)) {
            addFileBasename(entry.files, v);
            if (!entry.workspace && /cwd|dir/i.test(k)) {
              const cleaned = unquoteArg(v);
              const base = path.win32.basename(cleaned.replace(/\//g, '\\'));
              if (base) entry.workspace = base;
            }
          }
        }
      }
    }
    return;
  }

  // GENERIC 工具原始输出明确跳过，避免索引膨胀
}

function updateSessionEntryIncremental(existing, convId, filePath) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch (_) {
    return { entry: null, changed: Boolean(existing) };
  }

  if (existing && existing.mtimeMs === stat.mtimeMs && existing.size === stat.size) {
    return { entry: existing, changed: false };
  }

  let entry;
  let parsedOffset = 0;
  if (existing && stat.size >= existing.parsedOffset) {
    entry = existing;
    parsedOffset = existing.parsedOffset;
  } else {
    entry = createEmptyEntry(convId);
    parsedOffset = 0;
  }

  const deltaBytes = stat.size - parsedOffset;
  if (deltaBytes > 0) {
    const CHUNK_BYTES = 256 * 1024;
    let fd = -1;
    let readPos = parsedOffset;
    let carryBuf = Buffer.alloc(0);
    try {
      fd = fs.openSync(filePath, 'r');
      const chunkBuf = Buffer.allocUnsafe(Math.min(CHUNK_BYTES, deltaBytes));
      while (readPos < stat.size) {
        const toRead = Math.min(chunkBuf.length, stat.size - readPos);
        const bytesRead = fs.readSync(fd, chunkBuf, 0, toRead, readPos);
        if (bytesRead <= 0) break;
        readPos += bytesRead;

        const combined = carryBuf.length > 0
          ? Buffer.concat([carryBuf, chunkBuf.subarray(0, bytesRead)])
          : chunkBuf.subarray(0, bytesRead);

        const lastNl = combined.lastIndexOf(0x0a);
        if (lastNl >= 0) {
          const completeStr = combined.subarray(0, lastNl).toString('utf8');
          const lines = completeStr.split(/\r?\n/);
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line || line[0] !== '{') continue;
            try {
              ingestEventIntoEntry(entry, JSON.parse(line));
            } catch (_) {}
          }
          parsedOffset += lastNl + 1;
          carryBuf = lastNl + 1 < combined.length
            ? Buffer.from(combined.subarray(lastNl + 1))
            : Buffer.alloc(0);
        } else {
          // 防止超长单行（如巨型 base64 工具返回）撑爆 carryBuf，超过 4MB 时跳过该未换行片段并同步推进偏移量
          if (combined.length > 4 * 1024 * 1024) {
            parsedOffset = readPos;
            carryBuf = Buffer.alloc(0);
          } else {
            carryBuf = Buffer.from(combined);
          }
        }
      }
    } catch (_) {
      return { entry: existing || null, changed: false };
    } finally {
      if (fd >= 0) {
        try { fs.closeSync(fd); } catch (_) {}
      }
    }

    if (carryBuf.length > 0) {
      const tailStr = carryBuf.toString('utf8').trim();
      if (tailStr && tailStr[0] === '{') {
        try {
          const parsedTail = JSON.parse(tailStr);
          ingestEventIntoEntry(entry, parsedTail);
          // 末尾行本身已是完整合法 JSON，可安全推进偏移量
          parsedOffset = stat.size;
        } catch (_) {
          // 正在写入中的不完整尾行，保留 parsedOffset 等待下次增量补齐
        }
      }
    }
  }

  entry.mtimeMs = stat.mtimeMs;
  entry.size = stat.size;
  entry.parsedOffset = parsedOffset;
  if (!entry.updatedAtMs || stat.mtimeMs > entry.updatedAtMs) {
    entry.updatedAtMs = stat.mtimeMs;
  }
  if (!entry.title) {
    entry.title = convId;
  }
  return { entry, changed: true };
}

function loadIndexStore(cachePath, brainDir) {
  const memKey = `${cachePath}::${brainDir}`;
  const inMem = memoryIndexCache.get(memKey);
  if (inMem) return inMem;

  const store = {
    version: INDEX_SCHEMA_VERSION,
    brainDir,
    entries: Object.create(null),
  };

  try {
    if (cachePath && fs.existsSync(cachePath)) {
      const raw = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
      if (raw && raw.version === INDEX_SCHEMA_VERSION && raw.brainDir === brainDir && raw.entries && typeof raw.entries === 'object') {
        for (const [cid, ent] of Object.entries(raw.entries)) {
          if (ent && typeof ent === 'object') {
            store.entries[cid] = {
              convId: cid,
              mtimeMs: Number(ent.mtimeMs) || 0,
              size: Number(ent.size) || 0,
              parsedOffset: Number(ent.parsedOffset) || 0,
              updatedAtMs: Number(ent.updatedAtMs) || 0,
              title: String(ent.title || ''),
              workspace: String(ent.workspace || ''),
              promptCount: Number(ent.promptCount) || 0,
              userText: String(ent.userText || '').slice(0, MAX_SESSION_TEXT_CHARS),
              assistantText: String(ent.assistantText || '').slice(0, MAX_SESSION_TEXT_CHARS),
              files: Array.isArray(ent.files) ? ent.files.slice(0, MAX_FILES_PER_SESSION) : [],
            };
          }
        }
      }
    }
  } catch (_) {}

  memoryIndexCache.set(memKey, store);
  return store;
}

function persistIndexStore(cachePath, store) {
  if (!cachePath) return;
  try {
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify(store), 'utf8');
  } catch (_) {
    // 只读或无写权限时静默降级为纯内存缓存
  }
}

function buildSnippetAroundMatch(sourceText, lowerText, token) {
  const idx = lowerText.indexOf(token);
  if (idx < 0) {
    const fallback = cleanSingleLine(sourceText, SNIPPET_RADIUS * 2);
    return { snippet: fallback, matchStart: 0, matchEnd: 0 };
  }

  const start = Math.max(0, idx - SNIPPET_RADIUS);
  const end = Math.min(sourceText.length, idx + token.length + SNIPPET_RADIUS);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < sourceText.length ? '…' : '';
  const rawSlice = sourceText.slice(start, end).replace(/[\r\n\t]+/g, ' ');
  const snippet = `${prefix}${rawSlice}${suffix}`;
  const matchStart = prefix.length + (idx - start);
  const matchEnd = matchStart + token.length;
  return { snippet, matchStart, matchEnd };
}

/**
 * 跨会话增量全文检索。
 * - query 为空时按 updatedAt 降序返回最近活跃会话；
 * - query 非空时支持空格多词 AND 大小写不敏感匹配，scope === 'prompts' 仅检索用户提问。
 */
export function searchTranscripts({
  query = '',
  limit = 25,
  scope = 'all',
  brainDir,
  cachePath,
} = {}) {
  const startTime = performance.now();
  const safeLimit = Math.min(200, Math.max(1, Number(limit) || 25));
  const targetBrainDir = brainDir || getDefaultBrainDir();
  const targetCachePath = cachePath || getDefaultSearchCachePath();
  const normalizedScope = scope === 'prompts' ? 'prompts' : 'all';

  if (!targetBrainDir || !fs.existsSync(targetBrainDir)) {
    return {
      ok: true,
      hits: [],
      indexedSessions: 0,
      tookMs: Math.max(0, Math.round(performance.now() - startTime)),
    };
  }

  const store = loadIndexStore(targetCachePath, targetBrainDir);
  let subdirs = [];
  try {
    subdirs = fs.readdirSync(targetBrainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch (_) {
    subdirs = [];
  }

  const seenConvIds = new Set();
  let dirty = false;

  for (const dir of subdirs) {
    const convId = dir.name;
    const tPath = path.join(targetBrainDir, convId, '.system_generated', 'logs', 'transcript.jsonl');
    if (!fs.existsSync(tPath)) continue;
    seenConvIds.add(convId);
    const { entry, changed } = updateSessionEntryIncremental(store.entries[convId], convId, tPath);
    if (entry) {
      store.entries[convId] = entry;
    } else if (store.entries[convId]) {
      delete store.entries[convId];
    }
    if (changed) dirty = true;
  }

  // 清理磁盘上已移除的会话缓存项
  for (const existingId of Object.keys(store.entries)) {
    if (!seenConvIds.has(existingId)) {
      delete store.entries[existingId];
      dirty = true;
    }
  }

  if (dirty) {
    persistIndexStore(targetCachePath, store);
  }

  const allEntries = Object.values(store.entries);
  const annotationsDir = targetBrainDir ? path.join(path.dirname(targetBrainDir), 'annotations') : '';
  const hasAnnotationsDir = Boolean(annotationsDir && fs.existsSync(annotationsDir));
  const resolveDisplayTitle = (ent) => {
    const annTitle = hasAnnotationsDir ? readOfficialAnnotationTitle(annotationsDir, ent.convId) : '';
    return annTitle || ent.title || ent.convId;
  };
  const tokens = String(query || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    const recent = allEntries
      .slice()
      .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0))
      .slice(0, safeLimit)
      .map((ent) => {
        const displayTitle = resolveDisplayTitle(ent);
        const previewSource = ent.userText || ent.assistantText || displayTitle;
        return {
          convId: ent.convId,
          title: displayTitle,
          updatedAt: new Date(ent.updatedAtMs || ent.mtimeMs || Date.now()).toISOString(),
          workspace: ent.workspace || '',
          matchType: 'recent',
          snippet: cleanSingleLine(previewSource, SNIPPET_RADIUS * 2),
          matchStart: 0,
          matchEnd: 0,
          promptCount: ent.promptCount || 0,
        };
      });

    return {
      ok: true,
      hits: recent,
      indexedSessions: allEntries.length,
      tookMs: Math.max(0, Math.round(performance.now() - startTime)),
    };
  }

  const matched = [];
  for (const ent of allEntries) {
    const displayTitle = resolveDisplayTitle(ent);
    const titleLower = String(displayTitle || '').toLowerCase();
    const userSource = ent.userText || '';
    const userLower = userSource.toLowerCase();

    if (normalizedScope === 'prompts') {
      if (!userLower) continue;
      if (!tokens.every((tk) => userLower.includes(tk))) continue;
      const firstToken = tokens[0];
      const { snippet, matchStart, matchEnd } = buildSnippetAroundMatch(userSource, userLower, firstToken);
      matched.push({
        score: (titleLower.includes(firstToken) ? 20 : 10),
        updatedAtMs: ent.updatedAtMs || ent.mtimeMs || 0,
        hit: {
          convId: ent.convId,
          title: displayTitle,
          updatedAt: new Date(ent.updatedAtMs || ent.mtimeMs || Date.now()).toISOString(),
          workspace: ent.workspace || '',
          matchType: 'prompt',
          snippet,
          matchStart,
          matchEnd,
          promptCount: ent.promptCount || 0,
        },
      });
      continue;
    }

    const assistantSource = ent.assistantText || '';
    const filesSource = Array.isArray(ent.files) ? ent.files.join(' ') : '';
    const combinedSource = [displayTitle, userSource, assistantSource, filesSource].filter(Boolean).join('\n');
    const combinedLower = combinedSource.toLowerCase();

    if (!tokens.every((tk) => combinedLower.includes(tk))) continue;

    const primaryToken = tokens[0];
    const assistantLower = assistantSource.toLowerCase();
    const filesLower = filesSource.toLowerCase();

    let matchType = 'content';
    let snippetSource = combinedSource;
    let snippetLower = combinedLower;
    let score = 5;

    if (titleLower.includes(primaryToken) && !userLower.includes(primaryToken)) {
      matchType = 'prompt';
      snippetSource = displayTitle;
      snippetLower = titleLower;
      score = 28;
    } else if (userLower.includes(primaryToken)) {
      matchType = 'prompt';
      snippetSource = userSource;
      snippetLower = userLower;
      score = titleLower.includes(primaryToken) ? 30 : 20;
    } else if (filesLower.includes(primaryToken)) {
      matchType = 'file';
      snippetSource = filesSource;
      snippetLower = filesLower;
      score = 15;
    } else if (assistantLower.includes(primaryToken)) {
      matchType = 'response';
      snippetSource = assistantSource;
      snippetLower = assistantLower;
      score = 10;
    }

    const { snippet, matchStart, matchEnd } = buildSnippetAroundMatch(snippetSource, snippetLower, primaryToken);
    matched.push({
      score,
      updatedAtMs: ent.updatedAtMs || ent.mtimeMs || 0,
      hit: {
        convId: ent.convId,
        title: displayTitle,
        updatedAt: new Date(ent.updatedAtMs || ent.mtimeMs || Date.now()).toISOString(),
        workspace: ent.workspace || '',
        matchType,
        snippet,
        matchStart,
        matchEnd,
        promptCount: ent.promptCount || 0,
      },
    });
  }

  matched.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.updatedAtMs - a.updatedAtMs;
  });

  return {
    ok: true,
    hits: matched.slice(0, safeLimit).map((m) => m.hit),
    indexedSessions: allEntries.length,
    tookMs: Math.max(0, Math.round(performance.now() - startTime)),
  };
}

function genVaultId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
}

function loadPromptVault(vaultPath) {
  const fallback = { version: 1, history: [], templates: [] };
  try {
    if (!vaultPath || !fs.existsSync(vaultPath)) return fallback;
    const raw = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
    if (!raw || typeof raw !== 'object') return fallback;
    return {
      version: 1,
      history: Array.isArray(raw.history) ? raw.history : [],
      templates: Array.isArray(raw.templates) ? raw.templates : [],
    };
  } catch (_) {
    return fallback;
  }
}

function savePromptVault(vaultPath, vault) {
  fs.mkdirSync(path.dirname(vaultPath), { recursive: true });
  fs.writeFileSync(vaultPath, JSON.stringify(vault, null, 2), 'utf8');
}

function trimHistory(history) {
  if (history.length <= MAX_HISTORY_ITEMS) return history;
  const pinned = history.filter((h) => h && h.pinned);
  const normal = history.filter((h) => h && !h.pinned);
  const keepNormal = Math.max(0, MAX_HISTORY_ITEMS - pinned.length);
  return [...pinned, ...normal.slice(0, keepNormal)].slice(0, MAX_HISTORY_ITEMS);
}

/**
 * 管理本地 Prompt 历史记录与常用模板库（prompt-vault.json）。
 */
export function handlePromptVaultOp({ op = 'list', item, vaultPath } = {}) {
  const targetVaultPath = vaultPath || getDefaultPromptVaultPath();
  const vault = loadPromptVault(targetVaultPath);
  const nowIso = new Date().toISOString();
  const normalizedOp = String(op || 'list').trim().toLowerCase();

  if (normalizedOp === 'list') {
    return {
      ok: true,
      history: vault.history,
      templates: vault.templates,
    };
  }

  if (normalizedOp === 'record-history') {
    const text = typeof item?.text === 'string' ? item.text.trim() : '';
    if (
      text.length < MIN_HISTORY_LENGTH ||
      text.length > MAX_HISTORY_TEXT_LENGTH ||
      /^\/[a-zA-Z0-9_-]+(?:\s|$)/.test(text)
    ) {
      return {
        ok: true,
        history: vault.history,
        templates: vault.templates,
        skippedSecret: false,
      };
    }
    if (containsPotentialSecret(text)) {
      return {
        ok: true,
        history: vault.history,
        templates: vault.templates,
        skippedSecret: true,
      };
    }

    const existingIdx = vault.history.findIndex((h) => h && typeof h.text === 'string' && h.text.trim() === text);
    let entry;
    if (existingIdx >= 0) {
      const prev = vault.history.splice(existingIdx, 1)[0];
      entry = {
        ...prev,
        text,
        useCount: (Number(prev.useCount) || 1) + 1,
        updatedAt: nowIso,
      };
    } else {
      entry = {
        id: genVaultId('hist'),
        text,
        pinned: false,
        useCount: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    }
    vault.history.unshift(entry);
    vault.history = trimHistory(vault.history);
    try {
      savePromptVault(targetVaultPath, vault);
    } catch (_) {}
    return {
      ok: true,
      history: vault.history,
      templates: vault.templates,
      skippedSecret: false,
    };
  }

  if (normalizedOp === 'save-template' || normalizedOp === 'save') {
    const text = typeof item?.text === 'string' ? item.text.trim() : '';
    if (!text) {
      return {
        ok: false,
        error: '模板内容不能为空',
        history: vault.history,
        templates: vault.templates,
      };
    }
    const title = typeof item?.title === 'string' && item.title.trim()
      ? item.title.trim()
      : cleanSingleLine(text, 32);
    const tags = Array.isArray(item?.tags)
      ? item.tags.map((t) => String(t || '').trim()).filter(Boolean)
      : [];
    const targetId = typeof item?.id === 'string' ? item.id.trim() : '';

    const idx = targetId ? vault.templates.findIndex((t) => t && t.id === targetId) : -1;
    if (idx >= 0) {
      const prev = vault.templates[idx];
      vault.templates[idx] = {
        ...prev,
        title,
        text,
        tags,
        pinned: typeof item?.pinned === 'boolean' ? item.pinned : Boolean(prev.pinned),
        updatedAt: nowIso,
      };
    } else {
      vault.templates.unshift({
        id: targetId || genVaultId('tpl'),
        title,
        text,
        tags,
        pinned: Boolean(item?.pinned),
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    try {
      savePromptVault(targetVaultPath, vault);
    } catch (_) {}
    return {
      ok: true,
      history: vault.history,
      templates: vault.templates,
    };
  }

  if (normalizedOp === 'toggle-pin' || normalizedOp === 'pin') {
    const targetId = typeof item?.id === 'string' ? item.id.trim() : '';
    const bucket = item?.bucket;
    let updated = false;

    if (targetId && (!bucket || bucket === 'templates')) {
      const tpl = vault.templates.find((t) => t && t.id === targetId);
      if (tpl) {
        tpl.pinned = !tpl.pinned;
        tpl.updatedAt = nowIso;
        updated = true;
      }
    }
    if (targetId && !updated && (!bucket || bucket === 'history')) {
      const hist = vault.history.find((h) => h && h.id === targetId);
      if (hist) {
        hist.pinned = !hist.pinned;
        hist.updatedAt = nowIso;
        updated = true;
      }
    }

    if (updated) {
      try {
        savePromptVault(targetVaultPath, vault);
      } catch (_) {}
    }
    return {
      ok: true,
      history: vault.history,
      templates: vault.templates,
    };
  }

  if (normalizedOp === 'delete') {
    const targetId = typeof item?.id === 'string' ? item.id.trim() : '';
    const bucket = item?.bucket;
    if (targetId) {
      if (!bucket || bucket === 'history') {
        vault.history = vault.history.filter((h) => !h || h.id !== targetId);
      }
      if (!bucket || bucket === 'templates') {
        vault.templates = vault.templates.filter((t) => !t || t.id !== targetId);
      }
      try {
        savePromptVault(targetVaultPath, vault);
      } catch (_) {}
    }
    return {
      ok: true,
      history: vault.history,
      templates: vault.templates,
    };
  }

  return {
    ok: false,
    error: `不支持的 Prompt 库操作: ${op}`,
    history: vault.history,
    templates: vault.templates,
  };
}
