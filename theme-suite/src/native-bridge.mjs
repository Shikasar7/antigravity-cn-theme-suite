/**
 * 本地原生桥接处理器（经由 CDP Runtime.addBinding 调用，零额外网络端口、不受页面 CSP/混合内容限制）
 *
 * 支持三项显式用户触发操作：
 * 1. reveal        — 在 Windows 文件资源管理器中打开所在文件夹并高亮选中该文件
 * 2. open-external — 用系统默认程序/浏览器打开目标文件
 * 3. read-html     — 读取本地 .html/.htm/.svg 文件并自动内联同目录相对路径脚本/样式/图片，供内置渲染预览
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import {
  collectTelemetry,
  cleanScratchCache,
  getDefaultBrainDir,
  inspectContextBreakdown,
} from './telemetry-collector.mjs';
import {
  checkForUpdates,
  applyHotUpdate,
  readLocalVersion,
  DEFAULT_UPDATE_REPO,
} from './updater.mjs';
import {
  searchTranscripts,
  handlePromptVaultOp,
} from './search-indexer.mjs';
import {
  exportSessionMarkdown,
} from './session-exporter.mjs';
import {
  getGitStatusAndDiff,
  handleGitSnapshot,
} from './git-inspector.mjs';
import {
  getSessionTree,
  updateSessionTree,
  readSubsessionFeed,
} from './session-tree.mjs';

const MAX_HTML_BYTES = 5 * 1024 * 1024;
const MAX_INLINE_ASSET_BYTES = 2 * 1024 * 1024;

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/**
 * 严格校验并规范化外部 HTTP/HTTPS 链接，防止非白名单协议或控制字符注入。
 */
export function normalizeExternalUrl(input) {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw || raw.length > 4096) return null;
  if (/[\u0000-\u001f\u007f]/.test(raw)) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname) return null;
    return parsed.href;
  } catch (_) {
    return null;
  }
}

/**
 * 将 file:/// URI 或普通 Windows/POSIX 路径安全解析为规范的本地文件系统绝对路径。
 */
