/**
 * 工作区只读 Git 状态/Diff 审查与零污染悬空快照管理（零外部依赖，纯内置模块）
 *
 * 安全与零污染设计：
 * 1. 所有 Git 子进程调用严格使用 spawnSync('git', args, { shell: false }) 参数数组与 `--` 分隔符，杜绝命令注入；
 * 2. 所有文件路径均规范化并校验严格落在 repoRoot 目录内部，杜绝 `..` 路径穿越；
 * 3. 快照机制使用 `git stash create` 创建悬空对象，绝不改动工作区、暂存区、`git stash list` 或 `git log`；
 * 4. 任何回退操作前强制生成自动保险快照（isAutoBackup: true），支持一键撤销本次回退。
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { getDefaultSuiteDataDir } from './search-indexer.mjs';

const GIT_TIMEOUT_MS = 3000;
const GIT_RESTORE_TIMEOUT_MS = 4000;
const MAX_PATCH_BYTES = 512 * 1024;
const MAX_UNTRACKED_LINES = 200;
const MAX_SNAPSHOTS_PER_REPO = 20;
const VALID_SHA_RE = /^[0-9a-f]{7,40}$/i;

export function getDefaultSnapshotsDir() {
  return path.join(getDefaultSuiteDataDir(), 'snapshots');
}

function runGit(args, cwd, timeoutMs = GIT_TIMEOUT_MS) {
  const res = spawnSync('git', args, {
    cwd,
    shell: false,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 4 * 1024 * 1024,
    windowsHide: true,
  });
  return {
    ok: !res.error && res.status === 0,
    status: res.status,
    stdout: typeof res.stdout === 'string' ? res.stdout : '',
    stderr: typeof res.stderr === 'string' ? res.stderr : '',
    error: res.error || null,
  };
}

function resolveRepoRoot(cwd) {
  if (typeof cwd !== 'string' || !cwd.trim()) return '';
  let resolvedDir;
  try {
    resolvedDir = path.resolve(cwd.trim());
    if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
      return '';
    }
  } catch (_) {
    return '';
  }

  const top = runGit(['rev-parse', '--show-toplevel'], resolvedDir);
  if (!top.ok) return '';
  const root = top.stdout.trim();
  if (!root) return '';
  try {
    return path.resolve(root);
  } catch (_) {
    return root;
  }
}

function getCurrentBranch(repoRoot) {
  const sym = runGit(['symbolic-ref', '--short', 'HEAD'], repoRoot);
  if (sym.ok && sym.stdout.trim()) return sym.stdout.trim();
  const shortHead = runGit(['rev-parse', '--short', 'HEAD'], repoRoot);
  if (shortHead.ok && shortHead.stdout.trim()) return `HEAD@${shortHead.stdout.trim()}`;
  return 'HEAD';
}

function sanitizeRepoRelativeFile(repoRoot, fileInput) {
  if (typeof fileInput !== 'string') return null;
  const raw = fileInput.trim();
  if (!raw || raw.includes('\0')) return null;

  const abs = path.resolve(repoRoot, raw);
  const rel = path.relative(repoRoot, abs);
  if (!rel || rel === '.' || rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }

  if (process.platform === 'win32') {
    const rootLower = repoRoot.toLowerCase();
    const absLower = abs.toLowerCase();
    const prefix = rootLower.endsWith(path.sep) ? rootLower : rootLower + path.sep;
    if (!absLower.startsWith(prefix)) return null;
  }

  const relPosix = rel.split(path.sep).join('/');
  if (relPosix.startsWith('-')) return null;
  return { abs, relPosix };
}

function unquoteGitPath(rawPath) {
  let p = String(rawPath || '').trim();
  if (p.startsWith('"') && p.endsWith('"')) {
    try {
      p = JSON.parse(p);
    } catch (_) {
      p = p.slice(1, -1);
    }
  }
  return p.replace(/\\/g, '/');
}

function normalizeNumstatPath(rawPath) {
  const clean = unquoteGitPath(rawPath);
  // 处理 rename 格式，例如 "src/{old.js => new.js}" 或 "old.js => new.js"
  if (clean.includes(' => ')) {
    const braceMatch = clean.match(/^(.*)\{[^}]* => ([^}]*)\}(.*)$/);
    if (braceMatch) {
      return `${braceMatch[1]}${braceMatch[2]}${braceMatch[3]}`.replace(/\/+/g, '/');
    }
    const parts = clean.split(' => ');
    return parts[parts.length - 1].trim();
  }
  return clean;
}

function parseNumstatOutput(stdout, statMap) {
  const lines = String(stdout || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const parts = line.split('\t');
    if (parts.length < 3) continue;
    const add = parts[0] === '-' ? 0 : (parseInt(parts[0], 10) || 0);
    const del = parts[1] === '-' ? 0 : (parseInt(parts[1], 10) || 0);
    const filePath = normalizeNumstatPath(parts.slice(2).join('\t'));
    if (!filePath) continue;
    const prev = statMap.get(filePath) || { additions: 0, deletions: 0 };
    prev.additions += add;
    prev.deletions += del;
    statMap.set(filePath, prev);
  }
}

function countSmallUntrackedLines(absPath) {
  try {
    const st = fs.statSync(absPath);
    if (!st.isFile() || st.size === 0 || st.size > MAX_PATCH_BYTES) return 0;
    const buf = fs.readFileSync(absPath);
    // 检测前 4KB 是否包含 NUL 字节，跳过二进制文件
    const probeLen = Math.min(buf.length, 4096);
    for (let i = 0; i < probeLen; i++) {
      if (buf[i] === 0) return 0;
    }
    const text = buf.toString('utf8');
    if (!text) return 0;
    const lines = text.split(/\r?\n/);
    return lines[lines.length - 1] === '' ? Math.max(0, lines.length - 1) : lines.length;
  } catch (_) {
    return 0;
  }
}

function buildUntrackedDiffView(absPath, relPosix) {
  try {
    const st = fs.statSync(absPath);
    if (!st.isFile()) {
      return { patch: '', truncated: false };
    }
    const readSize = Math.min(st.size, MAX_PATCH_BYTES);
    const buf = Buffer.allocUnsafe(readSize);
    const fd = fs.openSync(absPath, 'r');
    let actualRead = 0;
    try {
      actualRead = fs.readSync(fd, buf, 0, readSize, 0);
    } finally {
      try { fs.closeSync(fd); } catch (_) {}
    }
    const slice = buf.subarray(0, actualRead);
    const probeLen = Math.min(slice.length, 4096);
    for (let i = 0; i < probeLen; i++) {
      if (slice[i] === 0) {
        return {
          patch: `--- /dev/null\n+++ b/${relPosix}\n@@ -0,0 +0,0 @@\n[Binary file (${st.size} bytes)]`,
          truncated: false,
        };
      }
    }

    const text = slice.toString('utf8');
    const allLines = text.split(/\r?\n/);
    if (allLines.length > 0 && allLines[allLines.length - 1] === '') {
      allLines.pop();
    }
    const shown = allLines.slice(0, MAX_UNTRACKED_LINES);
    const truncated = allLines.length > MAX_UNTRACKED_LINES || st.size > MAX_PATCH_BYTES;
    const header = [
      '--- /dev/null',
      `+++ b/${relPosix}`,
      `@@ -0,0 +1,${shown.length} @@`,
    ];
    const body = shown.map((l) => `+${l}`);
    if (truncated) {
      body.push(`... (已截断，仅展示前 ${shown.length} 行 / 共约 ${allLines.length} 行)`);
    }
    return { patch: [...header, ...body].join('\n'), truncated };
  } catch (_) {
    return { patch: '', truncated: false };
  }
}

function truncatePatchToLimit(rawPatch) {
  if (!rawPatch) return { patch: '', truncated: false };
  if (Buffer.byteLength(rawPatch, 'utf8') <= MAX_PATCH_BYTES) {
    return { patch: rawPatch, truncated: false };
  }
  const buf = Buffer.from(rawPatch, 'utf8').subarray(0, MAX_PATCH_BYTES);
  const sliced = buf.toString('utf8').replace(/\uFFFD+$/, '');
  return {
    patch: `${sliced}\n\n... [Diff 已超过 512KB 上限，已安全截断]`,
    truncated: true,
  };
}

function getGitFileSortTier(relPath) {
  const p = String(relPath || '').toLowerCase();
  if (
    /(^|\/)(dist|build|out|coverage|\.next)\//.test(p) ||
    /\.(min\.js|min\.css|bundle\.js|map)$/.test(p) ||
    /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/.test(p)
  ) {
    return 1;
  }
  return 0;
}

/**
 * 只读获取当前 Git 仓库分支、改动文件增删统计与可选单文件 Unified Diff。
 */
