/**
 * Antigravity 美化汉化套件 — GitHub Releases 自动热更新与快捷方式自愈模块（零外部依赖）
 *
 * 安全设计：
 * 1. 仅从显式配置的公开 GitHub Releases（HTTPS）拉取版本元信息与发布包；
 * 2. 强制核验下载压缩包的 SHA256（来自 Release 附件 manifest.json 或 SHA256SUMS.txt），不匹配立即中止；
 * 3. 热更新过程完整保留用户本机 config.json、backup-shortcuts.json、prompt-vault.json 及 cache/、snapshots/，不覆盖个性化偏好与本地数据；
 * 4. 全部使用 Node.js 内置模块与系统自带 PowerShell，零第三方依赖。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_SUITE_ROOT = path.resolve(__dirname, '..');
export const DEFAULT_UPDATE_REPO = 'Shikasar7/antigravity-cn-theme-suite';

const VALID_REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const VALID_SHA256_RE = /^[0-9A-Fa-f]{64}$/;

export function normalizeVersion(v) {
  return String(v || '').trim().replace(/^v/i, '');
}

/**
 * 比较两个语义化版本号：a > b 返回 1，a < b 返回 -1，相等返回 0。
 */
export function compareSemver(a, b) {
  const pa = normalizeVersion(a).split('-')[0].split('.').map((x) => parseInt(x, 10) || 0);
  const pb = normalizeVersion(b).split('-')[0].split('.').map((x) => parseInt(x, 10) || 0);
  const len = Math.max(3, pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

export function readLocalVersion(suiteRoot = DEFAULT_SUITE_ROOT) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(suiteRoot, 'package.json'), 'utf8'));
    return normalizeVersion(pkg.version) || '0.0.0';
  } catch (_) {
    return '0.0.0';
  }
}

export function computeFileSha256(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex').toUpperCase();
}

export function parseChecksumsText(text, targetAssetName = '') {
  const lines = String(text || '').split(/\r?\n/);
  let fallback = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
    if (!m) continue;
    const hash = m[1].toUpperCase();
    const fname = m[2].trim();
    if (!fallback) fallback = hash;
    if (targetAssetName && fname.toLowerCase() === targetAssetName.toLowerCase()) {
      return hash;
    }
  }
  return fallback;
}

