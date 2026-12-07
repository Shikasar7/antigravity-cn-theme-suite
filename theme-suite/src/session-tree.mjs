/**
 * 左侧栏多级父子会话树采集与持久化模块（零外部依赖，纯内置模块）
 *
 * 能力边界与安全设计：
 * 1. 只读增量扫描 ~/.gemini/antigravity/brain/<convId>/.system_generated/logs/transcript.jsonl，
 *    自动发现 invoke_subagent 派生的子智能体父子关系、角色名与运行/完成状态；
 * 2. 将用户手动组织的普通会话多级嵌套关系、折叠状态与本地别名持久化至
 *    %LOCALAPPDATA%\AntigravityThemeSuite\session-tree.json（热更新自动保留、卸载自动清理）；
 * 3. 内置严格的祖先环检测（严禁 A -> B -> A 循环）与最大 4 级深度限制；
 * 4. 提供只读子会话实时追踪流 readSubsessionFeed，供侧边分屏抽屉不离主会话围观子会话进展。
 */

import fs from 'node:fs';
import path from 'node:path';
import { getDefaultBrainDir } from './telemetry-collector.mjs';
import { getDefaultSuiteDataDir } from './search-indexer.mjs';

const TREE_SCHEMA_VERSION = 2;
const MAX_NESTING_DEPTH = 4;
const SAFE_CONV_ID_RE = /^[a-zA-Z0-9_-]{4,120}$/;
const UUID_CAPTURE_SOURCE = '([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})';
const CHUNK_BYTES = 256 * 1024;
const RUNNING_IDLE_THRESHOLD_MS = 45 * 1000;

// 轻量只读增量解析缓存：key -> { mtimeMs, size, parsedOffset, meta }
const transcriptMetaCache = new Map();
// 轻量官方 annotations/<id>.pbtxt 缓存：key -> { mtimeMs, size, ann }
const annotationFileCache = new Map();

export function getDefaultSessionTreePath() {
  return path.join(getDefaultSuiteDataDir(), 'session-tree.json');
}

/**
 * 剥离 transcript.jsonl 中 USER_INPUT 的系统包装标签（如 <USER_REQUEST>、<CONTEXT_SUMMARY>、<ADDITIONAL_METADATA>），
 * 还原纯净的用户真实提问文本。
 */
export function extractCleanUserText(raw) {
  if (typeof raw !== 'string' || !raw) return '';
  let s = raw;
  const reqMatches = Array.from(s.matchAll(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/gi));
  if (reqMatches.length > 0) {
    s = reqMatches.map((m) => m[1].trim()).filter(Boolean).join('\n\n');
  } else {
    s = s
      .replace(/<CONTEXT_SUMMARY>[\s\S]*?<\/CONTEXT_SUMMARY>/gi, '')
      .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '')
      .replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/gi, '')
      .replace(/<SYSTEM_MESSAGE>[\s\S]*?<\/SYSTEM_MESSAGE>/gi, '')
      .replace(/<\/?(?:USER_REQUEST|CONTEXT_SUMMARY|ADDITIONAL_METADATA|USER_SETTINGS_CHANGE|SYSTEM_MESSAGE)>/gi, '');
  }
  return s.trim();
}

function decodePbtxtString(escaped) {
  if (!escaped) return '';
  let out = escaped.replace(/(?:\\[0-7]{3})+/g, (seq) => {
    try {
      const bytes = seq.slice(1).split('\\').map((oct) => parseInt(oct, 8));
      return Buffer.from(bytes).toString('utf8');
    } catch (_) {
      return seq;
    }
  });
  out = out
    .replace(/\\n/g, ' ')
    .replace(/\\r/g, '')
    .replace(/\\t/g, ' ')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
  return out.trim();
}

function readAnnotationMeta(annotationsDir, convId) {
  if (!annotationsDir || !convId) return null;
  const filePath = path.join(annotationsDir, `${convId}.pbtxt`);
  let st;
  try {
    st = fs.statSync(filePath);
  } catch (_) {
    annotationFileCache.delete(filePath);
    return null;
  }
  const cached = annotationFileCache.get(filePath);
  if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
    return cached.ann;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const titleMatch = raw.match(/\btitle\s*:\s*"((?:[^"\\]|\\.)*)"/);
    const ann = {
      title: titleMatch ? decodePbtxtString(titleMatch[1]) : '',
      pinned: /\bpinned\s*:\s*true\b/i.test(raw),
      archived: /\barchived\s*:\s*true\b/i.test(raw),
      mtimeMs: st.mtimeMs || 0,
    };
    annotationFileCache.set(filePath, { mtimeMs: st.mtimeMs, size: st.size, ann });
    return ann;
  } catch (_) {
    return null;
  }
}