export function getGitStatusAndDiff({ cwd = '', file = '' } = {}) {
  const repoRoot = resolveRepoRoot(cwd);
  if (!repoRoot) {
    return {
      ok: true,
      isRepo: false,
      repoRoot: '',
      branch: '',
      files: [],
      patch: '',
      truncated: false,
    };
  }

  const branch = getCurrentBranch(repoRoot);
  const statusRes = runGit(['-c', 'core.quotepath=false', 'status', '--porcelain=v1', '-uall'], repoRoot);
  const numstatMap = new Map();

  const unstagedStat = runGit(['-c', 'core.quotepath=false', 'diff', '--numstat'], repoRoot);
  if (unstagedStat.ok) parseNumstatOutput(unstagedStat.stdout, numstatMap);

  const stagedStat = runGit(['-c', 'core.quotepath=false', 'diff', '--cached', '--numstat'], repoRoot);
  if (stagedStat.ok) parseNumstatOutput(stagedStat.stdout, numstatMap);

  const files = [];
  if (statusRes.ok && statusRes.stdout) {
    const lines = statusRes.stdout.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line || line.length < 4) continue;
      const x = line[0];
      const y = line[1];
      let rawPath = line.slice(3);
      if ((x === 'R' || y === 'R' || x === 'C' || y === 'C') && rawPath.includes(' -> ')) {
        rawPath = rawPath.split(' -> ').pop();
      }
      const normPath = unquoteGitPath(rawPath);
      if (!normPath) continue;

      const untracked = x === '?' && y === '?';
      const staged = !untracked && x !== ' ' && x !== '?';
      const statusCode = untracked ? '??' : (x + y).trim() || 'M';
      const statInfo = numstatMap.get(normPath);

      let additions = statInfo ? statInfo.additions : 0;
      const deletions = statInfo ? statInfo.deletions : 0;
      if (untracked && additions === 0) {
        const safeObj = sanitizeRepoRelativeFile(repoRoot, normPath);
        if (safeObj) {
          additions = countSmallUntrackedLines(safeObj.abs);
        }
      }

      files.push({
        path: normPath,
        status: statusCode,
        staged,
        additions,
        deletions,
        untracked,
      });
    }
    files.sort((a, b) => getGitFileSortTier(a.path) - getGitFileSortTier(b.path) || a.path.localeCompare(b.path));
  }

  let patch = '';
  let truncated = false;

  if (typeof file === 'string' && file.trim()) {
    const target = sanitizeRepoRelativeFile(repoRoot, file);
    if (!target) {
      return {
        ok: false,
        error: '非法文件路径：目标文件必须位于当前 Git 仓库根目录内',
        isRepo: true,
        repoRoot,
        branch,
        files,
        patch: '',
        truncated: false,
      };
    }

    const matchedFile = files.find((f) => f.path === target.relPosix);
    let isUntracked = Boolean(matchedFile && matchedFile.untracked);
    if (!matchedFile) {
      const lsRes = runGit(['ls-files', '--error-unmatch', '--', target.relPosix], repoRoot);
      if (!lsRes.ok && fs.existsSync(target.abs)) {
        isUntracked = true;
      }
    }

    if (isUntracked) {
      const built = buildUntrackedDiffView(target.abs, target.relPosix);
      patch = built.patch;
      truncated = built.truncated;
    } else {
      let rawDiff = '';
      if (matchedFile && matchedFile.staged) {
        const vsHead = runGit(['-c', 'core.quotepath=false', 'diff', '--unified=3', 'HEAD', '--', target.relPosix], repoRoot);
        if (vsHead.ok && vsHead.stdout) {
          rawDiff = vsHead.stdout;
        } else {
          const cachedOnly = runGit(['-c', 'core.quotepath=false', 'diff', '--cached', '--unified=3', '--', target.relPosix], repoRoot);
          if (cachedOnly.ok) rawDiff = cachedOnly.stdout;
        }
      } else {
        const unstagedDiff = runGit(['-c', 'core.quotepath=false', 'diff', '--unified=3', '--', target.relPosix], repoRoot);
        if (unstagedDiff.ok && unstagedDiff.stdout) {
          rawDiff = unstagedDiff.stdout;
        } else {
          const cachedDiff = runGit(['-c', 'core.quotepath=false', 'diff', '--cached', '--unified=3', '--', target.relPosix], repoRoot);
          if (cachedDiff.ok) rawDiff = cachedDiff.stdout;
        }
      }
      const capped = truncatePatchToLimit(rawDiff);
      patch = capped.patch;
      truncated = capped.truncated;
    }
  }

  return {
    ok: true,
    isRepo: true,
    repoRoot,
    branch,
    files,
    patch,
    truncated,
  };
}

