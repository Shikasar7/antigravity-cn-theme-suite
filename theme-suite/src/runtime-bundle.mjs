/**
 * Antigravity 2.0 美化汉化套件 — 自包含浏览器运行时 v3.9.2
 *
 * 完整功能矩阵：
 * - 六套精雕主题（黑银丝绸 WebGL2 / 暖纸莫兰迪 / 墨玉暖暗 / 霜瓷极简 / 苹果液态玻璃 / 绯墨撞色黑白红）+ 原生还原（Alt+1~6 / Alt+0）
 * - 光学动效引擎（地平线极光、指针视差微光、点击光学涟漪、棱镜聚焦呼吸、阻尼弹簧、闲置 0fps 休眠，Alt+Shift+O 切档）
 * - 硼硅玻璃全息遥测与 5h 模型配额池 + 输入框实时速率/缓存命中/上下文占比条 + 快捷光学推理强度滑条
 * - 长代码块智能一键折叠（超 18 行自动挂载玻璃收起条，零破坏原生代码与复制）
 * - 285+ 中文 UI 0ms 首帧无闪烁热切换（Alt+Shift+L）+ 划词/思考段落一键双语对照翻译
 * - 会话与文件右键菜单（打开所在文件夹 / 预览 HTML / 复制）+ HTML 内置实时渲染预览面板
 * - 自动昼夜主题配对 + 多窗口同步 + 100% 无损卸载还原
 */

import {
  THEMES,
  THEME_ORDER,
  FONT_PRESETS,
  RADIUS_PRESETS,
  SCALE_PRESETS,
  buildCoreLayoutCss,
} from './themes.mjs';
import {
  PROTECTED_SELECTOR,
  EXACT_DICT,
} from './i18n-dict.mjs';
import {
  OPTICAL_LEVELS,
  buildOpticalPageCss,
  getOpticalShadowCss,
} from './optical-module.mjs';
import { getSilkWavesRuntimeFactory } from './silk-waves-gl.mjs';

