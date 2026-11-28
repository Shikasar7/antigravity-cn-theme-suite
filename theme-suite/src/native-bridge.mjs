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
} from './telemetry-collector.mjs';
import {
  checkForUpdates,
  applyHotUpdate,
  readLocalVersion,
  DEFAULT_UPDATE_REPO,
} from './updater.mjs';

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
        const child = spawn('explorer.exe', [parent], { detached: true, stdio: 'ignore' });
        child.unref();
        return { ok: true, path: parent, fallbackParent: true };
      }
      return { ok: false, error: `路径不存在: ${resolved}` };
    }
    const stat = fs.statSync(resolved);
    const args = stat.isDirectory() ? [resolved] : [`/select,${resolved}`];
    const child = spawn('explorer.exe', args, { detached: true, stdio: 'ignore' });
    child.unref();
    return { ok: true, path: resolved };
  }

  if (action === 'open-external') {
    const resolved = normalizeLocalPath(payload.path);
    if (!resolved || !fs.existsSync(resolved)) {
      return { ok: false, error: `文件不存在: ${resolved || ''}` };
    }
    const child = spawn('explorer.exe', [resolved], { detached: true, stdio: 'ignore' });
    child.unref();
    return { ok: true, path: resolved };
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
    const child = spawn('explorer.exe', [dir], { detached: true, stdio: 'ignore' });
    child.unref();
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

  return { ok: false, error: `不支持的操作: ${action}` };
}