function getRepoSnapshotFilePath(repoRoot, snapshotsDir) {
  const baseDir = snapshotsDir || getDefaultSnapshotsDir();
  const repoHash = crypto.createHash('sha256').update(repoRoot.toLowerCase()).digest('hex').slice(0, 12);
  return path.join(baseDir, `${repoHash}.json`);
}

function loadRepoSnapshots(metaFilePath) {
  try {
    if (!fs.existsSync(metaFilePath)) return [];
    const raw = JSON.parse(fs.readFileSync(metaFilePath, 'utf8'));
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.snapshots)) return raw.snapshots;
    return [];
  } catch (_) {
    return [];
  }
}

function saveRepoSnapshots(metaFilePath, repoRoot, snapshots) {
  fs.mkdirSync(path.dirname(metaFilePath), { recursive: true });
  const payload = {
    version: 1,
    repoRoot,
    updatedAt: new Date().toISOString(),
    snapshots: snapshots.slice(0, MAX_SNAPSHOTS_PER_REPO),
  };
  fs.writeFileSync(metaFilePath, JSON.stringify(payload, null, 2), 'utf8');
}

function createDanglingCommit(repoRoot) {
  // git stash create 仅写入悬空对象，不修改工作区、不修改暂存区、不写入 stash reflog
  const stashRes = runGit(['stash', 'create'], repoRoot);
  const stashSha = stashRes.ok ? stashRes.stdout.trim() : '';
  if (stashSha && VALID_SHA_RE.test(stashSha)) {
    return { ok: true, sha: stashSha, fromHead: false };
  }

  // 工作区和暂存区完全干净时回退记录当前 HEAD
  const headRes = runGit(['rev-parse', 'HEAD'], repoRoot);
  const headSha = headRes.ok ? headRes.stdout.trim() : '';
  if (headSha && VALID_SHA_RE.test(headSha)) {
    return { ok: true, sha: headSha, fromHead: true };
  }
  return { ok: false, error: '当前仓库尚无提交记录，无法创建快照' };
}