function detectContinuationParentId(rawFirstPrompt, selfConvId) {
  if (typeof rawFirstPrompt !== 'string' || !rawFirstPrompt) return '';
  const clean = extractCleanUserText(rawFirstPrompt);
  const target = clean || rawFirstPrompt;
  const patterns = [
    new RegExp(`(?:承接前序会话|前序会话|父会话|原会话\\s*ID|延续会话|续接会话)\\s*(?:\\*\\*|[:：]|[（(]|\`|\\s){1,8}${UUID_CAPTURE_SOURCE}`, 'i'),
    new RegExp(`(?:continu(?:ing|ed)\\s+from\\s+(?:conversation|session)|parent\\s+(?:conversation|session)(?:\\s+id)?|handoff\\s+from)\\s*[:=(\`]*\\s*${UUID_CAPTURE_SOURCE}`, 'i'),
    new RegExp(`conversation:\\/\\/${UUID_CAPTURE_SOURCE}`, 'i'),
  ];
  for (const re of patterns) {
    const m = target.match(re);
    if (m && m[1] && m[1] !== selfConvId) {
      return m[1];
    }
  }
  return '';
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

function cleanTitle(raw, maxLen = 54) {
  const s = String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!s) return '';
  return s.length > maxLen ? (s.slice(0, maxLen) + '…') : s;
}

function extractWorkspaceName(text) {
  if (!text || typeof text !== 'string') return '';
  const m1 = text.match(/Active Workspaces:\s*\r?\n\s*-\s*([^\r\n]+)/i);
  if (m1 && m1[1]) {
    const base = path.win32.basename(m1[1].trim().replace(/\//g, '\\'));
    if (base) return base;
  }
  const m2 = text.match(/Command Working Directory:\s*([^\r\n]+)/i);
  if (m2 && m2[1]) {
    const base = path.win32.basename(m2[1].trim().replace(/\//g, '\\'));
    if (base) return base;
  }
  return '';
}

function createEmptyMeta(convId) {
  return {
    convId,
    title: '',
    workspace: '',
    updatedAtMs: 0,
    createdAtMs: 0,
    promptCount: 0,
    toolSteps: 0,
    latestModel: '',
    lastHasPendingTool: false,
    pendingCreateConvCall: false,
    inferredParentId: '',
    // 当前挂起等待 GENERIC 返回的 invoke_subagent 调用队列
    pendingSubagentCalls: [],
    // Map<childConvId, { childConvId, role, typeName, createdAtMs, completedBySystemMsg }>
    subagentsById: Object.create(null),
    // 由当前会话通过 CreateConversation 显式新建的子会话集合
    spawnedSessionsById: Object.create(null),
  };
}

function ingestMetaEvent(meta, obj) {
  const ts = obj.created_at ? Date.parse(obj.created_at) : 0;
  if (ts > 0) {
    if (!meta.createdAtMs || ts < meta.createdAtMs) meta.createdAtMs = ts;
    if (ts > meta.updatedAtMs) meta.updatedAtMs = ts;
  }

  if (obj.type === 'SYSTEM_MESSAGE') {
    const content = typeof obj.content === 'string' ? obj.content : '';
    if (!meta.workspace && content) {
      const ws = extractWorkspaceName(content);
      if (ws) meta.workspace = ws;
    }
    // 捕获子智能体完成回传消息：[Message] ... sender=<childConvId>
    const senderRe = /sender=([a-zA-Z0-9_-]{8,80})\b/g;
    let sm;
    while ((sm = senderRe.exec(content)) !== null) {
      const sid = sm[1];
      if (meta.subagentsById[sid]) {
        meta.subagentsById[sid].completedBySystemMsg = true;
      }
    }
    return;
  }

  if (obj.type === 'USER_INPUT') {
    meta.promptCount++;
    const content = typeof obj.content === 'string' ? obj.content : '';
    const cleanedUser = extractCleanUserText(content);
    if (!meta.title && cleanedUser) {
      meta.title = cleanTitle(cleanedUser, 54);
    }
    if (meta.promptCount === 1 && !meta.inferredParentId && content) {
      const pid = detectContinuationParentId(content, meta.convId);
      if (pid) meta.inferredParentId = pid;
    }
    if (!meta.workspace && content) {
      const ws = extractWorkspaceName(content);
      if (ws) meta.workspace = ws;
    }
    meta.pendingSubagentCalls = [];
    meta.pendingCreateConvCall = false;
    meta.lastHasPendingTool = false;
    return;
  }

  if (obj.type === 'PLANNER_RESPONSE') {
    if (typeof obj.model === 'string' && obj.model) meta.latestModel = obj.model;
    const calls = Array.isArray(obj.tool_calls) ? obj.tool_calls : [];
    meta.lastHasPendingTool = calls.length > 0;
    meta.pendingSubagentCalls = [];
    meta.pendingCreateConvCall = false;
    for (const tc of calls) {
      if (!tc || typeof tc !== 'object') continue;
      if (tc.name === 'invoke_subagent') {
        const args = tc.args && typeof tc.args === 'object' ? tc.args : {};
        meta.pendingSubagentCalls.push({
          role: unquoteVal(args.Role || args.role || ''),
          typeName: unquoteVal(args.TypeName || args.typeName || 'subagent'),
          createdAtMs: ts || Date.now(),
        });
      } else if (tc.args && typeof tc.args === 'object') {
        const cmdStr = String(tc.args.CommandLine || tc.args.command || '');
        if (cmdStr.includes('CreateConversation')) {
          meta.pendingCreateConvCall = true;
        }
        if (!meta.workspace) {
          const pArg = unquoteVal(tc.args.Path || tc.args.path || tc.args.Cwd || tc.args.cwd || '');
          if (pArg && !/\.gemini[\\/]antigravity/i.test(pArg) && /^[A-Za-z]:[\\/]|^\//.test(pArg)) {
            const norm = pArg.replace(/\//g, '\\');
            const dirPart = /\.[A-Za-z0-9]{1,10}$/.test(norm) ? path.win32.dirname(norm) : norm;
            const base = path.win32.basename(dirPart);
            if (base && !/^(src|dist|tests|docs|scripts|installer)$/i.test(base)) {
              meta.workspace = base;
            }
          }
        }
      }
    }
    return;
  }

  if (obj.type === 'GENERIC') {
    meta.toolSteps++;
    const content = typeof obj.content === 'string' ? obj.content : '';
    if (content && content.includes('Created the following subagent')) {
      const idMatch = content.match(/"conversationId"\s*:\s*"([a-zA-Z0-9_-]{8,80})"/);
      if (idMatch && idMatch[1]) {
        const childConvId = idMatch[1];
        const queued = meta.pendingSubagentCalls.length > 0 ? meta.pendingSubagentCalls.shift() : null;
        const prev = meta.subagentsById[childConvId];
        meta.subagentsById[childConvId] = {
          childConvId,
          role: (queued && queued.role) || (prev && prev.role) || 'Subagent',
          typeName: (queued && queued.typeName) || (prev && prev.typeName) || 'self',
          createdAtMs: (queued && queued.createdAtMs) || ts || Date.now(),
          completedBySystemMsg: Boolean(prev && prev.completedBySystemMsg),
        };
      }
      return;
    }
    if (meta.pendingCreateConvCall && content && content.includes('"conversation"')) {
      const m = content.match(/"conversation"\s*:\s*\{\s*"id"\s*:\s*"([a-zA-Z0-9_-]{8,80})"/);
      if (m && m[1] && m[1] !== meta.convId) {
        meta.spawnedSessionsById[m[1]] = {
          childConvId: m[1],
          createdAtMs: ts || Date.now(),
        };
        meta.pendingCreateConvCall = false;
      }
    }
  }
}

function readTranscriptMetaIncremental(convId, filePath) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch (_) {
    transcriptMetaCache.delete(filePath);
    return null;
  }

  const cached = transcriptMetaCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return cached.meta;
  }

  let meta;
  let parsedOffset = 0;
  if (cached && stat.size >= cached.parsedOffset) {
    meta = cached.meta;
    parsedOffset = cached.parsedOffset;
  } else {
    meta = createEmptyMeta(convId);
    parsedOffset = 0;
  }

  const deltaBytes = stat.size - parsedOffset;
  if (deltaBytes > 0) {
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
              ingestMetaEvent(meta, JSON.parse(line));
            } catch (_) {}
          }
          parsedOffset += lastNl + 1;
          carryBuf = lastNl + 1 < combined.length
            ? Buffer.from(combined.subarray(lastNl + 1))
            : Buffer.alloc(0);
        } else {
          if (combined.length > 4 * 1024 * 1024) {
            parsedOffset = readPos;
            carryBuf = Buffer.alloc(0);
          } else {
            carryBuf = Buffer.from(combined);
          }
        }
      }
    } catch (_) {
      return cached ? cached.meta : null;
    } finally {
      if (fd >= 0) {
        try { fs.closeSync(fd); } catch (_) {}
      }
    }

    if (carryBuf.length > 0) {
      const tailStr = carryBuf.toString('utf8').trim();
      if (tailStr && tailStr[0] === '{') {
        try {
          ingestMetaEvent(meta, JSON.parse(tailStr));
          parsedOffset = stat.size;
        } catch (_) {}
      }
    }
  }

  if (!meta.updatedAtMs || stat.mtimeMs > meta.updatedAtMs) {
    meta.updatedAtMs = stat.mtimeMs;
  }
  if (!meta.createdAtMs) meta.createdAtMs = stat.birthtimeMs || stat.mtimeMs;
  if (!meta.title) meta.title = convId;

  transcriptMetaCache.set(filePath, {
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    parsedOffset,
    meta,
  });
  return meta;
}