export function normalizeLocalPath(input) {
  if (typeof input !== 'string') return null;
  let raw = input.trim();
  if (!raw) return null;

  // 去除可选行号锚点（如 #L10-L20）与 query
  raw = raw.split('#')[0].split('?')[0];

  if (/^file:\/\//i.test(raw)) {
    try {
      raw = fileURLToPath(raw);
    } catch (_) {
      raw = decodeURIComponent(raw.replace(/^file:\/\/\//i, ''));
    }
  }
  if (/^\/[A-Za-z]:\//.test(raw)) {
    raw = raw.slice(1);
  }
  const resolved = path.resolve(raw);
  return resolved;
}

function isRelativeLocalAsset(ref) {
  if (!ref) return false;
  const trimmed = ref.trim();
  if (!trimmed) return false;
  if (/^(https?:|data:|blob:|mailto:|javascript:|\/\/|#)/i.test(trimmed)) return false;
  return true;
}

function resolveRelativeSafe(baseDir, relRef) {
  const cleanRef = relRef.split('#')[0].split('?')[0];
  let decoded = cleanRef;
  try {
    decoded = decodeURIComponent(cleanRef);
  } catch (_) {}
  const target = path.resolve(baseDir, decoded);
  if (!fs.existsSync(target)) return null;
  const stat = fs.statSync(target);
  if (!stat.isFile() || stat.size > MAX_INLINE_ASSET_BYTES) return null;
  return target;
}

/**
 * 读取本地 HTML 文件并将相对路径的本地 <link rel="stylesheet">、<script src> 与 <img> 内联，
 * 使多文件本地 HTML 页面（如引用 ./dist/runtime.js 的 preview.html）可在 <iframe srcdoc> 中完整交互渲染。
 */
export function bundleLocalHtmlForPreview(filePath) {
  const resolved = normalizeLocalPath(filePath);
  if (!resolved || !fs.existsSync(resolved)) {
    return { ok: false, error: '目标文件不存在' };
  }
  const ext = path.extname(resolved).toLowerCase();
  if (!['.html', '.htm', '.svg'].includes(ext)) {
    return { ok: false, error: `不支持内置渲染的文件类型: ${ext || '(无扩展名)'}` };
  }
  const stat = fs.statSync(resolved);
  if (!stat.isFile()) {
    return { ok: false, error: '目标路径不是文件' };
  }
  if (stat.size > MAX_HTML_BYTES) {
    return { ok: false, error: 'HTML 文件体积超过 5MB 预览上限' };
  }

  const rawSource = fs.readFileSync(resolved, 'utf8');
  if (ext === '.svg') {
    const wrapped = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;height:100%;display:flex;align-items:center;justify-content:center;background:#f5f5f5;}svg{max-width:95vw;max-height:95vh;}</style></head><body>${rawSource}</body></html>`;
    return { ok: true, path: resolved, name: path.basename(resolved), html: wrapped, rawSource };
  }

  const baseDir = path.dirname(resolved);
  let html = rawSource;

  // 1. 内联本地相对路径样式表 <link rel="stylesheet" href="./...">
  html = html.replace(
    /<link\b([^>]*?)\brel=["']stylesheet["']([^>]*?)>/gi,
    (full) => {
      const hrefMatch = full.match(/\bhref=["']([^"']+)["']/i);
      if (!hrefMatch || !isRelativeLocalAsset(hrefMatch[1])) return full;
      const assetPath = resolveRelativeSafe(baseDir, hrefMatch[1]);
      if (!assetPath) return full;
      try {
        const css = fs.readFileSync(assetPath, 'utf8');
        return `<style data-inlined-from="${path.basename(assetPath)}">\n${css}\n</style>`;
      } catch (_) {
        return full;
      }
    },
  );

  // 2. 内联本地相对路径脚本 <script src="./..."></script>
  html = html.replace(
    /<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
    (full, pre, src, post) => {
      if (!isRelativeLocalAsset(src)) return full;
      const assetPath = resolveRelativeSafe(baseDir, src);
      if (!assetPath) return full;
      try {
        const js = fs.readFileSync(assetPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
        const attrs = `${pre} ${post}`.replace(/\bsrc=["'][^"']*["']/i, '').trim();
        return `<script${attrs ? ' ' + attrs : ''} data-inlined-from="${path.basename(assetPath)}">\n${js}\n</script>`;
      } catch (_) {
        return full;
      }
    },
  );

  // 3. 内联本地相对路径图片 <img src="./...">
  html = html.replace(
    /(<img\b[^>]*?\bsrc=["'])([^"']+)(["'][^>]*>)/gi,
    (full, before, src, after) => {
      if (!isRelativeLocalAsset(src)) return full;
      const assetPath = resolveRelativeSafe(baseDir, src);
      if (!assetPath) return full;
      const mime = MIME_BY_EXT[path.extname(assetPath).toLowerCase()];
      if (!mime) return full;
      try {
        const b64 = fs.readFileSync(assetPath).toString('base64');
        return `${before}data:${mime};base64,${b64}${after}`;
      } catch (_) {
        return full;
      }
    },
  );

  return {
    ok: true,
    path: resolved,
    name: path.basename(resolved),
    html,
    rawSource,
  };
}

/**
 * 按需翻译用户显式选中的英文段落/思考内容（带 5s 超时与优雅降级，绝不主动后台上报页面内容）。
 */
async function translateSelectedText(text, targetLang = 'zh-CN') {
  const clean = String(text || '').trim();
  if (!clean) return { ok: false, error: '未选中需要翻译的文本' };
  if (clean.length > 2500) {
    return { ok: false, error: '单次划词翻译上限为 2500 字符，请分段选取' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const url =
      'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=' +
      encodeURIComponent(targetLang) +
      '&dt=t&q=' +
      encodeURIComponent(clean);
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return { ok: false, error: `翻译服务返回 HTTP ${res.status}` };
    const data = await res.json();
    const translated = Array.isArray(data?.[0])
      ? data[0].map((seg) => (Array.isArray(seg) ? seg[0] : '')).join('')
      : '';
    if (!translated) return { ok: false, error: '未获取到有效译文' };
    return { ok: true, source: clean, translated };
  } catch (err) {
    return { ok: false, error: err?.name === 'AbortError' ? '翻译请求超时（请检查网络）' : `翻译暂不可用: ${err?.message || err}` };
  } finally {
    clearTimeout(timer);
  }
}

const EXPLORER_FOREGROUND_PS = [
  "$targetDir = [string]$env:AGY_REVEAL_DIR",
  "$targetDir = $targetDir.TrimEnd('\\').ToLowerInvariant()",
  "Add-Type -TypeDefinition @'",
  'using System;',
  'using System.Runtime.InteropServices;',
  'using System.Threading;',
  'public static class AgyWinTop {',
  '  [StructLayout(LayoutKind.Sequential)] public struct MSG {',
  '    public IntPtr hwnd; public uint message; public UIntPtr wParam; public IntPtr lParam; public uint time; public int ptX; public int ptY;',
  '  }',
  '  [DllImport("user32.dll")] public static extern bool PeekMessage(out MSG lpMsg, IntPtr hWnd, uint min, uint max, uint remove);',
  '  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);',
  '  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();',
  '  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);',
  '  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();',
  '  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);',
  '  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr hWnd, bool fAltTab);',
  '  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);',
  '  public static string Activate(IntPtr hWnd) {',
  '    if (hWnd == IntPtr.Zero) return "zero";',
  '    MSG msg; PeekMessage(out msg, IntPtr.Zero, 0, 0, 0);',
  '    if (IsIconic(hWnd)) ShowWindow(hWnd, 9); else ShowWindow(hWnd, 5);',
  '    IntPtr fgBefore = GetForegroundWindow();',
  '    bool setOk = false;',
  '    for (int attempt = 0; attempt < 4; attempt++) {',
  '      IntPtr fg = GetForegroundWindow();',
  '      if (fg == hWnd) { setOk = true; break; }',
  '      uint fgPid = 0, tPid = 0;',
  '      uint fgTid = fg != IntPtr.Zero ? GetWindowThreadProcessId(fg, out fgPid) : 0;',
  '      uint tgtTid = GetWindowThreadProcessId(hWnd, out tPid);',
  '      uint curTid = GetCurrentThreadId();',
  '      bool a1 = false, a2 = false;',
  '      try {',
  '        if (fgTid != 0 && fgTid != curTid) a1 = AttachThreadInput(curTid, fgTid, true);',
  '        if (fgTid != 0 && tgtTid != 0 && tgtTid != fgTid) a2 = AttachThreadInput(tgtTid, fgTid, true);',
  '        keybd_event(0x12, 0x38, 0x0001, UIntPtr.Zero);',
  '        SetWindowPos(hWnd, new IntPtr(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0040);',
  '        SetWindowPos(hWnd, new IntPtr(-2), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0040);',
  '        BringWindowToTop(hWnd);',
  '        setOk = SetForegroundWindow(hWnd);',
  '        SwitchToThisWindow(hWnd, true);',
  '        keybd_event(0x12, 0x38, 0x0001 | 0x0002, UIntPtr.Zero);',
  '      } finally {',
  '        if (a2) AttachThreadInput(tgtTid, fgTid, false);',
  '        if (a1) AttachThreadInput(curTid, fgTid, false);',
  '      }',
  '      if (GetForegroundWindow() == hWnd) { setOk = true; break; }',
  '      Thread.Sleep(65);',
  '    }',
  '    IntPtr fgAfter = GetForegroundWindow();',
  '    return string.Format("ok={0} hw={1} fgBefore={2} fgAfter={3}", setOk || fgAfter == hWnd, hWnd, fgBefore, fgAfter);',
  '  }',
  '}',
  "'@",
  "$shell = New-Object -ComObject Shell.Application",
  "$found = [IntPtr]::Zero",
  "for ($i = 0; $i -lt 32; $i++) {",
  "  if ($i -gt 0) { Start-Sleep -Milliseconds 80 }",
  "  $matched = [IntPtr]::Zero",
  "  foreach ($w in @($shell.Windows())) {",
  "    try {",
  "      $hw = [IntPtr][int64]$w.HWND",
  "      if ($hw -eq [IntPtr]::Zero) { continue }",
  "      $p = ''",
  "      try { $p = [string]$w.Document.Folder.Self.Path } catch {}",
  "      if (-not $p) {",
  "        try {",
  "          $u = [string]$w.LocationURL",
  "          if ($u -match '^file:///') { $p = [Uri]::UnescapeDataString(($u -replace '^file:///','').Replace('/','\\')) }",
  "        } catch {}",
  "      }",
  "      if ($p -and ($p.TrimEnd('\\').ToLowerInvariant() -eq $targetDir)) {",
  "        $matched = $hw",
  "      }",
  "    } catch {}",
  "  }",
  "  if ($matched -ne [IntPtr]::Zero) { $found = $matched; break }",
  "}",
  "if ($found -ne [IntPtr]::Zero) {",
  "  $res = [AgyWinTop]::Activate($found)",
  "  Write-Output $res",
  "} else {",
  "  Write-Output ('not-found target=' + $targetDir)",
  "}",
].join('\n');

export function openExplorerInForeground(targetPath, { selectFile = false, onLog = null } = {}) {
  const safePath = String(targetPath || '').replace(/"/g, '');
  if (!safePath) return;
  const targetDir = selectFile ? path.dirname(safePath) : safePath;
  const explorerArgs = selectFile ? [`/select,"${safePath}"`] : [`"${safePath}"`];
  const child = spawn('explorer.exe', explorerArgs, {
    detached: true,
    stdio: 'ignore',
    windowsVerbatimArguments: true,
  });
  child.unref();

  if (process.platform === 'win32') {
    try {
      const encoded = Buffer.from(EXPLORER_FOREGROUND_PS, 'utf16le').toString('base64');
      const ps = spawn(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', encoded],
        {
          detached: false,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true,
          env: Object.assign({}, process.env, { AGY_REVEAL_DIR: targetDir }),
        },
      );
      let out = '';
      ps.stdout?.on('data', (chunk) => { out += chunk.toString('utf8'); });
      ps.on('close', () => {
        const msg = out.trim();
        if (msg && typeof onLog === 'function') {
          try { onLog(`[资源管理器置前] ${msg}`); } catch (_) {}
        }
      });
      ps.unref();
    } catch (_) {}
  }
}

/**
 * 处理来自页面 __agyNativeBridge 的请求。
 */
export async function handleNativeBridgeAction(payload, context = {}) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: '无效请求体' };
  }
  const { action } = payload;

  if (action === 'reveal') {
    const resolved = normalizeLocalPath(payload.path);
    if (!resolved) return { ok: false, error: '路径无效' };
    if (!fs.existsSync(resolved)) {
      const parent = path.dirname(resolved);
      if (fs.existsSync(parent)) {
        openExplorerInForeground(parent, { selectFile: false, onLog: context.log });
        return { ok: true, path: parent, fallbackParent: true };
      }
      return { ok: false, error: `路径不存在: ${resolved}` };
    }
    const stat = fs.statSync(resolved);
    openExplorerInForeground(resolved, { selectFile: !stat.isDirectory(), onLog: context.log });
    return { ok: true, path: resolved };
  }

  if (action === 'open-external') {
    const resolved = normalizeLocalPath(payload.path);
    if (!resolved || !fs.existsSync(resolved)) {
      return { ok: false, error: `文件不存在: ${resolved || ''}` };
    }
    const child = spawn('explorer.exe', [`"${resolved.replace(/"/g, '')}"`], {
      detached: true,
      stdio: 'ignore',
      windowsVerbatimArguments: true,
    });
    child.unref();
    return { ok: true, path: resolved };
  }

  if (action === 'open-url') {
    const safeUrl = normalizeExternalUrl(payload.url || payload.path);
    if (!safeUrl) {
      return { ok: false, error: '链接无效或协议不受支持（仅支持 http/https）' };
    }
    const spawnFn = typeof context.spawnImpl === 'function' ? context.spawnImpl : spawn;
    const cmd = process.platform === 'win32'
      ? 'explorer.exe'
      : (process.platform === 'darwin' ? 'open' : 'xdg-open');
    const child = spawnFn(cmd, [safeUrl], {
      detached: true,
      stdio: 'ignore',
    });
    if (child && typeof child.unref === 'function') child.unref();
    return { ok: true, url: safeUrl };
  }

  if (action === 'read-html') {
    return bundleLocalHtmlForPreview(payload.path);
  }

  if (action === 'translate-text') {
    return translateSelectedText(payload.text, payload.targetLang || 'zh-CN');
  }

  if (action === 'read-telemetry') {
    return collectTelemetry({ conversationId: payload.conversationId || '' });
  }

  if (action === 'clean-scratch') {
    return cleanScratchCache();
  }

  if (action === 'open-brain-dir') {
    const dir = getDefaultBrainDir();
    if (!fs.existsSync(dir)) return { ok: false, error: `目录不存在: ${dir}` };
    openExplorerInForeground(dir, { selectFile: false, onLog: context.log });
    return { ok: true, path: dir };
  }

  if (action === 'check-update') {
    const cfg = typeof context.getConfig === 'function' ? context.getConfig() : {};
    return checkForUpdates({
      updateRepo: cfg.updateRepo || DEFAULT_UPDATE_REPO,
    });
  }

  if (action === 'apply-update') {
    const cfg = typeof context.getConfig === 'function' ? context.getConfig() : {};
    const res = await applyHotUpdate({
      updateRepo: cfg.updateRepo || DEFAULT_UPDATE_REPO,
      force: Boolean(payload.force),
    });
    if (res && res.ok && res.updated && typeof context.onHotUpdated === 'function') {
      setTimeout(() => {
        try { context.onHotUpdated(res); } catch (_) {}
      }, 280);
    }
    return res;
  }

  if (action === 'set-auto-update') {
    const enabled = Boolean(payload.enabled);
    if (typeof context.saveConfigPatch === 'function') {
      context.saveConfigPatch({ autoUpdate: enabled });
    }
    return {
      ok: true,
      autoUpdate: enabled,
      version: readLocalVersion(),
    };
  }

  if (action === 'set-boss-key') {
    const patch = {};
    if (typeof payload.enabled === 'boolean') patch.bossKeyEnabled = payload.enabled;
    if (typeof payload.closeToHide === 'boolean') patch.closeToHide = payload.closeToHide;
    if (typeof payload.hotkey === 'string' && payload.hotkey.trim()) patch.bossKey = payload.hotkey.trim();
    const res = typeof context.updateBossKey === 'function'
      ? context.updateBossKey({
          enabled: patch.bossKeyEnabled,
          closeToHide: patch.closeToHide,
          hotkey: patch.bossKey,
        })
      : { ok: true, enabled: patch.bossKeyEnabled, closeToHide: patch.closeToHide, hotkey: patch.bossKey };
    if (res && res.ok && typeof context.saveConfigPatch === 'function' && Object.keys(patch).length > 0) {
      if (res.hotkey) patch.bossKey = res.hotkey;
      context.saveConfigPatch(patch);
    }
    return Object.assign({ ok: true }, res || {});
  }

  if (action === 'boss-hide') {
    if (typeof context.hideBossWindow === 'function') {
      return context.hideBossWindow();
    }
    return { ok: false, error: '当前环境未启用瞬隐热键服务' };
  }

  if (action === 'get-boss-key-status') {
    const st = typeof context.getBossKeyStatus === 'function' ? context.getBossKeyStatus() : { supported: false, active: false };
    return Object.assign({ ok: true }, st);
  }

  if (action === 'notify-attention') {
    if (payload.flashTaskbar !== false && typeof context.flashBossWindow === 'function') {
      const r = await context.flashBossWindow();
      return {
        ok: true,
        flashed: Boolean(r?.flashed),
        hiddenState: Boolean(r?.hidden),
      };
    }
    return { ok: true, flashed: false, hiddenState: false };
  }

  if (action === 'wake-window') {
    if (typeof context.showBossWindow === 'function') {
      const r = await context.showBossWindow();
      return { ok: true, shown: Boolean(r?.shown) };
    }
    return { ok: false, error: '当前环境未启用窗口唤醒服务' };
  }

  if (action === 'search-transcripts') {
    return searchTranscripts({
      query: payload.query,
      limit: payload.limit,
      scope: payload.scope,
    });
  }

  if (action === 'prompts-crud') {
    return handlePromptVaultOp({
      op: payload.op,
      item: payload.item,
    });
  }

  if (action === 'inspect-context') {
    return inspectContextBreakdown({
      conversationId: payload.conversationId || '',
    });
  }

  if (action === 'export-session') {
    return exportSessionMarkdown({
      conversationId: payload.conversationId || '',
      mode: payload.mode || 'clean',
      redactPaths: payload.redactPaths !== false,
      saveToFile: Boolean(payload.saveToFile),
    });
  }

  if (action === 'git-status-diff') {
    return getGitStatusAndDiff({
      cwd: payload.cwd || '',
      file: payload.file || '',
    });
  }

  if (action === 'git-snapshot') {
    return handleGitSnapshot({
      cwd: payload.cwd || '',
      op: payload.op || 'list',
      sha: payload.sha || '',
      files: Array.isArray(payload.files) ? payload.files : [],
      label: payload.label || '',
    });
  }

  if (action === 'get-session-tree') {
    return getSessionTree({
      activeConvId: payload.activeConvId || '',
    });
  }

  if (action === 'update-session-tree') {
    return updateSessionTree({
      op: payload.op || '',
      convId: payload.convId || '',
      parentId: payload.parentId || '',
      alias: payload.alias || '',
    });
  }

  if (action === 'read-subsession-feed') {
    return readSubsessionFeed({
      conversationId: payload.conversationId || '',
      limit: payload.limit,
    });
  }

  return { ok: false, error: `不支持的操作: ${action}` };
}