function countDirtyFiles(repoRoot) {
  const res = runGit(['status', '--porcelain=v1'], repoRoot);
  if (!res.ok || !res.stdout) return 0;
  return res.stdout.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
}

function genSnapshotId() {
  return `snap-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
}

/**
 * 管理工作区零污染悬空快照（list / create / restore）。
 */
export function handleGitSnapshot({
  cwd = '',
  op = 'list',
  sha = '',
  files = [],
  label = '',
  snapshotsDir,
} = {}) {
  const normalizedOp = String(op || 'list').trim().toLowerCase();
  const repoRoot = resolveRepoRoot(cwd);

  if (!repoRoot) {
    if (normalizedOp === 'list') {
      return { ok: true, isRepo: false, repoRoot: '', snapshots: [] };
    }
    return {
      ok: false,
      isRepo: false,
      repoRoot: '',
      error: '当前目录不是有效的 Git 仓库',
      snapshots: [],
    };
  }

  const metaFilePath = getRepoSnapshotFilePath(repoRoot, snapshotsDir);
  let snapshots = loadRepoSnapshots(metaFilePath);

  if (normalizedOp === 'list') {
    return {
      ok: true,
      isRepo: true,
      repoRoot,
      snapshots,
    };
  }

  if (normalizedOp === 'create') {
    const created = createDanglingCommit(repoRoot);
    if (!created.ok) {
      return {
        ok: false,
        isRepo: true,
        repoRoot,
        error: created.error,
        snapshots,
      };
    }

    const branch = getCurrentBranch(repoRoot);
    const filesCount = countDirtyFiles(repoRoot);
    const snapshot = {
      id: genSnapshotId(),
      sha: created.sha,
      createdAt: new Date().toISOString(),
      label: String(label || '').trim() || (created.fromHead ? '干净工作区快照' : '手动安全快照'),
      branch,
      filesCount,
      fromHead: Boolean(created.fromHead),
      isAutoBackup: false,
    };

    snapshots = [snapshot, ...snapshots].slice(0, MAX_SNAPSHOTS_PER_REPO);
    try {
      saveRepoSnapshots(metaFilePath, repoRoot, snapshots);
    } catch (err) {
      return {
        ok: false,
        isRepo: true,
        repoRoot,
        error: `快照元数据保存失败: ${err?.message || String(err)}`,
        snapshot,
        snapshots,
      };
    }

    return {
      ok: true,
      isRepo: true,
      repoRoot,
      snapshot,
      snapshots,
    };
  }

  if (normalizedOp === 'restore') {
    const safeSha = String(sha || '').trim();
    if (!VALID_SHA_RE.test(safeSha)) {
      return {
        ok: false,
        isRepo: true,
        repoRoot,
        error: '无效的快照 SHA 格式',
        snapshots,
      };
    }

    const objType = runGit(['cat-file', '-t', safeSha], repoRoot);
    if (!objType.ok || objType.stdout.trim() !== 'commit') {
      return {
        ok: false,
        isRepo: true,
        repoRoot,
        error: '目标快照对象不存在或已被 Git GC 回收',
        snapshots,
      };
    }

    // 校验目标文件列表（如有），在任何写操作前拦截路径穿越
    const hasFileFilter = Array.isArray(files) && files.length > 0;
    const sanitizedFiles = [];
    if (hasFileFilter) {
      for (const f of files) {
        const clean = sanitizeRepoRelativeFile(repoRoot, f);
        if (!clean) {
          return {
            ok: false,
            isRepo: true,
            repoRoot,
            error: `包含非法文件路径或路径穿越: ${String(f)}`,
            snapshots,
          };
        }
        sanitizedFiles.push(clean.relPosix);
      }
    }

    // 回退前强制创建自动保险快照，支持一键撤销本次回退
    const backup = createDanglingCommit(repoRoot);
    if (!backup.ok) {
      return {
        ok: false,
        isRepo: true,
        repoRoot,
        error: `回退前生成自动保险快照失败: ${backup.error}`,
        snapshots,
      };
    }

    const branch = getCurrentBranch(repoRoot);
    const filesCount = countDirtyFiles(repoRoot);
    const backupSnapshot = {
      id: genSnapshotId(),
      sha: backup.sha,
      createdAt: new Date().toISOString(),
      label: '回退前自动保险快照',
      branch,
      filesCount,
      fromHead: Boolean(backup.fromHead),
      isAutoBackup: true,
    };
    snapshots = [backupSnapshot, ...snapshots].slice(0, MAX_SNAPSHOTS_PER_REPO);
    try {
      saveRepoSnapshots(metaFilePath, repoRoot, snapshots);
    } catch (_) {}

    let restoredFiles = [];
    let checkoutRes;

    const runWorktreeRestore = (pathspecs) => {
      // 优先使用 git restore --source=<sha> --worktree，仅恢复工作区文件而不意外污染 Git 暂存区（Index）
      const restoreRes = runGit(['restore', `--source=${safeSha}`, '--worktree', '--', ...pathspecs], repoRoot, GIT_RESTORE_TIMEOUT_MS);
      if (restoreRes.ok) return restoreRes;
      if (/is not a git command|unknown option/i.test(restoreRes.stderr)) {
        return runGit(['checkout', safeSha, '--', ...pathspecs], repoRoot, GIT_RESTORE_TIMEOUT_MS);
      }
      return restoreRes;
    };

    if (hasFileFilter) {
      restoredFiles = sanitizedFiles;
      checkoutRes = runWorktreeRestore(sanitizedFiles);
    } else {
      const diffNames = runGit(['-c', 'core.quotepath=false', 'diff', '--name-only', safeSha], repoRoot);
      if (diffNames.ok && diffNames.stdout) {
        restoredFiles = diffNames.stdout
          .split(/\r?\n/)
          .map((l) => unquoteGitPath(l))
          .filter(Boolean);
      }
      checkoutRes = runWorktreeRestore(['.']);
    }

    if (!checkoutRes.ok) {
      return {
        ok: false,
        isRepo: true,
        repoRoot,
        error: checkoutRes.stderr.trim() || '执行 git checkout 恢复快照失败',
        backupSha: backup.sha,
        snapshots,
      };
    }

    return {
      ok: true,
      isRepo: true,
      repoRoot,
      restoredSha: safeSha,
      backupSha: backup.sha,
      restoredFiles,
      snapshots,
    };
  }

  return {
    ok: false,
    isRepo: true,
    repoRoot,
    error: `不支持的快照操作: ${op}`,
    snapshots,
  };
}