function loadTreeStore(treePath) {
  const fallback = {
    version: TREE_SCHEMA_VERSION,
    manualParents: Object.create(null),
    unparentedIds: [],
    collapsedIds: [],
    expandedSubagentIds: [],
    aliases: Object.create(null),
  };
  try {
    if (!treePath || !fs.existsSync(treePath)) return fallback;
    const raw = JSON.parse(fs.readFileSync(treePath, 'utf8'));
    if (!raw || typeof raw !== 'object') return fallback;
    const manualParents = Object.create(null);
    if (raw.manualParents && typeof raw.manualParents === 'object') {
      for (const [k, v] of Object.entries(raw.manualParents)) {
        if (SAFE_CONV_ID_RE.test(k) && typeof v === 'string' && SAFE_CONV_ID_RE.test(v) && k !== v) {
          manualParents[k] = v;
        }
      }
    }
    const aliases = Object.create(null);
    if (raw.aliases && typeof raw.aliases === 'object') {
      for (const [k, v] of Object.entries(raw.aliases)) {
        if (SAFE_CONV_ID_RE.test(k) && typeof v === 'string' && v.trim()) {
          aliases[k] = v.trim().slice(0, 64);
        }
      }
    }
    const sanitizeIdArr = (arr) => (
      Array.isArray(arr)
        ? Array.from(new Set(arr.filter((id) => typeof id === 'string' && SAFE_CONV_ID_RE.test(id))))
        : []
    );
    const isCurrentSchema = Number(raw.version) >= TREE_SCHEMA_VERSION;
    return {
      version: TREE_SCHEMA_VERSION,
      manualParents,
      unparentedIds: sanitizeIdArr(raw.unparentedIds),
      // v1 旧数据中 collapsedIds 混装了折叠子智能体的记录，升级 v2 后重置为空以保证父子会话默认展开
      collapsedIds: isCurrentSchema ? sanitizeIdArr(raw.collapsedIds) : [],
      expandedSubagentIds: isCurrentSchema ? sanitizeIdArr(raw.expandedSubagentIds) : [],
      aliases,
    };
  } catch (_) {
    return fallback;
  }
}