export function buildRuntimeScript(initialConfig = {}) {
  const safeDefaults = {
    theme: THEMES[initialConfig.defaultTheme] || initialConfig.defaultTheme === 'native'
      ? initialConfig.defaultTheme
      : 'midnight',
    langZh: initialConfig.defaultLangZh !== false,
    htmlPreview: initialConfig.defaultHtmlPreview !== false,
    optical: ['off', 'soft', 'immersive'].includes(initialConfig.defaultOptical)
      ? initialConfig.defaultOptical
      : 'immersive',
    showVial: initialConfig.defaultShowVial !== false,
    codeFold: initialConfig.defaultCodeFold !== false,
    showTimeline: initialConfig.defaultShowTimeline !== false,
    autoFollowSystem: Boolean(initialConfig.defaultAutoFollowSystem),
    lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink'].includes(initialConfig.lightPair)
      ? initialConfig.lightPair
      : 'warm-paper',
    darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(initialConfig.darkPair)
      ? initialConfig.darkPair
      : 'midnight',
    font: FONT_PRESETS[initialConfig.defaultFont] ? initialConfig.defaultFont : 'sarasa',
    customFont: typeof initialConfig.defaultCustomFont === 'string' ? initialConfig.defaultCustomFont.trim().slice(0, 80) : '',
    radius: RADIUS_PRESETS[initialConfig.defaultRadius] ? initialConfig.defaultRadius : 'balanced',
    scale: (() => {
      const n = Number(initialConfig.defaultScale);
      return Number.isFinite(n) && n >= 85 && n <= 130 ? String(Math.round(n)) : '100';
    })(),
    contentAlign: ['viewport', 'pane'].includes(initialConfig.defaultContentAlign)
      ? initialConfig.defaultContentAlign
      : 'viewport',
    contentWidth: (() => {
      const w = Number(initialConfig.defaultContentWidth);
      return Number.isFinite(w) && w >= 560 && w <= 1360 ? Math.round(w) : 768;
    })(),
    contentOffset: (() => {
      const o = Number(initialConfig.defaultContentOffset);
      return Number.isFinite(o) && o >= -280 && o <= 280 ? Math.round(o) : 0;
    })(),
    lineHeight: (() => {
      const lh = Number(initialConfig.defaultLineHeight);
      return Number.isFinite(lh) && lh >= 1.4 && lh <= 2.2 ? Number(lh.toFixed(2)) : 1.68;
    })(),
    paraGap: (() => {
      const pg = Number(initialConfig.defaultParaGap);
      return Number.isFinite(pg) && pg >= 4 && pg <= 24 ? Math.round(pg) : 10;
    })(),
    dockCorner: ['bottom-right', 'top-right', 'bottom-left'].includes(initialConfig.dockCorner)
      ? initialConfig.dockCorner
      : 'bottom-right',
    dockMode: ['floating', 'edge', 'topbar'].includes(initialConfig.dockMode)
      ? initialConfig.dockMode
      : 'floating',
    bossKeyEnabled: initialConfig.bossKeyEnabled !== false,
    closeToHide: initialConfig.closeToHide !== false,
    bossKey: typeof initialConfig.bossKey === 'string' && initialConfig.bossKey.trim()
      ? initialConfig.bossKey.trim()
      : 'Alt+Shift+H',
    autoUpdate: initialConfig.autoUpdate !== false,
  };

  // 预编译每套主题的基础层叠/圆角修复 CSS 与 soft/immersive 光学 CSS
  const coreLayoutCss = {};
  const opticalPageCss = {};
  for (const id of THEME_ORDER) {
    coreLayoutCss[id] = buildCoreLayoutCss(THEMES[id]);
    opticalPageCss[id] = {
      off: '',
      soft: buildOpticalPageCss(THEMES[id], 'soft'),
      immersive: buildOpticalPageCss(THEMES[id], 'immersive'),
    };
  }

  const payload = {
    defaults: safeDefaults,
    themes: THEMES,
    themeOrder: THEME_ORDER,
    fonts: FONT_PRESETS,
    radii: RADIUS_PRESETS,
    scales: SCALE_PRESETS,
    opticalLevels: OPTICAL_LEVELS,
    coreLayoutCss,
    opticalPageCss,
    opticalShadowCss: getOpticalShadowCss(),
    protectedSelector: PROTECTED_SELECTOR,
    exactDict: EXACT_DICT,
  };

  return `(function () {
  'use strict';

  const STORAGE_KEY = 'agy-theme-suite:v3';
  const STYLE_ID = 'agy-theme-suite-style';
  const HOST_ID = 'agy-theme-suite-host';
  const ATTR_THEME = 'data-agy-suite-theme';
  const PAYLOAD = ${JSON.stringify(payload)};

  if (window.__AGY_THEME_SUITE__ && typeof window.__AGY_THEME_SUITE__.destroy === 'function') {
    try {
      window.__AGY_THEME_SUITE__.destroy({ preserveState: true });
    } catch (_) {}
  }
  document.documentElement.removeAttribute('data-agy-theme');

  if (!window.__AGY_ORIG_META__) {
    const html = document.documentElement;
    const cs = getComputedStyle(html);
    const sampleBg = (cs.getPropertyValue('--background') || '').trim();
    let tokenFormat = 'direct';
    if (/^\\d+(\\.\\d+)?\\s+\\d+(\\.\\d+)?%\\s+\\d+(\\.\\d+)?%$/.test(sampleBg)) {
      tokenFormat = 'hsl-channels';
    } else if (/^\\d+\\s+\\d+\\s+\\d+$/.test(sampleBg)) {
      tokenFormat = 'rgb-channels';
    }
    window.__AGY_ORIG_META__ = {
      hadDark: html.classList.contains('dark'),
      hadLight: html.classList.contains('light'),
      origDataTheme: html.getAttribute('data-theme'),
      tokenFormat,
    };
  }
  const ORIG_META = window.__AGY_ORIG_META__;

  // ---------------- 原生 CDP 桥接 Promise 通信 ----------------
  const bridgePending = new Map();
  let bridgeSeq = 1;

  window.__AGY_BRIDGE_RESOLVE__ = function (reqId, result) {
    const entry = bridgePending.get(reqId);
    if (!entry) return;
    bridgePending.delete(reqId);
    clearTimeout(entry.timer);
    entry.resolve(result);
  };

  function hasNativeBridge() {
    return typeof window.__agyNativeBridge === 'function';
  }

  function callNativeBridge(action, extraPayload) {
    return new Promise((resolve) => {
      if (!hasNativeBridge()) {
        resolve({ ok: false, error: '本地桥接未连接（请确认后台美化守护进程正在运行）' });
        return;
      }
      const reqId = 'agy_' + Date.now() + '_' + (bridgeSeq++);
      const timer = setTimeout(() => {
        bridgePending.delete(reqId);
        resolve({ ok: false, error: '本地桥接响应超时' });
      }, 8000);
      bridgePending.set(reqId, { resolve, timer });
      try {
        const body = typeof extraPayload === 'string'
          ? { reqId, action, path: extraPayload }
          : Object.assign({ reqId, action }, extraPayload || {});
        window.__agyNativeBridge(JSON.stringify(body));
      } catch (err) {
        bridgePending.delete(reqId);
        clearTimeout(timer);
        resolve({ ok: false, error: err && err.message ? err.message : String(err) });
      }
    });
  }

  // ---------------- 颜色通道转换与 70+ 真实变量 + 光学 CSS 编译 ----------------
  function hexToHslChannels(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return (Math.round(h * 10) / 10) + ' ' + (Math.round(s * 1000) / 10) + '% ' + (Math.round(l * 1000) / 10) + '%';
  }

  function hexToRgbChannels(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return parseInt(clean.slice(0, 2), 16) + ' ' + parseInt(clean.slice(2, 4), 16) + ' ' + parseInt(clean.slice(4, 6), 16);
  }

  function formatToken(val) {
    if (ORIG_META.tokenFormat === 'hsl-channels') return hexToHslChannels(val) || val;
    if (ORIG_META.tokenFormat === 'rgb-channels') return hexToRgbChannels(val) || val;
    return val;
  }

  function resolveFontStack(state) {
    const preset = PAYLOAD.fonts[state.font] || PAYLOAD.fonts.sarasa;
    const rawCustom = String(state.customFont || '').replace(/[;{}<>\\r\\n]/g, '').trim();
    if (!rawCustom) return preset.sans;
    const formatted = rawCustom
      .split(',')
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean)
      .map((name) => (/[\\s]/.test(name) ? ('"' + name + '"') : name))
      .join(', ');
    return formatted ? (formatted + ', ' + preset.sans) : preset.sans;
  }

  function compileThemeCss(state) {
    if (!state.theme || state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      return '';
    }
    const theme = PAYLOAD.themes[state.theme];
    const font = PAYLOAD.fonts[state.font] || PAYLOAD.fonts.sarasa;
    const fontSans = resolveFontStack(state);
    const radius = PAYLOAD.radii[state.radius] || PAYLOAD.radii.balanced;
    const rawScale = Number(state.scale);
    const scalePct = Number.isFinite(rawScale) ? Math.min(130, Math.max(85, Math.round(rawScale))) : 100;
    const lineHeightVal = Number.isFinite(Number(state.lineHeight)) ? Math.min(2.2, Math.max(1.4, Number(state.lineHeight))).toFixed(2) : '1.68';
    const paraGapVal = Number.isFinite(Number(state.paraGap)) ? Math.min(24, Math.max(4, Math.round(Number(state.paraGap)))) : 10;
    const t = theme.tokens;
    const sel = 'html[' + ATTR_THEME + '="' + theme.id + '"]';
    const optCss = (PAYLOAD.opticalPageCss[theme.id] && PAYLOAD.opticalPageCss[theme.id][state.optical]) || '';

    const varDecls = [
      '--background: ' + formatToken(t.background) + ' !important;',
      '--color-background: ' + formatToken(t.background) + ' !important;',
      '--content: ' + formatToken(t.content) + ' !important;',
      '--shell: ' + formatToken(t.shell) + ' !important;',
      '--shell-canvas: ' + formatToken(t.background) + ' !important;',
      '--sidebar: ' + formatToken(t.sidebar) + ' !important;',
      '--color-sidebar: ' + formatToken(t.sidebar) + ' !important;',
      '--sidebar-background: ' + formatToken(t.sidebar) + ' !important;',
      '--sidebar-muted: ' + t.sidebarMuted + ' !important;',
      '--color-sidebar-muted: ' + t.sidebarMuted + ' !important;',
      '--sidebar-secondary: ' + t.sidebarSecondary + ' !important;',
      '--color-sidebar-secondary: ' + t.sidebarSecondary + ' !important;',
      '--sidebar-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--sidebar-primary: ' + formatToken(t.primary) + ' !important;',
      '--sidebar-primary-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--sidebar-accent: ' + formatToken(t.accent) + ' !important;',
      '--sidebar-accent-foreground: ' + formatToken(t.accentForeground) + ' !important;',
      '--sidebar-border: ' + t.border + ' !important;',
      '--sidebar-ring: ' + formatToken(t.ring) + ' !important;',
      '--onyx-frame: ' + formatToken(t.onyxFrame) + ' !important;',
      '--onyx-raised: ' + formatToken(t.onyxRaised) + ' !important;',
      '--onyx-well: ' + t.onyxWell + ' !important;',
      '--onyx-selected: ' + formatToken(t.onyxSelected) + ' !important;',
      '--onyx-key: ' + formatToken(t.onyxKey) + ' !important;',
      '--glass: ' + t.glass + ' !important;',
      '--glass-border: ' + t.glassBorder + ' !important;',
      '--glass-highlight: ' + t.glassHighlight + ' !important;',
      '--scrim: ' + t.scrim + ' !important;',
      '--card: ' + formatToken(t.card) + ' !important;',
      '--color-card: ' + formatToken(t.card) + ' !important;',
      '--card-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--popover: ' + formatToken(t.popover) + ' !important;',
      '--popover-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--muted: ' + t.muted + ' !important;',
      '--color-muted: ' + t.muted + ' !important;',
      '--muted-foreground: ' + formatToken(t.mutedForeground) + ' !important;',
      '--color-muted-foreground: ' + formatToken(t.mutedForeground) + ' !important;',
      '--placeholder: ' + formatToken(t.placeholder) + ' !important;',
      '--color-placeholder: ' + formatToken(t.placeholder) + ' !important;',
      '--foreground: ' + formatToken(t.foreground) + ' !important;',
      '--color-foreground: ' + formatToken(t.foreground) + ' !important;',
      '--border: ' + t.border + ' !important;',
      '--color-border: ' + t.border + ' !important;',
      '--card-border: ' + t.cardBorder + ' !important;',
      '--color-card-border: ' + t.cardBorder + ' !important;',
      '--input: ' + formatToken(t.input) + ' !important;',
      '--ring: ' + formatToken(t.ring) + ' !important;',
      '--focus-ring-color: ' + t.focusRing + ' !important;',
      '--focus-ring-offset-color: ' + t.focusRingOffset + ' !important;',
      '--primary: ' + formatToken(t.primary) + ' !important;',
      '--color-primary: ' + formatToken(t.primary) + ' !important;',
      '--primary-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--color-primary-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--cta: ' + formatToken(t.cta) + ' !important;',
      '--cta-foreground: ' + formatToken(t.ctaForeground) + ' !important;',
      '--secondary: ' + t.secondary + ' !important;',
      '--color-secondary: ' + t.secondary + ' !important;',
      '--secondary-foreground: ' + formatToken(t.secondaryForeground) + ' !important;',
      '--color-secondary-foreground: ' + formatToken(t.secondaryForeground) + ' !important;',
      '--accent: ' + formatToken(t.accent) + ' !important;',
      '--accent-foreground: ' + formatToken(t.accentForeground) + ' !important;',
      '--link: ' + formatToken(t.link) + ' !important;',
      '--color-link: ' + formatToken(t.link) + ' !important;',
      '--home-glow: ' + t.homeGlow + ' !important;',
      '--code-foreground: ' + formatToken(t.codeFg) + ' !important;',
      '--color-code: ' + formatToken(t.codeFg) + ' !important;',
      '--code-background: ' + formatToken(t.codeBg) + ' !important;',
      '--editor-code-block-background: ' + formatToken(t.editorCodeBg) + ' !important;',
      '--editor-line-number-foreground: ' + formatToken(t.editorLineNumber) + ' !important;',
      '--color-editorLineNumber-foreground: ' + formatToken(t.editorLineNumber) + ' !important;',
      '--editor-selection-background: ' + t.selection + ' !important;',
      '--color-selection-background: ' + t.selection + ' !important;',
      '--editor-diff-inserted-line-background: ' + t.diffInsertLine + ' !important;',
      '--color-diffEditor-insertedLineBackground: ' + t.diffInsertLine + ' !important;',
      '--editor-diff-inserted-text-background: ' + t.diffInsertText + ' !important;',
      '--color-diffEditor-insertedTextBackground: ' + t.diffInsertText + ' !important;',
      '--editor-diff-removed-line-background: ' + t.diffRemoveLine + ' !important;',
      '--color-diffEditor-removedLineBackground: ' + t.diffRemoveLine + ' !important;',
      '--editor-diff-removed-text-background: ' + t.diffRemoveText + ' !important;',
      '--color-diffEditor-removedTextBackground: ' + t.diffRemoveText + ' !important;',
      '--success: ' + formatToken(t.success) + ' !important;',
      '--color-success: ' + formatToken(t.success) + ' !important;',
      '--warning: ' + formatToken(t.warning) + ' !important;',
      '--color-warning: ' + formatToken(t.warning) + ' !important;',
      '--error: ' + formatToken(t.error) + ' !important;',
      '--color-error: ' + formatToken(t.error) + ' !important;',
      '--destructive: ' + formatToken(t.error) + ' !important;',
      '--destructive-foreground: ' + formatToken(t.primaryForeground) + ' !important;',
      '--shadow-sm: ' + t.shadowSm + ' !important;',
      '--shadow-md: ' + t.shadowMd + ' !important;',
      '--shadow-lg: ' + t.shadowLg + ' !important;',
      '--chart-1: ' + formatToken(t.chart1) + ' !important;',
      '--chart-2: ' + formatToken(t.chart2) + ' !important;',
      '--chart-3: ' + formatToken(t.chart3) + ' !important;',
      '--chart-4: ' + formatToken(t.chart4) + ' !important;',
      '--chart-5: ' + formatToken(t.chart5) + ' !important;',
      '--chart-6: ' + formatToken(t.chart6) + ' !important;',
      '--font-sans: ' + fontSans + ' !important;',
      '--default-font-family: ' + fontSans + ' !important;',
      '--font-mono: ' + font.mono + ' !important;',
      '--default-mono-font-family: ' + font.mono + ' !important;',
      '--editor-font-family: ' + font.mono + ' !important;',
      '--radius: ' + radius.md + ' !important;',
      '--agy-font-sans: ' + fontSans + ';',
      '--agy-font-mono: ' + font.mono + ';',
      '--agy-line-height: ' + lineHeightVal + ';',
      '--agy-para-gap: ' + paraGapVal + 'px;',
      '--agy-radius-sm: ' + radius.sm + ';',
      '--agy-radius-md: ' + radius.md + ';',
      '--agy-radius-lg: ' + radius.lg + ';',
      '--agy-radius-xl: ' + radius.xl + ';',
      '--agy-shadow: ' + t.shadow + ';',
    ].join('\\n  ');

    return [
      ':root, ' + sel + ', ' + sel + '.dark, ' + sel + '.light, ' + sel + ' body, ' + sel + ' body[data-agy-theme], ' + sel + ' .agy-shell, ' + sel + ' .agy-inset-shell, ' + sel + ' .agy-sheet, ' + sel + ' .surface-opaque, ' + sel + ' [data-theme] {',
      '  color-scheme: ' + theme.mode + ' !important;',
      '  ' + varDecls,
      '}',
      sel + ' { font-size: ' + scalePct + '%; }',
      sel + ', ' + sel + ' body {',
      '  background-color: ' + t.background + ' !important;',
      '  color: ' + t.foreground + ' !important;',
      '  font-family: var(--agy-font-sans) !important;',
      '  -webkit-font-smoothing: antialiased;',
      '  text-rendering: optimizeLegibility;',
      '  transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease;',
      '}',
      sel + ' code, ' + sel + ' pre, ' + sel + ' kbd, ' + sel + ' samp, ' + sel + ' .font-mono, ' + sel + ' .monaco-editor, ' + sel + ' .xterm {',
      '  font-family: var(--agy-font-mono) !important;',
      '}',
      sel + ' ::selection { background: ' + t.selection + '; color: inherit; }',
      sel + ' ::-webkit-scrollbar { width: 7px; height: 7px; }',
      sel + ' ::-webkit-scrollbar-track { background: transparent; }',
      sel + ' ::-webkit-scrollbar-thumb { background: ' + t.scrollThumb + '; border-radius: 999px; }',
      sel + ' ::-webkit-scrollbar-thumb:hover { background: ' + t.scrollThumbHover + '; }',
      (PAYLOAD.coreLayoutCss && PAYLOAD.coreLayoutCss[theme.id]) || '',
      theme.extraCss || '',
      optCss,
    ].join('\\n');
  }

  // ---------------- 状态持久化 ----------------
  // ---------------- 统一极简线性 SVG 图标体系（SF Symbols / Linear 风格，全主题自适应无 Emoji 杂乱感） ----------------
  const UI_ICONS = {
    palette: '<path d="M8 2.2 13.8 5.4 8 8.6 2.2 5.4 8 2.2Z" fill="currentColor" fill-opacity="0.16"/><path d="M2.2 8.2 8 11.4l5.8-3.2"/><path d="M2.2 10.9 8 14.1l5.8-3.2"/>',
    sparkles: '<path d="M7.2 1.8c.28 2.4 1.02 3.14 3.42 3.42-2.4.28-3.14 1.02-3.42 3.42-.28-2.4-1.02-3.14-3.42-3.42 2.4-.28 3.14-1.02 3.42-3.42Z" fill="currentColor" fill-opacity="0.18"/><path d="M12.1 9.1c.16 1.15.55 1.54 1.7 1.7-1.15.16-1.54.55-1.7 1.7-.16-1.15-.55-1.54-1.7-1.7 1.15-.16 1.54-.55 1.7-1.7Z"/>',
    sliders: '<path d="M2.5 5h11M2.5 11h11"/><circle cx="6" cy="5" r="1.7" fill="currentColor" fill-opacity="0.22"/><circle cx="10.5" cy="11" r="1.7" fill="currentColor" fill-opacity="0.22"/>',
    gauge: '<path d="M2 8.6h2.4l1.55-4.3 2.3 7.4 1.75-4.3 1.25 1.2H14"/>',
    codeFold: '<path d="M5.2 4.4 2.2 8l3 3.6M10.8 4.4 13.8 8l-3 3.6M8.9 3.1 7.1 12.9"/>',
    timeline: '<path d="M4.8 2.6v10.8"/><circle cx="4.8" cy="4.6" r="1.35" fill="currentColor"/><circle cx="4.8" cy="8.4" r="1.25"/><circle cx="4.8" cy="11.9" r="1.15"/><path d="M8.2 4.6h5.3M8.2 8.4h3.8M8.2 11.9h2.6"/>',
    contrast: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" fill-opacity="0.72" stroke="none"/>',
    dock: '<rect x="2.2" y="3" width="11.6" height="10" rx="2.2" fill="currentColor" fill-opacity="0.10"/><path d="M5.2 10.6h5.6" stroke-width="1.9"/>',
    command: '<path d="M5.6 5.6H4.3a1.65 1.65 0 1 1 1.65-1.65v8.1a1.65 1.65 0 1 1-1.65-1.65h7.4a1.65 1.65 0 1 1-1.65 1.65v-8.1a1.65 1.65 0 1 1 1.65 1.65H5.6Z"/>',
    compact: '<path d="M5 3.1 8 6.1l3-3M5 12.9 8 9.9l3 3M3 8h10"/>',
    folder: '<path d="M2.2 4.7c0-.75.6-1.35 1.35-1.35h2.7l1.25 1.35h4.95c.75 0 1.35.6 1.35 1.35v5.4c0 .75-.6 1.35-1.35 1.35H3.55c-.75 0-1.35-.6-1.35-1.35V4.7Z" fill="currentColor" fill-opacity="0.14"/>',
    globe: '<circle cx="8" cy="8" r="5.5"/><path d="M2.6 8h10.8M8 2.5c1.55 1.45 2.35 3.3 2.35 5.5S9.55 12.05 8 13.5C6.45 12.05 5.65 10.2 5.65 8S6.45 3.95 8 2.5Z"/>',
    copy: '<rect x="5.6" y="5.6" width="7.4" height="7.4" rx="1.6" fill="currentColor" fill-opacity="0.14"/><path d="M10.4 5.6V4.3c0-.85-.7-1.55-1.55-1.55H4.3c-.85 0-1.55.7-1.55 1.55v4.55c0 .85.7 1.55 1.55 1.55h1.3"/>',
    file: '<path d="M4.2 2.4h5l3.2 3.2v8c0 .6-.5 1.1-1.1 1.1H4.2c-.6 0-1.1-.5-1.1-1.1V3.5c0-.6.5-1.1 1.1-1.1Z" fill="currentColor" fill-opacity="0.12"/><path d="M9.2 2.4v3.2h3.2"/>',
    external: '<path d="M6.2 3.2h6.6v6.6M12.6 3.4 4.2 11.8"/>',
    clean: '<path d="M3 13h10M8 2.5v4.8M5.4 7.4h5.2l1 5.6H4.4l1-5.6Z" fill="currentColor" fill-opacity="0.14"/>',
    calendar: '<rect x="2.4" y="3.4" width="11.2" height="10.2" rx="1.8" fill="currentColor" fill-opacity="0.10"/><path d="M5.4 2v2.4M10.6 2v2.4M2.4 6.6h11.2"/>',
    reset: '<path d="M3.2 8a4.8 4.8 0 1 0 1.4-3.4L3 6.2"/><path d="M3 3.2v3h3"/>',
    flame: '<path d="M8.3 2.2c.5 2.1-1.4 3.2-1.4 4.8 0 .9.7 1.6 1.5 1.6.9 0 1.5-.7 1.6-1.8 1.5 1.1 2.4 2.6 2.4 4.3a4.4 4.4 0 1 1-8.8 0c0-2.5 1.6-4.4 4.7-8.9Z" fill="currentColor" fill-opacity="0.16"/>',
    moon: '<path d="M12.4 9.6A5.2 5.2 0 0 1 6.4 3.6a5.4 5.4 0 1 0 6 6Z" fill="currentColor" fill-opacity="0.16"/>',
    award: '<path d="M4.4 2.8h7.2v10.6L8 10.9l-3.6 2.5V2.8Z" fill="currentColor" fill-opacity="0.16"/>',
    crown: '<path d="M2.5 11.8 3.6 5.2 6.6 8 8 3.8 9.4 8l3-2.8 1.1 6.6H2.5Z" fill="currentColor" fill-opacity="0.16"/>',
    alignCenter: '<path d="M2.5 3.5h11M4.5 6.8h7M3.2 10.1h9.6M5.2 13.3h5.6"/>',
  };

  function uiIcon(name, size) {
    const px = size || 13;
    const body = UI_ICONS[name] || UI_ICONS.sparkles;
    return '<svg class="ui-ico" width="' + px + '" height="' + px + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function badgeIcon(id) {
    const map = {
      resonance: 'sparkles',
      streak: 'flame',
      spacetime: 'compact',
      nightowl: 'moon',
      guild: 'award',
      archmage: 'crown',
    };
    return uiIcon(map[id] || 'sparkles', 12);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('agy-theme-suite:v2') || localStorage.getItem('agy-theme-suite:v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          theme: (parsed.theme === 'native' || PAYLOAD.themes[parsed.theme]) ? parsed.theme : PAYLOAD.defaults.theme,
          langZh: typeof parsed.langZh === 'boolean' ? parsed.langZh : PAYLOAD.defaults.langZh,
          htmlPreview: typeof parsed.htmlPreview === 'boolean' ? parsed.htmlPreview : PAYLOAD.defaults.htmlPreview,
          optical: ['off', 'soft', 'immersive'].includes(parsed.optical) ? parsed.optical : PAYLOAD.defaults.optical,
          showVial: typeof parsed.showVial === 'boolean' ? parsed.showVial : PAYLOAD.defaults.showVial,
          codeFold: typeof parsed.codeFold === 'boolean' ? parsed.codeFold : PAYLOAD.defaults.codeFold,
          showTimeline: typeof parsed.showTimeline === 'boolean' ? parsed.showTimeline : PAYLOAD.defaults.showTimeline,
          autoFollowSystem: typeof parsed.autoFollowSystem === 'boolean' ? parsed.autoFollowSystem : PAYLOAD.defaults.autoFollowSystem,
          lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink'].includes(parsed.lightPair) ? parsed.lightPair : PAYLOAD.defaults.lightPair,
          darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(parsed.darkPair) ? parsed.darkPair : PAYLOAD.defaults.darkPair,
          font: PAYLOAD.fonts[parsed.font] ? parsed.font : PAYLOAD.defaults.font,
          customFont: typeof parsed.customFont === 'string' ? parsed.customFont.trim().slice(0, 80) : PAYLOAD.defaults.customFont,
          radius: PAYLOAD.radii[parsed.radius] ? parsed.radius : PAYLOAD.defaults.radius,
          scale: (() => {
            const n = Number(parsed.scale);
            return Number.isFinite(n) && n >= 85 && n <= 130 ? String(Math.round(n)) : PAYLOAD.defaults.scale;
          })(),
          contentAlign: ['viewport', 'pane'].includes(parsed.contentAlign) ? parsed.contentAlign : PAYLOAD.defaults.contentAlign,
          contentWidth: (() => {
            const w = Number(parsed.contentWidth);
            return Number.isFinite(w) && w >= 560 && w <= 1360 ? Math.round(w) : PAYLOAD.defaults.contentWidth;
          })(),
          contentOffset: (() => {
            const o = Number(parsed.contentOffset);
            return Number.isFinite(o) && o >= -280 && o <= 280 ? Math.round(o) : PAYLOAD.defaults.contentOffset;
          })(),
          lineHeight: (() => {
            const lh = Number(parsed.lineHeight);
            return Number.isFinite(lh) && lh >= 1.4 && lh <= 2.2 ? Number(lh.toFixed(2)) : PAYLOAD.defaults.lineHeight;
          })(),
          paraGap: (() => {
            const pg = Number(parsed.paraGap);
            return Number.isFinite(pg) && pg >= 4 && pg <= 24 ? Math.round(pg) : PAYLOAD.defaults.paraGap;
          })(),
          dockCorner: ['bottom-right', 'top-right', 'bottom-left'].includes(parsed.dockCorner)
            ? parsed.dockCorner
            : PAYLOAD.defaults.dockCorner,
          dockMode: ['floating', 'edge', 'topbar'].includes(parsed.dockMode)
            ? parsed.dockMode
            : PAYLOAD.defaults.dockMode,
          bossKeyEnabled: typeof parsed.bossKeyEnabled === 'boolean' ? parsed.bossKeyEnabled : PAYLOAD.defaults.bossKeyEnabled,
          closeToHide: typeof parsed.closeToHide === 'boolean' ? parsed.closeToHide : PAYLOAD.defaults.closeToHide,
          bossKey: typeof parsed.bossKey === 'string' && parsed.bossKey.trim() ? parsed.bossKey.trim() : PAYLOAD.defaults.bossKey,
          autoUpdate: typeof parsed.autoUpdate === 'boolean' ? parsed.autoUpdate : PAYLOAD.defaults.autoUpdate,
        };
      }
    } catch (_) {}
    return Object.assign({}, PAYLOAD.defaults);
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  let state = loadState();
  let panelOpen = false;
  let panelTab = 'appearance'; // 'appearance' | 'features' | 'system'
  const panelAccordions = { visual: false, typography: false, dock: false, dev: false };
  let vialCardOpen = false;
  let translatedCount = 0;
  let silkEngine = null;

  ${getSilkWavesRuntimeFactory()}

  function syncSilkWavesBackground() {
    const shouldRun = state.theme === 'midnight' && state.optical !== 'off';
    if (!shouldRun) {
      if (silkEngine) {
        try { silkEngine.destroy(); } catch (_) {}
        silkEngine = null;
      }
      return;
    }
    const nextOpts = state.optical === 'immersive'
      ? { opacity: 0.44, speed: 0.28, fade: 2, interactive: true, cursorSize: 55, cursorStrength: 0.62 }
      : { opacity: 0.24, speed: 0.18, fade: 2, interactive: true, cursorSize: 45, cursorStrength: 0.42 };
    if (!silkEngine) {
      silkEngine = createSilkWavesEngine(nextOpts);
    } else {
      silkEngine.setOptions(nextOpts);
    }
  }

  // ---------------- 无损中文 UI 翻译引擎 ----------------
  const LOWER_DICT = new Map(
    Object.entries(PAYLOAD.exactDict).map(([k, v]) => [k.toLowerCase(), v])
  );
  function zhDuration(raw) {
    return String(raw || '')
      .replace(/(\\d+)\\s*days?\\b/gi, '$1 天')
      .replace(/(\\d+)\\s*hours?\\b/gi, '$1 小时')
      .replace(/(\\d+)\\s*minutes?\\b/gi, '$1 分钟')
      .replace(/(\\d+)\\s*seconds?\\b/gi, '$1 秒')
      .replace(/(\\d+)d\\b/gi, '$1 天')
      .replace(/(\\d+)h\\b/gi, '$1 小时')
      .replace(/(\\d+)m\\b/gi, '$1 分钟')
      .replace(/,\\s*/g, ' ')
      .replace(/\\s+/g, ' ')
      .trim();
  }

  const COMPILED_PATTERNS = [
    { re: /^(\\d+)\\s+files?\\s+changed$/i, fn: (_, n) => '已变更 ' + n + ' 个文件' },
    { re: /^(\\d+)\\s+tasks?\\s+running$/i, fn: (_, n) => n + ' 个任务运行中' },
    { re: /^(\\d+)\\s+subagents?$/i, fn: (_, n) => '子智能体 ' + n },
    { re: /^(\\d+)\\s+artifacts?$/i, fn: (_, n) => '产物 ' + n },
    { re: /^(\\d+)\\s+seconds?\\s+ago$/i, fn: (_, n) => n + ' 秒前' },
    { re: /^(\\d+)\\s+minutes?\\s+ago$/i, fn: (_, n) => n + ' 分钟前' },
    { re: /^(\\d+)\\s+hours?\\s+ago$/i, fn: (_, n) => n + ' 小时前' },
    { re: /^(\\d+)\\s+days?\\s+ago$/i, fn: (_, n) => n + ' 天前' },
    { re: /^(\\d+)\\s*s\\s+ago$/i, fn: (_, n) => n + ' 秒前' },
    { re: /^(\\d+)\\s*m\\s+ago$/i, fn: (_, n) => n + ' 分钟前' },
    { re: /^(\\d+)\\s*h\\s+ago$/i, fn: (_, n) => n + ' 小时前' },
    { re: /^(\\d+)\\s*d\\s+ago$/i, fn: (_, n) => n + ' 天前' },
    { re: /^Thought for (\\d+)\\s*s$/i, fn: (_, n) => '已思考 ' + n + ' 秒' },
    { re: /^Thought for (\\d+)\\s+seconds?$/i, fn: (_, n) => '已思考 ' + n + ' 秒' },
    { re: /^Worked for (\\d+)\\s*s$/i, fn: (_, n) => '已耗时 ' + n + ' 秒' },
    { re: /^Worked for (\\d+)\\s*m$/i, fn: (_, n) => '已耗时 ' + n + ' 分钟' },
    { re: /^Worked for (\\d+)\\s*m\\s+(\\d+)\\s*s$/i, fn: (_, m, s) => '已耗时 ' + m + ' 分 ' + s + ' 秒' },
    { re: /^Explored (\\d+)\\s+files?$/i, fn: (_, n) => '已查阅 ' + n + ' 个文件' },
    { re: /^Analyzed (\\d+)\\s+files?$/i, fn: (_, n) => '已分析 ' + n + ' 个文件' },
    { re: /^Edited (\\d+)\\s+files?$/i, fn: (_, n) => '已编辑 ' + n + ' 个文件' },
    { re: /^Read (\\d+)\\s+lines?$/i, fn: (_, n) => '已读取 ' + n + ' 行' },
    { re: /^(\\d+)\\/(\\d+)\\s+steps$/i, fn: (_, a, b) => a + '/' + b + ' 步骤' },
    { re: /^(\\d+)\\/(\\d+)\\s+steps\\.\\s*Show plan$/i, fn: (_, a, b) => a + '/' + b + ' 步骤 · 查看计划' },
    { re: /^Turn (\\d+) of (\\d+)$/i, fn: (_, a, b) => '第 ' + a + ' / ' + b + ' 轮' },
    { re: /^Load older messages,\\s*showing (\\d+) of (\\d+)$/i, fn: (_, a, b) => '加载更早消息（当前显示 ' + a + ' / ' + b + ' 条）' },
    { re: /^Version\\s+([\\d.]+.*)$/i, fn: (_, v) => '版本 ' + v },
    { re: /^(\\d+)%\\s+left$/i, fn: (_, n) => '剩余 ' + n + '%' },
    { re: /^Resets in\\s+(.+)$/i, fn: (_, t) => '重置倒计时：' + zhDuration(t) },
    { re: /^You have used some of your weekly limit,\\s*it will fully refresh in\\s+(.+?)\\.?$/i, fn: (_, t) => '已消耗部分每周额度，将在 ' + zhDuration(t) + ' 后完全刷新。' },
    { re: /^You have used some of your 5-hour limit,\\s*it will fully refresh in\\s+(.+?)\\.?$/i, fn: (_, t) => '已消耗部分 5 小时额度，将在 ' + zhDuration(t) + ' 后完全刷新。' },
    { re: /^Your plan:\\s*(.+)$/i, fn: (_, p) => '当前方案：' + p },
    { re: /^Show (\\d+) breakdowns?$/i, fn: (_, n) => '展开 ' + n + ' 项明细' },
    { re: /^Hide (\\d+) breakdowns?$/i, fn: (_, n) => '收起 ' + n + ' 项明细' },
    { re: /^Just now$/i, fn: () => '刚刚' },
    { re: /^Yesterday$/i, fn: () => '昨天' },
    { re: /^Today$/i, fn: () => '今天' },
  ];

  const origTextMap = new WeakMap();
  const translatedNodes = new Set();
  const translatedAttrEls = new Set();

  function isCodeLike(text) {
    const s = text.trim();
    if (!s || s.length > 260) return true;
    if (/^https?:\\/\\//i.test(s)) return true;
    if (/^[A-Za-z]:\\\\/.test(s) || /^\\/[\\w.-]+\\//.test(s)) return true;
    if (/[{};=<>\`\\\\|]/.test(s)) return true;
    if (/^[\\w-]+\\.(ts|tsx|js|jsx|mjs|cjs|json|md|css|html|py|go|rs|sh|ps1|yaml|yml)$/i.test(s)) return true;
    if (/^[a-z]+([A-Z][a-z0-9]+)+$/.test(s)) return true;
    if (/^[a-z0-9]+_[a-z0-9_]+$/.test(s)) return true;
    return false;
  }

  const PATTERN_FAST_PREFIX = /^(?:\\d|thought\\b|worked\\b|explored\\b|analyzed\\b|edited\\b|read\\b|turn\\b|load\\b|version\\b|resets\\b|you have\\b|your plan:|show\\b|hide\\b|just now$|yesterday$|today$)/i;

  function translateText(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 260) return null;
    if (!/[A-Za-z]/.test(trimmed) || /[\\u4e00-\\u9fff]/.test(trimmed)) return null;
    if (isCodeLike(trimmed)) return null;
    let hit = PAYLOAD.exactDict[trimmed] || LOWER_DICT.get(trimmed.toLowerCase());
    if (!hit && PATTERN_FAST_PREFIX.test(trimmed)) {
      for (const p of COMPILED_PATTERNS) {
        if (p.re.test(trimmed)) {
          hit = trimmed.replace(p.re, p.fn);
          break;
        }
      }
    }
    if (!hit || hit === trimmed) return null;
    const lead = (raw.match(/^\\s*/) || [''])[0];
    const tail = (raw.match(/\\s*$/) || [''])[0];
    return lead + hit + tail;
  }

  function isProtectedElement(el) {
    if (!el || el.nodeType !== 1) return true;
    try {
      return Boolean(el.closest(PAYLOAD.protectedSelector));
    } catch (_) {
      return false;
    }
  }

  function translateAttributes(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.id === HOST_ID || (el.closest && el.closest('#' + HOST_ID))) return;
    const attrs = ['placeholder', 'data-placeholder', 'title', 'aria-label'];
    for (const attr of attrs) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      const origKey = 'data-agy-orig-' + attr;
      const zhKey = 'data-agy-zh-' + attr;
      // 若属性仍等于上次写入的译文，直接跳过，零重复写入
      if (el.getAttribute(zhKey) === val) continue;
      const zh = translateText(val);
      if (zh) {
        el.setAttribute(origKey, val);
        el.setAttribute(zhKey, zh);
        if (el.getAttribute(attr) !== zh) el.setAttribute(attr, zh);
        translatedAttrEls.add(el);
      } else if (el.hasAttribute(zhKey)) {
        // React 已将该属性改为无需翻译的新值，清理旧缓存避免回退覆盖
        el.removeAttribute(origKey);
        el.removeAttribute(zhKey);
      }
    }
  }

  function restoreAllI18n() {
    translatedNodes.forEach((node) => {
      if (origTextMap.has(node)) {
        const rec = origTextMap.get(node);
        const orig = typeof rec === 'string' ? rec : rec.orig;
        if (node.nodeValue !== orig) node.nodeValue = orig;
        origTextMap.delete(node);
      }
    });
    translatedNodes.clear();

    const attrs = ['placeholder', 'data-placeholder', 'title', 'aria-label'];
    translatedAttrEls.forEach((el) => {
      for (const attr of attrs) {
        const origKey = 'data-agy-orig-' + attr;
        const zhKey = 'data-agy-zh-' + attr;
        if (el.hasAttribute(origKey)) {
          if (el.getAttribute(attr) === el.getAttribute(zhKey)) {
            el.setAttribute(attr, el.getAttribute(origKey));
          }
          el.removeAttribute(origKey);
          el.removeAttribute(zhKey);
        }
      }
    });
    translatedAttrEls.clear();
    translatedCount = 0;
  }

  const SUBTREE_SKIP_SELECTOR = 'code,pre,kbd,samp,var,script,style,noscript,svg,math,.monaco-editor,.monaco-diff-editor,.xterm,.cm-editor,.CodeMirror,.hljs,.shiki,[data-code-block],[data-language],[data-agy-no-i18n],#agy-theme-suite-host';

  function translateTextNode(node, fastTrusted) {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent) return;
    if (parent.isContentEditable || parent.tagName === 'TEXTAREA' || parent.tagName === 'INPUT') return;
    if (!fastTrusted && isProtectedElement(parent)) return;
    const cur = node.nodeValue;
    const prev = origTextMap.get(node);
    // 若仍是上次已写入的中文译文，跳过不重算；若 React 复用节点写入了新值，则以新值为准刷新缓存
    if (prev && cur === prev.zh) return;
    const zh = translateText(cur);
    if (zh) {
      origTextMap.set(node, { orig: cur, zh });
      if (node.nodeValue !== zh) node.nodeValue = zh;
      translatedNodes.add(node);
    } else if (prev) {
      origTextMap.delete(node);
      translatedNodes.delete(node);
    }
  }

  function pruneDetachedI18nNodes() {
    if (translatedNodes.size > 400) {
      translatedNodes.forEach((n) => {
        if (!n.isConnected) translatedNodes.delete(n);
      });
    }
    if (translatedAttrEls.size > 200) {
      translatedAttrEls.forEach((el) => {
        if (!el.isConnected) translatedAttrEls.delete(el);
      });
    }
    translatedCount = translatedNodes.size + translatedAttrEls.size;
  }

  const i18nNodeFilter = {
    acceptNode(node) {
      if (node.nodeType === 1) {
        if (node.id === HOST_ID || (node.hasAttribute && node.hasAttribute('data-agy-no-i18n'))) {
          return NodeFilter.FILTER_REJECT;
        }
        try {
          if (node.matches && node.matches(SUBTREE_SKIP_SELECTOR)) {
            return NodeFilter.FILTER_REJECT;
          }
        } catch (_) {}
        return NodeFilter.FILTER_ACCEPT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  };

  let isApplyingI18n = false;

  function applyI18nSubtree(root, budget) {
    if (!state.langZh || !root) return false;
    isApplyingI18n = true;
    let truncated = false;
    try {
      if (root.nodeType === 3) {
        translateTextNode(root, false);
        translatedCount = translatedNodes.size + translatedAttrEls.size;
        return false;
      }
      if (root.nodeType === 1) {
        if (root.id === HOST_ID || (root.hasAttribute && root.hasAttribute('data-agy-no-i18n'))) return false;
        translateAttributes(root);
        if (isProtectedElement(root)) {
          // 若是 contenteditable 容器，允许仅翻译内部 placeholder 属性而不触碰正文
          if (!root.isContentEditable) return false;
        }
      }
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
        i18nNodeFilter
      );
      let node = walker.nextNode();
      while (node) {
        if (budget) {
          budget.visited++;
          if ((budget.visited & 127) === 0 && (budget.visited > budget.maxNodes || performance.now() > budget.deadline)) {
            truncated = true;
            break;
          }
        }
        if (node.nodeType === 1) {
          translateAttributes(node);
        } else if (node.nodeType === 3) {
          translateTextNode(node, true);
        }
        node = walker.nextNode();
      }
      translatedCount = translatedNodes.size + translatedAttrEls.size;
      return truncated;
    } finally {
      isApplyingI18n = false;
    }
  }

  // ---------------- 长代码块智能一键折叠（语言标签 + 顶部/底部双端可展开） ----------------
  function detectCodeLang(pre) {
    const direct = (pre.getAttribute('data-language') || pre.getAttribute('data-lang') || '').trim();
    if (direct && direct.length <= 16) return direct;
    const codeEl = pre.querySelector('code');
    if (codeEl) {
      const m = String(codeEl.className || '').match(/\\b(?:language|lang)-([a-z0-9+#_-]{1,16})/i);
      if (m) return m[1];
    }
    const prev = pre.previousElementSibling;
    if (prev && prev.children && prev.children.length <= 4) {
      const txt = (prev.innerText || '').trim().split(/\\s+/)[0] || '';
      if (/^(js|jsx|ts|tsx|mjs|cjs|py|python|css|scss|html|xml|json|yaml|yml|bash|sh|zsh|powershell|ps1|sql|go|rust|rs|java|kotlin|cpp|c|csharp|cs|md|markdown|diff|toml|dockerfile|text|txt)$/i.test(txt)) {
        return txt;
      }
    }
    return '';
  }

  function cleanupCodeFolds() {
    document.querySelectorAll('.agy-code-fold-btn, .agy-code-fold-bottom').forEach((btn) => btn.remove());
    document.querySelectorAll('pre[data-agy-fold-bound]').forEach((pre) => {
      pre.removeAttribute('data-agy-fold-bound');
      pre.removeAttribute('data-agy-folded');
    });
  }

  function enhanceLongCodeBlocks() {
    if (!state.codeFold) {
      cleanupCodeFolds();
      return;
    }
    const pres = document.querySelectorAll('pre');
    for (const pre of pres) {
      if (pre.closest('#' + HOST_ID) || pre.closest('.monaco-editor')) continue;
      if (pre.hasAttribute('data-agy-fold-bound')) continue;
      const text = pre.textContent || '';
      const lineCount = text.split('\\n').length;
      if (lineCount < 18 && pre.scrollHeight < 380) continue;

      const lang = detectCodeLang(pre);
      const langHtml = lang
        ? ('<span class="agy-fold-lang">' + lang.replace(/[<>&"]/g, '') + '</span>')
        : '';

      pre.setAttribute('data-agy-fold-bound', '1');
      pre.setAttribute('data-agy-folded', 'false');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-code-fold-btn';
      btn.setAttribute('data-agy-no-i18n', '1');

      const bottomBtn = document.createElement('button');
      bottomBtn.type = 'button';
      bottomBtn.className = 'agy-code-fold-bottom';
      bottomBtn.setAttribute('data-agy-no-i18n', '1');
      bottomBtn.innerHTML = '⌄ 展开全部代码' + (lang ? (' · ' + lang.toUpperCase()) : '') + ' · 共 ' + lineCount + ' 行';

      const syncFoldLabels = (folded) => {
        btn.innerHTML = langHtml + '<span>' + (folded ? ('展开全部 · ' + lineCount + ' 行') : ('收起代码 · ' + lineCount + ' 行')) + '</span>';
      };
      syncFoldLabels(false);

      const toggleFold = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const nextFolded = pre.getAttribute('data-agy-folded') !== 'true';
        pre.setAttribute('data-agy-folded', nextFolded ? 'true' : 'false');
        syncFoldLabels(nextFolded);
      };
      btn.addEventListener('click', toggleFold);
      bottomBtn.addEventListener('click', toggleFold);

      pre.insertBefore(btn, pre.firstChild);
      pre.appendChild(bottomBtn);
    }
  }

  // ---------------- 实时上下文全息遥测（本地真实日志 + DOM 流式速率融合） ----------------
  let telemetry = {
    turns: 0,
    estTokens: 0,
    pct: 4,
    codeBlocks: 0,
    chars: 0,
    source: 'dom',
    model: '',
    modelDisplay: '',
    tps: 0,
    ttftSec: 0,
    cacheHitPct: 0,
    sessionCacheHitPct: 0,
    totalCacheRead: 0,
    breakdown: { system: 0, conversation: 0, tools: 0 },
    pools: [
      { id: 'geminiPro', label: 'Gemini Pro / Neon', color: '#9D7BF7', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY', remainingPct7d: 100, usedTokens7d: 0, calls7d: 0, resetText7d: 'READY' },
      { id: 'geminiFlash', label: 'Gemini Flash', color: '#58C4DC', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY', remainingPct7d: 100, usedTokens7d: 0, calls7d: 0, resetText7d: 'READY' },
      { id: 'claude', label: 'Claude Pool', color: '#5E9EFF', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY', remainingPct7d: 100, usedTokens7d: 0, calls7d: 0, resetText7d: 'READY' },
    ],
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
      totalNewTokens: 0,
      totalMessages: 0,
      totalCachedTokens: 0,
      adventure: { level: 1, rank: 'F', title: '见习冒险者', color: '#94A3B8', expPct: 0 },
      badges: [],
      streakDays: 0,
      topModelDisplay: '',
      heatmap: [],
    },
    storage: { totalMb: 0, scratchMb: 0, scratchFiles: 0 },
    isStreaming: false,
    compactedPending: false,
    compactedFromTokens: 0,
    compactedSummaryTokens: 0,
    compactCount: 0,
  };
  let remoteTelemetry = null;
  let lastConvIdPolled = '';
  let lastQuickTelRefreshTs = 0;
  let selectedHmIdx = -1;
  let themeTransitionRunning = false;
  let lastStreamChars = 0;
  let lastStreamTime = 0;
  let streamStartTs = 0;
  let liveStreamTps = 0;
  let liveTtftSec = 0;
  let vialTab = 'quota'; // 'quota' | 'activity'
  let quotaWindowTab = '5h'; // '5h' | '7d'
  let updateState = { busy: false, checked: false, hasUpdate: false, latestVersion: '', error: '' };
  let effortCardOpen = false;
  let effortSwitching = false;
  let effortDragging = false;
  let effortDragPointerId = null;
  let effortDragPreviewKey = '';
  let effortPendingKey = '';
  let effortInternalEscape = false;
  let effortJustDraggedUntil = 0;
  let isUpdatingInjected = false;
  let lastInlineTelSig = '';
  let lastInlineEffSig = '';
  let lastCtxStripSig = '';

  const EFFORT_LEVELS = [
    { key: 'low', label: '低', en: 'Low', desc: '毫秒级响应 · 轻快日常任务', pct: 25, bars: 1, aliases: ['low', '低', 'minimal', '最简'] },
    { key: 'medium', label: '中', en: 'Medium', desc: '均衡响应速度与逻辑推理', pct: 50, bars: 2, aliases: ['medium', '中'] },
    { key: 'high', label: '高', en: 'High', desc: '深度代码分析与复杂排障', pct: 75, bars: 3, aliases: ['high', '高'] },
    { key: 'extra-high', label: '极高', en: 'Extra', desc: '极限推理算力 · 系统架构与攻坚', pct: 100, bars: 4, aliases: ['extra high', 'xhigh', 'extra', '极高'] },
  ];

  function extractConversationId() {
    try {
      const m = (location.pathname || '').match(/\\/c\\/([a-zA-Z0-9_-]{8,80})/);
      return m ? m[1] : '';
    } catch (_) {
      return '';
    }
  }

  function formatCompactNum(n) {
    const num = Number(n) || 0;
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return String(Math.round(num));
  }

  function readNativeModelEffort() {
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    let modelName = telemetry.modelDisplay || 'Gemini';
    let levelKey = 'high';
    if (trig) {
      const aria = String(trig.getAttribute('aria-label') || '');
      const text = String(trig.innerText || '').trim().replace(/\\s+/g, ' ');
      const mAria = aria.match(/current:\\s*([^.]+)/i);
      const raw = (mAria ? mAria[1] : text).trim();
      if (/extra\\s*high|xhigh|极高/i.test(raw)) levelKey = 'extra-high';
      else if (/\\bhigh\\b|高/i.test(raw)) levelKey = 'high';
      else if (/\\bmedium\\b|中/i.test(raw)) levelKey = 'medium';
      else if (/\\blow\\b|\\bminimal\\b|低|最简/i.test(raw)) levelKey = 'low';
      const cleanedModel = raw
        .replace(/\\b(extra\\s*high|xhigh|high|medium|low|minimal)\\b/ig, '')
        .replace(/(极高|最简|高|中|低)\\s*$/g, '')
        .trim();
      if (cleanedModel) modelName = cleanedModel;
    } else if (telemetry.model) {
      if (/xhigh|extra/i.test(telemetry.model)) levelKey = 'extra-high';
      else if (/high/i.test(telemetry.model)) levelKey = 'high';
      else if (/medium|med/i.test(telemetry.model)) levelKey = 'medium';
      else if (/low|min/i.test(telemetry.model)) levelKey = 'low';
    }
    const levelObj = EFFORT_LEVELS.find((l) => l.key === levelKey) || EFFORT_LEVELS[2];
    return { modelName, levelKey: levelObj.key, levelObj, hasTrigger: Boolean(trig) };
  }

  function mergeTelemetrySnapshot() {
    const bubbles = document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble');
    const isStreaming = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    const cur = remoteTelemetry && remoteTelemetry.current;
    const hasTranscript = Boolean(cur && cur.contextTokens > 0);
    // 关键性能保护：禁止整页读取 innerText（会强制触发全页同步布局重排）；
    // 仅在流式输出或无真实日志降级时读取局部容器的 textContent.length（零重排、快百倍）
    let chars = telemetry.chars || 0;
    if (isStreaming || !hasTranscript) {
      const scopeEl = boundScrollEl || readingPaneEl || document.querySelector('.agy-inset-shell') || document.body;
      chars = (scopeEl && scopeEl.textContent) ? scopeEl.textContent.length : 0;
    }
    const codeBlocks = hasTranscript
      ? (telemetry.codeBlocks || 0)
      : Array.from(document.querySelectorAll('pre')).filter((el) => !el.closest('#' + HOST_ID)).length;
    const now = performance.now();

    if (isStreaming) {
      if (!streamStartTs) {
        streamStartTs = now;
        lastStreamChars = chars;
        lastStreamTime = now;
      } else if (chars > lastStreamChars + 6 && now - lastStreamTime >= 300) {
        if (!liveTtftSec && streamStartTs) {
          liveTtftSec = Math.max(0.2, Number(((now - streamStartTs) / 1000).toFixed(2)));
        }
        const deltaChars = chars - lastStreamChars;
        const dtSec = (now - lastStreamTime) / 1000;
        const instantTps = Math.min(420, Math.max(4, (deltaChars / 2.2) / dtSec));
        liveStreamTps = liveStreamTps > 0 ? (liveStreamTps * 0.65 + instantTps * 0.35) : instantTps;
        lastStreamChars = chars;
        lastStreamTime = now;
      }
    } else if (streamStartTs) {
      streamStartTs = 0;
      lastStreamChars = chars;
      lastStreamTime = now;
      // 刚结束一轮输出时立即刷新本地日志，获取精确 Token 与缓存命中率
      setTimeout(() => refreshRemoteTelemetry(), 500);
    }

    const domEstTokens = Math.max(1200, Math.round(chars / 2.2) + bubbles.length * 1400 + codeBlocks * 260);
    const maxWindow = (remoteTelemetry && remoteTelemetry.contextWindow) || 512000;

    if (hasTranscript) {
      const displayTps = isStreaming && liveStreamTps > 0
        ? Number(liveStreamTps.toFixed(1))
        : (cur.tps > 0 ? cur.tps : Number(liveStreamTps.toFixed(1)));
      telemetry = {
        turns: cur.userTurns || bubbles.length,
        estTokens: cur.contextTokens,
        pct: Math.min(100, Number(cur.contextPct) || Math.round((cur.contextTokens / maxWindow) * 100)),
        codeBlocks,
        chars,
        source: 'transcript',
        model: cur.model || '',
        modelDisplay: cur.modelDisplay || '',
        tps: displayTps,
        ttftSec: liveTtftSec || cur.stepDurationSec || 0,
        cacheHitPct: Number(cur.latestCacheHitPct) || 0,
        sessionCacheHitPct: Number(cur.sessionCacheHitPct) || 0,
        totalCacheRead: cur.totalCacheRead || 0,
        breakdown: cur.breakdown || { system: 0, conversation: cur.contextTokens, tools: 0 },
        pools: (remoteTelemetry && remoteTelemetry.pools) || telemetry.pools,
        weekly: (remoteTelemetry && remoteTelemetry.weekly) || telemetry.weekly,
        trajectory: (remoteTelemetry && remoteTelemetry.trajectory) || telemetry.trajectory,
        storage: (remoteTelemetry && remoteTelemetry.storage) || telemetry.storage,
        isStreaming,
        compactedPending: Boolean(cur.compactedPending),
        compactedFromTokens: Number(cur.compactedFromTokens) || 0,
        compactedSummaryTokens: Number(cur.compactedSummaryTokens) || 0,
        compactCount: Number(cur.compactCount) || 0,
      };
    } else {
      const pct = Math.min(99, Math.max(1, Number(((domEstTokens / maxWindow) * 100).toFixed(1))));
      const sys = Math.min(domEstTokens, 12000);
      const rem = Math.max(0, domEstTokens - sys);
      const tools = Math.round(rem * Math.min(0.65, codeBlocks * 0.08));
      telemetry = {
        turns: bubbles.length,
        estTokens: domEstTokens,
        pct,
        codeBlocks,
        chars,
        source: 'dom',
        model: '',
        modelDisplay: '',
        tps: Number(liveStreamTps.toFixed(1)),
        ttftSec: liveTtftSec,
        cacheHitPct: 0,
        sessionCacheHitPct: 0,
        totalCacheRead: 0,
        breakdown: { system: sys, conversation: Math.max(0, rem - tools), tools },
        pools: (remoteTelemetry && remoteTelemetry.pools) || telemetry.pools,
        weekly: (remoteTelemetry && remoteTelemetry.weekly) || telemetry.weekly,
        trajectory: (remoteTelemetry && remoteTelemetry.trajectory) || telemetry.trajectory,
        storage: (remoteTelemetry && remoteTelemetry.storage) || telemetry.storage,
        isStreaming,
        compactedPending: false,
        compactedFromTokens: 0,
        compactedSummaryTokens: 0,
        compactCount: 0,
      };
    }
    return telemetry;
  }

  function computeTelemetry() {
    return mergeTelemetrySnapshot();
  }

  let telemetryInFlight = false;
  async function refreshRemoteTelemetry(force) {
    if (!hasNativeBridge() || telemetryInFlight) return;
    if (!force && remoteTelemetry && document.visibilityState === 'hidden') return;
    telemetryInFlight = true;
    try {
      const cid = extractConversationId();
      lastConvIdPolled = cid;
      const res = await callNativeBridge('read-telemetry', { conversationId: cid });
      if (res && res.ok) {
        remoteTelemetry = res;
        mergeTelemetrySnapshot();
        renderVial();
        syncComposerInlineWidgets();
      }
    } catch (_) {
    } finally {
      telemetryInFlight = false;
    }
  }

  let mutationTimer = null;
  let overflowI18nRaf = 0;
  const overflowI18nRoots = new Set();

  function scheduleOverflowI18n() {
    if (overflowI18nRaf || overflowI18nRoots.size === 0) return;
    overflowI18nRaf = requestAnimationFrame(() => {
      overflowI18nRaf = 0;
      if (!state.langZh || overflowI18nRoots.size === 0) {
        overflowI18nRoots.clear();
        return;
      }
      const roots = Array.from(overflowI18nRoots);
      overflowI18nRoots.clear();
      const deadline = performance.now() + 14;
      for (let i = 0; i < roots.length; i++) {
        const r = roots[i];
        if (!document.contains(r)) continue;
        // 每帧至少完整消化 1 个溢出的子树，彻底避免反复重入死循环
        if (i > 0 && performance.now() > deadline) {
          for (let j = i; j < roots.length; j++) overflowI18nRoots.add(roots[j]);
          scheduleOverflowI18n();
          break;
        }
        applyI18nSubtree(r, null);
      }
    });
  }

  function hasAncestorInSet(el, set) {
    if (!el || set.size <= 1) return false;
    let p = el.parentElement;
    let depth = 0;
    while (p && depth < 12) {
      if (set.has(p)) return true;
      p = p.parentElement;
      depth++;
    }
    return false;
  }

  const observer = new MutationObserver((mutations) => {
    if (isApplyingI18n || isUpdatingInjected) return;
    const syncElementRoots = new Set();
    const syncTextNodes = new Set();
    const syncAttrEls = new Set();
    let needsHousekeeping = false;
    let touchedTitleMenu = false;
    let hasAddedElement = false;

    for (const m of mutations) {
      const target = m.target;
      if (!target) continue;
      if (target.id === HOST_ID) continue;
      if (target.nodeType === 1 && target.closest && (target.closest('#' + HOST_ID) || target.closest('[data-agy-injected]'))) continue;
      if (target.nodeType === 3 && target.parentElement && target.parentElement.closest && (target.parentElement.closest('#' + HOST_ID) || target.parentElement.closest('[data-agy-injected]'))) continue;

      if (m.type === 'childList') {
        if (target.nodeType === 1 && target.closest && target.closest('[data-testid="title-menu-bar"]')) {
          touchedTitleMenu = true;
        }
        for (let i = 0; i < m.addedNodes.length; i++) {
          const n = m.addedNodes[i];
          if (n.nodeType === 1) {
            if (n.id === HOST_ID || n.hasAttribute('data-agy-injected')) continue;
            needsHousekeeping = true;
            hasAddedElement = true;
            if (state.langZh) syncElementRoots.add(n);
            if (!touchedTitleMenu && ((n.matches && n.matches('.border-menu-border')) || (n.querySelector && n.querySelector('.border-menu-border')))) {
              touchedTitleMenu = true;
            }
          } else if (n.nodeType === 3) {
            needsHousekeeping = true;
            if (state.langZh) syncTextNodes.add(n);
          }
        }
      } else if (m.type === 'characterData') {
        const rec = origTextMap.get(target);
        if (rec && target.nodeValue === rec.zh) continue;
        needsHousekeeping = true;
        if (state.langZh) syncTextNodes.add(target);
      } else if (m.type === 'attributes') {
        if (state.langZh && target.nodeType === 1) {
          syncAttrEls.add(target);
        }
      }
    }

    // 关键：所有新增与变更 UI（设置页、子标签、浮层、菜单、侧栏）均在 MutationObserver 微任务阶段
    // （浏览器首帧绘制前 0ms）同步直翻，彻底消除“先显示英文再跳到中文”的闪烁！
    if (state.langZh) {
      if (syncAttrEls.size > 0) {
        isApplyingI18n = true;
        try {
          syncAttrEls.forEach((el) => {
            if (document.contains(el)) translateAttributes(el);
          });
        } finally {
          isApplyingI18n = false;
        }
      }
      if (syncTextNodes.size > 0) {
        isApplyingI18n = true;
        try {
          syncTextNodes.forEach((tn) => {
            if (!document.contains(tn)) return;
            const p = tn.parentElement;
            if (p && (syncElementRoots.has(p) || hasAncestorInSet(p, syncElementRoots))) return;
            translateTextNode(tn, false);
          });
          translatedCount = translatedNodes.size + translatedAttrEls.size;
        } finally {
          isApplyingI18n = false;
        }
      }
      if (syncElementRoots.size > 0) {
        const budget = { maxNodes: 4000, deadline: performance.now() + 14, visited: 0 };
        syncElementRoots.forEach((el) => {
          if (!document.contains(el)) return;
          if (hasAncestorInSet(el, syncElementRoots)) return;
          if (budget.visited > budget.maxNodes || performance.now() > budget.deadline) {
            overflowI18nRoots.add(el);
            return;
          }
          if (applyI18nSubtree(el, budget)) {
            overflowI18nRoots.add(el);
          }
        });
        if (overflowI18nRoots.size > 0) scheduleOverflowI18n();
      }
    }

    if (touchedTitleMenu) {
      injectTitleMenuUpdateOption();
    }

    // 新增 DOM 节点时 0ms 同步检查正文/输入框容器是否均已绑定，避免冷启动或切会话时错位闪烁
    if (hasAddedElement && state.theme !== 'native' && !isReadingLayoutBound()) {
      syncReadingLayout();
    }

    if (needsHousekeeping && !mutationTimer) {
      mutationTimer = setTimeout(() => {
        mutationTimer = null;
        pruneDetachedI18nNodes();
        if (state.codeFold) enhanceLongCodeBlocks();
        const curCid = extractConversationId();
        const nowTs = Date.now();
        if (curCid && curCid !== lastConvIdPolled) {
          lastQuickTelRefreshTs = nowTs;
          refreshRemoteTelemetry();
        } else if (nowTs - lastQuickTelRefreshTs >= 5000 && state.showVial) {
          // 捕获 /compact 或新一轮对话落盘，节流至 5s 刷新一次（流式结束时有额外 500ms 精确拉取）
          lastQuickTelRefreshTs = nowTs;
          refreshRemoteTelemetry();
        }
        computeTelemetry();
        renderVial();
        syncComposerInlineWidgets();
        // 仅在正文或输入框容器尚未挂载/切换会话被重建时重新绑定（常规流式与 resize 零重排）
        if (!isReadingLayoutBound()) {
          syncReadingLayout();
        }
        syncPromptTimeline();
      }, 300);
    }
  });

  // ---------------- 正文视觉居中与自由排版引擎 ----------------
  let readingPaneRo = null;
  let readingPaneEl = null;
  let readingComposerWrapEl = null;
  let readingComposerColEl = null;
  let readingMsgWrapEl = null;
  let readingMsgColEl = null;

  function isReadingLayoutBound() {
    if (state.theme === 'native' || !PAYLOAD.themes[state.theme]) return true;
    if (!readingPaneEl || !document.contains(readingPaneEl)) return false;
    if (!readingComposerWrapEl || !document.contains(readingComposerWrapEl) || readingComposerWrapEl.getAttribute('data-agy-chat-wrap') !== '1') return false;
    if (!readingComposerColEl || !document.contains(readingComposerColEl) || readingComposerColEl.getAttribute('data-agy-chat-col') !== '1') return false;
    if (readingMsgWrapEl && readingMsgColEl) {
      if (!document.contains(readingMsgWrapEl) || readingMsgWrapEl.getAttribute('data-agy-chat-wrap') !== '1') return false;
      if (!document.contains(readingMsgColEl) || readingMsgColEl.getAttribute('data-agy-chat-col') !== '1') return false;
      return true;
    }
    // 冷启动或新对话发出首条消息时，正文视口可能晚于输入框挂载：仅在出现候选节点时触发绑定
    return !readingPaneEl.querySelector('[data-testid="autoscroll-viewport"] > div.mx-auto.w-full, div.mx-auto.w-full');
  }

  function cleanupReadingLayout() {
    if (readingPaneRo) {
      try { readingPaneRo.disconnect(); } catch (_) {}
      readingPaneRo = null;
    }
    readingPaneEl = null;
    readingComposerWrapEl = null;
    readingComposerColEl = null;
    readingMsgWrapEl = null;
    readingMsgColEl = null;
    document.querySelectorAll('[data-agy-chat-col="1"]').forEach((el) => el.removeAttribute('data-agy-chat-col'));
    document.querySelectorAll('[data-agy-chat-wrap="1"]').forEach((el) => el.removeAttribute('data-agy-chat-wrap'));
    const rs = document.documentElement.style;
    rs.removeProperty('--agy-col-max-w');
    rs.removeProperty('--agy-wrap-base-pad');
    rs.removeProperty('--agy-col-pad-l');
    rs.removeProperty('--agy-col-pad-r');
    rs.removeProperty('--agy-line-height');
    rs.removeProperty('--agy-para-gap');
    rs.removeProperty('font-size');
  }

  function applyLiveTypographyVars() {
    const rs = document.documentElement.style;
    if (state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      cleanupReadingLayout();
      return;
    }
    const colW = Math.min(1360, Math.max(560, Math.round(Number(state.contentWidth) || 768)));
    const scalePct = Math.min(130, Math.max(85, Math.round(Number(state.scale) || 100)));
    const lh = Math.min(2.2, Math.max(1.4, Number(state.lineHeight) || 1.68)).toFixed(2);
    const pg = Math.min(24, Math.max(4, Math.round(Number(state.paraGap) || 10)));
    rs.setProperty('--agy-col-max-w', colW + 'px');
    rs.setProperty('--agy-line-height', lh);
    rs.setProperty('--agy-para-gap', pg + 'px');
    rs.setProperty('font-size', scalePct + '%');
  }

  function syncReadingLayout() {
    if (state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      cleanupReadingLayout();
      return;
    }
    applyLiveTypographyVars();

    const composer = document.querySelector('.surface-composer-card');
    let composerCol = null;
    let composerWrap = null;
    let paneEl = null;

    if (composer) {
      let cur = composer;
      for (let i = 0; i < 10 && cur && cur !== document.body; i++) {
        const mw = getComputedStyle(cur).maxWidth;
        if (cur.getAttribute('data-agy-chat-col') === '1' || (mw && mw !== 'none' && parseFloat(mw) >= 560)) {
          composerCol = cur;
          break;
        }
        cur = cur.parentElement;
      }
      if (composerCol && composerCol.parentElement) {
        composerWrap = composerCol.parentElement;
        paneEl = composerWrap.parentElement;
      }
    }

    let msgCol = null;
    let msgWrap = null;
    if (paneEl) {
      // 优先精确匹配主聊天视口 [data-testid="autoscroll-viewport"] 的直接子列，避免误匹配其他 mx-auto 区块
      const vpCol = paneEl.querySelector('[data-testid="autoscroll-viewport"] > div.mx-auto.w-full');
      if (vpCol && !vpCol.closest('#' + HOST_ID)) {
        const mw = getComputedStyle(vpCol).maxWidth;
        if (vpCol.getAttribute('data-agy-chat-col') === '1' || (mw && mw !== 'none' && parseFloat(mw) >= 560)) {
          msgCol = vpCol;
          msgWrap = vpCol.parentElement;
        }
      }
      if (!msgCol) {
        const candidates = paneEl.querySelectorAll('div.mx-auto.w-full');
        for (const el of candidates) {
          if (el.closest('#' + HOST_ID)) continue;
          const mw = getComputedStyle(el).maxWidth;
          if (el.getAttribute('data-agy-chat-col') === '1' || (mw && mw !== 'none' && parseFloat(mw) >= 560)) {
            msgCol = el;
            msgWrap = el.parentElement;
            break;
          }
        }
      }
    }
    if (!msgCol) {
      const bubble = document.querySelector('[data-testid="user-message-bubble"], .agy-user-bubble');
      let cur = bubble;
      for (let i = 0; i < 16 && cur && cur !== document.body; i++) {
        const mw = getComputedStyle(cur).maxWidth;
        if (cur.getAttribute('data-agy-chat-col') === '1' || (cur.classList && cur.classList.contains('mx-auto') && mw && mw !== 'none' && parseFloat(mw) >= 560)) {
          msgCol = cur;
          msgWrap = cur.parentElement;
          break;
        }
        cur = cur.parentElement;
      }
    }

    if (composerCol) composerCol.setAttribute('data-agy-chat-col', '1');
    if (composerWrap) composerWrap.setAttribute('data-agy-chat-wrap', '1');
    if (msgCol) msgCol.setAttribute('data-agy-chat-col', '1');
    if (msgWrap) msgWrap.setAttribute('data-agy-chat-wrap', '1');
    readingComposerColEl = composerCol;
    readingComposerWrapEl = composerWrap;
    readingMsgColEl = msgCol;
    readingMsgWrapEl = msgWrap;

    const measureEl = paneEl || msgWrap || composerWrap;
    if (measureEl && typeof ResizeObserver === 'function' && measureEl !== readingPaneEl) {
      if (readingPaneRo) {
        try { readingPaneRo.disconnect(); } catch (_) {}
      }
      readingPaneEl = measureEl;
      readingPaneRo = new ResizeObserver(() => {
        if (state.theme !== 'native') {
          syncReadingLayout();
          onChatScroll();
        }
      });
      try { readingPaneRo.observe(measureEl); } catch (_) {}
    }

    const rs = document.documentElement.style;
    if (!measureEl) {
      rs.setProperty('--agy-wrap-base-pad', '16px');
      rs.setProperty('--agy-col-pad-l', '0px');
      rs.setProperty('--agy-col-pad-r', '0px');
      return;
    }

    const rect = measureEl.getBoundingClientRect();
    const wWin = window.innerWidth || 0;
    const wPane = rect.width || 0;
    if (wWin <= 0 || wPane <= 0) return;

    const basePad = wPane < 480 ? 8 : (wPane < 640 ? 12 : 16);
    rs.setProperty('--agy-wrap-base-pad', basePad + 'px');

    const desiredColW = Number(state.contentWidth) || 768;
    const availW = wPane - basePad * 2;
    const baseDelta = state.contentAlign === 'viewport'
      ? ((wWin / 2) - (rect.left + rect.right) / 2)
      : 0;
    const userOffset = Math.min(280, Math.max(-280, Math.round(Number(state.contentOffset) || 0)));
    const maxShift = availW > desiredColW + 16 ? Math.floor((availW - desiredColW) / 2) : 0;
    const shift = Math.max(-maxShift, Math.min(maxShift, Math.round(baseDelta + userOffset)));

    if (shift < 0) {
      rs.setProperty('--agy-col-pad-l', '0px');
      rs.setProperty('--agy-col-pad-r', (Math.abs(shift) * 2) + 'px');
    } else if (shift > 0) {
      rs.setProperty('--agy-col-pad-l', (shift * 2) + 'px');
      rs.setProperty('--agy-col-pad-r', '0px');
    } else {
      rs.setProperty('--agy-col-pad-l', '0px');
      rs.setProperty('--agy-col-pad-r', '0px');
    }
  }

  // ---------------- 应用样式到页面 ----------------
  function applyTheme() {
    const html = document.documentElement;
    let styleEl = document.getElementById(STYLE_ID);

    if (state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      if (styleEl) styleEl.remove();
      html.removeAttribute(ATTR_THEME);
      html.classList.toggle('dark', ORIG_META.hadDark);
      html.classList.toggle('light', ORIG_META.hadLight);
      cleanupReadingLayout();
      syncSilkWavesBackground();
      if (hasNativeBridge()) {
        try { window.__agyNativeBridge(JSON.stringify({ action: 'sync-color-scheme', mode: 'auto' })); } catch (_) {}
      }
      return;
    }

    const theme = PAYLOAD.themes[state.theme];
    html.setAttribute(ATTR_THEME, theme.id);
    if (theme.mode === 'dark') {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
    }

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    styleEl.textContent = compileThemeCss(state);
    syncReadingLayout();
    syncSilkWavesBackground();
    if (hasNativeBridge()) {
      try { window.__agyNativeBridge(JSON.stringify({ action: 'sync-color-scheme', mode: theme.mode })); } catch (_) {}
    }
  }

  function applyI18n() {
    if (state.langZh) {
      applyI18nSubtree(document.body || document.documentElement);
    } else {
      restoreAllI18n();
    }
  }

  // ---------------- 文件路径提取工具 ----------------
  function decodeFileUriToPath(uri) {
    if (!uri || typeof uri !== 'string') return null;
    let s = uri.trim().split('#')[0].split('?')[0];
    if (/^file:\\/\\//i.test(s)) {
      s = s.replace(/^file:\\/\\/\\//i, '');
      try { s = decodeURIComponent(s); } catch (_) {}
      if (/^\\/[A-Za-z]:\\//.test(s)) s = s.slice(1);
      if (/^[A-Za-z]:\\//.test(s)) s = s.replace(/\\//g, '\\\\');
      return s;
    }
    if (/^[A-Za-z]:[\\\\/]/.test(s)) {
      return s.replace(/\\//g, '\\\\');
    }
    return null;
  }

  function findFileTargetInfo(targetEl) {
    if (!targetEl) return null;
    const node = targetEl.nodeType === 1 ? targetEl : targetEl.parentElement;
    if (!node || node.nodeType !== 1) return null;
    if (node.closest && node.closest('#' + HOST_ID)) return null;

    // 1. 优先匹配显式文件 URI 属性（[data-uri] / a[href^="file://"]），避免被内层无关 [title] 截断
    let el = node.closest('[data-uri], a[href^="file://"]');
    let localPath = null;
    if (el) {
      localPath = decodeFileUriToPath(el.getAttribute('data-uri') || el.getAttribute('href') || '');
    }

    // 2. 向上遍历查找带本地文件路径的 [title]（如 d:\... 或 C:\...）
    if (!localPath) {
      let cur = node;
      for (let i = 0; i < 6 && cur && cur.nodeType === 1; i++) {
        const title = cur.getAttribute && cur.getAttribute('title');
        if (title && (/^[A-Za-z]:[\\\\/].+/.test(title) || /^file:\\/\\//i.test(title))) {
          localPath = decodeFileUriToPath(title);
          if (localPath) {
            el = cur;
            break;
          }
        }
        cur = cur.parentElement;
      }
    }

    // 3. 兼容行内 <code> 或文本节点中的完整 Windows 路径（如 C:\Projects\...\file.ext）
    if (!localPath) {
      const codeEl = node.closest('code, a, button, span');
      const txt = codeEl ? (codeEl.innerText || '').trim() : '';
      if (txt && txt.length <= 260) {
        const pathMatch = txt.match(/([A-Za-z]:[\\\\/][^\\s"'<>|*?]+(?:[\\\\/][^\\s"'<>|*?]+)*)/);
        if (pathMatch) {
          localPath = decodeFileUriToPath(pathMatch[1]);
          el = codeEl;
        }
      }
    }

    if (!localPath) return null;
    const parts = localPath.split(/[\\\\/]/);
    const name = parts[parts.length - 1] || localPath;
    const isHtml = /\\.(html?|svg)$/i.test(name);
    return { el: el || node, localPath, name, isHtml };
  }

  // ---------------- Shadow DOM：极光层 + 涟漪层 + 液位试管 + 悬浮面板 + 右键菜单 + HTML 预览 + 划词翻译 ----------------
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483640;';
  const shadow = host.attachShadow({ mode: 'open' });

  const dockStyle = document.createElement('style');
  dockStyle.textContent = \`
    * { box-sizing: border-box; font-family: "PingFang SC", "Microsoft YaHei UI", "Segoe UI Variable", system-ui, sans-serif; }
    .dock-wrap {
      position: fixed;
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 2147483640;
    }
    .dock-wrap.bottom-right { right: 18px; bottom: 18px; align-items: flex-end; }
    .dock-wrap.top-right { right: 18px; top: 38px; align-items: flex-end; flex-direction: column-reverse; }
    .dock-wrap.bottom-left { left: 18px; bottom: 18px; align-items: flex-start; }

    .trigger-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 34px;
      padding: 0 12px 0 10px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-pill-bg);
      color: var(--d-fg);
      backdrop-filter: blur(14px);
      box-shadow: var(--d-shadow);
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease, border-color 140ms ease;
      opacity: 0.90;
      user-select: none;
    }
    .trigger-pill:hover { opacity: 1; transform: translateY(-1px); border-color: var(--d-accent); }
    .dots { display: inline-flex; align-items: center; gap: 3px; }
    .dot { width: 8px; height: 8px; border-radius: 999px; border: 1px solid rgba(128,128,128,0.28); }
    .pill-badge {
      font-size: 11px;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--d-accent-soft);
      color: var(--d-accent);
      font-weight: 600;
    }

    .panel {
      width: 364px;
      max-width: calc(100vw - 32px);
      max-height: calc(100vh - 82px);
      overflow-y: auto;
      scrollbar-width: thin;
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      box-shadow: var(--d-shadow);
      padding: 13px 14px;
      display: none;
      flex-direction: column;
      gap: 10px;
      animation: popIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .panel::-webkit-scrollbar { width: 5px; }
    .panel::-webkit-scrollbar-thumb { background: var(--d-border); border-radius: 999px; }
    .panel.open { display: flex; }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(7px) scale(0.975); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes panelTabIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .panel-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      padding: 3px;
      border-radius: 11px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .panel-tab {
      position: relative;
      border: none;
      background: transparent;
      color: var(--d-muted);
      font-size: 11.5px;
      font-weight: 550;
      padding: 6px 6px;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: background 160ms ease, color 160ms ease, box-shadow 160ms ease;
    }
    .panel-tab:hover { color: var(--d-fg); }
    .panel-tab.active {
      background: var(--d-accent);
      color: var(--d-accent-fg);
      font-weight: 650;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
    }
    .tab-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: #34D399;
      box-shadow: 0 0 6px #34D399;
    }
    .panel-pane {
      display: flex;
      flex-direction: column;
      gap: 9px;
      animation: panelTabIn 190ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .group-card {
      border-radius: 12px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      padding: 10px 11px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .group-title {
      font-size: 10.5px;
      font-weight: 650;
      letter-spacing: 0.04em;
      color: var(--d-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .group-divider {
      height: 1px;
      background: var(--d-border);
      opacity: 0.7;
    }

    /* 丝滑 60fps CSS Grid 弹簧折叠卡片（grid-template-rows: 0fr -> 1fr，不重绘 DOM） */
    .acc-card {
      border-radius: 12px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      overflow: hidden;
      transition: border-color 180ms ease, box-shadow 200ms ease;
    }
    .acc-card:hover { border-color: var(--d-accent); }
    .acc-card.open { border-color: var(--d-accent); }
    .acc-head {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--d-fg);
      padding: 9px 11px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-align: left;
      transition: background 140ms ease;
    }
    .acc-head:hover { background: var(--d-hover); }
    .acc-head-l {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      min-width: 0;
    }
    .acc-head-r {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .acc-summary {
      font-size: 10.5px;
      color: var(--d-muted);
      padding: 1px 7px;
      border-radius: 999px;
      background: var(--d-hover);
      max-width: 138px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .acc-chevron {
      width: 16px;
      height: 16px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--d-muted);
      transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms ease;
    }
    .acc-card.open .acc-chevron {
      transform: rotate(180deg);
      color: var(--d-accent);
    }
    .acc-body-wrap {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      transition: grid-template-rows 310ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
    }
    .acc-card.open .acc-body-wrap {
      grid-template-rows: 1fr;
      opacity: 1;
    }
    .acc-body-inner {
      overflow: hidden;
      min-height: 0;
    }
    .acc-body {
      padding: 9px 11px 11px;
      border-top: 1px solid var(--d-border);
      display: flex;
      flex-direction: column;
      gap: 9px;
      transform: translateY(-5px);
      transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .acc-card.open .acc-body {
      transform: translateY(0);
    }
    .kbd-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5px;
      font-size: 10.5px;
      color: var(--d-muted);
    }
    .kbd-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      padding: 4px 6px;
      border-radius: 7px;
      background: var(--d-hover);
    }
    .typo-slider-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .typo-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      color: var(--d-fg);
    }
    .typo-val {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--d-hover);
      color: var(--d-muted);
    }
    .typo-range {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 4px;
      border-radius: 999px;
      background: var(--d-border);
      outline: none;
      cursor: pointer;
    }
    .typo-range::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      background: var(--d-accent);
      border: 2px solid var(--d-bg);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
      cursor: pointer;
      transition: transform 140ms ease;
    }
    .typo-range::-webkit-slider-thumb:hover { transform: scale(1.14); }
    .font-input-row {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .font-input {
      flex: 1;
      min-width: 0;
      height: 27px;
      padding: 0 9px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-fg);
      font-size: 11.5px;
      font-family: inherit;
      outline: none;
      transition: border-color 140ms ease;
    }
    .font-input:focus { border-color: var(--d-accent); }
    .font-input::placeholder { color: var(--d-muted); opacity: 0.72; }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--d-border);
    }
    .head-title { font-size: 13px; font-weight: 650; display: flex; align-items: center; gap: 6px; }
    .kbd {
      font-size: 10.5px;
      padding: 1px 6px;
      border-radius: 6px;
      border: 1px solid var(--d-border);
      color: var(--d-muted);
      font-family: ui-monospace, Consolas, monospace;
    }
    .icon-btn {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--d-muted);
      cursor: pointer;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .icon-btn:hover { background: var(--d-hover); color: var(--d-fg); }

    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .theme-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 8px;
      border-radius: 12px;
      border: 1.5px solid var(--d-border);
      background: var(--d-card-bg);
      cursor: pointer;
      text-align: left;
      color: var(--d-fg);
      transition: border-color 150ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease;
    }
    .theme-card:hover { transform: translateY(-2px); border-color: var(--d-accent); }
    .theme-card.active { border-color: var(--d-accent); box-shadow: 0 0 0 2px var(--d-accent-soft); }
    .theme-card.wide { grid-column: span 2; }
    .theme-card.wide .mini-window { height: 56px; position: relative; }
    .mini-window { height: 42px; border-radius: 7px; overflow: hidden; display: flex; border: 1px solid rgba(128,128,128,0.22); }
    .mini-side { width: 28%; padding: 4px 4px; display: flex; flex-direction: column; gap: 3px; }
    .mini-pill { height: 6px; border-radius: 999px; width: 88%; }
    .mini-bar { height: 3.5px; border-radius: 999px; width: 70%; opacity: 0.45; }
    .mini-main { flex: 1; padding: 5px; display: flex; flex-direction: column; justify-content: space-between; }
    .mini-bubble { height: 7px; width: 62%; border-radius: 4px; align-self: flex-end; }
    .mini-code { height: 15px; width: 100%; border-radius: 4px; padding: 3px 4px; display: flex; flex-direction: column; gap: 2.5px; }
    .mini-line { height: 2.5px; border-radius: 999px; }

    .card-meta { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
    .card-name { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-key { font-size: 10px; color: var(--d-muted); font-family: ui-monospace, Consolas, monospace; flex-shrink: 0; }
    .card-tag { font-size: 10.5px; color: var(--d-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .native-btn {
      width: 100%;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px dashed var(--d-border);
      background: transparent;
      color: var(--d-muted);
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 140ms ease;
    }
    .native-btn:hover, .native-btn.active {
      border-style: solid;
      border-color: var(--d-accent);
      color: var(--d-fg);
      background: var(--d-accent-soft);
    }

    .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
    .row-label { color: var(--d-fg); font-weight: 500; display: flex; align-items: center; gap: 6px; }
    .row-sub { font-size: 11px; color: var(--d-muted); }

    .switch {
      position: relative;
      width: 36px;
      height: 20px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-hover);
      cursor: pointer;
      padding: 0;
      flex-shrink: 0;
      transition: background 150ms ease;
    }
    .switch.on { background: var(--d-accent); border-color: var(--d-accent); }
    .switch::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      border-radius: 999px;
      background: #ffffff;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
      box-shadow: 0 1px 3px rgba(0,0,0,0.24);
    }
    .switch.on::after { transform: translateX(16px); }

    .ui-ico {
      display: inline-block;
      vertical-align: middle;
      flex-shrink: 0;
    }
    .chip-row {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .chip-toggle {
      padding: 7px 9px;
      border-radius: 10px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-muted);
      font-size: 11.5px;
      font-weight: 550;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      text-align: left;
      transition: border-color 150ms ease, background 150ms ease, color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 150ms ease;
    }
    .chip-toggle:hover {
      border-color: var(--d-accent);
      color: var(--d-fg);
      transform: translateY(-1px);
    }
    .chip-toggle.on {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
      color: var(--d-fg);
      font-weight: 600;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
    }
    .chip-l {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }
    .chip-ico {
      width: 22px;
      height: 22px;
      border-radius: 7px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--d-hover);
      color: var(--d-muted);
      flex-shrink: 0;
      transition: background 150ms ease, color 150ms ease;
    }
    .chip-toggle.on .chip-ico {
      background: var(--d-accent);
      color: var(--d-accent-fg);
    }
    .chip-dot {
      width: 5.5px;
      height: 5.5px;
      border-radius: 999px;
      background: var(--d-border);
      flex-shrink: 0;
      transition: background 150ms ease, box-shadow 150ms ease;
    }
    .chip-toggle.on .chip-dot {
      background: var(--d-accent);
      box-shadow: 0 0 7px var(--d-accent);
    }
    .acc-ico {
      width: 22px;
      height: 22px;
      border-radius: 7px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--d-hover);
      color: var(--d-accent);
      flex-shrink: 0;
    }

    .seg {
      display: inline-flex;
      gap: 3px;
      padding: 2px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .seg-btn {
      border: none;
      background: transparent;
      color: var(--d-muted);
      font-size: 11px;
      padding: 4px 7px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 120ms ease;
    }
    .seg-btn:hover { color: var(--d-fg); }
    .seg-btn.active { background: var(--d-accent); color: var(--d-accent-fg); font-weight: 600; }

    .footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--d-border);
    }
    .util-btn {
      flex: 1;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-muted);
      font-size: 11px;
      cursor: pointer;
      transition: all 120ms ease;
    }
    .util-btn:hover { color: var(--d-fg); border-color: var(--d-accent); }

    .ctx-menu {
      position: fixed;
      pointer-events: auto;
      min-width: 210px;
      max-width: 300px;
      padding: 6px;
      border-radius: 12px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(20px);
      box-shadow: var(--d-shadow);
      display: none;
      flex-direction: column;
      gap: 2px;
      z-index: 2147483645;
      animation: popIn 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ctx-menu.open { display: flex; }
    .ctx-head {
      padding: 5px 8px 6px;
      font-size: 11px;
      color: var(--d-muted);
      border-bottom: 1px solid var(--d-border);
      margin-bottom: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ctx-item {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--d-fg);
      font-size: 12px;
      padding: 7px 9px;
      border-radius: 8px;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: background 110ms ease;
    }
    .ctx-item:hover { background: var(--d-accent-soft); }
    .ctx-item.primary { font-weight: 600; color: var(--d-accent); }

    .preview-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.36);
      backdrop-filter: blur(5px);
      pointer-events: auto;
      display: none;
      align-items: center;
      justify-content: flex-end;
      padding: 14px;
      z-index: 2147483644;
    }
    .preview-backdrop.open { display: flex; }
    .preview-backdrop.fullscreen { justify-content: center; padding: 12px; }
    .preview-shell {
      width: min(1080px, 72vw);
      height: calc(100vh - 28px);
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.42);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 220ms cubic-bezier(0.22, 1, 0.36, 1);
      transition: width 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .preview-backdrop.fullscreen .preview-shell { width: calc(100vw - 24px); height: calc(100vh - 24px); }
    .preview-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      border-bottom: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .preview-title-wrap { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .preview-title { font-size: 13px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .preview-path { font-size: 11px; color: var(--d-muted); font-family: ui-monospace, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .preview-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .pv-btn {
      border: 1px solid var(--d-border);
      background: transparent;
      color: var(--d-fg);
      font-size: 11.5px;
      padding: 5px 9px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 120ms ease;
    }
    .pv-btn:hover { border-color: var(--d-accent); background: var(--d-accent-soft); }
    .pv-btn.active { background: var(--d-accent); color: var(--d-accent-fg); border-color: var(--d-accent); font-weight: 600; }
    .preview-body { flex: 1; min-height: 0; position: relative; background: #ffffff; }
    .preview-iframe { width: 100%; height: 100%; border: none; display: block; background: #ffffff; }
    .preview-source {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 16px;
      overflow: auto;
      background: var(--d-card-bg);
      color: var(--d-fg);
      font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
      font-size: 12.5px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
      display: none;
    }

    .toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%) translateY(12px);
      padding: 7px 14px;
      border-radius: 999px;
      background: var(--d-panel-bg);
      color: var(--d-fg);
      border: 1px solid var(--d-accent);
      box-shadow: var(--d-shadow);
      font-size: 12px;
      font-weight: 500;
      opacity: 0;
      pointer-events: none;
      visibility: hidden;
      transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1), visibility 180ms ease;
      backdrop-filter: blur(12px);
      z-index: 2147483647;
    }
    .toast.show { opacity: 1; visibility: visible; transform: translateX(-50%) translateY(0); }
  \` + PAYLOAD.opticalShadowCss;
  shadow.appendChild(dockStyle);

  // 光学极光层 + 指针视差聚光 + 点击涟漪层
  const auroraLayer = document.createElement('div');
  auroraLayer.className = 'aurora-layer';
  auroraLayer.innerHTML =
    '<div class="aurora-blob aurora-top-left"></div>' +
    '<div class="aurora-blob aurora-top-right"></div>' +
    '<div class="aurora-blob aurora-horizon"></div>' +
    '<div class="cursor-glow" id="agy-cursor-glow"></div>';
  shadow.appendChild(auroraLayer);

  const rippleStage = document.createElement('div');
  rippleStage.className = 'ripple-stage';
  shadow.appendChild(rippleStage);

  const dockWrap = document.createElement('div');
  dockWrap.className = 'dock-wrap ' + state.dockCorner;
  const panel = document.createElement('div');
  panel.className = 'panel';
  const vialCard = document.createElement('div');
  vialCard.className = 'vial-card';
  const dockBar = document.createElement('div');
  dockBar.className = 'dock-bar';

  const vialBtn = document.createElement('button');
  vialBtn.className = 'vial-btn';
  vialBtn.type = 'button';
  vialBtn.title = '对话上下文液位遥测（点击查看详情）';

  const triggerBtn = document.createElement('button');
  triggerBtn.className = 'trigger-pill';
  triggerBtn.type = 'button';

  dockBar.appendChild(vialBtn);
  dockBar.appendChild(triggerBtn);
  dockWrap.appendChild(vialCard);
  dockWrap.appendChild(panel);
  dockWrap.appendChild(dockBar);
  shadow.appendChild(dockWrap);

  const topBarCluster = document.createElement('div');
  topBarCluster.className = 'top-bar-cluster';

  const topQuotaPill = document.createElement('button');
  topQuotaPill.type = 'button';
  topQuotaPill.className = 'top-quota-pill';
  topQuotaPill.title = '5h 滚动模型额度与缓存命中遥测（Alt+Shift+Q 展开详情）';

  const topThemePill = document.createElement('button');
  topThemePill.type = 'button';
  topThemePill.className = 'top-theme-pill hidden';
  topThemePill.title = '展开美化汉化控制面板（Alt+Shift+T）';

  topBarCluster.appendChild(topQuotaPill);
  topBarCluster.appendChild(topThemePill);
  shadow.appendChild(topBarCluster);

  const promptRail = document.createElement('div');
  promptRail.className = 'prompt-rail';
  promptRail.setAttribute('aria-label', '对话节点快速跳转');
  shadow.appendChild(promptRail);

  const promptTip = document.createElement('div');
  promptTip.className = 'prompt-tip';
  shadow.appendChild(promptTip);

  const scrollBottomBtn = document.createElement('button');
  scrollBottomBtn.type = 'button';
  scrollBottomBtn.className = 'scroll-bottom-btn';
  scrollBottomBtn.textContent = '↓ 回到底部';
  shadow.appendChild(scrollBottomBtn);

  const effortCard = document.createElement('div');
  effortCard.className = 'effort-card';
  shadow.appendChild(effortCard);

  const ctxMenu = document.createElement('div');
  ctxMenu.className = 'ctx-menu';
  shadow.appendChild(ctxMenu);

  const selTransPill = document.createElement('button');
  selTransPill.type = 'button';
  selTransPill.className = 'sel-trans-pill';
  selTransPill.innerHTML = uiIcon('globe', 13) + '<span>译为中文</span>';
  shadow.appendChild(selTransPill);

  const transPopover = document.createElement('div');
  transPopover.className = 'trans-popover';
  shadow.appendChild(transPopover);

  const previewBackdrop = document.createElement('div');
  previewBackdrop.className = 'preview-backdrop';
  previewBackdrop.innerHTML =
    '<div class="preview-shell">' +
      '<div class="preview-bar">' +
        '<div class="preview-title-wrap">' +
          '<div class="preview-title" id="pv-title">HTML 实时预览</div>' +
          '<div class="preview-path" id="pv-path"></div>' +
        '</div>' +
        '<div class="preview-actions">' +
          '<button type="button" class="pv-btn active" data-pv="mode-render">渲染预览</button>' +
          '<button type="button" class="pv-btn" data-pv="mode-source">查看源码</button>' +
          '<button type="button" class="pv-btn" data-pv="refresh">刷新</button>' +
          '<button type="button" class="pv-btn" data-pv="reveal">打开文件夹</button>' +
          '<button type="button" class="pv-btn" data-pv="external">系统浏览器</button>' +
          '<button type="button" class="pv-btn" data-pv="fullscreen">全屏</button>' +
          '<button type="button" class="icon-btn" data-pv="close" title="关闭 (Esc)">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="preview-body">' +
        '<iframe class="preview-iframe" id="pv-frame" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-same-origin"></iframe>' +
        '<pre class="preview-source" id="pv-source"></pre>' +
      '</div>' +
    '</div>';
  shadow.appendChild(previewBackdrop);

  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  shadow.appendChild(toastEl);

  const cursorGlow = shadow.getElementById('agy-cursor-glow');

  let toastTimer = null;
  // ---------------- 一键填入 /compact + 长对话右侧节点刻度轨 + 圆形扩散切肤 ----------------
  let compactFillCooldownUntil = 0;

  function findSlashCompactOption() {
    const candidates = Array.from(
      document.querySelectorAll('[role="listbox"] [role="option"], [role="menu"] [role="menuitem"]')
    ).filter((el) => !el.closest('#' + HOST_ID) && el.offsetParent !== null);
    if (candidates.length === 0) return null;
    // 精准匹配 Antigravity 斜杠菜单中的 /compact（「压缩 Compact the conversation now ...」）
    let idx = candidates.findIndex((el) => {
      const t = (el.innerText || '').trim();
      return /compact the conversation/i.test(t) || /^(?:\\/?compact|压缩)(?:\\s|$)/i.test(t);
    });
    if (idx < 0) {
      idx = candidates.findIndex((el) => {
        const t = (el.innerText || '').trim();
        return /\\bcompact\\b|压缩上下文|压缩对话/i.test(t) && !/紧凑模式/.test(t);
      });
    }
    return idx >= 0 ? { el: candidates[idx], idx } : null;
  }

  async function triggerQuickCompact() {
    if (Date.now() < compactFillCooldownUntil) return;
    compactFillCooldownUntil = Date.now() + 700;

    const ed = document.querySelector('.surface-composer-card [contenteditable="true"], .surface-composer-card textarea');
    if (!ed) {
      copyPlainText('/compact', '未检测到输入框，已复制 /compact');
      return;
    }
    const existing = (typeof ed.value === 'string' ? ed.value : (ed.innerText || '')).trim();
    if (existing && existing !== '/') {
      copyPlainText('/compact', '输入框已有草稿，已复制 /compact 避免覆盖');
      return;
    }

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    try {
      ed.focus();
      if (ed.tagName === 'TEXTAREA' || ed.tagName === 'INPUT') {
        const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ed), 'value')?.set;
        if (setter) setter.call(ed, '/compact');
        else ed.value = '/compact';
        ed.dispatchEvent(new Event('input', { bubbles: true }));
        showToast('已填入 /compact，按 Enter 即可压缩上下文');
        return;
      }

      // 仅键入单个 '/' 即可直接唤起 Antigravity 的 Lexical 斜杠命令弹层
      if (!existing) {
        try {
          if (document.execCommand) document.execCommand('insertText', false, '/');
        } catch (_) {}
      }

      // 轮询等待 [role="listbox"] 渲染完成并精准定位「压缩 / compact」项及其索引
      let hit = null;
      for (let i = 0; i < 14; i++) {
        await sleep(50);
        hit = findSlashCompactOption();
        if (hit) break;
      }

      if (hit) {
        // React 的 onMouseEnter / onClickCapture 实际绑定在 option 的首个子元素内层 div 上
        const clickTarget = hit.el.firstElementChild || hit.el;
        try { hit.el.scrollIntoView({ block: 'nearest' }); } catch (_) {}
        try { clickTarget.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })); } catch (_) {}
        try { clickTarget.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); } catch (_) {}
        try { clickTarget.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); } catch (_) {}
        clickTarget.click();
        await sleep(75);

        // 若内层点击未立即转化为原生 Lexical 装饰器胶囊，自动用实测 100% 生效的 ArrowDown × idx + Tab 选中
        if (!ed.querySelector('[data-lexical-decorator="true"]') && ed.getAttribute('aria-expanded') === 'true') {
          ed.focus();
          const curOpts = Array.from(document.querySelectorAll('[role="listbox"] [role="option"]'))
            .filter((el) => !el.closest('#' + HOST_ID) && el.offsetParent !== null);
          const curSel = Math.max(0, curOpts.findIndex((o) => o.getAttribute('aria-selected') === 'true'));
          const delta = hit.idx - curSel;
          const stepKey = delta >= 0 ? 'ArrowDown' : 'ArrowUp';
          const stepCode = delta >= 0 ? 40 : 38;
          for (let s = 0; s < Math.abs(delta); s++) {
            ed.dispatchEvent(new KeyboardEvent('keydown', { key: stepKey, code: stepKey, keyCode: stepCode, which: stepCode, bubbles: true, cancelable: true }));
            await sleep(25);
          }
          ed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, which: 9, bubbles: true, cancelable: true }));
          await sleep(70);
        }

        try { ed.focus(); } catch (_) {}
        if (ed.querySelector('[data-lexical-decorator="true"]')) {
          showToast('已选中「压缩」指令胶囊，按 Enter 立即压缩上下文');
        } else {
          showToast('已唤起斜杠菜单，请直接点击「压缩」并按 Enter');
        }
      } else {
        showToast('已唤起斜杠菜单，请直接点击「压缩」并按 Enter');
      }
    } catch (_) {
      copyPlainText('/compact', '已复制 /compact，请粘贴后按 Enter 执行');
    }
  }

  let promptBubblesCache = [];
  let lastTimelineSig = '';
  let boundScrollEl = null;
  let scrollSyncRaf = 0;

  function findChatScrollContainer(bubbles) {
    const start = (bubbles && bubbles.length > 0 ? bubbles[bubbles.length - 1] : null) || document.querySelector('.agy-inset-shell');
    let cur = start ? start.parentElement : null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      try {
        const cs = getComputedStyle(cur);
        if (/(auto|scroll|overlay)/.test(cs.overflowY) && cur.scrollHeight > cur.clientHeight + 80) {
          return cur;
        }
      } catch (_) {}
      cur = cur.parentElement;
    }
    return null;
  }

  function updateScrollDependentUi() {
    if (!state.showTimeline || state.theme === 'native') {
      scrollBottomBtn.classList.remove('show');
      return;
    }
    if (boundScrollEl && document.contains(boundScrollEl)) {
      const dist = boundScrollEl.scrollHeight - boundScrollEl.scrollTop - boundScrollEl.clientHeight;
      scrollBottomBtn.classList.toggle('show', dist > 360);
      const scRc = boundScrollEl.getBoundingClientRect();
      if (scRc && scRc.width > 120) {
        const railRight = Math.max(14, Math.round(window.innerWidth - scRc.right + 14));
        promptRail.style.right = railRight + 'px';
        promptRail.style.display = scRc.width < 460 ? 'none' : '';
        promptTip.style.right = (railRight + 32) + 'px';
        scrollBottomBtn.style.right = Math.max(20, railRight + 12) + 'px';
      }
    } else {
      scrollBottomBtn.classList.remove('show');
    }
    if (promptBubblesCache.length >= 2) {
      const targetY = window.innerHeight * 0.34;
      let activeIdx = promptBubblesCache.length - 1;
      let bestDist = Infinity;
      for (let i = 0; i < promptBubblesCache.length; i++) {
        const el = promptBubblesCache[i];
        if (!document.contains(el)) continue;
        const d = Math.abs(el.getBoundingClientRect().top - targetY);
        if (d < bestDist) {
          bestDist = d;
          activeIdx = i;
        }
      }
      promptRail.querySelectorAll('.prompt-tick').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activeIdx);
      });
    }
  }

  function onChatScroll() {
    if (scrollSyncRaf) return;
    scrollSyncRaf = requestAnimationFrame(() => {
      scrollSyncRaf = 0;
      updateScrollDependentUi();
    });
  }

  function unbindChatScroll() {
    if (boundScrollEl) {
      try { boundScrollEl.removeEventListener('scroll', onChatScroll); } catch (_) {}
      boundScrollEl = null;
    }
    if (scrollSyncRaf) {
      cancelAnimationFrame(scrollSyncRaf);
      scrollSyncRaf = 0;
    }
  }

  function syncPromptTimeline() {
    if (!state.showTimeline || state.theme === 'native') {
      promptRail.classList.remove('visible');
      promptTip.classList.remove('show');
      scrollBottomBtn.classList.remove('show');
      unbindChatScroll();
      lastTimelineSig = '';
      promptBubblesCache = [];
      return;
    }
    const rawBubbles = Array.from(document.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble'))
      .filter((el) => !el.closest('#' + HOST_ID) && el.offsetParent !== null);
    promptBubblesCache = rawBubbles;

    const scroller = findChatScrollContainer(rawBubbles);
    if (scroller !== boundScrollEl) {
      unbindChatScroll();
      if (scroller) {
        boundScrollEl = scroller;
        boundScrollEl.addEventListener('scroll', onChatScroll, { passive: true });
      }
    }

    if (rawBubbles.length < 2) {
      promptRail.classList.remove('visible');
      promptTip.classList.remove('show');
      lastTimelineSig = '';
      updateScrollDependentUi();
      return;
    }

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const snippets = rawBubbles.map((el) => (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 46) || '（消息）');
    const sig = rawBubbles.length + '|' + (snippets[0] || '') + '|' + (snippets[snippets.length - 1] || '');
    if (sig !== lastTimelineSig) {
      lastTimelineSig = sig;
      promptRail.innerHTML = snippets.map((txt, idx) =>
        '<button type="button" class="prompt-tick" data-pt-idx="' + idx + '" data-pt-text="' + esc(txt) + '" aria-label="跳转至第 ' + (idx + 1) + ' 轮">' +
          '<span class="prompt-tick-bar"></span>' +
        '</button>'
      ).join('');
    }
    promptRail.classList.add('visible');
    updateScrollDependentUi();
  }

  promptRail.addEventListener('mouseover', (e) => {
    const tick = e.target.closest('[data-pt-idx]');
    if (!tick) return;
    const idx = Number(tick.getAttribute('data-pt-idx'));
    const txt = tick.getAttribute('data-pt-text') || '';
    const rc = tick.getBoundingClientRect();
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    promptTip.innerHTML = '<span class="prompt-tip-idx">#' + (idx + 1) + '</span><span>' + esc(txt) + '</span>';
    promptTip.style.top = Math.max(40, Math.min(window.innerHeight - 48, Math.round(rc.top - 10))) + 'px';
    promptTip.classList.add('show');
  });

  promptRail.addEventListener('mouseout', (e) => {
    if (!promptRail.contains(e.relatedTarget)) {
      promptTip.classList.remove('show');
    }
  });

  promptRail.addEventListener('click', (e) => {
    const tick = e.target.closest('[data-pt-idx]');
    if (!tick) return;
    const idx = Number(tick.getAttribute('data-pt-idx'));
    const targetEl = promptBubblesCache[idx];
    if (targetEl && document.contains(targetEl)) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.classList.remove('agy-jump-highlight');
      void targetEl.offsetWidth;
      targetEl.classList.add('agy-jump-highlight');
      setTimeout(() => targetEl.classList.remove('agy-jump-highlight'), 950);
    }
  });

  scrollBottomBtn.addEventListener('click', () => {
    if (boundScrollEl && document.contains(boundScrollEl)) {
      boundScrollEl.scrollTo({ top: boundScrollEl.scrollHeight, behavior: 'smooth' });
    } else if (promptBubblesCache.length > 0) {
      const lastEl = promptBubblesCache[promptBubblesCache.length - 1];
      if (lastEl && document.contains(lastEl)) lastEl.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  });

  function switchThemeWithTransition(nextTheme, originPoint, toastMsg) {
    state.theme = nextTheme;
    if (PAYLOAD.themes[nextTheme]) {
      if (PAYLOAD.themes[nextTheme].mode === 'dark') state.darkPair = nextTheme;
      else state.lightPair = nextTheme;
    }
    saveState(state);

    const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const canVT = state.optical !== 'off' && !reducedMotion && !themeTransitionRunning && typeof document.startViewTransition === 'function';
    if (!canVT) {
      applyTheme();
      applyI18n();
      enhanceLongCodeBlocks();
      computeTelemetry();
      renderDock();
      syncPromptTimeline();
      if (toastMsg) showToast(toastMsg);
      return;
    }

    let cx = window.innerWidth - 64;
    let cy = window.innerHeight - 36;
    if (originPoint && typeof originPoint.x === 'number' && typeof originPoint.y === 'number' && (originPoint.x > 0 || originPoint.y > 0)) {
      cx = originPoint.x;
      cy = originPoint.y;
    } else {
      const anchor = state.dockMode === 'topbar' ? topThemePill : triggerBtn;
      const rc = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
      if (rc && rc.width > 0) {
        cx = Math.round(rc.left + rc.width / 2);
        cy = Math.round(rc.top + rc.height / 2);
      }
    }
    const maxR = Math.ceil(Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)));

    themeTransitionRunning = true;
    try {
      const vt = document.startViewTransition(() => {
        applyTheme();
        applyI18n();
        enhanceLongCodeBlocks();
        computeTelemetry();
        renderDock();
        syncPromptTimeline();
      });
      vt.ready.then(() => {
        try {
          document.documentElement.animate(
            {
              clipPath: [
                'circle(0px at ' + cx + 'px ' + cy + 'px)',
                'circle(' + maxR + 'px at ' + cx + 'px ' + cy + 'px)',
              ],
            },
            {
              duration: 420,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        } catch (_) {}
      }).catch(() => {});
      vt.finished.finally(() => {
        themeTransitionRunning = false;
      });
    } catch (_) {
      themeTransitionRunning = false;
      applyTheme();
      applyI18n();
      enhanceLongCodeBlocks();
      computeTelemetry();
      renderDock();
      syncPromptTimeline();
    }
    if (toastMsg) showToast(toastMsg);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  // ---------------- 光学动效交互：指针视差聚光 + 闲置零帧休眠 + 点击涟漪 ----------------
  let glowRaf = 0;
  let glowIdleTimer = null;
  let opticalIdle = true;
  let lastPointer = { x: 0, y: 0 };

  function updateOpticalLayerState() {
    const active = state.theme !== 'native' && state.optical !== 'off';
    const hidden = document.visibilityState === 'hidden';
    const shouldSleep = hidden || !active || (opticalIdle && !vialCardOpen);
    auroraLayer.className = 'aurora-layer' + (active ? (' ' + state.optical) : '') + (shouldSleep ? ' sleeping' : '');
    vialBtn.classList.toggle('sleeping', shouldSleep);
    if (!active) cursorGlow.classList.remove('active');
  }

  function wakeOpticalBriefly() {
    if (state.theme === 'native' || state.optical === 'off') return;
    if (opticalIdle) {
      opticalIdle = false;
      updateOpticalLayerState();
    }
    if (glowIdleTimer) clearTimeout(glowIdleTimer);
    glowIdleTimer = setTimeout(() => {
      cursorGlow.classList.remove('active');
      opticalIdle = true;
      updateOpticalLayerState();
    }, 2400);
  }

  function onPointerMove(e) {
    if (state.theme === 'native' || state.optical === 'off') return;
    wakeOpticalBriefly();
    if (state.optical !== 'immersive') return;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    if (!glowRaf) {
      glowRaf = requestAnimationFrame(() => {
        glowRaf = 0;
        cursorGlow.style.transform = 'translate3d(' + lastPointer.x + 'px,' + lastPointer.y + 'px,0)';
        cursorGlow.classList.add('active');
      });
    }
  }

  function spawnOpticalRipple(x, y) {
    if (state.theme === 'native' || state.optical === 'off') return;
    const dot = document.createElement('div');
    dot.className = 'optical-ripple';
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    rippleStage.appendChild(dot);
    setTimeout(() => dot.remove(), 540);
  }

  function onVisibilityChange() {
    updateOpticalLayerState();
    if (document.visibilityState === 'visible') {
      if (state.showVial) refreshRemoteTelemetry(true);
      if (state.theme !== 'native' && !isReadingLayoutBound()) syncReadingLayout();
    }
  }

  // ---------------- 自动昼夜跟随系统 ----------------
  const darkMql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function onSystemSchemeChange(e) {
    if (!state.autoFollowSystem) return;
    const next = e.matches ? state.darkPair : state.lightPair;
    if (state.theme !== next) {
      state.theme = next;
      syncAndRender('自动昼夜 · ' + PAYLOAD.themes[next].name);
    }
  }

  // ---------------- 划词 / 思考段落一键双语对照翻译 ----------------
  let pendingSelectionText = '';
  let pendingSelectionRect = null;

  function hideSelectionTranslate() {
    selTransPill.classList.remove('open');
    pendingSelectionText = '';
  }

  function hideTransPopover() {
    transPopover.classList.remove('open');
  }

  function onMouseUpTranslate(e) {
    if (e.composedPath && e.composedPath().includes(host)) return;
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        hideSelectionTranslate();
        return;
      }
      const txt = sel.toString().trim();
      if (txt.length < 8 || txt.length > 2500) {
        hideSelectionTranslate();
        return;
      }
      // 仅对包含较多拉丁字母且不在代码/编辑区的选中文本展示划词翻译按钮
      const anchorEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
      if (!anchorEl || anchorEl.closest('pre, code, .monaco-editor, .xterm, textarea, input, [contenteditable="true"]')) {
        hideSelectionTranslate();
        return;
      }
      const latinMatches = txt.match(/[A-Za-z]/g);
      if (!latinMatches || latinMatches.length < 6) {
        hideSelectionTranslate();
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;
      pendingSelectionText = txt;
      pendingSelectionRect = rect;
      selTransPill.classList.add('open');
      selTransPill.style.left = Math.min(window.innerWidth - 120, Math.max(12, rect.left + rect.width / 2 - 48)) + 'px';
      selTransPill.style.top = Math.max(12, rect.top - 38) + 'px';
    }, 30);
  }

  selTransPill.addEventListener('click', async () => {
    const src = pendingSelectionText;
    const rect = pendingSelectionRect;
    hideSelectionTranslate();
    if (!src) return;
    transPopover.innerHTML = '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div><div class="row-sub">正在翻译中...</div>';
    transPopover.classList.add('open');
    const left = rect ? Math.min(window.innerWidth - 456, Math.max(16, rect.left)) : 24;
    const top = rect ? Math.min(window.innerHeight - 240, Math.max(46, rect.bottom + 10)) : 80;
    transPopover.style.left = left + 'px';
    transPopover.style.top = top + 'px';

    const r = await callNativeBridge('translate-text', { text: src, targetLang: 'zh-CN' });
    if (!r || !r.ok) {
      transPopover.innerHTML =
        '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div>' +
        '<div class="row-sub">' + ((r && r.error) || '翻译暂不可用') + '</div>';
      return;
    }
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    transPopover.innerHTML =
      '<div class="row">' +
        '<strong style="font-size:12.5px;">双语对照译文</strong>' +
        '<div style="display:flex;gap:6px;align-items:center;">' +
          '<button type="button" class="pv-btn" data-tr="copy">复制译文</button>' +
          '<button type="button" class="icon-btn" data-tr="close">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="trans-src">' + esc(r.source) + '</div>' +
      '<div class="trans-zh">' + esc(r.translated) + '</div>';
    transPopover.dataset.lastZh = r.translated;
  });

  transPopover.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tr]');
    if (!btn) return;
    const act = btn.getAttribute('data-tr');
    if (act === 'close') hideTransPopover();
    else if (act === 'copy') {
      navigator.clipboard?.writeText(transPopover.dataset.lastZh || '').then(() => showToast('已复制中文译文'));
    }
  });

  // ---------------- 内置 HTML 渲染面板逻辑 ----------------
  let currentPreviewPath = null;
  let previewFullscreen = false;

  const pvTitle = shadow.getElementById('pv-title');
  const pvPath = shadow.getElementById('pv-path');
  const pvFrame = shadow.getElementById('pv-frame');
  const pvSource = shadow.getElementById('pv-source');

  function setPreviewMode(mode) {
    pvFrame.style.display = mode === 'render' ? 'block' : 'none';
    pvSource.style.display = mode === 'source' ? 'block' : 'none';
    previewBackdrop.querySelector('[data-pv="mode-render"]').classList.toggle('active', mode === 'render');
    previewBackdrop.querySelector('[data-pv="mode-source"]').classList.toggle('active', mode === 'source');
  }

  function closeHtmlPreview() {
    previewBackdrop.classList.remove('open');
    pvFrame.srcdoc = '';
    currentPreviewPath = null;
  }

  async function openHtmlPreview(filePath) {
    showToast('正在加载 HTML 实时渲染...');
    const res = await callNativeBridge('read-html', filePath);
    if (!res || !res.ok) {
      showToast((res && res.error) ? res.error : '读取 HTML 失败');
      return;
    }
    currentPreviewPath = res.path;
    pvTitle.textContent = res.name || 'HTML 实时预览';
    pvPath.textContent = res.path || filePath;
    pvFrame.srcdoc = res.html || '';
    pvSource.textContent = res.rawSource || res.html || '';
    setPreviewMode('render');
    previewBackdrop.classList.toggle('fullscreen', previewFullscreen);
    previewBackdrop.classList.add('open');
  }

  previewBackdrop.addEventListener('click', async (e) => {
    if (e.target === previewBackdrop) {
      closeHtmlPreview();
      return;
    }
    const btn = e.target.closest('[data-pv]');
    if (!btn) return;
    const act = btn.getAttribute('data-pv');
    if (act === 'close') closeHtmlPreview();
    else if (act === 'mode-render') setPreviewMode('render');
    else if (act === 'mode-source') setPreviewMode('source');
    else if (act === 'refresh' && currentPreviewPath) await openHtmlPreview(currentPreviewPath);
    else if (act === 'reveal' && currentPreviewPath) {
      const r = await callNativeBridge('reveal', currentPreviewPath);
      showToast(r && r.ok ? '已在资源管理器中定位文件' : ((r && r.error) || '打开文件夹失败'));
    } else if (act === 'external' && currentPreviewPath) {
      const r = await callNativeBridge('open-external', currentPreviewPath);
      showToast(r && r.ok ? '已用系统浏览器打开' : ((r && r.error) || '打开失败'));
    } else if (act === 'fullscreen') {
      previewFullscreen = !previewFullscreen;
      previewBackdrop.classList.toggle('fullscreen', previewFullscreen);
      btn.classList.toggle('active', previewFullscreen);
    }
  });

  // ---------------- 会话页面与文件链接增强右键菜单逻辑 ----------------
  let activeCtxState = null;

  function hideCtxMenu() {
    ctxMenu.classList.remove('open');
    activeCtxState = null;
  }

  function ensureHostMounted() {
    document.querySelectorAll('#' + HOST_ID).forEach((el) => {
      if (el !== host) el.remove();
    });
    if (!host.isConnected) {
      (document.body || document.documentElement).appendChild(host);
    }
    return host.isConnected;
  }

  function copyPlainText(text, okMsg) {
    const val = String(text || '');
    if (!val) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(
        () => showToast(okMsg || '已复制'),
        () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = val;
            ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showToast(okMsg || '已复制');
          } catch (_) {
            showToast('复制失败，请使用 Ctrl+C');
          }
        }
      );
    }
  }

  function showCtxMenu(ctxData, clientX, clientY) {
    if (!ensureHostMounted()) return false;
    activeCtxState = ctxData;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const items = [];
    let headText = '';
    let headTitle = '';

    if (ctxData.kind === 'file') {
      const f = ctxData.fileInfo;
      headText = f.name;
      headTitle = f.localPath;
      items.push('<button type="button" class="ctx-item primary" data-ctx="reveal">' + uiIcon('folder', 14) + '<span>打开所在文件夹</span></button>');
      if (f.isHtml) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="preview-html">' + uiIcon('globe', 14) + '<span>内置渲染预览 HTML</span></button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="open-external">' + uiIcon('external', 14) + '<span>用系统默认程序打开</span></button>'
      );
      if (ctxData.selectedText) {
        items.push('<button type="button" class="ctx-item" data-ctx="copy-selection">' + uiIcon('copy', 14) + '<span>复制选中内容</span></button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="copy-path">' + uiIcon('copy', 14) + '<span>复制完整路径</span></button>',
        '<button type="button" class="ctx-item" data-ctx="copy-name">' + uiIcon('file', 14) + '<span>复制文件名</span></button>'
      );
    } else if (ctxData.kind === 'selection') {
      headText = '已选 ' + ctxData.selectedText.length + ' 字';
      headTitle = ctxData.selectedText.slice(0, 120);
      items.push('<button type="button" class="ctx-item primary" data-ctx="copy-selection">' + uiIcon('copy', 14) + '<span>复制 (Ctrl+C)</span></button>');
      if (ctxData.selectedPath) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="reveal-selected">' + uiIcon('folder', 14) + '<span>打开所选路径目录</span></button>');
      }
      if (/[A-Za-z]{3,}/.test(ctxData.selectedText) && ctxData.selectedText.length <= 2500) {
        items.push('<button type="button" class="ctx-item" data-ctx="translate-selection">' + uiIcon('globe', 14) + '<span>译为中文对照</span></button>');
      }
      items.push('<button type="button" class="ctx-item" data-ctx="open-brain">' + uiIcon('folder', 14) + '<span>打开会话轨迹目录</span></button>');
    } else if (ctxData.kind === 'chat') {
      headText = '会话快捷操作';
      headTitle = 'Antigravity 增强右键菜单';
      if (ctxData.blockText) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="copy-block">' + uiIcon('copy', 14) + '<span>复制当前段落/消息</span></button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="open-brain">' + uiIcon('folder', 14) + '<span>打开本地轨迹目录</span></button>',
        '<button type="button" class="ctx-item" data-ctx="open-telemetry">' + uiIcon('gauge', 14) + '<span>查看用量与 5h 配额</span></button>',
        '<button type="button" class="ctx-item" data-ctx="open-effort">' + uiIcon('sparkles', 14) + '<span>调整推理强度</span></button>'
      );
    } else {
      return false;
    }

    ctxMenu.innerHTML =
      '<div class="ctx-head" title="' + esc(headTitle) + '">' + esc(headText) + '</div>' +
      items.join('');

    ctxMenu.classList.add('open');
    const menuRect = ctxMenu.getBoundingClientRect();
    const x = Math.min(clientX, window.innerWidth - menuRect.width - 12);
    const y = Math.min(clientY, window.innerHeight - menuRect.height - 12);
    ctxMenu.style.left = Math.max(8, x) + 'px';
    ctxMenu.style.top = Math.max(8, y) + 'px';
    return true;
  }

  ctxMenu.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-ctx]');
    if (!btn || !activeCtxState) return;
    const ctx = activeCtxState;
    const act = btn.getAttribute('data-ctx');
    hideCtxMenu();

    if (act === 'reveal' && ctx.fileInfo) {
      const r = await callNativeBridge('reveal', ctx.fileInfo.localPath);
      showToast(r && r.ok ? '已打开所在文件夹' : ((r && r.error) || '打开文件夹失败'));
    } else if (act === 'reveal-selected' && ctx.selectedPath) {
      const r = await callNativeBridge('reveal', ctx.selectedPath);
      showToast(r && r.ok ? '已打开所选路径目录' : ((r && r.error) || '打开文件夹失败'));
    } else if (act === 'preview-html' && ctx.fileInfo) {
      await openHtmlPreview(ctx.fileInfo.localPath);
    } else if (act === 'open-external' && ctx.fileInfo) {
      const r = await callNativeBridge('open-external', ctx.fileInfo.localPath);
      showToast(r && r.ok ? '已调用系统默认程序打开' : ((r && r.error) || '打开失败'));
    } else if (act === 'copy-path' && ctx.fileInfo) {
      copyPlainText(ctx.fileInfo.localPath, '已复制完整路径');
    } else if (act === 'copy-name' && ctx.fileInfo) {
      copyPlainText(ctx.fileInfo.name, '已复制文件名');
    } else if (act === 'copy-selection' && ctx.selectedText) {
      copyPlainText(ctx.selectedText, '已复制选中文本');
    } else if (act === 'copy-block' && ctx.blockText) {
      copyPlainText(ctx.blockText, '已复制当前内容');
    } else if (act === 'translate-selection' && ctx.selectedText) {
      const src = ctx.selectedText;
      transPopover.innerHTML = '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div><div class="row-sub">正在翻译中...</div>';
      transPopover.classList.add('open');
      transPopover.style.left = Math.min(window.innerWidth - 456, Math.max(16, ctx.clientX || 24)) + 'px';
      transPopover.style.top = Math.min(window.innerHeight - 240, Math.max(46, (ctx.clientY || 80) + 10)) + 'px';
      const r = await callNativeBridge('translate-text', { text: src, targetLang: 'zh-CN' });
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (!r || !r.ok) {
        transPopover.innerHTML =
          '<div class="row"><strong style="font-size:12.5px;">双语对照翻译</strong><button type="button" class="icon-btn" data-tr="close">×</button></div>' +
          '<div class="row-sub">' + esc((r && r.error) || '翻译暂不可用') + '</div>';
      } else {
        transPopover.innerHTML =
          '<div class="row">' +
            '<strong style="font-size:12.5px;">双语对照译文</strong>' +
            '<div style="display:flex;gap:6px;align-items:center;">' +
              '<button type="button" class="pv-btn" data-tr="copy">复制译文</button>' +
              '<button type="button" class="icon-btn" data-tr="close">×</button>' +
            '</div>' +
          '</div>' +
          '<div class="trans-src">' + esc(r.source) + '</div>' +
          '<div class="trans-zh">' + esc(r.translated) + '</div>';
        transPopover.dataset.lastZh = r.translated;
      }
    } else if (act === 'open-brain') {
      const r = await callNativeBridge('open-brain-dir', {});
      showToast(r && r.ok ? '已打开本地轨迹目录' : ((r && r.error) || '打开目录失败'));
    } else if (act === 'open-telemetry') {
      panelOpen = false;
      effortCardOpen = false;
      vialCardOpen = true;
      refreshRemoteTelemetry();
      renderDock();
    } else if (act === 'open-effort') {
      toggleEffortCard();
    }
  });

  function onContextMenu(e) {
    const rawTarget = e.target;
    const targetEl = rawTarget && (rawTarget.nodeType === 1 ? rawTarget : rawTarget.parentElement);
    if (!targetEl) return;
    if (targetEl.closest && targetEl.closest('#' + HOST_ID)) return;

    // 保留输入框、终端与代码编辑器的原版右键（复制/剪切/粘贴）不干扰
    if (targetEl.closest('input, textarea, [contenteditable="true"], .monaco-editor, .xterm')) {
      hideCtxMenu();
      return;
    }

    const sel = window.getSelection ? window.getSelection() : null;
    const selectedText = (sel && !sel.isCollapsed) ? sel.toString().trim() : '';

    // 1. 优先识别文件链接、产物条目与行内本地文件路径
    const fileInfo = findFileTargetInfo(targetEl);
    if (fileInfo) {
      if (showCtxMenu({ kind: 'file', fileInfo, selectedText, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    // 2. 会话区划选文本：提供复制 / 打开所选路径目录 / 译为中文
    if (selectedText) {
      const mPath = selectedText.match(/([A-Za-z]:[\\\\/][^\\s"'<>|*?]+(?:[\\\\/][^\\s"'<>|*?]+)*)/);
      const selectedPath = mPath ? decodeFileUriToPath(mPath[1]) : null;
      if (showCtxMenu({ kind: 'selection', selectedText, selectedPath, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    // 3. 会话主画布普通消息/段落右键（避开左侧会话栏、顶栏与悬浮按钮，保留原生侧栏操作）
    const inSidebarOrHeader = targetEl.closest('.bg-sidebar, [data-testid="title-menu-bar"], [role="menu"], [role="dialog"], .surface-composer-card');
    if (!inSidebarOrHeader && targetEl.closest('.agy-inset-shell')) {
      const blockEl = targetEl.closest('pre, .agy-user-bubble, [data-testid="user-message-bubble"], p, li, blockquote, article, [data-testid*="message"]');
      const blockText = blockEl ? (blockEl.innerText || '').trim().slice(0, 12000) : '';
      if (showCtxMenu({ kind: 'chat', blockText, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    hideCtxMenu();
  }

  function onClickCapture(e) {
    if (e.button === 0 && state.optical !== 'off') {
      const interactive = e.target && e.target.closest && e.target.closest('button, a, [role="button"], [role="tab"], [role="menuitem"]');
      if (interactive) spawnOpticalRipple(e.clientX, e.clientY);
    }
    if (!state.htmlPreview || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const fileInfo = findFileTargetInfo(e.target);
    if (!fileInfo || !fileInfo.isHtml) return;
    if (!hasNativeBridge()) return;
    e.preventDefault();
    e.stopPropagation();
    openHtmlPreview(fileInfo.localPath);
  }

  // ---------------- 悬浮面板 + 液位试管配色与渲染 ----------------
  function applyDockPalette() {
    const active = PAYLOAD.themes[state.theme];
    const isLight = active ? active.mode === 'light' : !document.documentElement.classList.contains('dark');
    const vars = active
      ? {
          '--d-panel-bg': isLight ? 'rgba(252, 250, 245, 0.96)' : 'rgba(26, 26, 36, 0.96)',
          '--d-pill-bg': isLight ? 'rgba(250, 248, 242, 0.92)' : 'rgba(26, 26, 36, 0.90)',
          '--d-card-bg': active.tokens.card,
          '--d-fg': active.tokens.foreground,
          '--d-muted': active.tokens.mutedForeground,
          '--d-border': active.tokens.border,
          '--d-accent': active.tokens.primary,
          '--d-accent-fg': active.tokens.primaryForeground,
          '--d-accent-soft': active.tokens.selection,
          '--d-hover': active.tokens.muted,
          '--d-shadow': active.tokens.shadow,
          '--d-aurora-a': active.tokens.auroraA,
          '--d-aurora-b': active.tokens.auroraB,
          '--d-aurora-c': active.tokens.auroraC,
          '--d-spotlight': active.tokens.spotlight,
          '--d-ripple': active.tokens.ripple,
          '--d-tube-border': isLight ? 'rgba(24, 28, 36, 0.18)' : 'rgba(255, 255, 255, 0.22)',
          '--d-track-bg': isLight ? 'rgba(24, 28, 36, 0.10)' : 'rgba(128, 128, 128, 0.18)',
          '--d-verified-fg': isLight ? '#047857' : '#6EE7B7',
          '--d-verified-bg': isLight ? 'rgba(5, 150, 105, 0.10)' : 'rgba(16, 185, 129, 0.14)',
          '--d-verified-border': isLight ? 'rgba(5, 150, 105, 0.32)' : 'rgba(52, 211, 153, 0.36)',
        }
      : {
          '--d-panel-bg': isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(28, 30, 38, 0.96)',
          '--d-pill-bg': isLight ? 'rgba(255, 255, 255, 0.90)' : 'rgba(28, 30, 38, 0.90)',
          '--d-card-bg': isLight ? '#F5F7FA' : '#242733',
          '--d-fg': isLight ? '#181C24' : '#E5E9F0',
          '--d-muted': isLight ? '#647084' : '#9AA3B5',
          '--d-border': isLight ? '#DFE4EE' : '#35394A',
          '--d-accent': '#4F6DF5',
          '--d-accent-fg': '#FFFFFF',
          '--d-accent-soft': 'rgba(79, 109, 245, 0.16)',
          '--d-hover': isLight ? '#ECEFF5' : '#2F3344',
          '--d-shadow': '0 10px 30px rgba(0, 0, 0, 0.24)',
          '--d-aurora-a': 'transparent',
          '--d-aurora-b': 'transparent',
          '--d-aurora-c': 'transparent',
          '--d-spotlight': 'transparent',
          '--d-ripple': 'rgba(79, 109, 245, 0.3)',
        };
    if (active && active.id === 'midnight') {
      vars['--d-panel-bg'] = 'rgba(11, 12, 15, 0.90)';
      vars['--d-pill-bg'] = 'rgba(16, 17, 21, 0.86)';
      vars['--d-card-bg'] = 'rgba(24, 25, 30, 0.82)';
      vars['--d-border'] = 'rgba(255, 255, 255, 0.15)';
    }
    if (active && active.id === 'warm-obsidian') {
      vars['--d-panel-bg'] = 'rgba(28, 26, 23, 0.96)';
      vars['--d-pill-bg'] = 'rgba(28, 26, 23, 0.90)';
    }
    if (active && active.id === 'frosted-ceramic') {
      vars['--d-panel-bg'] = 'rgba(255, 255, 255, 0.95)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.90)';
    }
    if (active && active.id === 'storm-glass') {
      vars['--d-panel-bg'] = 'rgba(15, 23, 33, 0.84)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.12)';
      vars['--d-card-bg'] = 'rgba(255, 255, 255, 0.08)';
      vars['--d-border'] = 'rgba(255, 255, 255, 0.18)';
    }
    if (active && active.id === 'crimson-ink') {
      vars['--d-panel-bg'] = 'rgba(250, 249, 247, 0.96)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.94)';
      vars['--d-card-bg'] = '#FFFFFF';
      vars['--d-border'] = 'rgba(10, 10, 12, 0.24)';
    }
    for (const [k, v] of Object.entries(vars)) {
      host.style.setProperty(k, v);
    }
  }

  function cleanupComposerInlineWidgets() {
    document.querySelectorAll('[data-agy-injected]').forEach((el) => el.remove());
    lastInlineTelSig = '';
    lastInlineEffSig = '';
    lastCtxStripSig = '';
  }

  function syncComposerInlineWidgets() {
    if (!state.showVial || state.theme === 'native') {
      cleanupComposerInlineWidgets();
      return;
    }
    const footer = document.querySelector('.surface-composer-card .agy-composer-footer');
    if (!footer || footer.children.length < 2) return;
    const leftGroup = footer.children[0];
    const rightGroup = footer.children[1];
    if (!leftGroup || !rightGroup) return;

    isUpdatingInjected = true;
    try {
      // 1. 输入框左侧：紧跟模型选择器后的快捷光学推理强度胶囊
      const effInfo = readNativeModelEffort();
      const effSig = effInfo.levelKey + '|' + effInfo.modelName;
      let effBtn = leftGroup.querySelector('[data-agy-injected="effort-chip"]');
      if (!effBtn) {
        effBtn = document.createElement('button');
        effBtn.type = 'button';
        effBtn.className = 'agy-inline-effort';
        effBtn.setAttribute('data-agy-injected', 'effort-chip');
        effBtn.setAttribute('data-agy-no-i18n', '1');
        effBtn.title = '快捷调整推理强度（Alt+Shift+E）';
        effBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleEffortCard(effBtn);
        });
        const modelTrig = leftGroup.querySelector('[data-testid="model-selector-trigger"]');
        if (modelTrig && modelTrig.parentElement === leftGroup) {
          modelTrig.insertAdjacentElement('afterend', effBtn);
        } else {
          leftGroup.appendChild(effBtn);
        }
        lastInlineEffSig = '';
      }
      if (effSig !== lastInlineEffSig) {
        lastInlineEffSig = effSig;
        effBtn.setAttribute('data-level', effInfo.levelKey);
        const bars = effInfo.levelObj.bars;
        effBtn.innerHTML =
          '<span class="agy-ef-bars">' +
            '<span class="agy-ef-bar' + (bars >= 1 ? ' on' : '') + '" style="height:4px"></span>' +
            '<span class="agy-ef-bar' + (bars >= 2 ? ' on' : '') + '" style="height:6px"></span>' +
            '<span class="agy-ef-bar' + (bars >= 3 ? ' on' : '') + '" style="height:8px"></span>' +
            '<span class="agy-ef-bar' + (bars >= 4 ? ' on' : '') + '" style="height:10px"></span>' +
          '</span>' +
          '<span class="agy-ef-prefix">推理 · </span><span class="agy-ef-label">' + effInfo.levelObj.label + '</span>';
      }

      // 2. 输入框右侧：发送/权限按钮左侧的实时速率 + 缓存命中 + 环形上下文遥测条
      const pct = Math.min(100, Math.max(0, Math.round(telemetry.pct || 0)));
      const isCompacted = Boolean(telemetry.compactedPending);
      const tpsTxt = telemetry.tps > 0 ? (telemetry.tps.toFixed(1) + ' tok/s') : (telemetry.isStreaming ? '生成中...' : '待命');
      const cacheTxt = isCompacted
        ? '<strong>✦ 已压缩</strong>'
        : (telemetry.source === 'transcript'
            ? ('缓存命中 <strong>' + telemetry.cacheHitPct.toFixed(1) + '%</strong>')
            : ('上下文估算'));
      const telSig = tpsTxt + '|' + cacheTxt + '|' + pct + '|' + (telemetry.isStreaming ? '1' : '0') + '|' + (isCompacted ? '1' : '0');

      let telBtn = rightGroup.querySelector('[data-agy-injected="composer-telemetry"]');
      if (!telBtn) {
        telBtn = document.createElement('button');
        telBtn.type = 'button';
        telBtn.className = 'agy-inline-telemetry';
        telBtn.setAttribute('data-agy-injected', 'composer-telemetry');
        telBtn.setAttribute('data-agy-no-i18n', '1');
        telBtn.title = '查看上下文液位、缓存命中与 5h 配额池（Alt+Shift+Q）';
        telBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          panelOpen = false;
          effortCardOpen = false;
          vialCardOpen = !vialCardOpen;
          if (vialCardOpen) refreshRemoteTelemetry();
          renderDock();
        });
        rightGroup.insertBefore(telBtn, rightGroup.firstChild);
        lastInlineTelSig = '';
      }
      if (telSig !== lastInlineTelSig) {
        lastInlineTelSig = telSig;
        const ringR = 5.5;
        const ringC = 2 * Math.PI * ringR;
        const dashOffset = (ringC * (1 - pct / 100)).toFixed(2);
        const ringStroke = isCompacted ? '#34D399' : (pct >= 80 ? '#FF9AA8' : (pct >= 55 ? '#FFE39A' : '#60A5FA'));
        telBtn.innerHTML =
          '<span class="agy-tel-tps">' + tpsTxt + '</span>' +
          '<span class="agy-tel-dot agy-tel-sep1">·</span>' +
          '<span class="agy-tel-cache">' + cacheTxt + '</span>' +
          '<span class="agy-tel-dot agy-tel-sep2">·</span>' +
          '<span class="agy-tel-ring">' +
            '<svg width="14" height="14" viewBox="0 0 14 14" style="transform:rotate(-90deg);flex-shrink:0;">' +
              '<circle cx="7" cy="7" r="' + ringR + '" fill="none" stroke="currentColor" stroke-opacity="0.20" stroke-width="1.8" />' +
              '<circle cx="7" cy="7" r="' + ringR + '" fill="none" stroke="' + ringStroke + '" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="' + ringC.toFixed(2) + '" stroke-dashoffset="' + dashOffset + '" />' +
            '</svg>' +
            '<span>' + (isCompacted ? ('约 ' + pct + '%') : (pct + '%')) + '</span>' +
          '</span>';
      }

      // 3. 输入框正下方：上下文窗口占用百分比与三段微光进度条
      const card = footer.closest('.surface-composer-card');
      const cardParent = card && card.parentElement;
      if (card && cardParent) {
        let strip = cardParent.querySelector('[data-agy-injected="composer-ctx-strip"]');
        if (!strip) {
          strip = document.createElement('div');
          strip.className = 'agy-composer-ctx-strip';
          strip.setAttribute('data-agy-injected', 'composer-ctx-strip');
          strip.setAttribute('data-agy-no-i18n', '1');
          strip.setAttribute('role', 'button');
          strip.setAttribute('tabindex', '0');
          strip.title = '当前上下文窗口占用百分比（点击展开硼硅玻璃全息遥测与 5h 配额池）';
          strip.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.target && e.target.closest && e.target.closest('[data-agy-compact-trigger]')) {
              triggerQuickCompact();
              return;
            }
            panelOpen = false;
            effortCardOpen = false;
            vialCardOpen = !vialCardOpen;
            if (vialCardOpen) refreshRemoteTelemetry();
            renderDock();
          });
          card.insertAdjacentElement('afterend', strip);
          lastCtxStripSig = '';
        }
        const pctExact = Math.min(100, Math.max(0, Number(telemetry.pct) || 0));
        const usedStr = formatCompactNum(telemetry.estTokens);
        const primaryPool = (telemetry.pools && telemetry.pools[0]) || { remainingPct: 100 };
        const bd = telemetry.breakdown || { system: 0, conversation: telemetry.estTokens, tools: 0 };
        const maxWin = 512000;
        const sysW = Math.min(100, (bd.system / maxWin) * 100);
        const convW = Math.min(100 - sysW, (bd.conversation / maxWin) * 100);
        const toolW = Math.min(100 - sysW - convW, (bd.tools / maxWin) * 100);
        const stripSig = usedStr + '|' + pctExact.toFixed(1) + '|' + telemetry.cacheHitPct.toFixed(1) + '|' + primaryPool.remainingPct + '|' + telemetry.source + '|' + (isCompacted ? ('C:' + telemetry.compactedFromTokens) : 'N');
        if (stripSig !== lastCtxStripSig) {
          lastCtxStripSig = stripSig;
          const dotColor = isCompacted ? '#34D399' : (pctExact >= 80 ? '#FF9AA8' : (pctExact >= 55 ? '#FFE39A' : '#60A5FA'));
          const compactFromStr = telemetry.compactedFromTokens > 0 ? formatCompactNum(telemetry.compactedFromTokens) : '';
          const rightInfo = isCompacted
            ? ('<span class="agy-ctx-compacted">' + (compactFromStr ? ('已从 ' + compactFromStr + ' 压缩 · 下轮刷新精确值') : '上下文已压缩 · 下轮刷新精确值') + '</span>')
            : (pctExact >= 80
                ? ('<button type="button" class="agy-ctx-compact-btn" data-agy-compact-trigger="1" title="一键在输入框填入 /compact 压缩上下文">' + uiIcon('compact', 12) + '<span>一键 /compact</span></button>')
                : (telemetry.source === 'transcript'
                    ? ('<span class="agy-ctx-cache">缓存命中 <strong>' + telemetry.cacheHitPct.toFixed(1) + '%</strong></span><span class="agy-ctx-sep">·</span><span class="agy-ctx-pool">5h 余量 ' + primaryPool.remainingPct + '%</span>')
                    : ('<span class="agy-ctx-cache">实时估算</span><span class="agy-ctx-sep">·</span><span class="agy-ctx-pool">5h 余量 ' + primaryPool.remainingPct + '%</span>')));
          strip.innerHTML =
            '<span class="agy-ctx-left">' +
              '<span class="agy-ctx-dot" style="background:' + dotColor + ';box-shadow:0 0 8px ' + dotColor + ';"></span>' +
              '<span class="agy-ctx-title">上下文窗口</span>' +
              (isCompacted ? '<span class="agy-ctx-compacted-badge">✦ 已压缩</span>' : '') +
              '<span class="agy-ctx-pct">' + (isCompacted ? ('约 ' + pctExact.toFixed(1) + '%') : (pctExact.toFixed(1) + '%')) + '</span>' +
              '<span class="agy-ctx-tokens" style="opacity:0.72;">(' + (isCompacted ? '~' : '') + usedStr + ' / 512k)</span>' +
            '</span>' +
            '<span class="agy-ctx-bar">' +
              '<span class="agy-ctx-seg" style="width:' + sysW.toFixed(2) + '%;background:' + (isCompacted ? '#34D399' : '#60A5FA') + ';"></span>' +
              '<span class="agy-ctx-seg" style="width:' + convW.toFixed(2) + '%;background:' + (isCompacted ? '#6EE7B7' : '#A78BFA') + ';"></span>' +
              '<span class="agy-ctx-seg" style="width:' + toolW.toFixed(2) + '%;background:#38BDF8;"></span>' +
            '</span>' +
            '<span class="agy-ctx-right">' + rightInfo + '</span>';
        }
      }
    } finally {
      isUpdatingInjected = false;
    }
  }

  function positionEffortCard(anchorEl) {
    const target = anchorEl || document.querySelector('[data-agy-injected="effort-chip"]') || document.querySelector('[data-testid="model-selector-trigger"]');
    if (target) {
      const rc = target.getBoundingClientRect();
      const cardW = 336;
      const left = Math.min(window.innerWidth - cardW - 14, Math.max(14, rc.left));
      const bottom = Math.max(18, window.innerHeight - rc.top + 10);
      effortCard.style.left = left + 'px';
      effortCard.style.bottom = bottom + 'px';
      effortCard.style.top = 'auto';
      effortCard.style.right = 'auto';
    } else {
      effortCard.style.left = '50%';
      effortCard.style.bottom = '96px';
      effortCard.style.transform = 'translateX(-50%)';
    }
  }

  function toggleEffortCard(anchorEl) {
    panelOpen = false;
    vialCardOpen = false;
    effortCardOpen = !effortCardOpen;
    if (effortCardOpen) {
      positionEffortCard(anchorEl);
    }
    renderEffortCard();
    renderDock();
  }

  function getEffortLevelColor(key) {
    return key === 'extra-high' ? '#C084FC' : (key === 'high' ? '#38BDF8' : (key === 'medium' ? '#94A3B8' : '#E2E8F0'));
  }

  function resolveEffortFromPct(pct) {
    if (pct < 37.5) return EFFORT_LEVELS[0];
    if (pct < 62.5) return EFFORT_LEVELS[1];
    if (pct < 87.5) return EFFORT_LEVELS[2];
    return EFFORT_LEVELS[3];
  }

  function calcEffortDragState(track, clientX) {
    const rc = track.getBoundingClientRect();
    const width = Math.max(40, rc.width);
    const minPct = Math.min(25, Math.max(8, (24 / width) * 100));
    const pointerOffset = clientX - rc.left + 12;
    const visualPct = Math.max(minPct, Math.min(100, (pointerOffset / width) * 100));
    const levelObj = resolveEffortFromPct(visualPct);
    return { visualPct, levelObj };
  }

  function updateEffortCardPreview(visualPct, lv) {
    const track = effortCard.querySelector('#agy-effort-track');
    if (!track || !lv) return;
    const fill = track.querySelector('.effort-fill');
    const knob = track.querySelector('.effort-knob');
    const levelColor = getEffortLevelColor(lv.key);
    track.setAttribute('data-level', lv.key);
    track.setAttribute('aria-valuenow', String(lv.bars));
    track.setAttribute('aria-valuetext', lv.label + ' (' + lv.en + ')');
    if (fill) fill.style.width = visualPct.toFixed(2) + '%';
    if (knob) knob.style.left = visualPct.toFixed(2) + '%';
    const nameEl = effortCard.querySelector('.effort-level-name');
    if (nameEl) {
      nameEl.style.color = levelColor;
      nameEl.textContent = lv.label + ' (' + lv.en + ')' + (effortSwitching ? ' · 同步中...' : '');
    }
    const badgeEl = effortCard.querySelector('.effort-pill-badge');
    if (badgeEl) {
      badgeEl.style.borderColor = levelColor;
      badgeEl.style.color = levelColor;
      badgeEl.textContent = lv.en;
    }
    const descEl = effortCard.querySelector('.effort-desc');
    if (descEl) descEl.textContent = lv.desc;
    effortCard.querySelectorAll('.effort-stop-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-effort-key') === lv.key);
    });
  }

  function renderEffortCard() {
    effortCard.className = 'effort-card' + (effortCardOpen ? ' open' : '');
    if (!effortCardOpen || effortDragging) return;
    const info = readNativeModelEffort();
    const pendingObj = effortPendingKey ? EFFORT_LEVELS.find((l) => l.key === effortPendingKey) : null;
    const lv = pendingObj || info.levelObj;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const levelColor = getEffortLevelColor(lv.key);

    const stopsHtml = EFFORT_LEVELS.map((item) =>
      '<button type="button" class="effort-stop-btn' + (item.key === lv.key ? ' active' : '') + '" data-effort-key="' + item.key + '">' +
        item.label + ' · ' + item.en +
      '</button>'
    ).join('');

    effortCard.innerHTML =
      '<div class="effort-head">' +
        '<div>' +
          '<div class="effort-model">✦ ' + esc(info.modelName) + '</div>' +
          '<div class="effort-desc">' + lv.desc + '</div>' +
        '</div>' +
        '<span class="effort-pill-badge" style="border-color:' + levelColor + ';color:' + levelColor + ';">' + lv.en + '</span>' +
      '</div>' +
      '<div class="effort-slider-box">' +
        '<div class="effort-slider-top">' +
          '<span style="color:var(--d-muted);">推理等级</span>' +
          '<span class="effort-level-name" style="color:' + levelColor + ';">' + lv.label + ' (' + lv.en + ')' + (effortSwitching ? ' · 同步中...' : '') + '</span>' +
        '</div>' +
        '<div class="effort-track" id="agy-effort-track" role="slider" tabindex="0" aria-label="推理等级滑块" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + lv.bars + '" aria-valuetext="' + lv.label + ' (' + lv.en + ')" data-level="' + lv.key + '" title="按住左右拖动切换推理强度">' +
          '<div class="effort-fill" style="width:' + lv.pct + '%;"></div>' +
          '<div class="effort-knob" style="left:' + lv.pct + '%;"></div>' +
        '</div>' +
        '<div class="effort-stops">' + stopsHtml + '</div>' +
      '</div>' +
      '<div class="row" style="font-size:10.5px;color:var(--d-muted);">' +
        '<span>按住滑块拖动切换 · 面板常驻不自动退出</span>' +
        '<button type="button" class="mini-act-btn" data-effort-act="open-native">切换模型 ↗</button>' +
      '</div>';
  }

  async function switchNativeEffort(targetKey) {
    if (effortSwitching) return;
    const targetObj = EFFORT_LEVELS.find((l) => l.key === targetKey);
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!targetObj || !trig) {
      showToast('未检测到当前窗口的模型选择器');
      return;
    }
    const info = readNativeModelEffort();
    effortPendingKey = targetKey;
    effortSwitching = true;
    effortInternalEscape = true;
    updateEffortCardPreview(targetObj.pct, targetObj);

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    document.documentElement.classList.add('agy-silent-menu-pick');
    try {
      trig.click();
      await sleep(140);
      const rootMenu = document.querySelector('[role="menu"]');
      if (!rootMenu) {
        showToast('模型菜单当前不可用（请等待本轮输出或点击模型按钮）');
        return;
      }
      const items = Array.from(rootMenu.querySelectorAll('[role="menuitem"]'));
      const modelPrefix = info.modelName.toLowerCase();
      let modelItem = items.find((el) => (el.innerText || '').trim().toLowerCase().startsWith(modelPrefix));
      if (!modelItem) modelItem = items[0];
      if (!modelItem) {
        showToast('未在模型菜单中找到当前模型项');
        return;
      }
      modelItem.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      modelItem.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
      modelItem.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      modelItem.focus();
      modelItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await sleep(190);

      const radios = Array.from(document.querySelectorAll('[role="menuitemradio"]'));
      const matched = radios.find((r) => {
        const txt = (r.innerText || '').trim().toLowerCase();
        return targetObj.aliases.some((a) => txt === a.toLowerCase());
      });

      if (matched) {
        matched.click();
        await sleep(120);
        showToast('推理强度已切换：' + targetObj.label + ' (' + targetObj.en + ')');
      } else {
        const avail = radios.map((r) => (r.innerText || '').trim()).filter(Boolean).join(' / ');
        showToast(avail ? ('当前模型支持档位：' + avail) : '当前模型暂不支持多档推理强度');
      }
    } finally {
      effortInternalEscape = true;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(60);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(30);
      document.documentElement.classList.remove('agy-silent-menu-pick');
      effortInternalEscape = false;
      effortPendingKey = '';
      effortSwitching = false;
      renderEffortCard();
      syncComposerInlineWidgets();
    }
  }

  function onEffortTrackPointerDown(e) {
    if (e.button !== 0 || effortSwitching) return;
    const track = e.target && e.target.closest ? e.target.closest('#agy-effort-track') : null;
    if (!track) return;
    e.preventDefault();
    e.stopPropagation();
    effortDragging = true;
    effortDragPointerId = e.pointerId;
    track.classList.add('dragging');
    try { track.setPointerCapture(e.pointerId); } catch (_) {}
    const snap = calcEffortDragState(track, e.clientX);
    effortDragPreviewKey = snap.levelObj.key;
    updateEffortCardPreview(snap.visualPct, snap.levelObj);
  }

  function onEffortTrackPointerMove(e) {
    if (!effortDragging) return;
    if (effortDragPointerId !== null && e.pointerId !== effortDragPointerId) return;
    const track = effortCard.querySelector('#agy-effort-track');
    if (!track) {
      effortDragging = false;
      effortDragPointerId = null;
      return;
    }
    e.preventDefault();
    const snap = calcEffortDragState(track, e.clientX);
    effortDragPreviewKey = snap.levelObj.key;
    updateEffortCardPreview(snap.visualPct, snap.levelObj);
  }

  function onEffortTrackPointerUp(e) {
    if (!effortDragging) return;
    if (effortDragPointerId !== null && e.pointerId !== effortDragPointerId) return;
    const track = effortCard.querySelector('#agy-effort-track');
    effortDragging = false;
    effortJustDraggedUntil = Date.now() + 180;
    const pid = effortDragPointerId;
    effortDragPointerId = null;
    if (track) {
      track.classList.remove('dragging');
      if (pid !== null) {
        try { track.releasePointerCapture(pid); } catch (_) {}
      }
      const snap = typeof e.clientX === 'number'
        ? calcEffortDragState(track, e.clientX)
        : { levelObj: EFFORT_LEVELS.find((l) => l.key === effortDragPreviewKey) || readNativeModelEffort().levelObj };
      const finalLv = snap.levelObj;
      effortDragPreviewKey = '';
      // 松手后启用弹性缓动，吸附到目标档位刻度
      updateEffortCardPreview(finalLv.pct, finalLv);
      const currentKey = readNativeModelEffort().levelKey;
      if (finalLv.key !== currentKey) {
        switchNativeEffort(finalLv.key);
      }
    } else {
      effortDragPreviewKey = '';
    }
  }

  effortCard.addEventListener('pointerdown', onEffortTrackPointerDown);

  effortCard.addEventListener('keydown', (e) => {
    const track = e.target && e.target.closest ? e.target.closest('#agy-effort-track') : null;
    if (!track || effortSwitching) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    const curKey = effortPendingKey || readNativeModelEffort().levelKey;
    const curIdx = Math.max(0, EFFORT_LEVELS.findIndex((l) => l.key === curKey));
    const nextIdx = Math.min(EFFORT_LEVELS.length - 1, Math.max(0, curIdx + (e.key === 'ArrowRight' ? 1 : -1)));
    if (nextIdx !== curIdx) {
      switchNativeEffort(EFFORT_LEVELS[nextIdx].key);
    }
  });

  async function openNativeUsageView() {
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trig) {
      showToast('未找到原生模型用量入口');
      return;
    }
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    trig.click();
    await sleep(160);
    const usageItem = document.querySelector('[data-testid="model-selector-view-usage"]');
    if (usageItem) {
      usageItem.click();
      vialCardOpen = false;
      renderDock();
    } else {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      showToast('未在模型菜单中找到官方用量入口');
    }
  }

  effortCard.addEventListener('click', (e) => {
    const stopBtn = e.target.closest('[data-effort-key]');
    if (stopBtn) {
      e.stopPropagation();
      switchNativeEffort(stopBtn.getAttribute('data-effort-key'));
      return;
    }
    const actBtn = e.target.closest('[data-effort-act]');
    if (actBtn && actBtn.getAttribute('data-effort-act') === 'open-native') {
      effortCardOpen = false;
      renderEffortCard();
      const trig = document.querySelector('[data-testid="model-selector-trigger"]');
      if (trig) trig.click();
      return;
    }
  });

  topQuotaPill.addEventListener('click', () => {
    panelOpen = false;
    effortCardOpen = false;
    renderEffortCard();
    vialCardOpen = !vialCardOpen;
    if (vialCardOpen) refreshRemoteTelemetry();
    renderDock();
  });

  topThemePill.addEventListener('click', () => {
    vialCardOpen = false;
    effortCardOpen = false;
    panelOpen = !panelOpen;
    renderDock();
  });

  function updateHeatmapDayDetail(idx) {
    const hm = (telemetry.trajectory && telemetry.trajectory.heatmap) || [];
    if (!hm[idx]) return;
    selectedHmIdx = idx;
    vialCard.querySelectorAll('.hm-cell[data-hm-idx]').forEach((cell) => {
      cell.classList.toggle('selected', Number(cell.getAttribute('data-hm-idx')) === idx);
    });
    const detailEl = vialCard.querySelector('#agy-hm-detail');
    if (detailEl) {
      const c = hm[idx];
      const tokStr = c.tokens > 0 ? (' · 咏唱 <strong>' + formatCompactNum(c.tokens) + '</strong>') : '';
      detailEl.innerHTML =
        '<span style="display:inline-flex;align-items:center;gap:5px;">' + uiIcon('calendar', 12) + '<span>' + c.date + '</span></span>' +
        '<span>' + (c.count > 0 ? ('行动 <strong>' + c.count + '</strong> 回合' + tokStr) : '营地休整 · 无出征记录') + '</span>';
    }
  }

  vialCard.addEventListener('mouseover', (e) => {
    const cell = e.target.closest('.hm-cell[data-hm-idx]');
    if (!cell) return;
    updateHeatmapDayDetail(Number(cell.getAttribute('data-hm-idx')));
  });

  vialCard.addEventListener('click', async (e) => {
    const hmCell = e.target.closest('.hm-cell[data-hm-idx]');
    if (hmCell) {
      updateHeatmapDayDetail(Number(hmCell.getAttribute('data-hm-idx')));
      return;
    }
    const tabBtn = e.target.closest('[data-holo-tab]');
    if (tabBtn) {
      vialTab = tabBtn.getAttribute('data-holo-tab') || 'quota';
      renderVial();
      return;
    }
    const poolWinBtn = e.target.closest('[data-pool-win]');
    if (poolWinBtn) {
      const nextWin = poolWinBtn.getAttribute('data-pool-win');
      if (nextWin === '5h' || nextWin === '7d') {
        quotaWindowTab = nextWin;
        renderVial();
      }
      return;
    }
    const actBtn = e.target.closest('[data-holo-act]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-holo-act');
    if (act === 'close') {
      vialCardOpen = false;
      renderDock();
    } else if (act === 'refresh') {
      await refreshRemoteTelemetry(true);
      showToast('已刷新本地遥测与 5h / 7d 配额统计');
    } else if (act === 'quick-compact') {
      vialCardOpen = false;
      renderDock();
      triggerQuickCompact();
    } else if (act === 'official-usage') {
      await openNativeUsageView();
    } else if (act === 'open-brain') {
      const r = await callNativeBridge('open-brain-dir', {});
      showToast(r && r.ok ? '已打开本地轨迹缓存目录' : ((r && r.error) || '打开目录失败'));
    } else if (act === 'clean-scratch') {
      const r = await callNativeBridge('clean-scratch', {});
      if (r && r.ok) {
        showToast(r.removedFiles > 0 ? ('已安全清理 ' + r.removedFiles + ' 个临时文件（释放 ' + r.freedMb + ' MB）') : '临时 scratch 缓存已非常干净');
        await refreshRemoteTelemetry();
      } else {
        showToast((r && r.error) || '清理失败');
      }
    } else if (act === 'open-effort') {
      vialCardOpen = false;
      renderDock();
      toggleEffortCard();
    }
  });

  function renderVial() {
    vialBtn.classList.toggle('hidden', !state.showVial);
    topQuotaPill.classList.toggle('hidden', !state.showVial || state.theme === 'native');
    vialCard.className = 'vial-card' + (vialCardOpen && state.showVial ? ' open' : '');
    if (!state.showVial) return;

    const active = PAYLOAD.themes[state.theme];
    const pct = Math.min(100, Math.max(0, Number(telemetry.pct) || 0));
    const pctRound = Math.round(pct);
    let liquidColor = active ? active.tokens.vialLiquid : '#4F6DF5';
    let liquidDeep = active ? active.tokens.vialLiquidDeep : '#7C5CFA';
    if (telemetry.compactedPending) {
      liquidColor = active ? active.tokens.success : '#34D399';
      liquidDeep = liquidColor;
    } else if (pct >= 80) {
      liquidColor = active ? active.tokens.error : '#F38BA8';
      liquidDeep = liquidColor;
    } else if (pct >= 55) {
      liquidColor = active ? active.tokens.warning : '#F9E2AF';
      liquidDeep = liquidColor;
    }

    const yLevel = Math.round(22 - (pct / 100) * 18);
    vialBtn.innerHTML =
      '<span class="vial-glass">' +
        '<svg class="vial-svg" viewBox="0 0 16 22" preserveAspectRatio="none">' +
          '<path class="vial-wave-back" d="M0 ' + (yLevel + 1) + ' Q4 ' + (yLevel - 1) + ' 8 ' + (yLevel + 1) + ' T16 ' + (yLevel + 1) + ' T32 ' + (yLevel + 1) + ' L32 24 L0 24 Z" fill="' + liquidDeep + '" />' +
          '<path class="vial-wave" d="M0 ' + yLevel + ' Q4 ' + (yLevel + 2) + ' 8 ' + yLevel + ' T16 ' + yLevel + ' T32 ' + yLevel + ' L32 24 L0 24 Z" fill="' + liquidColor + '" />' +
        '</svg>' +
      '</span>' +
      '<span>' + pctRound + '%</span>';

    // 顶栏右上角常驻 5h 额度 & 缓存命中迷你胶囊（悬浮提示同步展示 7d 周余量）
    const primaryPool = (telemetry.pools && telemetry.pools[0]) || { remainingPct: 100, resetText: 'READY' };
    const weeklyInfo = telemetry.weekly || { remainingPct: 100, usedTokens7d: 0, calls7d: 0, resetText: 'READY' };
    const topCacheStr = telemetry.source === 'transcript' ? ('缓存 ' + telemetry.cacheHitPct.toFixed(0) + '%') : ('上下文 ' + pctRound + '%');
    topQuotaPill.title = '5h 滚动余量 ' + primaryPool.remainingPct + '% · 周余量(7d) ' + weeklyInfo.remainingPct + '% · ' + topCacheStr + '（Alt+Shift+Q 展开详情）';
    topQuotaPill.innerHTML =
      '<span class="top-quota-bar"><span class="top-quota-bar-fill" style="width:' + primaryPool.remainingPct + '%;"></span></span>' +
      '<span>5h ' + primaryPool.remainingPct + '%</span>' +
      '<span class="top-quota-muted">· ' + topCacheStr + '</span>';

    if (!vialCardOpen) return;

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const effInfo = readNativeModelEffort();
    const tubeFillY = Math.round(148 - (Math.max(4, pct) / 100) * 138);
    const kTokens = formatCompactNum(telemetry.estTokens);
    const bd = telemetry.breakdown || { system: 0, conversation: telemetry.estTokens, tools: 0 };
    const bdSum = Math.max(1, bd.system + bd.conversation + bd.tools);
    const sysPct = Math.round((bd.system / bdSum) * 100);
    const convPct = Math.round((bd.conversation / bdSum) * 100);
    const toolPct = Math.max(0, 100 - sysPct - convPct);

    const verifiedBadge = telemetry.source === 'transcript'
      ? '<span class="holo-badge-verified">VERIFIED</span>'
      : '<span class="pill-badge">DOM 估算</span>';
    const modelLine = telemetry.model
      ? (esc(effInfo.modelName) + ' → ' + esc(telemetry.model))
      : esc(effInfo.modelName);

    let rightHtml = '';
    if (vialTab === 'activity') {
      const tr = telemetry.trajectory || {};
      const adv = tr.adventure || { level: 1, rank: 'F', title: '见习冒险者', color: '#94A3B8', expPct: 0 };
      const streakLabel = (tr.streakDays || 0) > 0 ? ('连战 ' + tr.streakDays + ' 日') : '营地休整';
      const hm = tr.heatmap || [];
      let activeHmIdx = selectedHmIdx;
      if (activeHmIdx < 0 || activeHmIdx >= hm.length) {
        activeHmIdx = hm.length - 1;
        for (let i = hm.length - 1; i >= 0; i--) {
          if (hm[i].count > 0) { activeHmIdx = i; break; }
        }
      }
      const activeDay = hm[activeHmIdx];
      const dayDetailHtml = activeDay
        ? ('<div class="hm-day-detail" id="agy-hm-detail"><span style="display:inline-flex;align-items:center;gap:5px;">' + uiIcon('calendar', 12) + '<span>' + esc(activeDay.date) + '</span></span><span>' +
            (activeDay.count > 0
              ? ('行动 <strong>' + activeDay.count + '</strong> 回合' + (activeDay.tokens > 0 ? (' · 咏唱 <strong>' + formatCompactNum(activeDay.tokens) + '</strong>') : ''))
              : '营地休整 · 无出征记录') +
          '</span></div>')
        : '';
      const cells = hm.map((c, idx) =>
        '<span class="hm-cell l' + c.level + (idx === activeHmIdx ? ' selected' : '') + '" data-hm-idx="' + idx + '" title="' + esc(c.date) + ' · 行动 ' + c.count + ' 回合' + (c.tokens > 0 ? (' · ' + formatCompactNum(c.tokens)) : '') + '"></span>'
      ).join('');
      const badges = Array.isArray(tr.badges) ? tr.badges : [];
      const unlockedCnt = badges.filter((b) => b.unlocked).length;
      const badgesHtml = badges.length > 0
        ? ('<div class="adv-badges-wrap">' +
            '<div class="adv-badges-head"><span>公会实绩徽章</span><span>已解锁 ' + unlockedCnt + ' / ' + badges.length + '</span></div>' +
            '<div class="adv-badges-grid">' +
              badges.map((b) =>
                '<span class="adv-badge ' + (b.unlocked ? 'unlocked' : 'locked') + '" title="' + esc(b.desc) + '">' +
                  badgeIcon(b.id) + '<span>' + esc(b.name) + '</span>' +
                '</span>'
              ).join('') +
            '</div>' +
          '</div>')
        : '';
      rightHtml =
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="color:var(--d-muted);">✦ 异界远征历 · 近 28 日</span><span class="pill-badge">' + streakLabel + '</span></div>' +
          '<div class="heatmap-grid">' + (cells || '<span class="row-sub">尚未踏出新手村</span>') + '</div>' +
          dayDetailHtml +
          '<div class="adv-hero-row">' +
            '<div class="milestone-hero"><span class="adv-lv">Lv.' + (adv.level || 1) + '</span><span>' + esc(adv.title || '见习冒险者') + '</span></div>' +
            '<span class="adv-rank-badge" style="color:' + esc(adv.color || '#A78BFA') + ';">RANK ' + esc(adv.rank || 'F') + '</span>' +
          '</div>' +
          '<div class="adv-exp-row">' +
            '<div class="adv-exp-track"><div class="adv-exp-fill" style="width:' + Math.max(4, adv.expPct || 0) + '%;background:' + esc(adv.color || '#A78BFA') + ';color:' + esc(adv.color || '#A78BFA') + ';"></div></div>' +
            '<span class="adv-exp-text">EXP ' + (adv.expPct || 0) + '% → Lv.' + ((adv.level || 1) + 1) + '</span>' +
          '</div>' +
          '<div class="milestone-sub">累计咏唱 ' + formatCompactNum(tr.totalTokens) + ' 魔力（共鸣减耗 ' + formatCompactNum(tr.totalCachedTokens) + '）· ' + (tr.totalMessages || 0) + ' 回合 · ' + (tr.sessions || 0) + ' 场委托</div>' +
          badgesHtml +
          (tr.topModelDisplay ? '<div class="holo-kv-strip"><span>契约伙伴</span><strong>' + esc(tr.topModelDisplay) + '</strong></div>' : '') +
        '</div>';
    } else {
      const isWeeklyView = quotaWindowTab === '7d';
      const poolsHtml = (telemetry.pools || []).map((p) => {
        const pctVal = isWeeklyView
          ? (typeof p.remainingPct7d === 'number' ? p.remainingPct7d : 100)
          : (typeof p.remainingPct === 'number' ? p.remainingPct : 100);
        const resetVal = isWeeklyView ? (p.resetText7d || 'READY') : (p.resetText || 'READY');
        const tipText = '5h 余量 ' + (p.remainingPct ?? 100) + '%（' + (p.calls5h || 0) + ' 次） · 7d 周余量 ' + (p.remainingPct7d ?? 100) + '%（' + (p.calls7d || 0) + ' 次 · ' + formatCompactNum(p.usedTokens7d || 0) + ' tok）';
        return (
          '<div class="pool-item" title="' + esc(tipText) + '">' +
            '<div class="pool-head">' +
              '<span class="pool-name"><span style="color:' + p.color + ';">✦</span>' + esc(p.label) + '</span>' +
              '<span class="pool-meta"><strong>' + pctVal + '%</strong><span class="pool-reset">· ' + esc(resetVal) + '</span></span>' +
            '</div>' +
            '<div class="pool-track"><div class="pool-fill" style="width:' + pctVal + '%;background:' + p.color + ';color:' + p.color + ';"></div></div>' +
          '</div>'
        );
      }).join('');

      const weeklyFooterHtml = isWeeklyView
        ? ('<div class="pool-weekly-foot" data-pool-win="5h" title="点击切换回 5h 滚动模型配额视图">' +
            '<div class="pool-weekly-summary">' +
              '<span>本周综合余量 <strong>' + weeklyInfo.remainingPct + '%</strong> · ' + esc(weeklyInfo.resetText || 'READY') + '</span>' +
              '<span><strong>' + (weeklyInfo.calls7d || 0) + '</strong> 次 · <strong>' + formatCompactNum(weeklyInfo.usedTokens7d || 0) + '</strong> tok</span>' +
            '</div>' +
          '</div>')
        : ('<div class="pool-weekly-foot" data-pool-win="7d" title="近 7 天累计 ' + (weeklyInfo.calls7d || 0) + ' 次请求 · ' + formatCompactNum(weeklyInfo.usedTokens7d || 0) + ' tok（点击查看各模型池周额度明细）">' +
            '<div class="pool-head">' +
              '<span class="pool-name"><span style="color:#A78BFA;">◇</span><span>本周额度 (7d)</span><span class="pool-weekly-hint">明细 ›</span></span>' +
              '<span class="pool-meta"><strong>' + weeklyInfo.remainingPct + '%</strong><span class="pool-reset">· ' + esc(weeklyInfo.resetText || 'READY') + '</span></span>' +
            '</div>' +
            '<div class="pool-track pool-track-thin"><div class="pool-fill" style="width:' + weeklyInfo.remainingPct + '%;background:linear-gradient(90deg,#9D7BF7,#58C4DC);color:#9D7BF7;"></div></div>' +
          '</div>');

      rightHtml =
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="color:var(--d-muted);">真实模型采样验真</span>' + verifiedBadge + '</div>' +
          '<div class="holo-model-line" title="' + modelLine + '">' + modelLine + '</div>' +
          '<div class="holo-kv-strip">' +
            '<span>缓存命中 <strong>' + (telemetry.source === 'transcript' ? (telemetry.cacheHitPct.toFixed(1) + '%') : '--') + '</strong></span>' +
            '<span>TPS <strong>' + (telemetry.tps > 0 ? (telemetry.tps.toFixed(1) + ' tok/s') : '--') + '</strong></span>' +
            '<span>耗时 <strong>' + (telemetry.ttftSec > 0 ? (telemetry.ttftSec + 's') : '--') + '</strong></span>' +
          '</div>' +
        '</div>' +
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="font-weight:600;">上下文光谱' + (telemetry.compactedPending ? ' <span class="holo-badge-verified" style="margin-left:4px;">✦ 已压缩</span>' : '') + '</span><span style="display:inline-flex;align-items:center;gap:6px;"><span style="font-family:ui-monospace,Consolas,monospace;">' + (telemetry.compactedPending ? '~' : '') + kTokens + ' / 512k · ' + pct.toFixed(1) + '%</span>' + (!telemetry.compactedPending ? ('<button type="button" class="mini-act-btn" data-holo-act="quick-compact" title="一键填入 /compact 压缩上下文">' + uiIcon('compact', 11) + '<span>/compact</span></button>') : '') + '</span></div>' +
          (telemetry.compactedPending ? ('<div class="row-sub" style="margin-bottom:2px;">' + (telemetry.compactedFromTokens > 0 ? ('已从 ' + formatCompactNum(telemetry.compactedFromTokens) + ' 压缩 · ') : '') + '发送下轮消息后刷新精确值</div>') : '') +
          '<div class="spectrum-bar">' +
            '<div class="spectrum-seg" style="width:' + sysPct + '%;background:#60A5FA;"></div>' +
            '<div class="spectrum-seg" style="width:' + convPct + '%;background:#A78BFA;"></div>' +
            '<div class="spectrum-seg" style="width:' + toolPct + '%;background:#38BDF8;"></div>' +
          '</div>' +
          '<div class="breakdown-list">' +
            '<div class="breakdown-item"><span class="breakdown-l"><span class="breakdown-dot" style="background:#60A5FA;"></span>系统规则 System</span><span class="breakdown-v">' + formatCompactNum(bd.system) + '</span></div>' +
            '<div class="breakdown-item"><span class="breakdown-l"><span class="breakdown-dot" style="background:#A78BFA;"></span>对话轮次 Conversation</span><span class="breakdown-v">' + formatCompactNum(bd.conversation) + '</span></div>' +
            '<div class="breakdown-item"><span class="breakdown-l"><span class="breakdown-dot" style="background:#38BDF8;"></span>工具与子代理 Tools</span><span class="breakdown-v">' + formatCompactNum(bd.tools) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="holo-box">' +
          '<div class="holo-row">' +
            '<span style="display:inline-flex;align-items:center;gap:6px;">' +
              '<span style="font-weight:600;">模型配额池</span>' +
              '<span class="pool-seg">' +
                '<button type="button" class="pool-seg-btn' + (!isWeeklyView ? ' active' : '') + '" data-pool-win="5h">5h</button>' +
                '<button type="button" class="pool-seg-btn' + (isWeeklyView ? ' active' : '') + '" data-pool-win="7d">周 7d</button>' +
              '</span>' +
            '</span>' +
            '<button type="button" class="mini-act-btn" data-holo-act="official-usage">官方用量 ↗</button>' +
          '</div>' +
          '<div class="pool-list">' + poolsHtml + weeklyFooterHtml + '</div>' +
        '</div>';
    }

    const st = telemetry.storage || { totalMb: 0, scratchMb: 0, scratchFiles: 0 };
    vialCard.innerHTML =
      '<div class="holo-top">' +
        '<div class="holo-tabs">' +
          '<button type="button" class="holo-tab' + (vialTab === 'quota' ? ' active' : '') + '" data-holo-tab="quota">遥测与配额</button>' +
          '<button type="button" class="holo-tab' + (vialTab === 'activity' ? ' active' : '') + '" data-holo-tab="activity">冒险日志</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:5px;">' +
          '<button type="button" class="mini-act-btn" data-holo-act="open-effort">✦ 推理:' + effInfo.levelObj.label + '</button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="refresh" title="刷新遥测">↻</button>' +
          '<button type="button" class="icon-btn" data-holo-act="close" title="关闭">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="holo-body">' +
        '<div class="holo-vial-col">' +
          '<div class="holo-vial-head"><span>512K</span><strong>' + pct.toFixed(1) + '%</strong></div>' +
          '<div class="holo-tube-wrap">' +
            '<div class="holo-tube">' +
              '<svg class="vial-svg" viewBox="0 0 34 148" preserveAspectRatio="none">' +
                '<defs>' +
                  '<linearGradient id="agyTubeGrad" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0%" stop-color="' + liquidColor + '" stop-opacity="0.95" />' +
                    '<stop offset="100%" stop-color="' + liquidDeep + '" stop-opacity="0.98" />' +
                  '</linearGradient>' +
                '</defs>' +
                '<path class="vial-wave-back" d="M0 ' + (tubeFillY + 2) + ' Q8 ' + (tubeFillY - 2) + ' 17 ' + (tubeFillY + 2) + ' T34 ' + (tubeFillY + 2) + ' T68 ' + (tubeFillY + 2) + ' L68 152 L0 152 Z" fill="' + liquidDeep + '" />' +
                '<path class="vial-wave" d="M0 ' + tubeFillY + ' Q8 ' + (tubeFillY + 3) + ' 17 ' + tubeFillY + ' T34 ' + tubeFillY + ' T68 ' + tubeFillY + ' L68 152 L0 152 Z" fill="url(#agyTubeGrad)" />' +
                '<circle class="vial-bubble" cx="11" cy="138" r="1.6" fill="#FFFFFF" />' +
                '<circle class="vial-bubble-b" cx="23" cy="140" r="1.2" fill="#FFFFFF" />' +
              '</svg>' +
            '</div>' +
            '<div class="holo-ticks"><span>384k</span><span>256k</span><span>128k</span></div>' +
          '</div>' +
          '<div class="holo-status-pill"><span class="holo-status-dot' + (telemetry.isStreaming ? '' : ' idle') + '"></span>' + (telemetry.isStreaming ? 'ACTIVE' : 'IDLE') + '</div>' +
        '</div>' +
        '<div class="holo-main-col">' + rightHtml + '</div>' +
      '</div>' +
      '<div class="holo-foot">' +
        '<span>本地轨迹 ' + st.totalMb + ' MB' + (st.scratchFiles > 0 ? ('（临时 ' + st.scratchFiles + ' 项）') : '') + '</span>' +
        '<div class="holo-foot-actions">' +
          '<button type="button" class="mini-act-btn" data-holo-act="open-brain">' + uiIcon('folder', 12) + '<span>目录</span></button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="clean-scratch">' + uiIcon('clean', 12) + '<span>清理临时</span></button>' +
        '</div>' +
      '</div>';
  }

  function inspectCssVars() {
    const html = document.documentElement;
    const cs = getComputedStyle(html);
    const out = {};
    for (let i = 0; i < cs.length; i++) {
      const prop = cs[i];
      if (prop.startsWith('--')) {
        const val = cs.getPropertyValue(prop).trim();
        if (val) out[prop] = val;
      }
    }
    return { tokenFormat: ORIG_META.tokenFormat, htmlClass: html.className, count: Object.keys(out).length, vars: out };
  }

  function renderDock() {
    applyDockPalette();
    updateOpticalLayerState();
    dockWrap.className = 'dock-wrap ' + state.dockCorner + ' mode-' + state.dockMode + ((panelOpen || vialCardOpen) ? ' is-open' : '') + (edgeOpen && state.dockMode === 'edge' ? ' edge-open' : '');
    panel.className = 'panel' + (panelOpen ? ' open' : '');
    renderVial();
    renderEffortCard();
    syncComposerInlineWidgets();

    const active = PAYLOAD.themes[state.theme];
    const dots = active ? active.swatches.slice(1, 4) : ['#89B4FA', '#54736A', '#D4956A'];
    const dotsHtml = '<span class="dots">' + dots.map((hex) => '<span class="dot" style="background:' + hex + '"></span>').join('') + '</span>';
    triggerBtn.innerHTML =
      dotsHtml +
      '<span>' + (active ? active.name : '原生默认') + '</span>' +
      '<span class="pill-badge">' + (state.langZh ? '中' : 'EN') + '</span>';

    topThemePill.classList.toggle('hidden', state.dockMode !== 'topbar');
    topThemePill.innerHTML =
      dotsHtml +
      '<span>' + (active ? active.name : '原生') + '</span>' +
      '<span class="top-quota-muted">· ' + (state.langZh ? '中' : 'EN') + '</span>';

    const cardsHtml = PAYLOAD.themeOrder.map((id) => {
      const th = PAYLOAD.themes[id];
      const t = th.tokens;
      const isActive = state.theme === id;
      const isStorm = id === 'storm-glass';
      const isSilk = id === 'midnight';
      const isCrimson = id === 'crimson-ink';
      const winBg = isStorm
        ? 'background:radial-gradient(circle at 20% 20%, rgba(92,158,216,0.45), transparent 62%), radial-gradient(circle at 82% 78%, rgba(68,166,184,0.34), transparent 60%), linear-gradient(160deg, #0E1722 0%, #080E15 100%);'
        : isSilk
          ? 'background:#000000 radial-gradient(rgba(255,255,255,0.42) 1px, transparent 1.2px) 0 0/6px 6px;'
          : isCrimson
            ? 'background:linear-gradient(148deg, #FAF9F7 0%, #FAF9F7 56%, rgba(229,25,44,0.22) 60%, #FAF9F7 64%, #FAF9F7 100%);'
            : 'background:' + t.background + ';';
      const sideStyle = isStorm
        ? 'background:rgba(255,255,255,0.10);backdrop-filter:blur(8px);border-right:1px solid rgba(255,255,255,0.18);'
        : isSilk
          ? 'background:rgba(10,11,14,0.82);border-right:1px solid rgba(255,255,255,0.14);'
          : isCrimson
            ? 'background:#0A0A0C;border-right:1.5px solid #0A0A0C;'
            : 'background:' + t.sidebar + ';border-right:1px solid ' + t.border + ';';
      const bubbleStyle = isStorm
        ? 'background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.24);border-radius:6px;'
        : isSilk
          ? 'background:rgba(24,25,30,0.86);border:1px solid rgba(255,255,255,0.18);'
          : isCrimson
            ? 'background:#0D0D10;border-left:2.5px solid #E5192C;'
            : 'background:' + t.card + ';border:1px solid ' + t.border + ';';
      const codeStyle = isStorm
        ? 'background:rgba(8,14,22,0.62);border:1px solid rgba(255,255,255,0.18);border-radius:5px;'
        : isSilk
          ? 'background:rgba(8,9,11,0.92);border:1px solid rgba(255,255,255,0.14);'
          : isCrimson
            ? 'background:#0C0C0F;border-top:2px solid #E5192C;'
            : 'background:' + t.codeBg + ';border:1px solid ' + t.border + ';';
      return (
        '<button type="button" class="theme-card' + (th.wideCard ? ' wide' : '') + (isActive ? ' active' : '') + '" data-theme-id="' + id + '">' +
          '<div class="mini-window" style="' + winBg + '">' +
            '<div class="mini-side" style="' + sideStyle + '">' +
              '<div class="mini-pill" style="background:' + t.primary + '"></div>' +
              '<div class="mini-bar" style="background:' + t.mutedForeground + '"></div>' +
              '<div class="mini-bar" style="background:' + t.mutedForeground + ';width:54%"></div>' +
            '</div>' +
            '<div class="mini-main">' +
              '<div class="mini-bubble" style="' + bubbleStyle + '"></div>' +
              '<div class="mini-code" style="' + codeStyle + '">' +
                '<div class="mini-line" style="background:' + t.highlight + ';width:52%"></div>' +
                '<div class="mini-line" style="background:' + t.success + ';width:78%"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="card-meta">' +
            '<span class="card-name">' + th.order + '. ' + th.name + '</span>' +
            '<span class="card-key">' + th.shortcut + '</span>' +
          '</div>' +
          '<div class="card-tag">' + th.subtitle + '</div>' +
        '</button>'
      );
    }).join('');

    const optBtns = PAYLOAD.opticalLevels.map((o) =>
      '<button type="button" class="seg-btn' + (state.optical === o.id ? ' active' : '') + '" data-optical-id="' + o.id + '">' + o.label + '</button>'
    ).join('');

    const fontBtns = Object.values(PAYLOAD.fonts).map((f) =>
      '<button type="button" class="seg-btn' + (state.font === f.id ? ' active' : '') + '" data-font-id="' + f.id + '">' + f.label + '</button>'
    ).join('');

    const radiusBtns = Object.values(PAYLOAD.radii).map((r) =>
      '<button type="button" class="seg-btn' + (state.radius === r.id ? ' active' : '') + '" data-radius-id="' + r.id + '">' + r.label + '</button>'
    ).join('');

    const scaleBtns = PAYLOAD.scales.map((s) =>
      '<button type="button" class="seg-btn' + (String(state.scale) === String(s) ? ' active' : '') + '" data-scale-id="' + s + '">' + s + '%</button>'
    ).join('');

    const dockModes = [
      { id: 'floating', label: '常规' },
      { id: 'edge', label: '贴边' },
      { id: 'topbar', label: '顶栏' },
    ];
    const dockModeBtns = dockModes.map((m) =>
      '<button type="button" class="seg-btn' + (state.dockMode === m.id ? ' active' : '') + '" data-dock-mode="' + m.id + '">' + m.label + '</button>'
    ).join('');

    const cornerLabels = { 'bottom-right': '右下角', 'top-right': '右上角', 'bottom-left': '左下角' };
    const cornerBtns = ['bottom-right', 'top-right', 'bottom-left'].map((cid) =>
      '<button type="button" class="seg-btn' + (state.dockCorner === cid ? ' active' : '') + '" data-dock-corner="' + cid + '">' + cornerLabels[cid] + '</button>'
    ).join('');

    const optLabelMap = { off: '关闭', soft: '柔光', immersive: '沉浸' };
    const dockModeLabelMap = { floating: '常规', edge: '贴边', topbar: '顶栏' };
    const visualSummary = (optLabelMap[state.optical] || state.optical) + ' · ' + ((PAYLOAD.radii[state.radius] && PAYLOAD.radii[state.radius].label) || '优雅');
    const alignLabel = state.contentAlign === 'viewport' ? '视觉居中' : '原生居中';
    const typoSummary = alignLabel + ' · ' + (Number(state.contentWidth) || 768) + 'px · ' + state.scale + '%';
    const alignBtns = [
      { id: 'viewport', label: '视觉居中' },
      { id: 'pane', label: '原生居中' },
    ].map((a) =>
      '<button type="button" class="seg-btn' + (state.contentAlign === a.id ? ' active' : '') + '" data-content-align="' + a.id + '">' + a.label + '</button>'
    ).join('');
    const safeCustomFontAttr = String(state.customFont || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const dockSummary = state.dockMode === 'topbar'
      ? '已收纳至顶栏'
      : ((dockModeLabelMap[state.dockMode] || '常规') + ' · ' + (cornerLabels[state.dockCorner] || '右下角'));
    const chevronSvg = '<svg class="acc-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>';

    const bridgeStatus = hasNativeBridge() ? '本地桥接已就绪（右键目录 / HTML 渲染 / 划词译）' : '仅样式模式（请用守护进程开启桥接）';
    const bossKeyDisp = String(state.bossKey || 'Alt+Shift+H').replace(/\\bShift\\b/gi, '⇧');
    const bossOn = Boolean(state.bossKeyEnabled || state.closeToHide);
    const bossKeySub = !hasNativeBridge()
      ? '需后台守护进程运行后启用'
      : (bossOn
          ? '点 × 或按热键隐藏不销毁，保对话与草稿（Shift+× 原生关）'
          : '已暂停 · 点 × 将按原版关闭窗口并在重开时重载');
    const updateSub = updateState.busy
      ? '正在连接 GitHub Releases 验签检查...'
      : (updateState.error
          ? ('检查异常：' + updateState.error)
          : (updateState.hasUpdate
              ? ('发现新版本 v' + updateState.latestVersion + '（点击即可免重启热更新）')
              : (updateState.checked ? '当前已是最新版本 v3.9.2' : 'GitHub Releases 定时 SHA256 验签免重启更新')));
    const updateBtnLabel = updateState.busy
      ? '处理中...'
      : (updateState.hasUpdate ? ('立即热更新 v' + updateState.latestVersion) : '检查更新');

    let paneHtml = '';
    if (panelTab === 'features') {
      paneHtml =
        '<div class="panel-pane">' +
          '<div class="group-card">' +
            '<div class="group-title"><span>界面与阅读增强</span><span>' + (state.langZh ? ('已汉化 ' + translatedCount + ' 处') : '英文原版') + '</span></div>' +
            '<div class="row">' +
              '<div>' +
                '<div class="row-label">界面中文汉化 <span class="kbd">Alt+Shift+L</span></div>' +
                '<div class="row-sub">' + (state.langZh ? '已开启 · 首帧 0ms 无闪烁 + 代码区防误翻' : '已暂停 · 显示原生英文界面') + '</div>' +
              '</div>' +
              '<button type="button" class="switch' + (state.langZh ? ' on' : '') + '" data-action="toggle-lang" aria-label="切换中文界面"></button>' +
            '</div>' +
            '<div class="group-divider"></div>' +
            '<div class="row">' +
              '<div>' +
                '<div class="row-label">HTML 点击直接渲染预览</div>' +
                '<div class="row-sub">' + bridgeStatus + '</div>' +
              '</div>' +
              '<button type="button" class="switch' + (state.htmlPreview ? ' on' : '') + '" data-action="toggle-html" aria-label="切换 HTML 内置渲染"></button>' +
            '</div>' +
            '<div class="group-divider"></div>' +
            '<div class="row">' +
              '<div>' +
                '<div class="row-label">点 × 瞬隐免重载 <span class="kbd">' + bossKeyDisp + '</span></div>' +
                '<div class="row-sub">' + bossKeySub + '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
                (bossOn && hasNativeBridge()
                  ? '<button type="button" class="mini-act-btn" data-action="boss-hide-now" title="立即将窗口真隐藏到后台（不销毁、点托盘/任务栏或按 ' + bossKeyDisp + ' 0ms 秒开）">瞬隐</button>'
                  : '') +
                '<button type="button" class="switch' + (bossOn ? ' on' : '') + '" data-action="toggle-boss-key" aria-label="切换点 × 瞬隐免重载与全局热键"></button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="group-card">' +
            '<div class="group-title"><span>画布小组件</span><span>点击即切</span></div>' +
            '<div class="chip-row">' +
              '<button type="button" class="chip-toggle' + (state.showVial ? ' on' : '') + '" data-action="toggle-vial"><span class="chip-l"><span class="chip-ico">' + uiIcon('gauge', 13) + '</span><span>全息遥测条</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.codeFold ? ' on' : '') + '" data-action="toggle-fold"><span class="chip-l"><span class="chip-ico">' + uiIcon('codeFold', 13) + '</span><span>长代码折叠</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.showTimeline ? ' on' : '') + '" data-action="toggle-timeline"><span class="chip-l"><span class="chip-ico">' + uiIcon('timeline', 13) + '</span><span>节点刻度轨</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.autoFollowSystem ? ' on' : '') + '" data-action="toggle-auto"><span class="chip-l"><span class="chip-ico">' + uiIcon('contrast', 13) + '</span><span>自动昼夜</span></span><span class="chip-dot"></span></button>' +
            '</div>' +
          '</div>' +
          '<div class="acc-card' + (panelAccordions.dock ? ' open' : '') + '" data-acc="dock">' +
            '<button type="button" class="acc-head" data-acc-toggle="dock" aria-expanded="' + (panelAccordions.dock ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('dock', 13) + '</span><span>悬浮胶囊与停靠</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary">' + dockSummary + '</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="row"><span class="row-label">停靠模式</span><div class="seg">' + dockModeBtns + '</div></div>' +
              '<div class="row" style="' + (state.dockMode === 'topbar' ? 'opacity:0.48;' : '') + '"><span class="row-label">悬浮角落</span><div class="seg">' + cornerBtns + '</div></div>' +
            '</div></div></div>' +
          '</div>' +
        '</div>';
    } else if (panelTab === 'system') {
      paneHtml =
        '<div class="panel-pane">' +
          '<div class="group-card">' +
            '<div class="group-title"><span>套件热更新</span><span>v3.9.2</span></div>' +
            '<div class="row">' +
              '<div>' +
                '<div class="row-label">自动热更新</div>' +
                '<div class="row-sub">' + updateSub + '</div>' +
              '</div>' +
              '<button type="button" class="switch' + (state.autoUpdate ? ' on' : '') + '" data-action="toggle-auto-update" aria-label="切换自动热更新"></button>' +
            '</div>' +
            '<button type="button" class="util-btn" data-action="check-update"' + (updateState.busy ? ' disabled' : '') + '>' + updateBtnLabel + '</button>' +
          '</div>' +
          '<div class="acc-card' + (panelAccordions.dev ? ' open' : '') + '" data-acc="dev">' +
            '<button type="button" class="acc-head" data-acc-toggle="dev" aria-expanded="' + (panelAccordions.dev ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('command', 13) + '</span><span>快捷键与开发者工具</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary">7 组热键</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="kbd-grid">' +
                '<div class="kbd-item"><span>秒切六主题</span><span class="kbd">Alt+1~6</span></div>' +
                '<div class="kbd-item"><span>原生还原</span><span class="kbd">Alt+0</span></div>' +
                '<div class="kbd-item"><span>套件面板</span><span class="kbd">Alt+⇧+T</span></div>' +
                '<div class="kbd-item"><span>全息遥测</span><span class="kbd">Alt+⇧+Q</span></div>' +
                '<div class="kbd-item"><span>推理滑条</span><span class="kbd">Alt+⇧+E</span></div>' +
                '<div class="kbd-item"><span>中英切换</span><span class="kbd">Alt+⇧+L</span></div>' +
                '<div class="kbd-item"><span>瞬隐秒开</span><span class="kbd">' + bossKeyDisp + '</span></div>' +
              '</div>' +
              '<button type="button" class="util-btn" data-action="inspect-vars">复制页面 CSS 变量</button>' +
              '<div class="row-sub" style="line-height:1.45;">提示：划选英文段落可一键双语对照翻译；右上角系统按钮可在「系统设置 → 外观设置」同步深/浅色融合。</div>' +
            '</div></div></div>' +
          '</div>' +
        '</div>';
    } else {
      paneHtml =
        '<div class="panel-pane">' +
          '<div class="grid">' + cardsHtml + '</div>' +
          '<button type="button" class="native-btn' + (state.theme === 'native' ? ' active' : '') + '" data-theme-id="native">' +
            '<span style="display:inline-flex;align-items:center;gap:6px;">' + uiIcon('reset', 13) + '<span>恢复官方原生默认样式</span></span>' +
            '<span class="kbd">Alt+0</span>' +
          '</button>' +
          '<div class="acc-card' + (panelAccordions.visual ? ' open' : '') + '" data-acc="visual">' +
            '<button type="button" class="acc-head" data-acc-toggle="visual" aria-expanded="' + (panelAccordions.visual ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('sparkles', 13) + '</span><span>光学动效与圆角</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary">' + visualSummary + '</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="row"><span class="row-label">光学动效 <span class="kbd">Alt+⇧+O</span></span><div class="seg">' + optBtns + '</div></div>' +
              '<div class="row"><span class="row-label">圆角质感</span><div class="seg">' + radiusBtns + '</div></div>' +
            '</div></div></div>' +
          '</div>' +
          '<div class="acc-card' + (panelAccordions.typography ? ' open' : '') + '" data-acc="typography">' +
            '<button type="button" class="acc-head" data-acc-toggle="typography" aria-expanded="' + (panelAccordions.typography ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('alignCenter', 13) + '</span><span>正文居中与阅读排版</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary" data-typo-summary>' + typoSummary + '</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="row"><span class="row-label">正文对齐</span><div class="seg">' + alignBtns + '</div></div>' +
              '<div class="typo-slider-row">' +
                '<div class="typo-head"><span>正文水平位置微调</span><span class="typo-val" data-val-for="contentOffset">' + ((Number(state.contentOffset) || 0) === 0 ? '居中' : ((Number(state.contentOffset) > 0 ? '右偏 +' : '左偏 ') + Number(state.contentOffset) + 'px')) + '</span></div>' +
                '<input type="range" class="typo-range" data-typo-range="contentOffset" min="-280" max="280" step="4" value="' + (Number(state.contentOffset) || 0) + '" />' +
              '</div>' +
              '<div class="typo-slider-row">' +
                '<div class="typo-head"><span>正文栏宽度</span><span class="typo-val" data-val-for="contentWidth">' + (Number(state.contentWidth) || 768) + 'px</span></div>' +
                '<input type="range" class="typo-range" data-typo-range="contentWidth" min="560" max="1360" step="8" value="' + (Number(state.contentWidth) || 768) + '" />' +
              '</div>' +
              '<div class="typo-slider-row">' +
                '<div class="typo-head"><span>文字大小缩放</span><span class="typo-val" data-val-for="scale">' + state.scale + '%</span></div>' +
                '<input type="range" class="typo-range" data-typo-range="scale" min="85" max="130" step="1" value="' + state.scale + '" />' +
              '</div>' +
              '<div class="typo-slider-row">' +
                '<div class="typo-head"><span>正文行高</span><span class="typo-val" data-val-for="lineHeight">' + Number(state.lineHeight || 1.68).toFixed(2) + '</span></div>' +
                '<input type="range" class="typo-range" data-typo-range="lineHeight" min="1.45" max="2.15" step="0.05" value="' + Number(state.lineHeight || 1.68).toFixed(2) + '" />' +
              '</div>' +
              '<div class="typo-slider-row">' +
                '<div class="typo-head"><span>段落间距</span><span class="typo-val" data-val-for="paraGap">' + (Number(state.paraGap) || 10) + 'px</span></div>' +
                '<input type="range" class="typo-range" data-typo-range="paraGap" min="4" max="24" step="1" value="' + (Number(state.paraGap) || 10) + '" />' +
              '</div>' +
              '<div class="row"><span class="row-label">中文字体</span><div class="seg">' + fontBtns + '</div></div>' +
              '<div class="font-input-row">' +
                '<input type="text" class="font-input" data-custom-font="1" value="' + safeCustomFontAttr + '" placeholder="自定义字体名（如 PingFang SC / 微软雅黑）" />' +
                '<button type="button" class="mini-act-btn" data-action="reset-typography" title="恢复默认居中与排版">重置</button>' +
              '</div>' +
            '</div></div></div>' +
          '</div>' +
        '</div>';
    }

    panel.innerHTML =
      '<div class="head">' +
        '<div class="head-title"><span>Antigravity 美化汉化套件</span><span class="kbd">v3.9.2</span></div>' +
        '<button type="button" class="icon-btn" data-action="close" title="收起面板">×</button>' +
      '</div>' +
      '<div class="panel-tabs" role="tablist">' +
        '<button type="button" role="tab" class="panel-tab' + (panelTab === 'appearance' ? ' active' : '') + '" data-panel-tab="appearance">' + uiIcon('palette', 13) + '<span>视觉主题</span></button>' +
        '<button type="button" role="tab" class="panel-tab' + (panelTab === 'features' ? ' active' : '') + '" data-panel-tab="features">' + uiIcon('sparkles', 13) + '<span>效率增强</span></button>' +
        '<button type="button" role="tab" class="panel-tab' + (panelTab === 'system' ? ' active' : '') + '" data-panel-tab="system">' + uiIcon('sliders', 13) + '<span>更新工具</span>' + (updateState.hasUpdate ? '<span class="tab-dot"></span>' : '') + '</button>' +
      '</div>' +
      paneHtml;
  }

  function runSuiteUpdateAction(opts = {}) {
    if (updateState.busy) return;
    if (!hasNativeBridge()) {
      showToast('本地守护桥接未连接，请通过守护进程启动后检查更新');
      return;
    }
    const doApply = Boolean(opts.forceApply || updateState.hasUpdate);
    updateState = Object.assign({}, updateState, { busy: true, error: '' });
    renderDock();
    showToast(doApply ? ('正在下载并验签热更新 v' + (updateState.latestVersion || '') + '...') : '正在连接 GitHub Releases 检查套件更新...');
    callNativeBridge(doApply ? 'apply-update' : 'check-update', {}).then((res) => {
      if (!res || !res.ok) {
        updateState = { busy: false, checked: true, hasUpdate: false, latestVersion: '', error: (res && res.error) || '检查失败' };
        renderDock();
        showToast('更新检查失败：' + updateState.error);
        return;
      }
      if (doApply) {
        updateState = { busy: false, checked: true, hasUpdate: false, latestVersion: res.toVersion || '', error: '' };
        renderDock();
        showToast(res.updated ? ('已热更新至 v' + res.toVersion + '，正在无感刷新窗口...') : (res.message || '已是最新版本'));
      } else {
        updateState = {
          busy: false,
          checked: true,
          hasUpdate: Boolean(res.hasUpdate),
          latestVersion: res.latestVersion || res.currentVersion || '',
          error: '',
        };
        if (res.hasUpdate && opts.openPanelOnUpdate) {
          vialCardOpen = false;
          effortCardOpen = false;
          panelTab = 'system';
          panelOpen = true;
        }
        renderDock();
        showToast(res.hasUpdate ? ('发现套件新版本 v' + res.latestVersion + '，点击即可免重启热更新') : ('美化汉化套件已是最新版本 v' + (res.currentVersion || '3.9.2')));
      }
    });
  }

  function injectTitleMenuUpdateOption() {
    const bar = document.querySelector('[data-testid="title-menu-bar"]');
    if (!bar) return;
    const pop = bar.querySelector('.border-menu-border');
    if (!pop || pop.querySelector('[data-agy-injected="title-menu-suite-update"]')) return;
    const txt = (pop.innerText || '').trim();
    // 仅挂载在左上角「Antigravity」应用主菜单（包含版本/检查更新），避免干扰工作区/视图/窗口菜单
    if (!/(版本|Version|检查更新|Check for Updates)/i.test(txt)) return;

    isUpdatingInjected = true;
    try {
      const wrap = document.createElement('div');
      wrap.setAttribute('data-agy-injected', 'title-menu-suite-update');
      wrap.setAttribute('data-agy-no-i18n', '1');
      wrap.style.cssText = 'margin-top:4px;padding-top:4px;border-top:1px solid var(--border, rgba(128,128,128,0.22));';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-testid', 'title-menu-bar-option');
      btn.className = 'w-full px-3 py-1.5 text-left transition-colors flex justify-between items-center duration-100 select-none outline-none cursor-pointer hover:bg-secondary';
      const labelTxt = updateState.hasUpdate ? ('热更新美化套件 v' + updateState.latestVersion) : '检查美化套件更新';
      btn.innerHTML =
        '<span>' + labelTxt + '</span>' +
        '<span style="font-size:11px;opacity:0.65;margin-left:14px;font-family:ui-monospace,Consolas,monospace;">v3.9.2</span>';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const firstTrigger = bar.querySelector('button');
        if (firstTrigger) firstTrigger.click();
        runSuiteUpdateAction({ openPanelOnUpdate: true });
      });
      wrap.appendChild(btn);
      pop.appendChild(wrap);
    } finally {
      isUpdatingInjected = false;
    }
  }

  function syncAndRender(toastMsg) {
    saveState(state);
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
    syncPromptTimeline();
    if (toastMsg) showToast(toastMsg);
  }

  let edgeOpen = false;
  let edgeCloseTimer = null;

  function setEdgeOpen(next) {
    if (edgeCloseTimer) {
      clearTimeout(edgeCloseTimer);
      edgeCloseTimer = null;
    }
    if (edgeOpen === next) return;
    edgeOpen = next;
    dockWrap.classList.toggle('edge-open', edgeOpen);
  }

  dockBar.addEventListener('pointerenter', () => {
    if (state.dockMode === 'edge') setEdgeOpen(true);
  });
  dockWrap.addEventListener('pointerenter', () => {
    if (state.dockMode === 'edge' && edgeOpen) setEdgeOpen(true);
  });
  dockWrap.addEventListener('pointerleave', () => {
    if (state.dockMode !== 'edge' || panelOpen || vialCardOpen) return;
    if (edgeCloseTimer) clearTimeout(edgeCloseTimer);
    edgeCloseTimer = setTimeout(() => {
      edgeCloseTimer = null;
      if (!panelOpen && !vialCardOpen) setEdgeOpen(false);
    }, 200);
  });

  triggerBtn.addEventListener('click', () => {
    vialCardOpen = false;
    effortCardOpen = false;
    panelOpen = !panelOpen;
    renderDock();
  });

  vialBtn.addEventListener('click', () => {
    panelOpen = false;
    effortCardOpen = false;
    computeTelemetry();
    vialCardOpen = !vialCardOpen;
    if (vialCardOpen) refreshRemoteTelemetry();
    renderDock();
  });

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const nextTab = btn.getAttribute('data-panel-tab');
    if (nextTab) {
      if (panelTab !== nextTab) {
        panelTab = nextTab;
        renderDock();
      }
      return;
    }
    const accKey = btn.getAttribute('data-acc-toggle');
    if (accKey) {
      // 原位切换 .open 类而不重建 innerHTML，保证 60fps 弹簧展开/折叠动画完整播放！
      panelAccordions[accKey] = !panelAccordions[accKey];
      const card = btn.closest('.acc-card');
      if (card) card.classList.toggle('open', panelAccordions[accKey]);
      btn.setAttribute('aria-expanded', panelAccordions[accKey] ? 'true' : 'false');
      return;
    }
    const themeId = btn.getAttribute('data-theme-id');
    const opticalId = btn.getAttribute('data-optical-id');
    const fontId = btn.getAttribute('data-font-id');
    const radiusId = btn.getAttribute('data-radius-id');
    const scaleId = btn.getAttribute('data-scale-id');
    const contentAlignId = btn.getAttribute('data-content-align');
    const dockModeId = btn.getAttribute('data-dock-mode');
    const dockCornerId = btn.getAttribute('data-dock-corner');
    const action = btn.getAttribute('data-action');

    if (themeId) {
      const label = themeId === 'native' ? '官方原生默认' : PAYLOAD.themes[themeId].name;
      switchThemeWithTransition(themeId, { x: e.clientX, y: e.clientY }, '已切换 · ' + label);
    } else if (opticalId) {
      state.optical = opticalId;
      const optObj = PAYLOAD.opticalLevels.find((o) => o.id === opticalId);
      syncAndRender('光学动效 · ' + (optObj ? optObj.label : opticalId));
    } else if (fontId) {
      state.font = fontId;
      syncAndRender('字体 · ' + PAYLOAD.fonts[fontId].label);
    } else if (radiusId) {
      state.radius = radiusId;
      syncAndRender('圆角 · ' + PAYLOAD.radii[radiusId].label);
    } else if (scaleId) {
      state.scale = scaleId;
      syncAndRender('缩放 · ' + scaleId + '%');
    } else if (contentAlignId) {
      state.contentAlign = contentAlignId;
      state.contentOffset = 0;
      syncAndRender(contentAlignId === 'viewport' ? '正文对齐 · 视觉绝对居中' : '正文对齐 · 原生区域居中');
    } else if (action === 'reset-typography') {
      state.contentAlign = 'viewport';
      state.contentWidth = 768;
      state.contentOffset = 0;
      state.scale = '100';
      state.lineHeight = 1.68;
      state.paraGap = 10;
      state.font = 'sarasa';
      state.customFont = '';
      syncAndRender('已恢复默认居中与阅读排版');
    } else if (dockModeId) {
      state.dockMode = dockModeId;
      const modeNames = { floating: '常规悬浮', edge: '贴边半隐', topbar: '收纳至顶栏' };
      syncAndRender('胶囊停靠 · ' + (modeNames[dockModeId] || dockModeId));
    } else if (dockCornerId) {
      state.dockCorner = dockCornerId;
      if (state.dockMode === 'topbar') state.dockMode = 'floating';
      const cornerNames = { 'bottom-right': '右下角', 'top-right': '右上角', 'bottom-left': '左下角' };
      syncAndRender('停靠角落 · ' + (cornerNames[dockCornerId] || dockCornerId));
    } else if (action === 'toggle-lang') {
      state.langZh = !state.langZh;
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
    } else if (action === 'toggle-html') {
      state.htmlPreview = !state.htmlPreview;
      syncAndRender(state.htmlPreview ? '已开启 HTML 内置实时渲染' : '已关闭 HTML 自动渲染');
    } else if (action === 'toggle-vial') {
      state.showVial = !state.showVial;
      if (!state.showVial) vialCardOpen = false;
      syncAndRender(state.showVial ? '已显示上下文液位试管' : '已隐藏上下文液位试管');
    } else if (action === 'toggle-fold') {
      state.codeFold = !state.codeFold;
      syncAndRender(state.codeFold ? '已开启长代码块一键折叠' : '已关闭代码块折叠');
    } else if (action === 'toggle-timeline') {
      state.showTimeline = !state.showTimeline;
      syncAndRender(state.showTimeline ? '已开启右侧对话节点刻度轨' : '已隐藏对话节点刻度轨');
    } else if (action === 'toggle-auto') {
      state.autoFollowSystem = !state.autoFollowSystem;
      if (state.autoFollowSystem && darkMql) {
        state.theme = darkMql.matches ? state.darkPair : state.lightPair;
      }
      syncAndRender(state.autoFollowSystem ? '已开启自动昼夜配对' : '已关闭自动昼夜配对');
    } else if (action === 'toggle-boss-key') {
      const nextOn = !(state.bossKeyEnabled || state.closeToHide);
      state.bossKeyEnabled = nextOn;
      state.closeToHide = nextOn;
      saveState(state);
      renderDock();
      if (hasNativeBridge()) {
        callNativeBridge('set-boss-key', {
          enabled: nextOn,
          closeToHide: nextOn,
          hotkey: state.bossKey,
        }).then((res) => {
          if (res && !res.ok) {
            showToast('瞬隐服务切换失败：' + (res.error || '未知错误'));
          }
        });
      }
      showToast(nextOn ? ('已开启点 × 瞬隐免重载 · ' + state.bossKey) : '已关闭点 × 瞬隐免重载与全局热键');
    } else if (action === 'boss-hide-now') {
      panelOpen = false;
      vialCardOpen = false;
      effortCardOpen = false;
      renderDock();
      if (hasNativeBridge()) {
        callNativeBridge('boss-hide', {}).then((res) => {
          if (res && !res.ok) showToast('瞬隐失败：' + (res.error || '请确认守护进程已启动'));
        });
      }
    } else if (action === 'toggle-auto-update') {
      state.autoUpdate = !state.autoUpdate;
      saveState(state);
      renderDock();
      if (hasNativeBridge()) {
        callNativeBridge('set-auto-update', { enabled: state.autoUpdate });
      }
      showToast(state.autoUpdate ? '已开启 GitHub 自动热更新' : '已关闭后台自动热更新');
    } else if (action === 'check-update') {
      runSuiteUpdateAction({ openPanelOnUpdate: false });
    } else if (action === 'cycle-corner') {
      const order = ['bottom-right', 'top-right', 'bottom-left'];
      state.dockCorner = order[(order.indexOf(state.dockCorner) + 1) % order.length];
      saveState(state);
      renderDock();
    } else if (action === 'inspect-vars') {
      const info = inspectCssVars();
      navigator.clipboard?.writeText(JSON.stringify(info, null, 2)).then(
        () => showToast('已复制 ' + info.count + ' 个 CSS 变量'),
        () => showToast('共检测到 ' + info.count + ' 个 CSS 变量')
      );
    } else if (action === 'close') {
      panelOpen = false;
      renderDock();
    }
  });

  // 排版滑块与自定义字体 60fps 实时响应（原位更新 CSS 变量与读数，不重建面板 DOM 避免断拖）
  let customFontTimer = null;
  panel.addEventListener('input', (e) => {
    const t = e.target;
    if (!t) return;
    const rangeKey = t.getAttribute && t.getAttribute('data-typo-range');
    if (rangeKey) {
      const val = Number(t.value);
      if (!Number.isFinite(val)) return;
      let display = '';
      if (rangeKey === 'contentWidth') {
        state.contentWidth = Math.round(val);
        display = state.contentWidth + 'px';
      } else if (rangeKey === 'contentOffset') {
        state.contentOffset = Math.round(val);
        display = state.contentOffset === 0 ? '居中' : ((state.contentOffset > 0 ? '右偏 +' : '左偏 ') + state.contentOffset + 'px');
      } else if (rangeKey === 'scale') {
        state.scale = String(Math.round(val));
        display = state.scale + '%';
      } else if (rangeKey === 'lineHeight') {
        state.lineHeight = Number(val.toFixed(2));
        display = state.lineHeight.toFixed(2);
      } else if (rangeKey === 'paraGap') {
        state.paraGap = Math.round(val);
        display = state.paraGap + 'px';
      }
      const badge = panel.querySelector('[data-val-for="' + rangeKey + '"]');
      if (badge) badge.textContent = display;
      const sumEl = panel.querySelector('[data-typo-summary]');
      if (sumEl) {
        sumEl.textContent = (state.contentAlign === 'viewport' ? '视觉居中' : '原生居中') + ' · ' + state.contentWidth + 'px · ' + state.scale + '%';
      }
      syncReadingLayout();
      return;
    }
    if (t.getAttribute && t.getAttribute('data-custom-font') === '1') {
      state.customFont = String(t.value || '').trim().slice(0, 80);
      if (customFontTimer) clearTimeout(customFontTimer);
      customFontTimer = setTimeout(() => {
        customFontTimer = null;
        saveState(state);
        applyTheme();
      }, 220);
    }
  });

  panel.addEventListener('change', (e) => {
    const t = e.target;
    if (!t) return;
    if (t.getAttribute && t.getAttribute('data-typo-range')) {
      saveState(state);
      applyTheme();
    } else if (t.getAttribute && t.getAttribute('data-custom-font') === '1') {
      state.customFont = String(t.value || '').trim().slice(0, 80);
      saveState(state);
      applyTheme();
      if (state.customFont) showToast('已应用自定义字体 · ' + state.customFont);
    }
  });

  function onDocPointerDown(e) {
    if (effortDragging || effortSwitching || Date.now() < effortJustDraggedUntil) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(ctxMenu)) hideCtxMenu();
    if (!path.includes(selTransPill)) hideSelectionTranslate();
    if (!path.includes(transPopover) && !path.includes(selTransPill)) hideTransPopover();
    const clickedInline = e.target && e.target.closest && e.target.closest('[data-agy-injected]');
    if ((panelOpen || vialCardOpen || effortCardOpen) && !path.includes(host) && !clickedInline) {
      panelOpen = false;
      vialCardOpen = false;
      effortCardOpen = false;
      renderDock();
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (effortInternalEscape || (effortSwitching && !e.isTrusted)) return;
      hideCtxMenu();
      hideSelectionTranslate();
      hideTransPopover();
      if (previewBackdrop.classList.contains('open')) {
        closeHtmlPreview();
        return;
      }
      if (panelOpen || vialCardOpen || effortCardOpen) {
        panelOpen = false;
        vialCardOpen = false;
        effortCardOpen = false;
        renderDock();
        return;
      }
    }
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target;
    const inEditor = target && target.closest && target.closest('.monaco-editor, .xterm');

    if (e.shiftKey && e.code === 'KeyT') {
      e.preventDefault();
      vialCardOpen = false;
      effortCardOpen = false;
      panelOpen = !panelOpen;
      renderDock();
      return;
    }
    if (e.shiftKey && e.code === 'KeyQ') {
      e.preventDefault();
      panelOpen = false;
      effortCardOpen = false;
      vialCardOpen = !vialCardOpen;
      if (vialCardOpen) refreshRemoteTelemetry();
      renderDock();
      return;
    }
    if (e.shiftKey && e.code === 'KeyE') {
      e.preventDefault();
      toggleEffortCard();
      return;
    }
    if (e.shiftKey && e.code === 'KeyL') {
      e.preventDefault();
      state.langZh = !state.langZh;
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
      return;
    }
    if (e.shiftKey && e.code === 'KeyO') {
      e.preventDefault();
      const order = ['immersive', 'soft', 'off'];
      state.optical = order[(order.indexOf(state.optical) + 1) % order.length];
      const optObj = PAYLOAD.opticalLevels.find((o) => o.id === state.optical);
      syncAndRender('光学动效 · ' + (optObj ? optObj.label : state.optical));
      return;
    }
    if (!e.shiftKey && !inEditor) {
      const map = {
        Digit1: 'midnight',
        Digit2: 'warm-paper',
        Digit3: 'warm-obsidian',
        Digit4: 'frosted-ceramic',
        Digit5: 'storm-glass',
        Digit6: 'crimson-ink',
        Digit0: 'native',
      };
      const nextTheme = map[e.code];
      if (nextTheme) {
        e.preventDefault();
        const label = nextTheme === 'native' ? '官方原生默认' : PAYLOAD.themes[nextTheme].name;
        switchThemeWithTransition(nextTheme, null, '已切换 · ' + label);
      }
    }
  }

  function onStorage(e) {
    if (e.key !== STORAGE_KEY) return;
    state = loadState();
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
  }

  let telemetryPollTimer = null;

  function mount() {
    document.querySelectorAll('#' + HOST_ID).forEach((el) => {
      if (el !== host) el.remove();
    });
    if (!host.isConnected) {
      (document.body || document.documentElement).appendChild(host);
    }
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
    syncPromptTimeline();
    refreshRemoteTelemetry();
    telemetryPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && state.showVial) {
        refreshRemoteTelemetry();
      }
    }, 15000);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'data-placeholder', 'title', 'aria-label'],
    });
    document.addEventListener('pointerdown', onDocPointerDown, true);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('contextmenu', onContextMenu, true);
    document.addEventListener('click', onClickCapture, true);
    document.addEventListener('mouseup', onMouseUpTranslate, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pointermove', onEffortTrackPointerMove);
    window.addEventListener('pointerup', onEffortTrackPointerUp);
    window.addEventListener('pointercancel', onEffortTrackPointerUp);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('storage', onStorage);
    window.addEventListener('resize', onChatScroll, { passive: true });
    window.addEventListener('resize', syncReadingLayout, { passive: true });
    if (darkMql && darkMql.addEventListener) {
      darkMql.addEventListener('change', onSystemSchemeChange);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }

  window.__AGY_THEME_SUITE__ = {
    version: '3.9.2',
    getState() {
      return Object.assign({}, state, {
        panelOpen,
        vialCardOpen,
        effortCardOpen,
        translatedCount,
        telemetry,
        effort: readNativeModelEffort(),
        silkWebGLActive: Boolean(silkEngine && silkEngine.ok),
        bridgeReady: hasNativeBridge(),
        tokenFormat: ORIG_META.tokenFormat,
      });
    },
    refreshTelemetry: refreshRemoteTelemetry,
    switchEffort: switchNativeEffort,
    toggleVialCard(force) {
      panelOpen = false;
      effortCardOpen = false;
      vialCardOpen = typeof force === 'boolean' ? force : !vialCardOpen;
      if (vialCardOpen) refreshRemoteTelemetry();
      renderDock();
      return vialCardOpen;
    },
    toggleEffortCard(force) {
      panelOpen = false;
      vialCardOpen = false;
      effortCardOpen = typeof force === 'boolean' ? force : !effortCardOpen;
      if (effortCardOpen) positionEffortCard();
      renderEffortCard();
      renderDock();
      return effortCardOpen;
    },
    setTheme(id) {
      if (id !== 'native' && !PAYLOAD.themes[id]) throw new Error('未知主题: ' + id);
      const label = id === 'native' ? '官方原生默认' : PAYLOAD.themes[id].name;
      switchThemeWithTransition(id, null, '已切换 · ' + label);
      return this.getState();
    },
    setOptical(level) {
      if (!['off', 'soft', 'immersive'].includes(level)) throw new Error('未知光学档位: ' + level);
      state.optical = level;
      syncAndRender('光学动效 · ' + level);
      return this.getState();
    },
    setLangZh(enabled) {
      state.langZh = Boolean(enabled);
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
      return this.getState();
    },
    setHtmlPreview(enabled) {
      state.htmlPreview = Boolean(enabled);
      syncAndRender(state.htmlPreview ? '已开启 HTML 内置实时渲染' : '已关闭 HTML 自动渲染');
      return this.getState();
    },
    openHtmlPreview,
    setFont(fontId) {
      if (!PAYLOAD.fonts[fontId]) throw new Error('未知字体预设: ' + fontId);
      state.font = fontId;
      syncAndRender('字体 · ' + PAYLOAD.fonts[fontId].label);
      return this.getState();
    },
    setRadius(radiusId) {
      if (!PAYLOAD.radii[radiusId]) throw new Error('未知圆角预设: ' + radiusId);
      state.radius = radiusId;
      syncAndRender('圆角 · ' + PAYLOAD.radii[radiusId].label);
      return this.getState();
    },
    setScale(scaleVal) {
      const n = Number(scaleVal);
      if (!Number.isFinite(n) || n < 85 || n > 130) throw new Error('缩放范围需在 85~130 之间: ' + scaleVal);
      state.scale = String(Math.round(n));
      syncAndRender('缩放 · ' + state.scale + '%');
      return this.getState();
    },
    setTypography(opts = {}) {
      if (['viewport', 'pane'].includes(opts.contentAlign)) state.contentAlign = opts.contentAlign;
      if (Number.isFinite(Number(opts.contentWidth))) state.contentWidth = Math.min(1360, Math.max(560, Math.round(Number(opts.contentWidth))));
      if (Number.isFinite(Number(opts.contentOffset))) state.contentOffset = Math.min(280, Math.max(-280, Math.round(Number(opts.contentOffset))));
      if (Number.isFinite(Number(opts.scale))) state.scale = String(Math.min(130, Math.max(85, Math.round(Number(opts.scale)))));
      if (Number.isFinite(Number(opts.lineHeight))) state.lineHeight = Number(Math.min(2.2, Math.max(1.4, Number(opts.lineHeight))).toFixed(2));
      if (Number.isFinite(Number(opts.paraGap))) state.paraGap = Math.min(24, Math.max(4, Math.round(Number(opts.paraGap))));
      if (typeof opts.customFont === 'string') state.customFont = opts.customFont.trim().slice(0, 80);
      syncAndRender('已更新阅读排版');
      return this.getState();
    },
    togglePanel(force) {
      panelOpen = typeof force === 'boolean' ? force : !panelOpen;
      renderDock();
      return panelOpen;
    },
    inspectCssVars,
    destroy(opts = {}) {
      observer.disconnect();
      if (mutationTimer) clearTimeout(mutationTimer);
      if (overflowI18nRaf) cancelAnimationFrame(overflowI18nRaf);
      overflowI18nRoots.clear();
      if (telemetryPollTimer) clearInterval(telemetryPollTimer);
      if (glowIdleTimer) clearTimeout(glowIdleTimer);
      if (edgeCloseTimer) clearTimeout(edgeCloseTimer);
      if (glowRaf) cancelAnimationFrame(glowRaf);
      unbindChatScroll();
      document.removeEventListener('pointerdown', onDocPointerDown, true);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('contextmenu', onContextMenu, true);
      document.removeEventListener('click', onClickCapture, true);
      document.removeEventListener('mouseup', onMouseUpTranslate, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onEffortTrackPointerMove);
      window.removeEventListener('pointerup', onEffortTrackPointerUp);
      window.removeEventListener('pointercancel', onEffortTrackPointerUp);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('storage', onStorage);
      if (customFontTimer) clearTimeout(customFontTimer);
      window.removeEventListener('resize', onChatScroll);
      window.removeEventListener('resize', syncReadingLayout);
      if (darkMql && darkMql.removeEventListener) {
        darkMql.removeEventListener('change', onSystemSchemeChange);
      }
      cleanupReadingLayout();
      cleanupComposerInlineWidgets();
      cleanupCodeFolds();
      document.documentElement.classList.remove('agy-silent-menu-pick');
      if (silkEngine) {
        try { silkEngine.destroy(); } catch (_) {}
        silkEngine = null;
      }
      restoreAllI18n();
      const styleEl = document.getElementById(STYLE_ID);
      if (styleEl) styleEl.remove();
      const html = document.documentElement;
      html.removeAttribute(ATTR_THEME);
      html.classList.toggle('dark', ORIG_META.hadDark);
      html.classList.toggle('light', ORIG_META.hadLight);
      host.remove();
      document.querySelectorAll('#' + HOST_ID).forEach((el) => el.remove());
      if (!opts.preserveState) {
        delete window.__AGY_THEME_SUITE__;
      }
      return { restored: true };
    },
  };

  return {
    ok: true,
    version: '3.9.2',
    theme: state.theme,
    optical: state.optical,
    silkWebGLActive: Boolean(silkEngine && silkEngine.ok),
    langZh: state.langZh,
    bridgeReady: hasNativeBridge(),
    tokenFormat: ORIG_META.tokenFormat,
  };
})();`;
}