async function fetchWithTimeout(fetchImpl, url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = Object.assign(
      { 'User-Agent': 'Antigravity-CN-Theme-Suite-Updater' },
      options.headers || {},
    );
    return await fetchImpl(url, Object.assign({}, options, { headers, signal: controller.signal }));
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 检查 GitHub Releases 最新版本。
 */
export async function checkForUpdates(options = {}) {
  const suiteRoot = options.suiteRoot || DEFAULT_SUITE_ROOT;
  const repo = String(options.updateRepo || DEFAULT_UPDATE_REPO).trim();
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const currentVersion = readLocalVersion(suiteRoot);

  if (!VALID_REPO_RE.test(repo)) {
    return { ok: false, currentVersion, error: `无效的 GitHub 仓库标识: ${repo}` };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, currentVersion, error: '当前 Node.js 环境不支持 fetch' };
  }

  const apiUrl = options.apiUrl || `https://api.github.com/repos/${repo}/releases/latest`;
  try {
    const res = await fetchWithTimeout(
      fetchImpl,
      apiUrl,
      { headers: { Accept: 'application/vnd.github+json' } },
      12000,
    );
    if (res.status === 404) {
      return {
        ok: true,
        repo,
        currentVersion,
        latestVersion: currentVersion,
        hasUpdate: false,
        checkedAt: new Date().toISOString(),
        message: '远程仓库尚未发布正式 Release',
      };
    }
    if (!res.ok) {
      return { ok: false, repo, currentVersion, error: `GitHub Releases 接口返回 HTTP ${res.status}` };
    }
    const rel = await res.json();
    const assets = Array.isArray(rel?.assets) ? rel.assets : [];
    const zipAsset =
      assets.find((a) => /^Antigravity-CN-Theme-Suite-v.+\.zip$/i.test(a.name || '')) ||
      assets.find((a) => /\.zip$/i.test(a.name || ''));
    const manifestAsset = assets.find((a) => /^manifest\.json$/i.test(a.name || ''));
    const sumsAsset = assets.find((a) => /^SHA256SUMS\.txt$/i.test(a.name || ''));

    let latestVersion = normalizeVersion(rel?.tag_name || rel?.name || '');
    let expectedSha256 = '';
    let notes = String(rel?.body || '').trim();
    let assetName = zipAsset?.name || '';
    let downloadUrl = zipAsset?.browser_download_url || '';

    if (manifestAsset?.browser_download_url) {
      try {
        const mRes = await fetchWithTimeout(fetchImpl, manifestAsset.browser_download_url, {}, 10000);
        if (mRes.ok) {
          const manifest = await mRes.json();
          if (manifest?.version) latestVersion = normalizeVersion(manifest.version);
          if (manifest?.sha256 && VALID_SHA256_RE.test(manifest.sha256)) {
            expectedSha256 = manifest.sha256.toUpperCase();
          }
          if (manifest?.assetName && !assetName) assetName = manifest.assetName;
          if (manifest?.notes && !notes) notes = String(manifest.notes);
        }
      } catch (_) {}
    }

    if (!expectedSha256 && sumsAsset?.browser_download_url) {
      try {
        const sRes = await fetchWithTimeout(fetchImpl, sumsAsset.browser_download_url, {}, 10000);
        if (sRes.ok) {
          expectedSha256 = parseChecksumsText(await sRes.text(), assetName);
        }
      } catch (_) {}
    }

    if (!latestVersion) {
      return { ok: false, repo, currentVersion, error: '未在 Release 中识别到有效版本号' };
    }

    const hasUpdate = compareSemver(latestVersion, currentVersion) > 0;
    return {
      ok: true,
      repo,
      currentVersion,
      latestVersion,
      hasUpdate,
      assetName,
      downloadUrl,
      expectedSha256,
      releaseUrl: rel?.html_url || `https://github.com/${repo}/releases`,
      publishedAt: rel?.published_at || '',
      notes: notes.slice(0, 600),
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    const msg = err?.name === 'AbortError' ? '检查更新超时（请检查网络连接）' : (err?.message || String(err));
    return { ok: false, repo, currentVersion, error: msg };
  }
}

function copyDirRecursive(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function findExtractedPayloadRoot(extractDir) {
  if (fs.existsSync(path.join(extractDir, 'payload', 'theme-suite'))) {
    return path.join(extractDir, 'payload');
  }
  for (const entry of fs.readdirSync(extractDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(extractDir, entry.name, 'payload');
    if (fs.existsSync(path.join(candidate, 'theme-suite'))) {
      return candidate;
    }
  }
  return null;
}

/**
 * 下载、校验 SHA256 并原子热更新本地 suiteRoot 与官方中文插件（保留用户 config.json）。
 */
export async function applyHotUpdate(options = {}) {
  const suiteRoot = options.suiteRoot || DEFAULT_SUITE_ROOT;
  const pluginTargetDir =
    options.pluginTargetDir ||
    path.join(os.homedir(), '.gemini', 'config', 'plugins', 'zh-cn-experience');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const force = Boolean(options.force);

  const info = options.releaseInfo || (await checkForUpdates(options));
  if (!info.ok) return info;
  if (!info.hasUpdate && !force) {
    return {
      ok: true,
      updated: false,
      currentVersion: info.currentVersion,
      latestVersion: info.latestVersion,
      releaseUrl: info.releaseUrl,
      message: `当前已是最新版本 v${info.currentVersion}`,
    };
  }
  if (!info.downloadUrl) {
    return { ok: false, currentVersion: info.currentVersion, error: '最新 Release 缺少可下载的 ZIP 安装包' };
  }
  if (!VALID_SHA256_RE.test(info.expectedSha256 || '')) {
    return { ok: false, currentVersion: info.currentVersion, error: '最新 Release 缺少有效 SHA256 校验值，已拒绝未验签更新' };
  }

  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-hot-update-'));
  const zipFile = path.join(tmpBase, info.assetName || 'update.zip');
  const extractDir = path.join(tmpBase, 'extracted');

  try {
    // 1. 下载更新包
    const dlRes = await fetchWithTimeout(fetchImpl, info.downloadUrl, {}, 45000);
    if (!dlRes.ok) {
      return { ok: false, currentVersion: info.currentVersion, error: `下载更新包失败: HTTP ${dlRes.status}` };
    }
    const buf = Buffer.from(await dlRes.arrayBuffer());
    fs.writeFileSync(zipFile, buf);

    // 2. 严格校验 SHA256
    const actualSha256 = computeFileSha256(zipFile);
    if (actualSha256 !== info.expectedSha256.toUpperCase()) {
      return {
        ok: false,
        currentVersion: info.currentVersion,
        error: `SHA256 校验失败（期望 ${info.expectedSha256.slice(0, 12)}...，实际 ${actualSha256.slice(0, 12)}...），已中止更新`,
      };
    }

    // 3. 解压更新包
    fs.mkdirSync(extractDir, { recursive: true });
    if (typeof options.extractZipImpl === 'function') {
      await options.extractZipImpl(zipFile, extractDir);
    } else {
      await execFileAsync(
        'powershell.exe',
        [
          '-NoProfile',
          '-ExecutionPolicy',
          'Bypass',
          '-Command',
          `Expand-Archive -LiteralPath '${zipFile.replace(/'/g, "''")}' -DestinationPath '${extractDir.replace(/'/g, "''")}' -Force`,
        ],
        { timeout: 30000 },
      );
    }

    const payloadRoot = findExtractedPayloadRoot(extractDir);
    if (!payloadRoot) {
      return { ok: false, currentVersion: info.currentVersion, error: '更新包目录结构异常（缺少 payload/theme-suite）' };
    }
    const newSuiteDir = path.join(payloadRoot, 'theme-suite');
    const newPluginDir = path.join(payloadRoot, 'plugin', 'zh-cn-experience');

    // 4. 备份用户本机配置与数据（config.json、backup-shortcuts.json、prompt-vault.json、cache/、snapshots/）
    const userCfgPath = path.join(suiteRoot, 'config.json');
    let userCfg = null;
    if (fs.existsSync(userCfgPath)) {
      try { userCfg = JSON.parse(fs.readFileSync(userCfgPath, 'utf8')); } catch (_) {}
    }

    const preserveDir = path.join(tmpBase, 'preserved');
    const preserveFiles = ['backup-shortcuts.json', 'prompt-vault.json', 'session-tree.json'];
    const preserveDirs = ['cache', 'snapshots'];
    const backedUpFiles = [];
    const backedUpDirs = [];

    for (const fname of preserveFiles) {
      const srcFile = path.join(suiteRoot, fname);
      try {
        if (fs.existsSync(srcFile) && fs.statSync(srcFile).isFile()) {
          fs.mkdirSync(preserveDir, { recursive: true });
          fs.copyFileSync(srcFile, path.join(preserveDir, fname));
          backedUpFiles.push(fname);
        }
      } catch (_) {}
    }

    for (const dname of preserveDirs) {
      const srcDir = path.join(suiteRoot, dname);
      try {
        if (fs.existsSync(srcDir) && fs.statSync(srcDir).isDirectory()) {
          copyDirRecursive(srcDir, path.join(preserveDir, dname));
          backedUpDirs.push(dname);
        }
      } catch (_) {}
    }

    // 5. 覆盖更新核心代码与构建产物
    for (const sub of ['src', 'scripts', 'dist', 'tests', 'assets']) {
      const srcSub = path.join(newSuiteDir, sub);
      if (fs.existsSync(srcSub)) {
        copyDirRecursive(srcSub, path.join(suiteRoot, sub));
      }
    }
    for (const file of ['package.json', 'preview.html', 'README.md']) {
      const srcFile = path.join(newSuiteDir, file);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, path.join(suiteRoot, file));
      }
    }

    // 合并新旧 config.json（保留全部用户偏好，仅补充新版新增字段）
    const newCfgPath = path.join(newSuiteDir, 'config.json');
    let defaultCfg = {};
    if (fs.existsSync(newCfgPath)) {
      try { defaultCfg = JSON.parse(fs.readFileSync(newCfgPath, 'utf8')); } catch (_) {}
    }
    if (userCfg) {
      const merged = Object.assign({}, defaultCfg, userCfg);
      if (!merged.updateRepo) merged.updateRepo = info.repo || DEFAULT_UPDATE_REPO;
      fs.writeFileSync(userCfgPath, JSON.stringify(merged, null, 2), 'utf8');
    }

    // 还原用户数据文件与目录（backup-shortcuts.json、prompt-vault.json、cache/、snapshots/）
    for (const fname of backedUpFiles) {
      const bakFile = path.join(preserveDir, fname);
      try {
        if (fs.existsSync(bakFile)) {
          fs.copyFileSync(bakFile, path.join(suiteRoot, fname));
        }
      } catch (_) {}
    }
    for (const dname of backedUpDirs) {
      const bakDir = path.join(preserveDir, dname);
      try {
        if (fs.existsSync(bakDir)) {
          copyDirRecursive(bakDir, path.join(suiteRoot, dname));
        }
      } catch (_) {}
    }

    // 6. 同步更新官方中文体验插件（仅当目标已安装时）
    let pluginUpdated = false;
    if (fs.existsSync(newPluginDir) && fs.existsSync(pluginTargetDir)) {
      copyDirRecursive(newPluginDir, pluginTargetDir);
      pluginUpdated = true;
    }

    return {
      ok: true,
      updated: true,
      fromVersion: info.currentVersion,
      toVersion: info.latestVersion,
      pluginUpdated,
      sha256: actualSha256,
      releaseUrl: info.releaseUrl,
      notes: info.notes,
      message: `已热更新至 v${info.latestVersion}`,
    };
  } catch (err) {
    return {
      ok: false,
      currentVersion: info.currentVersion,
      error: `热更新失败: ${err?.message || err}`,
    };
  } finally {
    try { fs.rmSync(tmpBase, { recursive: true, force: true }); } catch (_) {}
  }
}

/**
 * 快捷方式自愈：检查安装器记录的 backup-shortcuts.json，若 Antigravity 更新覆盖了快捷方式参数则静默补回调试端口。
 */
export async function healAntigravityShortcuts(options = {}) {
  const suiteRoot = options.suiteRoot || DEFAULT_SUITE_ROOT;
  const port = Number(options.cdpPort) || 9222;
  const backupPath = path.join(suiteRoot, 'backup-shortcuts.json');
  if (!fs.existsSync(backupPath) || process.platform !== 'win32') {
    return { ok: true, healed: 0 };
  }

  let map;
  try {
    map = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  } catch (_) {
    return { ok: false, healed: 0 };
  }
  const paths = Object.keys(map || {}).filter((p) => p && fs.existsSync(p));
  if (!paths.length) return { ok: true, healed: 0 };

  const psScript = `
    $ErrorActionPreference = 'SilentlyContinue'
    $wsh = New-Object -ComObject WScript.Shell
    $flag = '--remote-debugging-port=${port} --remote-allow-origins=*'
    $healed = 0
    $list = @(${paths.map((p) => `'${p.replace(/'/g, "''")}'`).join(',')})
    foreach ($lnk in $list) {
      $sc = $wsh.CreateShortcut($lnk)
      if ($sc.TargetPath -match 'Antigravity\\.exe$') {
        $args = [string]$sc.Arguments
        if ($args -notmatch '--remote-debugging-port=${port}') {
          $clean = ($args -replace '--remote-debugging-port=\\d+', '' -replace '--remote-allow-origins=\\S+', '').Trim()
          $sc.Arguments = if ($clean) { "$clean $flag" } else { $flag }
          $sc.Save()
          $healed++
        }
      }
    }
    Write-Output $healed
  `;
  try {
    const { stdout } = await execFileAsync(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript],
      { timeout: 10000 },
    );
    const healed = parseInt(String(stdout || '').trim(), 10) || 0;
    return { ok: true, healed };
  } catch (_) {
    return { ok: false, healed: 0 };
  }
}