function saveTreeStore(treePath, store) {
  fs.mkdirSync(path.dirname(treePath), { recursive: true });
  const payload = {
    version: TREE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    manualParents: { ...store.manualParents },
    unparentedIds: (store.unparentedIds || []).slice(),
    collapsedIds: store.collapsedIds.slice(),
    expandedSubagentIds: (store.expandedSubagentIds || []).slice(),
    aliases: { ...store.aliases },
  };
  fs.writeFileSync(treePath, JSON.stringify(payload, null, 2), 'utf8');
}

function computeAncestorChain(startParentId, parentMap, maxSteps = 16) {
  const chain = [];
  const seen = new Set();
  let cur = startParentId;
  while (cur && !seen.has(cur) && chain.length < maxSteps) {
    seen.add(cur);
    chain.push(cur);
    cur = parentMap[cur] || '';
  }
  return chain;
}

function computeSubtreeHeight(rootId, parentMap, maxSteps = 16) {
  const childrenByParent = new Map();
  for (const [childId, pid] of Object.entries(parentMap)) {
    if (!pid) continue;
    let arr = childrenByParent.get(pid);
    if (!arr) {
      arr = [];
      childrenByParent.set(pid, arr);
    }
    arr.push(childId);
  }
  const dfs = (id, depth, visited) => {
    if (depth >= maxSteps || visited.has(id)) return 0;
    visited.add(id);
    const kids = childrenByParent.get(id) || [];
    let best = 0;
    for (const k of kids) {
      best = Math.max(best, 1 + dfs(k, depth + 1, visited));
    }
    visited.delete(id);
    return best;
  };
  return dfs(rootId, 0, new Set());
}

/**
 * 构建完整多级父子会话树数据（合并自动发现的 Subagent 父子链与手动多级嵌套关系）。
 */
export function getSessionTree({ activeConvId = '', brainDir, treePath } = {}) {
  const targetBrainDir = brainDir || getDefaultBrainDir();
  const targetTreePath = treePath || getDefaultSessionTreePath();
  const store = loadTreeStore(targetTreePath);
  const nowMs = Date.now();

  const metaById = new Map();
  const subagentParentMap = Object.create(null);
  const subagentInfoByChild = Object.create(null);
  const spawnedSessionParentMap = Object.create(null);
  const annotationsDir = targetBrainDir ? path.join(path.dirname(targetBrainDir), 'annotations') : '';
  const hasAnnotationsDir = Boolean(annotationsDir && fs.existsSync(annotationsDir));
  const conversationsDir = targetBrainDir ? path.join(path.dirname(targetBrainDir), 'conversations') : '';
  const hasConversationsDir = Boolean(conversationsDir && fs.existsSync(conversationsDir));
  const extraFreshConvIds = new Set();

  if (targetBrainDir && fs.existsSync(targetBrainDir)) {
    let subdirs = [];
    try {
      subdirs = fs.readdirSync(targetBrainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
    } catch (_) {
      subdirs = [];
    }

    for (const dir of subdirs) {
      const convId = dir.name;
      if (!SAFE_CONV_ID_RE.test(convId)) continue;
      const tPath = path.join(targetBrainDir, convId, '.system_generated', 'logs', 'transcript.jsonl');
      if (!fs.existsSync(tPath)) continue;
      const meta = readTranscriptMetaIncremental(convId, tPath);
      if (!meta) continue;
      metaById.set(convId, meta);

      // 补充扫描 .system_generated/subagents/*.json，避免长会话压缩截断遗漏子智能体角色
      const subDir = path.join(targetBrainDir, convId, '.system_generated', 'subagents');
      if (fs.existsSync(subDir)) {
        try {
          const sFiles = fs.readdirSync(subDir).filter((f) => f.endsWith('.json'));
          for (const sf of sFiles) {
            try {
              const sObj = JSON.parse(fs.readFileSync(path.join(subDir, sf), 'utf8'));
              const sid = String(sObj?.conversationId || sf.replace(/\.json$/i, '')).trim();
              if (sid && SAFE_CONV_ID_RE.test(sid) && sid !== convId && !meta.subagentsById[sid]) {
                meta.subagentsById[sid] = {
                  childConvId: sid,
                  role: String(sObj?.subagentDescriptor?.role || 'Subagent').trim(),
                  typeName: String(sObj?.subagentDescriptor?.typeName || 'self').trim(),
                  createdAtMs: meta.createdAtMs || 0,
                  completedBySystemMsg: false,
                };
              }
            } catch (_) {}
          }
        } catch (_) {}
      }
    }

    for (const [parentId, meta] of metaById.entries()) {
      for (const [childId, info] of Object.entries(meta.subagentsById)) {
        if (childId === parentId) continue;
        subagentParentMap[childId] = parentId;
        subagentInfoByChild[childId] = {
          parentId,
          role: info.role || 'Subagent',
          typeName: info.typeName || 'self',
          createdAtMs: info.createdAtMs || 0,
          completedBySystemMsg: Boolean(info.completedBySystemMsg),
        };
      }
      // 1. 父会话通过 CreateConversation 创建的子会话
      for (const childId of Object.keys(meta.spawnedSessionsById || {})) {
        if (childId !== parentId && !subagentParentMap[childId]) {
          spawnedSessionParentMap[childId] = parentId;
        }
      }
    }

    // 2. 子会话首轮提问显式承接/Handoff 引用的前序父会话
    for (const [childId, meta] of metaById.entries()) {
      if (subagentParentMap[childId] || spawnedSessionParentMap[childId]) continue;
      const refPid = meta.inferredParentId;
      if (refPid && refPid !== childId && metaById.has(refPid) && !subagentParentMap[refPid]) {
        spawnedSessionParentMap[childId] = refPid;
      }
    }
  }

  // 3. 兜底刚创建但尚未写入 transcript.jsonl 的新会话（要求本地存在对应 brain 目录或 conversations/*.db，避免已删除残留变成幽灵节点）
  if (hasAnnotationsDir) {
    try {
      const annFiles = fs.readdirSync(annotationsDir).filter((f) => f.endsWith('.pbtxt'));
      for (const f of annFiles) {
        const cid = f.slice(0, -6);
        if (!SAFE_CONV_ID_RE.test(cid) || metaById.has(cid)) continue;
        const hasBrainDir = Boolean(targetBrainDir && fs.existsSync(path.join(targetBrainDir, cid)));
        const hasConvDb = Boolean(hasConversationsDir && fs.existsSync(path.join(conversationsDir, `${cid}.db`)));
        if (hasBrainDir || hasConvDb) {
          extraFreshConvIds.add(cid);
        }
      }
    } catch (_) {}
  }
  const safeActiveConvId = (typeof activeConvId === 'string' && SAFE_CONV_ID_RE.test(activeConvId.trim()))
    ? activeConvId.trim()
    : '';
  if (safeActiveConvId && !metaById.has(safeActiveConvId) && !subagentParentMap[safeActiveConvId]) {
    extraFreshConvIds.add(safeActiveConvId);
  }

  // 合并有效父节点（manualParents > 自动发现的子会话父节点 > 自动 subagent 父节点，并确保无环与深度 <= 4）
  const unparentedSet = new Set(store.unparentedIds || []);
  const effectiveParentMap = Object.create(null);
  const allConvIds = new Set([
    ...metaById.keys(),
    ...extraFreshConvIds,
    ...Object.keys(subagentParentMap),
    ...Object.keys(spawnedSessionParentMap),
    ...Object.keys(store.manualParents),
  ]);

  for (const cid of allConvIds) {
    const manualPid = store.manualParents[cid];
    const spawnedPid = !unparentedSet.has(cid) ? spawnedSessionParentMap[cid] : '';
    const autoSubPid = subagentParentMap[cid];
    const candidate = manualPid || spawnedPid || autoSubPid || '';
    if (!candidate || candidate === cid || !allConvIds.has(candidate)) continue;
    effectiveParentMap[cid] = candidate;
  }

  // 防环与最大 4 级深度清洗
  for (const cid of Object.keys(effectiveParentMap)) {
    const chain = computeAncestorChain(effectiveParentMap[cid], effectiveParentMap, MAX_NESTING_DEPTH + 6);
    if (chain.includes(cid) || chain.length + 1 > MAX_NESTING_DEPTH) {
      delete effectiveParentMap[cid];
    }
  }

  const nodes = [];
  let totalSubagents = 0;
  let totalChildSessions = 0;

  for (const cid of allConvIds) {
    const meta = metaById.get(cid);
    const subInfo = subagentInfoByChild[cid] || null;
    const isSubagent = Boolean(subInfo);
    if (isSubagent) totalSubagents++;

    const ann = (!isSubagent && hasAnnotationsDir) ? readAnnotationMeta(annotationsDir, cid) : null;

    let status = 'idle';
    if (isSubagent) {
      if (subInfo.completedBySystemMsg) {
        status = 'completed';
      } else if (meta) {
        const ageMs = Math.max(0, nowMs - (meta.updatedAtMs || 0));
        status = (ageMs < RUNNING_IDLE_THRESHOLD_MS || meta.lastHasPendingTool) ? 'running' : 'completed';
      } else {
        const ageMs = Math.max(0, nowMs - (subInfo.createdAtMs || 0));
        status = ageMs < RUNNING_IDLE_THRESHOLD_MS ? 'running' : 'completed';
      }
    }

    const parentId = effectiveParentMap[cid] || '';
    const isChildSession = Boolean(parentId && !isSubagent);
    if (isChildSession) totalChildSessions++;

    const updatedAtMs = (meta && meta.updatedAtMs)
      || (subInfo && subInfo.createdAtMs)
      || (ann && ann.mtimeMs)
      || (safeActiveConvId && cid === safeActiveConvId ? nowMs : 0);
    const autoTitle = isSubagent
      ? (subInfo.role || (meta && meta.title) || cid)
      : ((ann && ann.title) || (meta && meta.title) || (safeActiveConvId && cid === safeActiveConvId ? '新对话' : cid));

    nodes.push({
      convId: cid,
      parentId,
      isManualParent: Boolean(store.manualParents[cid]),
      isAutoSpawnedSession: Boolean(!store.manualParents[cid] && spawnedSessionParentMap[cid] && parentId === spawnedSessionParentMap[cid]),
      isChildSession,
      isSubagent,
      pinned: Boolean(ann && ann.pinned),
      archived: Boolean(ann && ann.archived),
      role: subInfo ? subInfo.role : '',
      typeName: subInfo ? subInfo.typeName : '',
      status,
      title: store.aliases[cid] || autoTitle,
      rawTitle: autoTitle,
      alias: store.aliases[cid] || '',
      workspace: (meta && meta.workspace) || '',
      promptCount: (meta && meta.promptCount) || 0,
      toolSteps: (meta && meta.toolSteps) || 0,
      updatedAtMs,
      updatedAt: updatedAtMs > 0 ? new Date(updatedAtMs).toISOString() : '',
      isActive: Boolean(activeConvId && cid === activeConvId),
    });
  }

  nodes.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));

  return {
    ok: true,
    nodes,
    manualParents: { ...store.manualParents },
    unparentedIds: (store.unparentedIds || []).slice(),
    collapsedIds: store.collapsedIds.slice(),
    expandedSubagentIds: (store.expandedSubagentIds || []).slice(),
    aliases: { ...store.aliases },
    subagentParentMap: { ...subagentParentMap },
    spawnedSessionParentMap: { ...spawnedSessionParentMap },
    totalSessions: nodes.length,
    totalChildSessions,
    totalSubagents,
  };
}

function collectAutoParentMap(brainDir, unparentedIds = []) {
  const autoMap = Object.create(null);
  if (!brainDir || !fs.existsSync(brainDir)) return autoMap;
  const unparentedSet = new Set(unparentedIds || []);
  const metaById = new Map();
  const subagentParentMap = Object.create(null);
  let subdirs = [];
  try {
    subdirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch (_) {
    return autoMap;
  }
  for (const dir of subdirs) {
    const cid = dir.name;
    if (!SAFE_CONV_ID_RE.test(cid)) continue;
    const tPath = path.join(brainDir, cid, '.system_generated', 'logs', 'transcript.jsonl');
    if (!fs.existsSync(tPath)) continue;
    const meta = readTranscriptMetaIncremental(cid, tPath);
    if (meta) metaById.set(cid, meta);
  }
  for (const [pid, meta] of metaById.entries()) {
    for (const childId of Object.keys(meta.subagentsById || {})) {
      if (childId !== pid) {
        subagentParentMap[childId] = pid;
        autoMap[childId] = pid;
      }
    }
    for (const childId of Object.keys(meta.spawnedSessionsById || {})) {
      if (childId !== pid && !subagentParentMap[childId] && !unparentedSet.has(childId)) {
        autoMap[childId] = pid;
      }
    }
  }
  for (const [childId, meta] of metaById.entries()) {
    if (autoMap[childId]) continue;
    const refPid = meta.inferredParentId;
    if (refPid && refPid !== childId && metaById.has(refPid) && !subagentParentMap[refPid] && !unparentedSet.has(childId)) {
      autoMap[childId] = refPid;
    }
  }
  return autoMap;
}

/**
 * 更新用户手动多级会话嵌套、折叠状态或本地别名（内置环检测与最大 4 级深度校验）。
 */
export function updateSessionTree({
  op = '',
  convId = '',
  parentId = '',
  alias = '',
  brainDir,
  treePath,
} = {}) {
  const targetTreePath = treePath || getDefaultSessionTreePath();
  const store = loadTreeStore(targetTreePath);
  const normalizedOp = String(op || '').trim().toLowerCase();
  const safeConvId = String(convId || '').trim();

  if (!SAFE_CONV_ID_RE.test(safeConvId)) {
    return {
      ok: false,
      error: '无效的会话 ID',
      manualParents: { ...store.manualParents },
      collapsedIds: store.collapsedIds.slice(),
      aliases: { ...store.aliases },
    };
  }

  if (normalizedOp === 'set-parent') {
    const safeParentId = String(parentId || '').trim();
    if (!SAFE_CONV_ID_RE.test(safeParentId)) {
      return {
        ok: false,
        error: '无效的目标父会话 ID',
        manualParents: { ...store.manualParents },
        collapsedIds: store.collapsedIds.slice(),
        aliases: { ...store.aliases },
      };
    }
    if (safeConvId === safeParentId) {
      return {
        ok: false,
        error: '不能将会话设为自身的子会话',
        manualParents: { ...store.manualParents },
        collapsedIds: store.collapsedIds.slice(),
        aliases: { ...store.aliases },
      };
    }
    // 合并自动发现的父子映射后执行防环与最大 4 级深度校验，避免混合自动+手动树成环或超深
    const resolvedBrainDir = brainDir
      || (targetTreePath === getDefaultSessionTreePath()
        ? getDefaultBrainDir()
        : path.join(path.dirname(targetTreePath), 'brain'));
    const autoParents = collectAutoParentMap(resolvedBrainDir, store.unparentedIds);
    const mergedBefore = Object.assign(Object.create(null), autoParents, store.manualParents);
    delete mergedBefore[safeConvId];

    // 防环检查：目标父会话的祖先链中不能包含当前会话
    const ancestors = computeAncestorChain(safeParentId, mergedBefore, 20);
    if (ancestors.includes(safeConvId)) {
      return {
        ok: false,
        error: '检测到循环嵌套：不能将父会话挂到其自身子孙节点之下',
        manualParents: { ...store.manualParents },
        collapsedIds: store.collapsedIds.slice(),
        aliases: { ...store.aliases },
      };
    }
    // 最大深度校验（根节点为第 1 级，允许最多 4 级）
    const nextParentMap = Object.assign(Object.create(null), mergedBefore, { [safeConvId]: safeParentId });
    const newDepth = ancestors.length + 1; // safeConvId 的层级（父节点深度为 ancestors.length）
    const childSubtreeH = computeSubtreeHeight(safeConvId, nextParentMap, 10);
    if (newDepth + childSubtreeH > MAX_NESTING_DEPTH) {
      return {
        ok: false,
        error: `嵌套层级超出上限（最多支持 ${MAX_NESTING_DEPTH} 级）`,
        manualParents: { ...store.manualParents },
        collapsedIds: store.collapsedIds.slice(),
        aliases: { ...store.aliases },
      };
    }

    store.manualParents[safeConvId] = safeParentId;
    store.unparentedIds = (store.unparentedIds || []).filter((id) => id !== safeConvId);
    // 确保目标父节点处于展开态，方便用户立刻看到挂接效果
    store.collapsedIds = store.collapsedIds.filter((id) => id !== safeParentId);
    try {
      saveTreeStore(targetTreePath, store);
    } catch (err) {
      return { ok: false, error: `保存会话树失败: ${err?.message || String(err)}` };
    }
    return {
      ok: true,
      manualParents: { ...store.manualParents },
      unparentedIds: store.unparentedIds.slice(),
      collapsedIds: store.collapsedIds.slice(),
      expandedSubagentIds: (store.expandedSubagentIds || []).slice(),
      aliases: { ...store.aliases },
    };
  }

  if (normalizedOp === 'unparent') {
    delete store.manualParents[safeConvId];
    if (!store.unparentedIds.includes(safeConvId)) {
      store.unparentedIds.push(safeConvId);
    }
    try {
      saveTreeStore(targetTreePath, store);
    } catch (err) {
      return { ok: false, error: `保存会话树失败: ${err?.message || String(err)}` };
    }
    return {
      ok: true,
      manualParents: { ...store.manualParents },
      unparentedIds: store.unparentedIds.slice(),
      collapsedIds: store.collapsedIds.slice(),
      expandedSubagentIds: (store.expandedSubagentIds || []).slice(),
      aliases: { ...store.aliases },
    };
  }

  if (normalizedOp === 'toggle-collapse') {
    if (store.collapsedIds.includes(safeConvId)) {
      store.collapsedIds = store.collapsedIds.filter((id) => id !== safeConvId);
    } else {
      store.collapsedIds.push(safeConvId);
    }
    try {
      saveTreeStore(targetTreePath, store);
    } catch (err) {
      return { ok: false, error: `保存折叠状态失败: ${err?.message || String(err)}` };
    }
    return {
      ok: true,
      collapsed: store.collapsedIds.includes(safeConvId),
      manualParents: { ...store.manualParents },
      unparentedIds: (store.unparentedIds || []).slice(),
      collapsedIds: store.collapsedIds.slice(),
      expandedSubagentIds: (store.expandedSubagentIds || []).slice(),
      aliases: { ...store.aliases },
    };
  }

  if (normalizedOp === 'toggle-subagents') {
    const curArr = store.expandedSubagentIds || [];
    if (curArr.includes(safeConvId)) {
      store.expandedSubagentIds = curArr.filter((id) => id !== safeConvId);
    } else {
      store.expandedSubagentIds = [...curArr, safeConvId];
    }
    try {
      saveTreeStore(targetTreePath, store);
    } catch (err) {
      return { ok: false, error: `保存子智能体折叠状态失败: ${err?.message || String(err)}` };
    }
    return {
      ok: true,
      expandedSubagents: store.expandedSubagentIds.includes(safeConvId),
      manualParents: { ...store.manualParents },
      unparentedIds: (store.unparentedIds || []).slice(),
      collapsedIds: store.collapsedIds.slice(),
      expandedSubagentIds: store.expandedSubagentIds.slice(),
      aliases: { ...store.aliases },
    };
  }

  if (normalizedOp === 'set-alias') {
    const clean = String(alias || '').trim().slice(0, 64);
    if (clean) store.aliases[safeConvId] = clean;
    else delete store.aliases[safeConvId];
    try {
      saveTreeStore(targetTreePath, store);
    } catch (err) {
      return { ok: false, error: `保存别名失败: ${err?.message || String(err)}` };
    }
    return {
      ok: true,
      manualParents: { ...store.manualParents },
      collapsedIds: store.collapsedIds.slice(),
      aliases: { ...store.aliases },
    };
  }

  return {
    ok: false,
    error: `不支持的会话树操作: ${op}`,
    manualParents: { ...store.manualParents },
    collapsedIds: store.collapsedIds.slice(),
    aliases: { ...store.aliases },
  };
}

/**
 * 只读读取指定子会话的近期轨迹动态，供右侧「子会话分屏追踪抽屉」实时浏览。
 */
export function readSubsessionFeed({ conversationId = '', limit = 36, brainDir } = {}) {
  const safeId = String(conversationId || '').trim();
  if (!SAFE_CONV_ID_RE.test(safeId)) {
    return { ok: false, error: '无效的子会话 ID' };
  }
  const targetBrainDir = brainDir || getDefaultBrainDir();
  const filePath = path.join(targetBrainDir, safeId, '.system_generated', 'logs', 'transcript.jsonl');
  if (!fs.existsSync(filePath)) {
    return { ok: false, error: '未找到该子会话的本地轨迹文件' };
  }

  let stat;
  let raw = '';
  try {
    stat = fs.statSync(filePath);
    raw = fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    return { ok: false, error: `读取子会话轨迹失败: ${err?.message || String(err)}` };
  }

  const safeLimit = Math.min(100, Math.max(5, Number(limit) || 36));
  const lines = raw.split(/\r?\n/);
  const items = [];
  let model = '';
  let totalTurns = 0;
  let totalToolSteps = 0;
  let lastHasPendingTool = false;
  let updatedAtMs = stat.mtimeMs;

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
    const tsMs = tsStr ? Date.parse(tsStr) : 0;
    if (tsMs > updatedAtMs) updatedAtMs = tsMs;

    if (obj.type === 'SYSTEM_MESSAGE' && i === 0) {
      const rawSys = typeof obj.content === 'string' ? obj.content : '';
      const msgMatch = rawSys.match(/content=([\s\S]+?)(?:<\/SYSTEM_MESSAGE>|$)/i);
      if (msgMatch && msgMatch[1]) {
        const brief = msgMatch[1].trim();
        if (brief && !/^\[Notice\]/i.test(brief)) {
          totalTurns++;
          items.push({
            kind: 'user',
            ts: tsStr,
            label: '委派任务指令',
            text: brief.length > 1600 ? (brief.slice(0, 1600) + '…') : brief,
          });
        }
      }
    } else if (obj.type === 'USER_INPUT') {
      totalTurns++;
      lastHasPendingTool = false;
      const content = extractCleanUserText(typeof obj.content === 'string' ? obj.content : '');
      if (content) {
        items.push({
          kind: 'user',
          ts: tsStr,
          label: '任务指令',
          text: content.length > 1600 ? (content.slice(0, 1600) + '…') : content,
        });
      }
    } else if (obj.type === 'PLANNER_RESPONSE') {
      if (typeof obj.model === 'string' && obj.model) model = obj.model;
      const calls = Array.isArray(obj.tool_calls) ? obj.tool_calls : [];
      lastHasPendingTool = calls.length > 0;
      const content = typeof obj.content === 'string' ? obj.content.trim() : '';
      const thinking = typeof obj.thinking === 'string' ? obj.thinking.trim() : '';
      if (calls.length > 0) {
        const callSummaries = calls.map((tc) => {
          const name = String(tc?.name || 'tool');
          const args = tc?.args && typeof tc.args === 'object' ? tc.args : {};
          const primary = unquoteVal(args.Path || args.path || args.CommandLine || args.Role || args.query || '');
          return primary ? `${name}(${cleanTitle(primary, 64)})` : name;
        });
        items.push({
          kind: 'tool',
          ts: tsStr,
          label: `工具调用 (${calls.length})`,
          text: callSummaries.join(' · '),
        });
      }
      if (content) {
        items.push({
          kind: 'assistant',
          ts: tsStr,
          label: '回复输出',
          text: content.length > 2400 ? (content.slice(0, 2400) + '…') : content,
        });
      } else if (thinking && calls.length === 0) {
        items.push({
          kind: 'thinking',
          ts: tsStr,
          label: '思考摘要',
          text: cleanTitle(thinking, 320),
        });
      }
    } else if (obj.type === 'GENERIC') {
      totalToolSteps++;
    }
  }

  const ageMs = Math.max(0, Date.now() - updatedAtMs);
  const status = (ageMs < RUNNING_IDLE_THRESHOLD_MS && lastHasPendingTool) ? 'running' : 'completed';

  return {
    ok: true,
    conversationId: safeId,
    model,
    status,
    totalTurns,
    totalToolSteps,
    updatedAt: new Date(updatedAtMs).toISOString(),
    turns: items.slice(-safeLimit),
  };
}
