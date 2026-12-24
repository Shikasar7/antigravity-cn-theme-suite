/**
 * Antigravity 2.0 美化汉化套件 — 自包含浏览器运行时 v4.3.0
 *
 * 完整功能矩阵：
 * - 八套精雕主题（黑银丝绸 WebGL2 / 暖纸莫兰迪 / 墨玉暖暗 / 霜瓷极简 / 苹果液态玻璃 / 绯墨撞色 / 国风水墨 / 极简纯白）+ 原生还原（Alt+1~8 / Alt+0）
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
  buildNativeWidgetsCss,
} from './themes.mjs';
import {
  PROTECTED_SELECTOR,
  EXACT_DICT,
} from './i18n-dict.mjs';
import {
  OPTICAL_LEVELS,
  buildOpticalPageCss,
  buildSidebarTreePageCss,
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
    showTopCmd: initialConfig.defaultShowTopCmd !== false,
    showTopGit: initialConfig.defaultShowTopGit !== false,
    showTopQuota: initialConfig.defaultShowTopQuota !== false,
    showComposerWidgets: initialConfig.defaultShowComposerWidgets !== false,
    codeFold: initialConfig.defaultCodeFold !== false,
    showTimeline: initialConfig.defaultShowTimeline !== false,
    autoFollowSystem: Boolean(initialConfig.defaultAutoFollowSystem),
    lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink', 'ink-wash', 'pure-minimal'].includes(initialConfig.lightPair)
      ? initialConfig.lightPair
      : 'warm-paper',
    darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(initialConfig.darkPair)
      ? initialConfig.darkPair
      : 'midnight',
    font: FONT_PRESETS[initialConfig.defaultFont] ? initialConfig.defaultFont : 'sarasa',
    fontBeforeTheme: '',
    autoFontFromTheme: '',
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
    hudPlacement: ['topbar', 'below-topbar', 'dock'].includes(initialConfig.hudPlacement)
      ? initialConfig.hudPlacement
      : 'topbar',
    bossKeyEnabled: initialConfig.bossKeyEnabled !== false,
    closeToHide: initialConfig.closeToHide !== false,
    bossKey: typeof initialConfig.bossKey === 'string' && initialConfig.bossKey.trim()
      ? initialConfig.bossKey.trim()
      : 'Alt+Shift+H',
    autoUpdate: initialConfig.autoUpdate !== false,
    attentionEnabled: initialConfig.attentionEnabled !== false,
    attentionSound: initialConfig.attentionSound !== false,
    attentionFlash: initialConfig.attentionFlash !== false,
    attentionNotify: initialConfig.attentionNotify !== false,
    attentionMinSec: (() => {
      const s = Number(initialConfig.attentionMinSec);
      return Number.isFinite(s) && s >= 1 && s <= 120 ? Math.round(s) : 5;
    })(),
    quotaAutoResume: initialConfig.quotaAutoResume !== false,
    quotaResumePrompt: typeof initialConfig.quotaResumePrompt === 'string' && initialConfig.quotaResumePrompt.trim()
      ? initialConfig.quotaResumePrompt.trim().slice(0, 240)
      : '继续执行刚才因额度不足中断的任务',
    quotaResumeBufferSec: (() => {
      const b = Number(initialConfig.quotaResumeBufferSec);
      return Number.isFinite(b) && b >= 5 && b <= 300 ? Math.round(b) : 20;
    })(),
    quotaResumeMaxRetries: (() => {
      const r = Number(initialConfig.quotaResumeMaxRetries);
      return Number.isFinite(r) && r >= 1 && r <= 10 ? Math.round(r) : 3;
    })(),
    quotaResumeAutoSwitch: initialConfig.quotaResumeAutoSwitch !== false,
    lastGitCwd: typeof initialConfig.lastGitCwd === 'string' ? initialConfig.lastGitCwd.trim().slice(0, 260) : '',
    sidebarTreeMode: initialConfig.sidebarTreeMode === 'tree' ? 'tree' : 'native',
  };

  // 预编译每套主题的基础层叠/圆角修复 CSS（含 F8 左侧栏会话树样式）与 soft/immersive 光学 CSS
  const coreLayoutCss = {};
  const opticalPageCss = {};
  for (const id of THEME_ORDER) {
    coreLayoutCss[id] = buildCoreLayoutCss(THEMES[id]) + '\n' + buildSidebarTreePageCss(THEMES[id]);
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
    nativeWidgetsCss: buildNativeWidgetsCss(),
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
      return PAYLOAD.nativeWidgetsCss || '';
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

    const isTransparentCanvas = /^transparent$/i.test(String(t.background || '').trim());
    const transparentTextBgFallback = isTransparentCanvas
      ? [
          sel + ' .text-background, ' + sel + ' [data-testid="voice-live-pill"] { color: var(--primary-foreground) !important; }',
          sel + ' .fill-background { fill: var(--primary-foreground) !important; }',
          sel + ' .stroke-background { stroke: var(--primary-foreground) !important; }',
        ].join('\\n')
      : '';

    return [
      ':root, ' + sel + ', ' + sel + '.dark, ' + sel + '.light, ' + sel + ' body, ' + sel + ' body[data-agy-theme], ' + sel + ' .theme-standalone, ' + sel + ' .dark, ' + sel + ' .agy-shell, ' + sel + ' .agy-inset-shell, ' + sel + ' .agy-sheet, ' + sel + ' .surface-opaque, ' + sel + ' [data-theme] {',
      '  color-scheme: ' + theme.mode + ' !important;',
      '  ' + varDecls,
      '}',
      transparentTextBgFallback,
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
    search: '<circle cx="7.2" cy="7.2" r="4.6" fill="currentColor" fill-opacity="0.10"/><path d="M10.8 10.8 13.8 13.8"/>',
    bell: '<path d="M8 2.2a3.6 3.6 0 0 0-3.6 3.6v2.3l-1.2 2h9.6l-1.2-2V5.8A3.6 3.6 0 0 0 8 2.2Z" fill="currentColor" fill-opacity="0.14"/><path d="M6.4 12.1a1.7 1.7 0 0 0 3.2 0"/>',
    layers: '<path d="M8 2.3 13.7 5.3 8 8.3 2.3 5.3 8 2.3Z" fill="currentColor" fill-opacity="0.14"/><path d="M2.3 8.1 8 11.1l5.7-3"/><path d="M2.3 10.8 8 13.8l5.7-3"/>',
    download: '<path d="M8 2.4v7.4M5 7.2 8 10.2l3-3"/><path d="M2.8 12.6h10.4"/>',
    gitBranch: '<circle cx="4.8" cy="3.8" r="1.6" fill="currentColor" fill-opacity="0.18"/><circle cx="4.8" cy="12.2" r="1.6" fill="currentColor" fill-opacity="0.18"/><circle cx="11.4" cy="5.8" r="1.6" fill="currentColor" fill-opacity="0.18"/><path d="M4.8 5.4v5.2M11.4 7.4c0 2.5-1.9 3.6-6.6 3.6"/>',
    history: '<path d="M3 8a5 5 0 1 0 1.45-3.55L3 5.9"/><path d="M3 3.1v2.8h2.8"/><path d="M8 5.1V8l2.2 1.3"/>',
    bookmark: '<path d="M4.2 2.6h7.6v11L8 11.1l-3.8 2.5V2.6Z" fill="currentColor" fill-opacity="0.14"/>',
    pin: '<path d="M5.4 2.8h5.2l-.8 3.6 1.8 1.8H4.4l1.8-1.8-.8-3.6Z" fill="currentColor" fill-opacity="0.14"/><path d="M8 8.2v5"/>',
    trash: '<path d="M3.2 4.6h9.6M6.2 2.8h3.6M4.6 4.6l.6 8.4h5.6l.6-8.4"/>',
    plus: '<path d="M8 3.2v9.6M3.2 8h9.6"/>',
    terminal: '<rect x="2.2" y="3" width="11.6" height="10" rx="2" fill="currentColor" fill-opacity="0.10"/><path d="M4.8 6.2 7 8 4.8 9.8M8.3 9.8h2.9"/>',
    user: '<circle cx="8" cy="5.3" r="2.4" fill="currentColor" fill-opacity="0.14"/><path d="M3.2 13.2a4.8 4.8 0 0 1 9.6 0"/>',
    cpu: '<rect x="4.5" y="4.5" width="7" height="7" rx="1.4" fill="currentColor" fill-opacity="0.14"/><path d="M6.4 2.2v2.3M9.6 2.2v2.3M6.4 11.5v2.3M9.6 11.5v2.3M2.2 6.4h2.3M2.2 9.6h2.3M11.5 6.4h2.3M11.5 9.6h2.3"/>',
    foldAll: '<path d="M4.5 3.6 8 6.8l3.5-3.2M4.5 12.4 8 9.2l3.5 3.2"/>',
    undo: '<path d="M4.2 6.4H10a3.2 3.2 0 1 1 0 6.4H7.2"/><path d="M6.4 4.1 4.1 6.4l2.3 2.3"/>',
    arrowUp: '<path d="M8 12.6V3.4M4.6 6.8 8 3.4l3.4 3.4"/>',
    arrowDown: '<path d="M8 3.4v9.2M4.6 9.2 8 12.6l3.4-3.4"/>',
    clock: '<circle cx="8" cy="8" r="5.5" fill="currentColor" fill-opacity="0.10"/><path d="M8 4.8V8l2.3 1.4"/>',
    play: '<path d="M5.2 3.8 12.4 8l-7.2 4.2V3.8Z" fill="currentColor" fill-opacity="0.22"/>',
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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
          showTopCmd: typeof parsed.showTopCmd === 'boolean' ? parsed.showTopCmd : PAYLOAD.defaults.showTopCmd,
          showTopGit: typeof parsed.showTopGit === 'boolean' ? parsed.showTopGit : PAYLOAD.defaults.showTopGit,
          showTopQuota: typeof parsed.showTopQuota === 'boolean' ? parsed.showTopQuota : PAYLOAD.defaults.showTopQuota,
          showComposerWidgets: typeof parsed.showComposerWidgets === 'boolean' ? parsed.showComposerWidgets : PAYLOAD.defaults.showComposerWidgets,
          codeFold: typeof parsed.codeFold === 'boolean' ? parsed.codeFold : PAYLOAD.defaults.codeFold,
          showTimeline: typeof parsed.showTimeline === 'boolean' ? parsed.showTimeline : PAYLOAD.defaults.showTimeline,
          autoFollowSystem: typeof parsed.autoFollowSystem === 'boolean' ? parsed.autoFollowSystem : PAYLOAD.defaults.autoFollowSystem,
          lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink', 'ink-wash', 'pure-minimal'].includes(parsed.lightPair) ? parsed.lightPair : PAYLOAD.defaults.lightPair,
          darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(parsed.darkPair) ? parsed.darkPair : PAYLOAD.defaults.darkPair,
          font: PAYLOAD.fonts[parsed.font] ? parsed.font : PAYLOAD.defaults.font,
          fontBeforeTheme: PAYLOAD.fonts[parsed.fontBeforeTheme] ? parsed.fontBeforeTheme : '',
          autoFontFromTheme: typeof parsed.autoFontFromTheme === 'string' && PAYLOAD.themes[parsed.autoFontFromTheme] ? parsed.autoFontFromTheme : '',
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
          hudPlacement: ['dock', 'below-topbar', 'topbar'].includes(parsed.hudPlacement)
            ? parsed.hudPlacement
            : PAYLOAD.defaults.hudPlacement,
          bossKeyEnabled: typeof parsed.bossKeyEnabled === 'boolean' ? parsed.bossKeyEnabled : PAYLOAD.defaults.bossKeyEnabled,
          closeToHide: typeof parsed.closeToHide === 'boolean' ? parsed.closeToHide : PAYLOAD.defaults.closeToHide,
          bossKey: typeof parsed.bossKey === 'string' && parsed.bossKey.trim() ? parsed.bossKey.trim() : PAYLOAD.defaults.bossKey,
          autoUpdate: typeof parsed.autoUpdate === 'boolean' ? parsed.autoUpdate : PAYLOAD.defaults.autoUpdate,
          attentionEnabled: typeof parsed.attentionEnabled === 'boolean' ? parsed.attentionEnabled : PAYLOAD.defaults.attentionEnabled,
          attentionSound: typeof parsed.attentionSound === 'boolean' ? parsed.attentionSound : PAYLOAD.defaults.attentionSound,
          attentionFlash: typeof parsed.attentionFlash === 'boolean' ? parsed.attentionFlash : PAYLOAD.defaults.attentionFlash,
          attentionNotify: typeof parsed.attentionNotify === 'boolean' ? parsed.attentionNotify : PAYLOAD.defaults.attentionNotify,
          attentionMinSec: (() => {
            const s = Number(parsed.attentionMinSec);
            return Number.isFinite(s) && s >= 1 && s <= 120 ? Math.round(s) : PAYLOAD.defaults.attentionMinSec;
          })(),
          quotaAutoResume: typeof parsed.quotaAutoResume === 'boolean' ? parsed.quotaAutoResume : PAYLOAD.defaults.quotaAutoResume,
          quotaResumePrompt: typeof parsed.quotaResumePrompt === 'string' && parsed.quotaResumePrompt.trim()
            ? parsed.quotaResumePrompt.trim().slice(0, 240)
            : PAYLOAD.defaults.quotaResumePrompt,
          quotaResumeBufferSec: (() => {
            const b = Number(parsed.quotaResumeBufferSec);
            return Number.isFinite(b) && b >= 5 && b <= 300 ? Math.round(b) : PAYLOAD.defaults.quotaResumeBufferSec;
          })(),
          quotaResumeMaxRetries: (() => {
            const r = Number(parsed.quotaResumeMaxRetries);
            return Number.isFinite(r) && r >= 1 && r <= 10 ? Math.round(r) : PAYLOAD.defaults.quotaResumeMaxRetries;
          })(),
          quotaResumeAutoSwitch: typeof parsed.quotaResumeAutoSwitch === 'boolean' ? parsed.quotaResumeAutoSwitch : PAYLOAD.defaults.quotaResumeAutoSwitch,
          lastGitCwd: typeof parsed.lastGitCwd === 'string' ? parsed.lastGitCwd.trim().slice(0, 260) : PAYLOAD.defaults.lastGitCwd,
          sidebarTreeMode: parsed.sidebarTreeMode === 'tree' ? 'tree' : PAYLOAD.defaults.sidebarTreeMode,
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
  const panelAccordions = { visual: false, typography: false, dock: false, dev: false, attention: false, autoResume: false };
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
    { re: /^%\\s+left$/i, fn: () => '% 剩余' },
    { re: /^Resets in\\s+(.+)$/i, fn: (_, t) => '重置倒计时：' + zhDuration(t) },
    { re: /^You have used some of your weekly limit,\\s*it will fully refresh in\\s+(.+?)\\.?$/i, fn: (_, t) => '已消耗部分每周额度，将在 ' + zhDuration(t) + ' 后完全刷新。' },
    { re: /^You have used some of your 5-hour limit,\\s*it will fully refresh in\\s+(.+?)\\.?$/i, fn: (_, t) => '已消耗部分 5 小时额度，将在 ' + zhDuration(t) + ' 后完全刷新。' },
    { re: /^Your plan:\\s*(.+)$/i, fn: (_, p) => '当前方案：' + p },
    { re: /^Show (\\d+) breakdowns?$/i, fn: (_, n) => '展开 ' + n + ' 项明细' },
    { re: /^Hide (\\d+) breakdowns?$/i, fn: (_, n) => '收起 ' + n + ' 项明细' },
    { re: /^Updated\\s+(.+)$/i, fn: (_, t) => '更新于 ' + t },
    { re: /^More options for\\s+(.+)$/i, fn: (_, name) => '更多「' + name + '」选项' },
    { re: /^Available AI credits:\\s*(.+)$/i, fn: (_, n) => '可用 AI 积分：' + n },
    { re: /^Cancel\\s*\\(([^)]{1,24})\\)$/i, fn: (_, k) => '中断生成 (' + k + ')' },
    { re: /^Project:\\s*(.+)$/i, fn: (_, name) => '项目：' + name },
    { re: /^Plugin:\\s*(.+)$/i, fn: (_, name) => '插件：' + name },
    { re: /^Close\\s+([^\\s].{0,80})$/i, fn: (_, name) => '关闭 ' + name },
    { re: /^(\\d+)\\s+lines?\\s+added,\\s*(\\d+)\\s+lines?\\s+removed$/i, fn: (_, a, b) => '新增 ' + a + ' 行，删除 ' + b + ' 行' },
    { re: /^Send feedback as\\s+(.+)$/i, fn: (_, acct) => '以 ' + acct + ' 身份提交反馈' },
    { re: /^Remove shortcut\\s+(.+?)\\s+for\\s+(.+)$/i, fn: (_, key, act) => '移除「' + act + '」的快捷键 ' + key },
    { re: /^Add shortcut for\\s+(.+)$/i, fn: (_, act) => '为「' + act + '」添加快捷键' },
    { re: /^Shortcut\\s+(.+?)\\s+for\\s+(.+)$/i, fn: (_, key, act) => '「' + act + '」快捷键：' + key },
    { re: /^(\\d+)\\s+excluded$/i, fn: (_, n) => '已排除 ' + n + ' 项' },
    { re: /^(\\d+)\\s+turns?$/i, fn: (_, n) => n + ' 轮对话' },
    { re: /^Worked for (\\d+)\\s*h\\s*(\\d+)\\s*m$/i, fn: (_, h, m) => '已耗时 ' + h + ' 小时 ' + m + ' 分钟' },
    { re: /^Select model,\\s*current:\\s*(.+?)\\.\\s*Applies to \\/btw and messages sent after this turn\\.?$/i, fn: (_, m) => '选择模型（当前：' + m + '；将应用于 /btw 与本轮后的消息）' },
    { re: /^Select model,\\s*current:\\s*(.+)$/i, fn: (_, m) => '选择模型（当前：' + m + '）' },
    { re: /^Agent permissions preset selector,\\s*current:\\s*(.+)$/i, fn: (_, p) => '智能体权限预设（当前：' + p + '）' },
    { re: /^Agent permissions preset:\\s*(.+?),\\s*Permissions cannot be changed while the agent is running\\.?$/i, fn: (_, p) => '智能体权限预设：' + p + '（智能体运行期间无法更改）' },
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

  const PATTERN_FAST_PREFIX = /^(?:\\d|%|thought\\b|worked\\b|explored\\b|analyzed\\b|edited\\b|read\\b|turn\\b|load\\b|version\\b|resets\\b|you have\\b|your plan:|show\\b|hide\\b|updated\\s+|more options for\\s+|available ai credits:|cancel\\s*\\(|project:|plugin:|close\\s+|send feedback as\\s+|remove shortcut\\s+|add shortcut for\\s+|shortcut\\s+|select model,\\s*current:|agent permissions preset(?:\\s+selector,\\s*current|:)|just now$|yesterday$|today$)/i;

  function translateText(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 260) return null;
    if (!/[A-Za-z]/.test(trimmed)) return null;
    if (/，\\s*\\d+\\s+turns?$/i.test(trimmed)) {
      const leadMixed = (raw.match(/^\\s*/) || [''])[0];
      const tailMixed = (raw.match(/\\s*$/) || [''])[0];
      return leadMixed + trimmed.replace(/(，\\s*)(\\d+)\\s+turns?$/i, '$1$2 轮对话') + tailMixed;
    }
    if (/[\\u4e00-\\u9fff]/.test(trimmed)) {
      if (/^Updated\\s+(?:\\d|今天|昨天|刚刚)/i.test(trimmed)) {
        const leadMixed = (raw.match(/^\\s*/) || [''])[0];
        const tailMixed = (raw.match(/\\s*$/) || [''])[0];
        return leadMixed + trimmed.replace(/^Updated\\s+/i, '更新于 ') + tailMixed;
      }
      if (/,\\s*\\d+\\s+turns?$/i.test(trimmed)) {
        const leadMixed = (raw.match(/^\\s*/) || [''])[0];
        const tailMixed = (raw.match(/\\s*$/) || [''])[0];
        return leadMixed + trimmed.replace(/(,\\s*)(\\d+)\\s+turns?$/i, '$1$2 轮对话') + tailMixed;
      }
      return null;
    }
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

  const SUBTREE_SKIP_SELECTOR = 'code,pre,kbd,samp,var,script,style,noscript,svg,math,.monaco-editor,.monaco-diff-editor,.xterm,.cm-editor,.CodeMirror,.hljs,.shiki,[data-code-block],[data-language],[data-agy-no-i18n],[data-testid="tab-file-tree-sidebar"],[data-testid="breadcrumb-segment"],[data-testid="project-header-name"],#agy-theme-suite-host';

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
      { id: 'geminiPro', label: 'Gemini Neon / Carbon', color: '#9D7BF7', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY', remainingPct7d: 100, usedTokens7d: 0, calls7d: 0, resetText7d: 'READY' },
      { id: 'geminiFlash', label: 'Gemini Helium / Hydrogen', color: '#58C4DC', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY', remainingPct7d: 100, usedTokens7d: 0, calls7d: 0, resetText7d: 'READY' },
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
    quotaInterrupt: null,
    quotaInterrupts: [],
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
  let vialTab = 'quota'; // 'quota' | 'breakdown' | 'activity'
  let quotaWindowTab = '5h'; // '5h' | '7d'
  let updateState = { busy: false, checked: false, hasUpdate: false, latestVersion: '', error: '' };
  let breakdownData = null;
  let breakdownLoading = false;
  let breakdownSeq = 0;
  let cmdpOpen = false;
  let cmdpMode = 'commands'; // 'commands' | 'search' | 'prompts'
  let cmdpQuery = '';
  let cmdpActiveIdx = 0;
  let cmdpSearchHits = [];
  let cmdpSearchMeta = { indexedSessions: 0, tookMs: 0, query: '' };
  let cmdpSearchLoading = false;
  let cmdpSearchSeq = 0;
  let cmdpExpandedHitId = '';
  let cmdpSearchTimer = null;
  let cmdpVault = { history: [], templates: [] };
  let cmdpVaultLoading = false;
  let cmdpPromptFormOpen = false;
  let lastCapturedPromptText = '';
  let lastCapturedPromptTs = 0;
  let exportOpen = false;
  let exportMode = 'clean'; // 'clean' | 'full' | 'handoff'
  let exportRedact = true;
  let exportConvId = '';
  let exportData = null;
  let exportLoading = false;
  let exportSaving = false;
  let exportFetchSeq = 0;
  let gitOpen = false;
  let gitTab = 'diff'; // 'diff' | 'snapshots'
  let gitCwd = '';
  let gitStatusData = null;
  let gitStatusLoading = false;
  let gitStatusSeq = 0;
  let gitSelectedFile = '';
  let gitDiffPatch = '';
  let gitDiffTruncated = false;
  let gitDiffLoading = false;
  let gitSnapshots = [];
  let gitSnapLoading = false;
  let gitUndoBackupSha = '';
  let gitUndoFromSha = '';
  let gitUndoFiles = [];
  let streeData = null;
  let streeLoading = false;
  let streeSeq = 0;
  let streeLastLoadedAt = 0;
  let streeLastConvId = '';
  let streeNativeSig = '';
  let streeLastBarHtml = '';
  let streeLastOverlayHtml = '';
  let streeAutoRefreshTimer = null;
  let streeFollowupTimer = null;
  const streeNativeTitles = new Map();
  let subfeedOpen = false;
  let subfeedConvId = '';
  let subfeedTitle = '';
  let subfeedData = null;
  let subfeedLoading = false;
  let subfeedSeq = 0;
  let subfeedAutoTimer = null;
  let streePickOpen = false;
  let streePickTargetId = '';
  let streePickMode = 'parent'; // 'parent' | 'alias'
  let streePickQuery = '';
  let attentionState = 'IDLE'; // 'IDLE' | 'RUNNING' | 'WAITING_APPROVAL' | 'COMPLETED'
  let attentionRunStartAt = 0;
  let attentionWaitingSince = 0;
  let attentionStopGoneSince = 0;
  let attentionPrevWaitingCard = false;
  let attentionWaitingSettled = false;
  let attentionNotifiedForRun = false;
  let attentionApprovalNotified = false;
  let attentionTicker = null;
  let attentionAudioCtx = null;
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
  let lastVialBtnSig = '';
  let lastTopPillSig = '';

  const EFFORT_LEVELS = [
    { key: 'low', label: '低', en: 'Low', desc: '毫秒级响应 · 轻快日常任务', pct: 25, bars: 1, aliases: ['low', '低', 'minimal', '最简'] },
    { key: 'medium', label: '中', en: 'Medium', desc: '均衡响应速度与逻辑推理', pct: 50, bars: 2, aliases: ['medium', '中'] },
    { key: 'high', label: '高', en: 'High', desc: '深度代码分析与复杂排障', pct: 75, bars: 3, aliases: ['high', '高'] },
    { key: 'extra-high', label: '极高', en: 'Extra', desc: '极限推理算力 · 系统架构与攻坚', pct: 100, bars: 4, aliases: ['extra high', 'xhigh', 'extra', '极高'] },
  ];

  const OFFICIAL_QUOTA_KEY = 'agy_theme_suite_official_quota_v1';
  let officialQuotaAnchor = null;
  let officialQuotaRetryTimer = null;
  let officialQuotaForceToastUntil = 0;
  let officialQuotaForceRefreshAt = 0;

  function loadOfficialQuotaAnchor() {
    try {
      const raw = localStorage.getItem(OFFICIAL_QUOTA_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function saveOfficialQuotaAnchor(next) {
    officialQuotaAnchor = next;
    try {
      if (next) localStorage.setItem(OFFICIAL_QUOTA_KEY, JSON.stringify(next));
      else localStorage.removeItem(OFFICIAL_QUOTA_KEY);
    } catch (_) {}
  }

  officialQuotaAnchor = loadOfficialQuotaAnchor();

  function formatCountdownMs(ms) {
    const safe = Math.max(0, Number(ms) || 0);
    if (safe < 60000) return '<1m';
    const totalMin = Math.floor(safe / 60000);
    const days = Math.floor(totalMin / 1440);
    const hours = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    if (days > 0) return days + 'd ' + hours + 'h';
    if (hours > 0) return hours + 'h ' + mins + 'm';
    return mins + 'm';
  }

  function parseDurationTextToMs(raw) {
    const s = String(raw || '').trim();
    if (!s) return 0;
    if (/<\\s*1\\s*(?:m|min|分钟)/i.test(s)) return 60000;
    let totalMs = 0;
    const dM = s.match(/(\\d+)\\s*(?:天|days?|d\\b)/i);
    const hM = s.match(/(\\d+)\\s*(?:小时|hours?|hrs?|h\\b)/i);
    const mM = s.match(/(\\d+)\\s*(?:分钟|mins?|minutes?|m\\b)/i);
    const sM = s.match(/(\\d+)\\s*(?:秒钟?|secs?|seconds?|s\\b)/i);
    if (dM) totalMs += Number(dM[1]) * 86400000;
    if (hM) totalMs += Number(hM[1]) * 3600000;
    if (mM) totalMs += Number(mM[1]) * 60000;
    if (sM) totalMs += Number(sM[1]) * 1000;
    return totalMs;
  }

  function parseQuotaSectionBlock(secText) {
    if (!secText) return null;
    const wRe = /(?:每周(?:剩余)?(?:额度|限额|配额)|本周剩余(?:额度|限额|配额)|Weekly\\s+limit(?:\\s+remaining)?)/i;
    const hRe = /(?:5\\s*小时(?:剩余)?(?:额度|限额|配额)|(?:5h|5-hour|Five\\s+Hour)\\s+limit(?:\\s+remaining)?)/i;
    const wM = wRe.exec(secText);
    const hM = hRe.exec(secText);
    const sliceSegment = (match, otherMatch) => {
      if (!match) return '';
      const end = (otherMatch && otherMatch.index > match.index)
        ? Math.min(otherMatch.index, match.index + 260)
        : (match.index + 260);
      return secText.slice(match.index, end);
    };
    const extractItem = (seg) => {
      if (!seg) return null;
      const pctMatch = seg.match(/(?:剩余\\s*(\\d{1,3})%|(\\d{1,3})%\\s*(?:left|剩余)|(\\d{1,3})%)/i);
      if (!pctMatch) return null;
      const pct = Math.min(100, Math.max(0, Number(pctMatch[1] || pctMatch[2] || pctMatch[3])));
      const resetMatch = seg.match(/(?:重置倒计时\\s*[:：]|Resets\\s+in|refresh\\s+in|将在)\\s*([^\\r\\n%。.;!?]{2,56})/i);
      const resetMs = resetMatch ? parseDurationTextToMs(resetMatch[1]) : 0;
      return { pct, resetMs };
    };
    const weekly = extractItem(sliceSegment(wM, hM));
    const fiveH = extractItem(sliceSegment(hM, wM));
    if (!weekly && !fiveH) return null;
    return { weekly, fiveH };
  }

  function parseOfficialQuotaText(rawText) {
    const text = String(rawText || '').replace(/\\r\\n/g, '\\n');
    if (!text) return null;
    const gemIdx = text.search(/(?:Gemini\\s*模型(?:额度)?|Gemini\\s+Models)/i);
    const claIdx = text.search(/(?:Claude\\s*(?:与|和|&|and)\\s*GPT\\s*(?:模型(?:额度)?|models)|Claude\\s+Models|Claude\\s*模型(?:额度)?)/i);
    if (gemIdx < 0 && claIdx < 0) return null;
    let gemBlock = '';
    let claBlock = '';
    if (gemIdx >= 0 && claIdx >= 0) {
      if (gemIdx < claIdx) {
        gemBlock = text.slice(gemIdx, claIdx);
        claBlock = text.slice(claIdx);
      } else {
        claBlock = text.slice(claIdx, gemIdx);
        gemBlock = text.slice(gemIdx);
      }
    } else if (gemIdx >= 0) {
      gemBlock = text.slice(gemIdx);
    } else {
      claBlock = text.slice(claIdx);
    }
    const gemini = parseQuotaSectionBlock(gemBlock);
    const claude = parseQuotaSectionBlock(claBlock);
    if (!gemini && !claude) return null;
    return { gemini, claude };
  }

  function scanOfficialUsagePopover(attempt) {
    // 纯被动读取页面已渲染的官方「查看用量」弹层或「设置 > 用量」区块文本（绝不发送任何私有 RPC），且在加载转圈未消失前跳过以防采样旧快照
    const tries = Number.isFinite(attempt) ? attempt : 0;
    try {
      let matchedEl = null;
      const directPanel = document.querySelector('[data-testid="model-quota-panel"]');
      if (directPanel && !directPanel.closest('#' + HOST_ID) && directPanel.getClientRects().length > 0) {
        matchedEl = directPanel;
      }
      if (!matchedEl) {
        const settingsQuotaSec = document.querySelector('[data-testid="models-quota-section"]');
        if (settingsQuotaSec && !settingsQuotaSec.closest('#' + HOST_ID) && settingsQuotaSec.getClientRects().length > 0) {
          let cur = settingsQuotaSec;
          for (let d = 0; d < 4 && cur && cur !== document.body; d++) {
            const cTxt = String(cur.textContent || '');
            if (cTxt.length >= 24 && cTxt.length <= 2400 && /(?:Gemini\\s*模型|Gemini\\s+Models)/i.test(cTxt) && /\\d{1,3}%/.test(cTxt)) {
              matchedEl = cur;
              break;
            }
            cur = cur.parentElement;
          }
        }
      }
      if (!matchedEl) {
        const candidates = document.querySelectorAll('[role="dialog"], [role="menu"], .agy-overlay, [data-radix-popper-content-wrapper], [class*="popover"], [class*="floating"], div[style*="position: fixed"], div[style*="z-index"]');
        for (let i = 0; i < candidates.length; i++) {
          const el = candidates[i];
          if (!el || el.closest('#' + HOST_ID) || el.getClientRects().length === 0) continue;
          const txt = String(el.textContent || '');
          if (txt.length < 24 || txt.length > 2200) continue;
          if (!/(?:用量统计|用量|模型配额|模型额度|Usage|Model\\s+Quota)/i.test(txt)) continue;
          if (!/(?:Gemini\\s*模型(?:额度)?|Gemini\\s+Models)/i.test(txt)) continue;
          if (!/(?:5\\s*小时(?:剩余)?(?:额度|限额|配额)|(?:5h|5-hour|Five\\s+Hour)\\s+limit|每周(?:剩余)?(?:额度|限额|配额)|本周剩余(?:额度|限额|配额)|Weekly\\s+limit)/i.test(txt)) continue;
          // 尽量选取最内层包含完整区块的弹层容器
          if (!matchedEl || txt.length < String(matchedEl.textContent || '').length) {
            matchedEl = el;
          }
        }
      }
      if (!matchedEl) return false;

      // 关键防跳变护栏：优先以弹层自身的 [role="status"]（Refreshing… / 正在刷新…）与内部加载指示器为准；
      // 模型菜单顶部刷新按钮在数据返回后仍会维持数秒 disabled + 转圈冷却，不得阻塞已加载完毕的 model-quota-panel 采样
      const statusNode = matchedEl.querySelector('[role="status"]');
      const hasRefreshingStatus = Boolean(
        statusNode &&
        statusNode.getClientRects().length > 0 &&
        /refreshing|loading|刷新中|正在刷新/i.test(String(statusNode.textContent || ''))
      );
      const headerRefreshBtn = document.querySelector('[data-testid="model-selector-header-refresh"]');
      const settingsRefreshBtn = document.querySelector('[data-testid="settings-account-refresh-button"]');
      const isBtnSpinning = (btn) => Boolean(
        btn &&
        btn.getClientRects().length > 0 &&
        btn.querySelector('.animate-spin, [class*="animate-spin"]')
      );
      const hasOwnStatusRegion = matchedEl === directPanel || Boolean(statusNode);
      const hasHeaderRefreshSpin = !hasOwnStatusRegion && tries < 3 && (isBtnSpinning(headerRefreshBtn) || isBtnSpinning(settingsRefreshBtn));
      const innerSpinEls = Array.from(
        matchedEl.querySelectorAll('.animate-spin, [class*="animate-spin"], [role="progressbar"], [data-testid*="loading"], [data-testid*="spinner"]')
      ).filter((el) => !el.closest('[data-testid="model-selector-header-refresh"], [data-testid="settings-account-refresh-button"]'));
      const hasInnerSpinner = innerSpinEls.some((el) => el.getClientRects().length > 0);
      const justTriggeredRefresh = officialQuotaForceRefreshAt > 0 && (Date.now() - officialQuotaForceRefreshAt < 750);
      const hasSpinner = justTriggeredRefresh || hasRefreshingStatus || hasHeaderRefreshSpin || hasInnerSpinner;
      if (hasSpinner) {
        if (tries < 8 && !officialQuotaRetryTimer) {
          officialQuotaRetryTimer = setTimeout(() => {
            officialQuotaRetryTimer = null;
            scanOfficialUsagePopover(tries + 1);
          }, 600);
        }
        return false;
      }

      const parsed = parseOfficialQuotaText(matchedEl.textContent || '');
      if (!parsed) return false;
      officialQuotaForceRefreshAt = 0;

      const now = Date.now();
      const hasRemotePools = Boolean(
        remoteTelemetry &&
        remoteTelemetry.current &&
        Array.isArray(remoteTelemetry.pools) &&
        remoteTelemetry.pools.length > 0
      );
      const pools = Array.isArray(telemetry.pools) ? telemetry.pools : [];
      const gemPool = pools.find((p) => p.id === 'geminiPro') || {};
      const gemFastPool = pools.find((p) => p.id === 'geminiFlash') || {};
      const claPool = pools.find((p) => p.id === 'claude') || {};
      const gemShared5h = (Number(gemPool.weightedTokens5h) || 0) + (Number(gemFastPool.weightedTokens5h) || 0);
      const gemShared7d = (Number(gemPool.weightedTokens7d) || 0) + (Number(gemFastPool.weightedTokens7d) || 0);
      const prev = officialQuotaAnchor || {};

      const buildSlot = (item, baseWeighted, prevSlot) => {
        if (!item) return prevSlot || null;
        return {
          pct: item.pct,
          resetAtMs: item.resetMs > 0 ? (now + item.resetMs) : 0,
          syncedAtMs: now,
          baseWeighted: hasRemotePools ? (Number(baseWeighted) || 0) : null,
        };
      };

      const nextAnchor = {
        syncedAtMs: now,
        gemini: {
          fiveH: buildSlot(parsed.gemini && parsed.gemini.fiveH, gemShared5h, prev.gemini && prev.gemini.fiveH),
          weekly: buildSlot(parsed.gemini && parsed.gemini.weekly, gemShared7d, prev.gemini && prev.gemini.weekly),
        },
        claude: {
          fiveH: buildSlot(parsed.claude && parsed.claude.fiveH, claPool.weightedTokens5h, prev.claude && prev.claude.fiveH),
          weekly: buildSlot(parsed.claude && parsed.claude.weekly, claPool.weightedTokens7d, prev.claude && prev.claude.weekly),
        },
      };

      const prevSig = prev ? JSON.stringify({
        g5: prev.gemini?.fiveH?.pct, g7: prev.gemini?.weekly?.pct,
        c5: prev.claude?.fiveH?.pct, c7: prev.claude?.weekly?.pct,
      }) : '';
      const nextSig = JSON.stringify({
        g5: nextAnchor.gemini?.fiveH?.pct, g7: nextAnchor.gemini?.weekly?.pct,
        c5: nextAnchor.claude?.fiveH?.pct, c7: nextAnchor.claude?.weekly?.pct,
      });

      saveOfficialQuotaAnchor(nextAnchor);
      renderVial();
      syncComposerInlineWidgets();
      if (typeof onOfficialQuotaUpdated === 'function') onOfficialQuotaUpdated(nextAnchor);
      const forcedToast = officialQuotaForceToastUntil > now;
      if (forcedToast) officialQuotaForceToastUntil = 0;
      if (forcedToast || (prevSig !== nextSig && (!prev.syncedAtMs || now - prev.syncedAtMs > 15000))) {
        const g5 = nextAnchor.gemini?.fiveH?.pct;
        const g7 = nextAnchor.gemini?.weekly?.pct;
        if (typeof g5 === 'number' || typeof g7 === 'number') {
          showToast((forcedToast ? '官方用量已刷新并对齐' : '已与官方用量自动对齐') + '（5h ' + (g5 ?? '--') + '% · 周 ' + (g7 ?? '--') + '%）');
        }
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function getCalibratedQuotaView(tel) {
    const rawPools = Array.isArray(tel.pools) ? tel.pools : [];
    const anchor = officialQuotaAnchor;
    const now = Date.now();
    const hasRemoteNow = Boolean(
      remoteTelemetry &&
      remoteTelemetry.current &&
      Array.isArray(remoteTelemetry.pools) &&
      remoteTelemetry.pools.length > 0
    );
    let anyCalibrated = false;
    let latestSyncMs = 0;
    let backfilledBase = false;

    const applySlot = (slot, currentWeighted, budget, fallbackPct, fallbackReset, fallbackResetAtMs) => {
      if (!slot || typeof slot.pct !== 'number' || !slot.syncedAtMs) {
        return { pct: fallbackPct, resetText: fallbackReset, resetAtMs: fallbackResetAtMs || 0, calibrated: false };
      }
      // 超过 7 天未同步自动失效
      if (now - slot.syncedAtMs > 7 * 86400000) {
        return { pct: fallbackPct, resetText: fallbackReset, resetAtMs: fallbackResetAtMs || 0, calibrated: false };
      }
      // 到达官方重置时间后自动归零刷新
      if (slot.resetAtMs > 0 && now >= slot.resetAtMs) {
        return { pct: 100, resetText: 'READY', resetAtMs: 0, calibrated: false };
      }
      const curW = Number(currentWeighted) || 0;
      if (slot.baseWeighted === null || slot.baseWeighted === undefined) {
        if (hasRemoteNow) {
          slot.baseWeighted = curW;
          backfilledBase = true;
        }
      }
      const effectiveBase = (slot.baseWeighted === null || slot.baseWeighted === undefined)
        ? curW
        : (Number(slot.baseWeighted) || 0);
      const deltaW = Math.max(0, curW - effectiveBase);
      const safeBudget = Math.max(1_000_000, Number(budget) || 7_600_000);
      const deltaPct = Math.round((deltaW / safeBudget) * 100);
      const effPct = Math.max(0, Math.min(100, slot.pct - deltaPct));
      const effReset = slot.resetAtMs > now
        ? formatCountdownMs(slot.resetAtMs - now)
        : (effPct >= 100 ? 'READY' : fallbackReset);
      anyCalibrated = true;
      if (slot.syncedAtMs > latestSyncMs) latestSyncMs = slot.syncedAtMs;
      return { pct: effPct, resetText: effReset, resetAtMs: slot.resetAtMs > now ? slot.resetAtMs : (fallbackResetAtMs || 0), calibrated: true };
    };

    const gemProObj = rawPools.find((x) => x.id === 'geminiPro') || {};
    const gemFastObj = rawPools.find((x) => x.id === 'geminiFlash') || {};
    const gemShared5hNow = (Number(gemProObj.weightedTokens5h) || 0) + (Number(gemFastObj.weightedTokens5h) || 0);
    const gemShared7dNow = (Number(gemProObj.weightedTokens7d) || 0) + (Number(gemFastObj.weightedTokens7d) || 0);

    const pools = rawPools.map((p) => {
      const isSharedGemini = p.id === 'geminiPro' || p.id === 'geminiFlash';
      const slotGroup = isSharedGemini ? (anchor && anchor.gemini) : (p.id === 'claude' ? (anchor && anchor.claude) : null);
      if (!slotGroup) return p;
      const curW5 = isSharedGemini ? gemShared5hNow : p.weightedTokens5h;
      const curW7 = isSharedGemini ? gemShared7dNow : p.weightedTokens7d;
      const r5 = applySlot(slotGroup.fiveH, curW5, p.softTokenBudget || 7_600_000, p.remainingPct ?? 100, p.resetText || 'READY', p.resetAtMs || 0);
      const r7 = applySlot(slotGroup.weekly, curW7, p.weeklySoftTokenBudget || 48_000_000, p.remainingPct7d ?? 100, p.resetText7d || 'READY', p.resetAtMs7d || 0);
      return Object.assign({}, p, {
        remainingPct: r5.pct,
        resetText: r5.resetText,
        resetAtMs: r5.resetAtMs,
        remainingPct7d: r7.pct,
        resetText7d: r7.resetText,
        resetAtMs7d: r7.resetAtMs,
        calibrated5h: r5.calibrated,
        calibrated7d: r7.calibrated,
      });
    });
    if (backfilledBase && anchor) {
      saveOfficialQuotaAnchor(anchor);
    }

    // 周汇总严格取各池最低余量（瓶颈池），绝不跨池分母摊薄
    let bottleneck = null;
    for (const p of pools) {
      const active = (p.calls7d || 0) > 0 || p.calibrated7d;
      if (!active) continue;
      if (!bottleneck || p.remainingPct7d < bottleneck.remainingPct7d) {
        bottleneck = p;
      }
    }
    const rawWeekly = tel.weekly || { remainingPct: 100, usedTokens7d: 0, calls7d: 0, resetText: 'READY' };
    const weekly = Object.assign({}, rawWeekly, bottleneck ? {
      remainingPct: bottleneck.remainingPct7d,
      resetText: bottleneck.resetText7d || rawWeekly.resetText || 'READY',
      bottleneckPoolId: bottleneck.id,
      bottleneckLabel: bottleneck.label,
      calibrated: Boolean(bottleneck.calibrated7d),
    } : {});

    const activeModelRaw = String((readNativeModelEffort().modelName || '') + ' ' + (tel.model || '')).toLowerCase();
    let activePoolId = 'geminiPro';
    if (/claude|\\bgpt\\b|\\bfable\\b/.test(activeModelRaw)) activePoolId = 'claude';
    else if (/flash|hydrogen|helium|lite/.test(activeModelRaw)) activePoolId = 'geminiFlash';
    const resolvedPrimaryPool = pools.find((p) => p.id === activePoolId) || pools[0] || { remainingPct: 100, resetText: 'READY' };

    return {
      pools,
      primaryPool: resolvedPrimaryPool,
      weekly,
      calibrated: anyCalibrated,
      syncedAtMs: latestSyncMs,
    };
  }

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
    let isOrchestrator = false;
    if (trig) {
      const aria = String(trig.getAttribute('aria-label') || '');
      const labelEl = trig.querySelector('[data-testid="model-selector-trigger-label"]');
      const labelTxt = labelEl ? String(labelEl.textContent || '').trim().replace(/\\s+/g, ' ') : '';
      const text = String(trig.innerText || trig.textContent || '').trim().replace(/\\s+/g, ' ');
      const mAria = aria.match(/(?:current\\s*:|当前\\s*[：:])\\s*([^.。，,；;（(]+)/i);
      const raw = (mAria ? mAria[1] : text).trim();
      if (/extra\\s*high|xhigh|\\bextra\\b|极高|超高/i.test(raw)) levelKey = 'extra-high';
      else if (/\\bhigh\\b|高/i.test(raw)) levelKey = 'high';
      else if (/\\bmedium\\b|中/i.test(raw)) levelKey = 'medium';
      else if (/\\blow\\b|\\bminimal\\b|低|最简/i.test(raw)) levelKey = 'low';
      const cleanedModel = (labelTxt || raw)
        .replace(/\\b(extra\\s*high|xhigh|extra|high|medium|low|minimal)\\b/ig, '')
        .replace(/\\s*(极高|超高|最简|高|中|低)\\s*$/g, '')
        .trim();
      if (cleanedModel) modelName = cleanedModel;
      isOrchestrator = /orchestrator|编排器/i.test(modelName) || /orchestrator|编排器/i.test(raw);
    } else if (telemetry.model) {
      if (/xhigh|extra/i.test(telemetry.model)) levelKey = 'extra-high';
      else if (/high/i.test(telemetry.model)) levelKey = 'high';
      else if (/medium|med/i.test(telemetry.model)) levelKey = 'medium';
      else if (/low|min/i.test(telemetry.model)) levelKey = 'low';
      isOrchestrator = /orchestrator/i.test(telemetry.model);
    }
    const levelObj = EFFORT_LEVELS.find((l) => l.key === levelKey) || EFFORT_LEVELS[2];
    return { modelName, levelKey: levelObj.key, levelObj, hasTrigger: Boolean(trig), isOrchestrator };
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
        convId: (remoteTelemetry && remoteTelemetry.conversationId) || '',
        lastStepTs: Number(cur.lastStepTs) || 0,
        quotaInterrupt: cur.quotaInterrupt || null,
        quotaInterrupts: Array.isArray(remoteTelemetry && remoteTelemetry.quotaInterrupts) ? remoteTelemetry.quotaInterrupts : [],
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
        convId: '',
        lastStepTs: 0,
        quotaInterrupt: null,
        quotaInterrupts: Array.isArray(remoteTelemetry && remoteTelemetry.quotaInterrupts) ? remoteTelemetry.quotaInterrupts : [],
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
        if (typeof tickAutoResume === 'function') tickAutoResume();
      }
    } catch (_) {
    } finally {
      telemetryInFlight = false;
    }
  }

  let mutationTimer = null;
  let overflowI18nRaf = 0;
  let overflowI18nFallbackTimer = null;
  const overflowI18nRoots = new Set();

  function drainOverflowI18n() {
    if (overflowI18nRaf) {
      cancelAnimationFrame(overflowI18nRaf);
      overflowI18nRaf = 0;
    }
    if (overflowI18nFallbackTimer) {
      clearTimeout(overflowI18nFallbackTimer);
      overflowI18nFallbackTimer = null;
    }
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
  }

  function scheduleOverflowI18n() {
    if (overflowI18nRaf || overflowI18nFallbackTimer || overflowI18nRoots.size === 0) return;
    if (document.visibilityState === 'hidden') {
      overflowI18nFallbackTimer = setTimeout(drainOverflowI18n, 32);
      return;
    }
    overflowI18nRaf = requestAnimationFrame(drainOverflowI18n);
    // 防止窗口被遮挡/失焦导致 rAF 节流，120ms 后自动兜底消化溢出子树
    overflowI18nFallbackTimer = setTimeout(drainOverflowI18n, 120);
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
    let touchedChromeLayout = false;

    for (const m of mutations) {
      const target = m.target;
      if (!target) continue;
      if (target.id === HOST_ID) continue;
      if (target.nodeType === 1 && target.closest && (target.closest('#' + HOST_ID) || target.closest('[data-agy-injected]'))) continue;
      if (target.nodeType === 3 && target.parentElement && target.parentElement.closest && (target.parentElement.closest('#' + HOST_ID) || target.parentElement.closest('[data-agy-injected]'))) continue;
      // 跳过输入框编辑器内部的纯打字变更，避免每次敲击触发 300ms 整页巡检与液位药丸重绘
      const editHost = target.nodeType === 1 ? target : target.parentElement;
      if (editHost && editHost.closest && editHost.closest('.surface-composer-card [contenteditable="true"], .surface-composer-card textarea')) continue;

      if (m.type === 'childList') {
        if (target.nodeType === 1 && target.closest && target.closest('[data-testid="title-menu-bar"]')) {
          touchedTitleMenu = true;
        }
        if (
          !touchedChromeLayout &&
          target.nodeType === 1 &&
          target.closest &&
          !target.closest('[data-testid="autoscroll-viewport"], [data-testid="conversation-view"]')
        ) {
          touchedChromeLayout = true;
        }
        for (let i = 0; i < m.addedNodes.length; i++) {
          const n = m.addedNodes[i];
          if (n.nodeType === 1) {
            if (n.id === HOST_ID || n.hasAttribute('data-agy-injected')) continue;
            needsHousekeeping = true;
            hasAddedElement = true;
            if (state.langZh) syncElementRoots.add(n);
            if (!touchedTitleMenu && (
              (n.matches && n.matches('.border-menu-border, [data-testid="app-logo-menu-file-trigger"], [data-testid="app-logo-menu-zoom-trigger"]')) ||
              (n.querySelector && n.querySelector('.border-menu-border, [data-testid="app-logo-menu-file-trigger"], [data-testid="app-logo-menu-zoom-trigger"]'))
            )) {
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
    if (touchedChromeLayout) {
      scheduleTopBarLayoutSync();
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
        } else if (nowTs - lastQuickTelRefreshTs >= 5000 && (state.showVial || state.showTopQuota || state.showComposerWidgets)) {
          // 捕获 /compact 或新一轮对话落盘，节流至 5s 刷新一次（流式结束时有额外 500ms 精确拉取）
          lastQuickTelRefreshTs = nowTs;
          refreshRemoteTelemetry();
        }
        if (curCid && curCid !== streeLastConvId) {
          streeLastConvId = curCid;
          scheduleSessionTreeAutoRefresh(240, true);
        }
        computeTelemetry();
        renderVial();
        syncComposerInlineWidgets();
        // 仅在正文或输入框容器尚未挂载/切换会话被重建时重新绑定（常规流式与 resize 零重排）
        if (!isReadingLayoutBound()) {
          syncReadingLayout();
        }
        syncPromptTimeline();
        tickAttentionState();
        if (typeof tickAutoResume === 'function') tickAutoResume();
        scanOfficialUsagePopover();
        syncSidebarTreeUI();
        scheduleTopBarLayoutSync();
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
      const wasSuiteThemed = html.hasAttribute(ATTR_THEME);
      html.removeAttribute(ATTR_THEME);
      if (wasSuiteThemed) {
        html.classList.toggle('dark', ORIG_META.hadDark);
        html.classList.toggle('light', ORIG_META.hadLight);
        if (hasNativeBridge()) {
          try { window.__agyNativeBridge(JSON.stringify({ action: 'sync-color-scheme', mode: 'auto' })); } catch (_) {}
        }
      }
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(styleEl);
      }
      styleEl.textContent = compileThemeCss(state);
      cleanupReadingLayout();
      syncSidebarTreeUI();
      syncComposerInlineWidgets();
      syncSilkWavesBackground();
      if (typeof renderAutoResumeBanner === 'function') renderAutoResumeBanner();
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
    syncSidebarTreeUI();
    syncSilkWavesBackground();
    if (hasNativeBridge()) {
      try { window.__agyNativeBridge(JSON.stringify({ action: 'sync-color-scheme', mode: theme.mode })); } catch (_) {}
    }
    if (typeof renderAutoResumeBanner === 'function') renderAutoResumeBanner();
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

  function parseExternalHttpUrl(raw) {
    if (typeof raw !== 'string') return null;
    const cleaned = raw.trim().replace(/[),.;:!?，。；：！？]+$/, '');
    if (!cleaned || !/^https?:\\/\\//i.test(cleaned)) return null;
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      if (!parsed.hostname) return null;
      // 跳过 Antigravity 自身内部页面路由（如 https://127.0.0.1:<appPort>/c/...）
      if (window.location && parsed.origin === window.location.origin) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function findExternalLinkInfo(targetEl) {
    if (!targetEl) return null;
    const node = targetEl.nodeType === 1 ? targetEl : targetEl.parentElement;
    if (!node || node.nodeType !== 1) return null;
    if (node.closest && node.closest('#' + HOST_ID)) return null;

    let el = node.closest('a[href]');
    let parsed = null;
    if (el) {
      parsed = parseExternalHttpUrl(el.getAttribute('href') || '');
    }

    // 兼容行内 <code> 中单独放置的完整 http/https 链接
    if (!parsed) {
      const codeEl = node.closest('code');
      const txt = codeEl ? (codeEl.textContent || '').trim() : '';
      if (txt && txt.length <= 2048 && /^https?:\\/\\/\\S+$/i.test(txt)) {
        parsed = parseExternalHttpUrl(txt);
        if (parsed) el = codeEl;
      }
    }

    if (!parsed) return null;
    const pathPart = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '';
    const display = (parsed.host + pathPart).slice(0, 64);
    return {
      el: el || node,
      url: parsed.href,
      display: display || parsed.href,
      label: el ? (el.textContent || '').trim() : '',
    };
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
    .dock-wrap.top-right { right: 18px; top: 48px; align-items: flex-end; flex-direction: column-reverse; }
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
    .font-input:focus,
    .font-input:focus-visible { border-color: var(--d-accent); outline: none; }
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
    .chip-arrow {
      font-size: 13.5px;
      line-height: 1;
      color: var(--d-muted);
      opacity: 0.76;
      flex-shrink: 0;
      transition: transform 140ms ease, color 140ms ease;
    }
    .chip-toggle:hover .chip-arrow {
      color: var(--d-accent);
      transform: translateX(1.5px);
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
    .seg.seg-grid-4 {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%;
      box-sizing: border-box;
    }
    .seg.seg-grid-4 .seg-btn {
      padding: 5px 4px;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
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

    .ar-banner {
      position: fixed;
      left: 50%;
      top: 50px;
      transform: translateX(-50%) translateY(-8px);
      width: max-content;
      max-width: min(600px, calc(100vw - 28px));
      padding: 7px 12px;
      border-radius: 14px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(18px);
      box-shadow: var(--d-shadow);
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      pointer-events: auto;
      z-index: 2147483642;
      animation: popIn 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ar-banner.below-hud { top: 86px; }
    .ar-banner.open { display: flex; transform: translateX(-50%) translateY(0); }
    .ar-banner.armed { border-color: rgba(245, 158, 11, 0.55); }
    .ar-banner.deferred { border-color: rgba(96, 165, 250, 0.55); }
    .ar-banner.resuming { border-color: rgba(52, 211, 153, 0.62); }
    .ar-banner.failed { border-color: rgba(244, 63, 94, 0.62); }
    .ar-main { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .ar-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      flex-shrink: 0;
      background: #F59E0B;
      box-shadow: 0 0 8px rgba(245, 158, 11, 0.72);
    }
    .ar-banner.deferred .ar-dot { background: #60A5FA; box-shadow: 0 0 8px rgba(96, 165, 250, 0.72); }
    .ar-banner.resuming .ar-dot { background: #34D399; box-shadow: 0 0 8px rgba(52, 211, 153, 0.78); }
    .ar-banner.failed .ar-dot { background: #F43F5E; box-shadow: 0 0 8px rgba(244, 63, 94, 0.78); }
    .ar-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .ar-head { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 12px; line-height: 1.25; }
    .ar-title { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; color: var(--d-fg); }
    .ar-cd {
      font-family: ui-monospace, Consolas, monospace;
      font-variant-numeric: tabular-nums;
      font-size: 12px;
      color: #F59E0B;
      padding: 1px 6px;
      border-radius: 6px;
      background: rgba(245, 158, 11, 0.14);
    }
    .ar-banner.deferred .ar-cd { color: #60A5FA; background: rgba(96, 165, 250, 0.14); }
    .ar-eta { font-size: 11px; color: var(--d-muted); }
    .ar-sub {
      font-size: 10.8px;
      color: var(--d-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 390px;
    }
    .ar-actions { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
    .ar-btn {
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-fg);
      font-size: 11px;
      font-weight: 550;
      padding: 4px 8px;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
      transition: border-color 130ms ease, background 130ms ease, color 130ms ease;
    }
    .ar-btn:hover { border-color: var(--d-accent); background: var(--d-accent-soft); }
    .ar-btn.primary { background: var(--d-accent); border-color: var(--d-accent); color: var(--d-accent-fg); font-weight: 600; }
    .ar-btn.primary:hover { filter: brightness(1.06); }
    .ar-vial-actions { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 6px; }
    .top-quota-pill.has-resume { border-color: rgba(245, 158, 11, 0.65) !important; }
    .top-quota-ar-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: #F59E0B;
      box-shadow: 0 0 6px rgba(245, 158, 11, 0.85);
      flex-shrink: 0;
    }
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

  const topCmdPill = document.createElement('button');
  topCmdPill.type = 'button';
  topCmdPill.className = 'top-quick-pill';
  topCmdPill.title = '打开全能命令面板（Alt+K · 指令 / ? 搜会话 / > Prompt 库）';
  topCmdPill.innerHTML = uiIcon('search', 11) + '<span>命令</span><span class="top-quota-muted">Alt+K</span>';

  const topGitPill = document.createElement('button');
  topGitPill.type = 'button';
  topGitPill.className = 'top-quick-pill';
  topGitPill.title = '打开工作区 Git 改动审查与悬空快照回退抽屉';
  topGitPill.innerHTML = uiIcon('gitBranch', 11) + '<span>Git</span>';

  const topQuotaPill = document.createElement('button');
  topQuotaPill.type = 'button';
  topQuotaPill.className = 'top-quota-pill';
  topQuotaPill.title = '5h 滚动模型额度与缓存命中遥测（Alt+Shift+Q 展开详情）';

  const topThemePill = document.createElement('button');
  topThemePill.type = 'button';
  topThemePill.className = 'top-theme-pill hidden';
  topThemePill.title = '展开美化汉化控制面板（Alt+Shift+T）';

  topBarCluster.appendChild(topCmdPill);
  topBarCluster.appendChild(topGitPill);
  topBarCluster.appendChild(topQuotaPill);
  topBarCluster.appendChild(topThemePill);
  shadow.appendChild(topBarCluster);

  let topBarSyncRaf = 0;
  let lastTopBarLayoutKey = '';
  let topBarPaneRo = null;
  let topBarObservedEl = null;

  function ensureTopBarPaneObserver() {
    if (typeof ResizeObserver !== 'function') return;
    const convEl = document.querySelector('[data-testid="conversation-view"]');
    if (convEl === topBarObservedEl) return;
    if (topBarPaneRo) {
      try { topBarPaneRo.disconnect(); } catch (_) {}
      topBarPaneRo = null;
    }
    topBarObservedEl = convEl || null;
    if (convEl) {
      topBarPaneRo = new ResizeObserver(() => {
        scheduleTopBarLayoutSync();
      });
      topBarPaneRo.observe(convEl);
    }
  }

  function getEffectiveHudPlacement() {
    const pref = ['topbar', 'below-topbar', 'dock'].includes(state.hudPlacement)
      ? state.hudPlacement
      : 'topbar';
    // 当主题胶囊已收纳到顶栏模式（dock-bar 隐藏）时，保持快捷条独立悬浮以避免入口随 dock-bar 隐藏
    if (pref === 'dock' && state.dockMode === 'topbar') {
      return 'topbar';
    }
    return pref;
  }

  function placeClusterBelowTopbar(vw, reasonTag) {
    topBarCluster.classList.add('is-below-topbar');
    const convEl =
      document.querySelector('[data-testid="conversation-view"]') ||
      document.querySelector('[data-testid="autoscroll-viewport"]');
    const convRect = convEl ? convEl.getBoundingClientRect() : null;
    const validConv = Boolean(convRect && convRect.width >= 160 && convRect.height >= 80 && convRect.left < vw);
    const ovEl = document.querySelector('[data-testid="overview-panel-host-gutter"]');
    const ovRect = ovEl ? ovEl.getBoundingClientRect() : null;
    const validOv = Boolean(ovRect && ovRect.width >= 40 && ovRect.height >= 40 && ovRect.top < 140 && ovRect.left > 160);
    const topPx = validOv
      ? Math.max(54, Math.round(ovRect.top + 2))
      : (validConv ? Math.max(52, Math.round(convRect.top + 10)) : 54);
    let rightEdge = validConv ? (convRect.right - 18) : (vw - 18);
    if (validOv && ovRect.left - 12 < rightEdge) {
      rightEdge = ovRect.left - 12;
    }
    const rightPx = Math.max(18, Math.min(Math.round(vw - rightEdge), Math.max(18, vw - 220)));
    const availPaneW = validConv ? (rightEdge - convRect.left) : (vw - rightPx);
    const shouldCompact = availPaneW < 460;
    const shouldTight = availPaneW < 340;
    const layoutKey = (reasonTag || 'below') + '|' + topPx + '|' + rightPx + '|' + (shouldCompact ? 1 : 0) + '|' + (shouldTight ? 1 : 0);
    if (layoutKey !== lastTopBarLayoutKey) {
      lastTopBarLayoutKey = layoutKey;
      topBarCluster.style.top = topPx + 'px';
      topBarCluster.style.right = rightPx + 'px';
      topBarCluster.classList.toggle('is-compact', shouldCompact);
      topBarCluster.classList.toggle('is-tight', shouldTight);
    }
    return { placement: reasonTag || 'below-topbar', topPx, rightPx, shouldCompact, shouldTight, avoidedOverview: validOv };
  }

  function syncTopBarLayout() {
    if (!topBarCluster) return null;
    const vw = window.innerWidth || 0;
    if (vw <= 0) return null;

    ensureTopBarPaneObserver();
    const placement = getEffectiveHudPlacement();

    let hasVisiblePill = false;
    for (let i = 0; i < topBarCluster.children.length; i++) {
      if (!topBarCluster.children[i].classList.contains('hidden')) {
        hasVisiblePill = true;
        break;
      }
    }
    topBarCluster.style.display = hasVisiblePill ? '' : 'none';
    if (!hasVisiblePill) return { placement, hidden: true };

    // 模式 1：底部悬浮胶囊栏（与药水瓶、主题胶囊叠放，顶栏彻底清空不挡任何标签页）
    if (placement === 'dock') {
      if (topBarCluster.parentNode !== dockWrap) {
        dockWrap.insertBefore(topBarCluster, dockBar);
      }
      topBarCluster.classList.add('in-dock');
      topBarCluster.classList.remove('is-below-topbar', 'is-compact', 'is-tight');
      topBarCluster.style.top = '';
      topBarCluster.style.right = '';
      lastTopBarLayoutKey = 'dock';
      return { placement: 'dock' };
    }

    // 非 dock 模式：确保挂载回 shadow 根节点独立定位
    if (topBarCluster.parentNode !== shadow) {
      shadow.appendChild(topBarCluster);
    }
    topBarCluster.classList.remove('in-dock');

    // 模式 2：顶栏下方独立一排（悬浮在主对话区右上角内侧，自动避让总览浮卡与分屏标签栏）
    if (placement === 'below-topbar') {
      return placeClusterBelowTopbar(vw, 'below-topbar');
    }

    // 模式 3（默认）：顶栏同行（锚定主对话区 pane-titlebar-toolbar 左侧，不闯入右侧标签栏；空间极窄时自动紧凑或退避至顶栏下方防重叠）
    topBarCluster.classList.remove('is-below-topbar');
    const TOP_MAX_Y = 56;
    const RIGHT_EDGE_TOL = 28;
    const CLUSTER_GAP_TOL = 28;
    const GAP_PX = 10;

    let frontierLeft = vw;
    let anchorScopeLeft = 0;
    const verticalAnchorCenters = [];

    const isVisibleTopRect = (r) =>
      Boolean(r) &&
      r.width >= 4 &&
      r.height >= 10 &&
      r.top >= -2 &&
      r.bottom <= TOP_MAX_Y &&
      r.right > 0 &&
      r.left < vw + 2;

    const paneToolbar = document.querySelector('[data-testid="pane-titlebar-toolbar"]');
    const paneTbRect = paneToolbar ? paneToolbar.getBoundingClientRect() : null;
    if (paneTbRect && isVisibleTopRect(paneTbRect)) {
      frontierLeft = paneTbRect.left;
      if (paneTbRect.height >= 20 && paneTbRect.height <= 36) {
        verticalAnchorCenters.push(paneTbRect.top + paneTbRect.height / 2);
      }
      const tbParentRect = paneToolbar.parentElement ? paneToolbar.parentElement.getBoundingClientRect() : null;
      if (tbParentRect && tbParentRect.width > 80) {
        anchorScopeLeft = tbParentRect.left;
      }
    } else {
      const rightAnchorSelectors = [
        '[data-testid="window-controls-reserve"]',
        '[data-testid="custom-window-controls"]',
      ];
      for (let i = 0; i < rightAnchorSelectors.length; i++) {
        const nodes = document.querySelectorAll(rightAnchorSelectors[i]);
        for (let j = 0; j < nodes.length; j++) {
          const el = nodes[j];
          const r = el.getBoundingClientRect();
          if (!isVisibleTopRect(r)) continue;
          if (r.right >= vw - RIGHT_EDGE_TOL) {
            frontierLeft = Math.min(frontierLeft, r.left);
            if (r.height >= 20 && r.height <= 36) {
              verticalAnchorCenters.push(r.top + r.height / 2);
            }
          }
        }
      }
    }

    const topButtons = [];
    const btnNodes = document.querySelectorAll(
      'button, [role="button"], [role="tab"], [data-testid="titlebar-more-actions"], [data-testid="toggle-overview-panel"], [data-testid="toggle-aux-sidebar"], [data-testid="toggle-maximize-pane"]'
    );
    for (let i = 0; i < btnNodes.length; i++) {
      const el = btnNodes[i];
      if (el.closest && el.closest('#' + HOST_ID)) continue;
      const r = el.getBoundingClientRect();
      if (!isVisibleTopRect(r)) continue;
      const cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0')) continue;
      topButtons.push({ el, r, absorbed: false });
    }

    topButtons.sort((a, b) => b.r.right - a.r.right);
    for (let i = 0; i < topButtons.length; i++) {
      const item = topButtons[i];
      const { el, r } = item;
      if (r.width > 120) continue;
      if (r.left < anchorScopeLeft) continue;
      if (r.right <= frontierLeft + 4 && r.right >= frontierLeft - CLUSTER_GAP_TOL) {
        item.absorbed = true;
        frontierLeft = Math.min(frontierLeft, r.left);
        const tid = el.getAttribute ? (el.getAttribute('data-testid') || '') : '';
        if (tid !== 'window-control-close' && r.height >= 20 && r.height <= 34) {
          verticalAnchorCenters.push(r.top + r.height / 2);
        }
      }
    }

    if (frontierLeft >= vw - 16) {
      frontierLeft = vw - 196;
    }

    let anchorCy = 25;
    if (verticalAnchorCenters.length > 0) {
      verticalAnchorCenters.sort((a, b) => a - b);
      anchorCy = verticalAnchorCenters[Math.floor(verticalAnchorCenters.length / 2)];
    }
    const clusterRect = topBarCluster.getBoundingClientRect();
    const clusterH = (clusterRect && clusterRect.height > 10) ? clusterRect.height : 24;
    const topPx = Math.max(2, Math.round(anchorCy - clusterH / 2));

    const rawRightPx = Math.round(vw - frontierLeft + GAP_PX);
    const rightPx = Math.max(116, Math.min(rawRightPx, Math.max(116, vw - 200)));

    let leftObstacleRight = anchorScopeLeft;
    for (let i = 0; i < topButtons.length; i++) {
      const item = topButtons[i];
      if (!item.absorbed && item.r.left >= anchorScopeLeft - 4 && item.r.right < frontierLeft) {
        if (item.r.right > leftObstacleRight) leftObstacleRight = item.r.right;
      }
    }
    const crumbs = document.querySelectorAll('[data-testid="breadcrumb-segment"]');
    for (let i = 0; i < crumbs.length; i++) {
      const r = crumbs[i].getBoundingClientRect();
      if (isVisibleTopRect(r) && r.left >= anchorScopeLeft - 4 && r.right < frontierLeft) {
        if (r.right > leftObstacleRight) leftObstacleRight = r.right;
      }
    }

    const availW = (vw - rightPx) - (leftObstacleRight + 12);
    const visCount =
      (!topCmdPill.classList.contains('hidden') ? 1 : 0) +
      (!topGitPill.classList.contains('hidden') ? 1 : 0) +
      (!topQuotaPill.classList.contains('hidden') ? 1 : 0) +
      (!topThemePill.classList.contains('hidden') ? 1 : 0);
    const fullEstW =
      (!topCmdPill.classList.contains('hidden') ? 92 : 0) +
      (!topGitPill.classList.contains('hidden') ? 54 : 0) +
      (!topQuotaPill.classList.contains('hidden') ? 164 : 0) +
      (!topThemePill.classList.contains('hidden') ? 104 : 0) +
      Math.max(0, visCount - 1) * 6;
    const compactEstW =
      (!topCmdPill.classList.contains('hidden') ? 56 : 0) +
      (!topGitPill.classList.contains('hidden') ? 52 : 0) +
      (!topQuotaPill.classList.contains('hidden') ? 102 : 0) +
      (!topThemePill.classList.contains('hidden') ? 76 : 0) +
      Math.max(0, visCount - 1) * 6;
    const tightEstW =
      (!topCmdPill.classList.contains('hidden') ? 50 : 0) +
      (!topGitPill.classList.contains('hidden') ? 46 : 0) +
      (!topQuotaPill.classList.contains('hidden') ? 66 : 0) +
      (!topThemePill.classList.contains('hidden') ? 68 : 0) +
      Math.max(0, visCount - 1) * 4;

    // 当主对话顶栏被压得极窄、即使超紧凑也放不下时，自动退避到顶栏下方行，杜绝与面包屑重叠
    if (availW < tightEstW) {
      return placeClusterBelowTopbar(vw, 'topbar-overflow-below');
    }

    const shouldCompact = availW < fullEstW;
    const shouldTight = availW < compactEstW;

    const layoutKey = 'topbar|' + topPx + '|' + rightPx + '|' + (shouldCompact ? 1 : 0) + '|' + (shouldTight ? 1 : 0);
    if (layoutKey !== lastTopBarLayoutKey) {
      lastTopBarLayoutKey = layoutKey;
      topBarCluster.style.top = topPx + 'px';
      topBarCluster.style.right = rightPx + 'px';
      topBarCluster.classList.toggle('is-compact', shouldCompact);
      topBarCluster.classList.toggle('is-tight', shouldTight);
    }

    return { placement: 'topbar', topPx, rightPx, anchorCy, frontierLeft, shouldCompact, shouldTight };
  }

  function scheduleTopBarLayoutSync() {
    if (topBarSyncRaf) return;
    topBarSyncRaf = requestAnimationFrame(() => {
      topBarSyncRaf = 0;
      syncTopBarLayout();
    });
  }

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

  const cmdpBackdrop = document.createElement('div');
  cmdpBackdrop.className = 'cmdp-backdrop';
  cmdpBackdrop.setAttribute('role', 'dialog');
  cmdpBackdrop.setAttribute('aria-modal', 'true');
  cmdpBackdrop.setAttribute('aria-label', '全能命令面板');
  shadow.appendChild(cmdpBackdrop);

  const exportBackdrop = document.createElement('div');
  exportBackdrop.className = 'export-backdrop';
  exportBackdrop.setAttribute('role', 'dialog');
  exportBackdrop.setAttribute('aria-modal', 'true');
  exportBackdrop.setAttribute('aria-label', '导出会话与交接摘要');
  shadow.appendChild(exportBackdrop);

  const gitBackdrop = document.createElement('div');
  gitBackdrop.className = 'git-backdrop';
  gitBackdrop.setAttribute('role', 'dialog');
  gitBackdrop.setAttribute('aria-modal', 'true');
  gitBackdrop.setAttribute('aria-label', 'Git 改动审查与安全快照');
  shadow.appendChild(gitBackdrop);

  const subfeedBackdrop = document.createElement('div');
  subfeedBackdrop.className = 'subfeed-backdrop';
  subfeedBackdrop.setAttribute('role', 'dialog');
  subfeedBackdrop.setAttribute('aria-modal', 'true');
  subfeedBackdrop.setAttribute('aria-label', '子会话分屏实时追踪');
  shadow.appendChild(subfeedBackdrop);

  const streePickBackdrop = document.createElement('div');
  streePickBackdrop.className = 'stree-pick-backdrop';
  streePickBackdrop.setAttribute('role', 'dialog');
  streePickBackdrop.setAttribute('aria-modal', 'true');
  streePickBackdrop.setAttribute('aria-label', '设置父会话或本地别名');
  shadow.appendChild(streePickBackdrop);

  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  shadow.appendChild(toastEl);

  const autoResumeBanner = document.createElement('div');
  autoResumeBanner.className = 'ar-banner';
  autoResumeBanner.setAttribute('role', 'status');
  autoResumeBanner.setAttribute('aria-live', 'polite');
  shadow.appendChild(autoResumeBanner);

  autoResumeBanner.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-ar-act]') : null;
    if (!btn) return;
    e.stopPropagation();
    const act = btn.getAttribute('data-ar-act');
    if (act === 'now') {
      executeQuotaAutoResume(true);
    } else if (act === 'snooze') {
      snoozeQuotaAutoResume(5 * 60 * 1000);
    } else if (act === 'cancel') {
      cancelQuotaAutoResume('已取消额度恢复自动续跑', true);
    } else if (act === 'goto') {
      const t = autoResumeStore.task;
      if (t && t.convId) switchToConversationById(t.convId);
    }
  });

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
      return /compact the conversation/i.test(t) || /^(?:\\/?compact|压缩|精简)(?:\\s|$)/i.test(t);
    });
    if (idx < 0) {
      idx = candidates.findIndex((el) => {
        const t = (el.innerText || '').trim();
        return /\\bcompact\\b|压缩上下文|压缩对话|立即压缩|精简对话/i.test(t) && !/紧凑模式/.test(t);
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
    if (!state.showTimeline) {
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
    if (!state.showTimeline) {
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

  function syncThemeRecommendedFont(nextTheme) {
    const nextThemeObj = PAYLOAD.themes[nextTheme];
    const recFont = nextThemeObj && nextThemeObj.recommendedFont;
    if (recFont && PAYLOAD.fonts[recFont] && !String(state.customFont || '').trim()) {
      if (!state.autoFontFromTheme) state.fontBeforeTheme = state.font;
      state.font = recFont;
      state.autoFontFromTheme = nextTheme;
    } else if (state.autoFontFromTheme) {
      if (PAYLOAD.fonts[state.fontBeforeTheme]) state.font = state.fontBeforeTheme;
      state.autoFontFromTheme = '';
      state.fontBeforeTheme = '';
    }
  }

  function switchThemeWithTransition(nextTheme, originPoint, toastMsg) {
    state.theme = nextTheme;
    const nextThemeObj = PAYLOAD.themes[nextTheme];
    if (nextThemeObj) {
      if (nextThemeObj.mode === 'dark') state.darkPair = nextTheme;
      else state.lightPair = nextTheme;
    }
    syncThemeRecommendedFont(nextTheme);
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
      if (state.showVial || state.showTopQuota || state.showComposerWidgets || state.quotaAutoResume) refreshRemoteTelemetry(true);
      if (state.sidebarTreeMode === 'tree') refreshSessionTree(false);
      if (state.theme !== 'native' && !isReadingLayoutBound()) syncReadingLayout();
      scheduleTopBarLayoutSync();
      onWindowFocusAttention();
      if (typeof tickAutoResume === 'function') tickAutoResume();
    } else {
      tickAttentionState();
      if (typeof tickAutoResume === 'function') tickAutoResume();
    }
  }

  // ---------------- 自动昼夜跟随系统 ----------------
  const darkMql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function onSystemSchemeChange(e) {
    if (!state.autoFollowSystem) return;
    const next = e.matches ? state.darkPair : state.lightPair;
    if (state.theme !== next) {
      state.theme = next;
      syncThemeRecommendedFont(next);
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
    } else if (ctxData.kind === 'link') {
      const l = ctxData.linkInfo;
      headText = l.display || l.url;
      headTitle = l.url;
      items.push(
        '<button type="button" class="ctx-item primary" data-ctx="open-url">' + uiIcon('external', 14) + '<span>在默认浏览器中打开</span></button>',
        '<button type="button" class="ctx-item" data-ctx="copy-url">' + uiIcon('copy', 14) + '<span>复制链接地址</span></button>'
      );
      if (ctxData.selectedText) {
        items.push('<button type="button" class="ctx-item" data-ctx="copy-selection">' + uiIcon('copy', 14) + '<span>复制选中内容</span></button>');
      }
      if (ctxData.blockText) {
        items.push('<button type="button" class="ctx-item" data-ctx="copy-block">' + uiIcon('file', 14) + '<span>复制当前段落/消息</span></button>');
      }
    } else if (ctxData.kind === 'selection') {
      headText = '已选 ' + ctxData.selectedText.length + ' 字';
      headTitle = ctxData.selectedText.slice(0, 120);
      items.push('<button type="button" class="ctx-item primary" data-ctx="copy-selection">' + uiIcon('copy', 14) + '<span>复制 (Ctrl+C)</span></button>');
      if (ctxData.selectedUrl) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="open-selected-url">' + uiIcon('external', 14) + '<span>在默认浏览器中打开</span></button>');
      }
      if (ctxData.selectedPath) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="reveal-selected">' + uiIcon('folder', 14) + '<span>打开所选路径目录</span></button>');
      }
      if (/[A-Za-z]{3,}/.test(ctxData.selectedText) && ctxData.selectedText.length <= 2500) {
        items.push('<button type="button" class="ctx-item" data-ctx="translate-selection">' + uiIcon('globe', 14) + '<span>译为中文对照</span></button>');
      }
      items.push('<button type="button" class="ctx-item" data-ctx="open-brain">' + uiIcon('folder', 14) + '<span>打开会话轨迹目录</span></button>');
    } else if (ctxData.kind === 'stree-fallback') {
      headText = ctxData.title || '会话树节点操作';
      headTitle = ctxData.convId || '';
      if (!ctxData.isSubagent) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="stree-open">' + uiIcon('layers', 14) + '<span>打开此对话</span></button>');
      }
      items.push('<button type="button" class="ctx-item" data-ctx="stree-feed">' + uiIcon('sparkles', 14) + '<span>右侧分屏预览轨迹</span></button>');
      if (!ctxData.isSubagent) {
        items.push('<button type="button" class="ctx-item" data-ctx="stree-parent">' + uiIcon('gitBranch', 14) + '<span>设为子会话 / 调整层级</span></button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="stree-alias">' + uiIcon('file', 14) + '<span>设置本地显示别名</span></button>',
        '<button type="button" class="ctx-item" data-ctx="stree-export">' + uiIcon('download', 14) + '<span>导出 Markdown / 交接摘要</span></button>',
        '<button type="button" class="ctx-item" data-ctx="stree-copy-id">' + uiIcon('copy', 14) + '<span>复制对话 ID</span></button>'
      );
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
    } else if ((act === 'open-url' && ctx.linkInfo) || (act === 'open-selected-url' && ctx.selectedUrl)) {
      const targetUrl = act === 'open-url' ? ctx.linkInfo.url : ctx.selectedUrl;
      if (hasNativeBridge()) {
        const r = await callNativeBridge('open-url', { url: targetUrl });
        showToast(r && r.ok ? '已在默认浏览器中打开' : ((r && r.error) || '打开默认浏览器失败'));
      } else {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        showToast('已请求打开链接');
      }
    } else if (act === 'copy-url' && ctx.linkInfo) {
      copyPlainText(ctx.linkInfo.url, '已复制链接地址');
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
    } else if (act === 'stree-open' && ctx.convId) {
      navigateToConversation(ctx.convId);
      setTimeout(() => syncSidebarTreeUI(), 180);
    } else if (act === 'stree-feed' && ctx.convId) {
      openSubsessionFeedDrawer(ctx.convId, ctx.title || ctx.convId);
    } else if (act === 'stree-parent' && ctx.convId) {
      openStreePickerModal(ctx.convId, 'parent');
    } else if (act === 'stree-alias' && ctx.convId) {
      openStreePickerModal(ctx.convId, 'alias');
    } else if (act === 'stree-export' && ctx.convId) {
      openExportModal(ctx.convId);
    } else if (act === 'stree-copy-id' && ctx.convId) {
      copyPlainText(ctx.convId, '已复制对话 ID');
    }
  });

  function onContextMenu(e) {
    const rawTarget = e.target;
    const targetEl = rawTarget && (rawTarget.nodeType === 1 ? rawTarget : rawTarget.parentElement);
    if (!targetEl) return;
    if (targetEl.closest && (targetEl.closest('#' + HOST_ID) || targetEl.closest('[data-agy-injected="sidebar-tree-view"]'))) return;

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

    // 1.5 识别外部 http/https 链接（支持在系统默认浏览器中打开与复制链接地址）
    const linkInfo = findExternalLinkInfo(targetEl);
    if (linkInfo) {
      const blockEl = targetEl.closest('pre, .agy-user-bubble, [data-testid="user-message-bubble"], p, li, blockquote, article, [data-testid*="message"]');
      const blockText = blockEl ? (blockEl.innerText || '').trim().slice(0, 12000) : '';
      if (showCtxMenu({ kind: 'link', linkInfo, selectedText, blockText, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    // 2. 会话区划选文本：提供复制 / 默认浏览器打开链接 / 打开所选路径目录 / 译为中文
    if (selectedText) {
      const mPath = selectedText.match(/([A-Za-z]:[\\\\/][^\\s"'<>|*?]+(?:[\\\\/][^\\s"'<>|*?]+)*)/);
      const selectedPath = mPath ? decodeFileUriToPath(mPath[1]) : null;
      const mUrl = selectedText.match(/https?:\\/\\/[^\\s"'<>)\\]]+/i);
      const parsedSelUrl = mUrl ? parseExternalHttpUrl(mUrl[0]) : null;
      const selectedUrl = parsedSelUrl ? parsedSelUrl.href : null;
      if (showCtxMenu({ kind: 'selection', selectedText, selectedPath, selectedUrl, clientX: e.clientX, clientY: e.clientY }, e.clientX, e.clientY)) {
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
    const quotaRefreshTarget = e.target && e.target.closest && e.target.closest('[data-testid="model-selector-header-refresh"], [data-testid="settings-account-refresh-button"]');
    if (quotaRefreshTarget && !quotaRefreshTarget.disabled) {
      officialQuotaForceRefreshAt = Date.now();
      setTimeout(() => scanOfficialUsagePopover(0), 850);
    }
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
      : (() => {
          const rootCs = window.getComputedStyle ? getComputedStyle(document.documentElement) : null;
          const pick = (name, fb) => {
            const v = rootCs ? String(rootCs.getPropertyValue(name) || '').trim() : '';
            return v || fb;
          };
          const natPrimary = pick('--primary', '#4F6DF5');
          const natCard = pick('--card', isLight ? '#F5F7FA' : '#242733');
          const natFg = pick('--foreground', isLight ? '#181C24' : '#E5E9F0');
          const natMuted = pick('--muted-foreground', isLight ? '#647084' : '#9AA3B5');
          const natBorder = pick('--card-border', pick('--border', isLight ? '#DFE4EE' : '#35394A'));
          return {
            '--d-panel-bg': isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(22, 24, 30, 0.94)',
            '--d-pill-bg': isLight ? 'rgba(255, 255, 255, 0.90)' : 'rgba(22, 24, 30, 0.88)',
            '--d-card-bg': natCard,
            '--d-fg': natFg,
            '--d-muted': natMuted,
            '--d-border': natBorder,
            '--d-accent': natPrimary,
            '--d-accent-fg': pick('--primary-foreground', '#FFFFFF'),
            '--d-accent-soft': 'color-mix(in srgb, ' + natPrimary + ' 16%, transparent)',
            '--d-hover': pick('--muted', isLight ? '#ECEFF5' : '#2F3344'),
            '--d-shadow': '0 10px 30px rgba(0, 0, 0, 0.24)',
            '--d-aurora-a': 'transparent',
            '--d-aurora-b': 'transparent',
            '--d-aurora-c': 'transparent',
            '--d-spotlight': 'transparent',
            '--d-ripple': 'rgba(79, 109, 245, 0.3)',
            '--d-tube-border': isLight ? 'rgba(24, 28, 36, 0.18)' : 'rgba(255, 255, 255, 0.22)',
            '--d-track-bg': isLight ? 'rgba(24, 28, 36, 0.10)' : 'rgba(128, 128, 128, 0.18)',
            '--d-verified-fg': isLight ? '#047857' : '#6EE7B7',
            '--d-verified-bg': isLight ? 'rgba(5, 150, 105, 0.10)' : 'rgba(16, 185, 129, 0.14)',
            '--d-verified-border': isLight ? 'rgba(5, 150, 105, 0.32)' : 'rgba(52, 211, 153, 0.36)',
          };
        })();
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
    if (active && active.id === 'ink-wash') {
      vars['--d-panel-bg'] = 'rgba(249, 248, 243, 0.96)';
      vars['--d-pill-bg'] = 'rgba(248, 247, 242, 0.93)';
      vars['--d-card-bg'] = 'rgba(252, 251, 248, 0.96)';
      vars['--d-border'] = 'rgba(28, 30, 32, 0.14)';
      vars['--d-accent'] = '#B82924';
      vars['--d-accent-fg'] = '#FFFFFF';
    }
    if (active && active.id === 'pure-minimal') {
      vars['--d-panel-bg'] = 'rgba(255, 255, 255, 0.97)';
      vars['--d-pill-bg'] = 'rgba(255, 255, 255, 0.95)';
      vars['--d-card-bg'] = '#F6F7F9';
      vars['--d-border'] = 'rgba(17, 17, 19, 0.09)';
      vars['--d-accent'] = '#111113';
      vars['--d-accent-fg'] = '#FFFFFF';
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
    if (!state.showComposerWidgets) {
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
      const isLightMode = Boolean(PAYLOAD.themes[state.theme] && PAYLOAD.themes[state.theme].mode === 'light');
      const warnTone = isLightMode ? '#D97706' : '#FFE39A';
      const critTone = isLightMode ? '#E11D48' : '#FF9AA8';
      const telSig = state.theme + '|' + tpsTxt + '|' + cacheTxt + '|' + pct + '|' + (telemetry.isStreaming ? '1' : '0') + '|' + (isCompacted ? '1' : '0');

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
          closeFloatingOverlays('vial');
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
        const ringStroke = isCompacted ? '#34D399' : (pct >= 80 ? critTone : (pct >= 55 ? warnTone : '#60A5FA'));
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
            closeFloatingOverlays('vial');
            vialCardOpen = !vialCardOpen;
            if (vialCardOpen) refreshRemoteTelemetry();
            renderDock();
          });
          card.insertAdjacentElement('afterend', strip);
          lastCtxStripSig = '';
        }
        const pctExact = Math.min(100, Math.max(0, Number(telemetry.pct) || 0));
        const usedStr = formatCompactNum(telemetry.estTokens);
        const primaryPool = getCalibratedQuotaView(telemetry).primaryPool || { remainingPct: 100 };
        const bd = telemetry.breakdown || { system: 0, conversation: telemetry.estTokens, tools: 0 };
        const maxWin = 512000;
        const sysW = Math.min(100, (bd.system / maxWin) * 100);
        const convW = Math.min(100 - sysW, (bd.conversation / maxWin) * 100);
        const toolW = Math.min(100 - sysW - convW, (bd.tools / maxWin) * 100);
        const stripSig = state.theme + '|' + (primaryPool.id || '') + '|' + usedStr + '|' + pctExact.toFixed(1) + '|' + telemetry.cacheHitPct.toFixed(1) + '|' + primaryPool.remainingPct + '|' + telemetry.source + '|' + (isCompacted ? ('C:' + telemetry.compactedFromTokens) : 'N');
        if (stripSig !== lastCtxStripSig) {
          lastCtxStripSig = stripSig;
          const dotColor = isCompacted ? '#34D399' : (pctExact >= 80 ? critTone : (pctExact >= 55 ? warnTone : '#60A5FA'));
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
    if (typeof renderAutoResumeBanner === 'function') {
      renderAutoResumeBanner();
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
    closeFloatingOverlays('effort');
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
    if (info.isOrchestrator) {
      showToast('Orchestrator 请在模型菜单子项或「设置 → 模型」中分别调整规划与执行强度');
      return;
    }
    effortPendingKey = targetKey;
    effortSwitching = true;
    effortInternalEscape = true;
    updateEffortCardPreview(targetObj.pct, targetObj);

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    const isVisibleMenu = (el) => Boolean(el && !el.closest('#' + HOST_ID) && el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0);
    const findOpenModelMenu = () => {
      const panel = document.querySelector('[data-testid="model-selector-panel"]');
      if (isVisibleMenu(panel)) return panel.closest('[role="menu"]') || panel;
      const menus = document.querySelectorAll('[role="menu"]');
      for (let i = 0; i < menus.length; i++) {
        if (isVisibleMenu(menus[i])) return menus[i];
      }
      return null;
    };
    document.documentElement.classList.add('agy-silent-menu-pick');
    try {
      let rootMenu = findOpenModelMenu();
      if (!rootMenu) {
        trig.click();
        for (let i = 0; i < 8; i++) {
          await sleep(60);
          rootMenu = findOpenModelMenu();
          if (rootMenu) break;
        }
      }
      if (!rootMenu) {
        showToast('模型菜单当前不可用（请等待本轮输出或点击模型按钮）');
        return;
      }
      const modelNorm = info.modelName.toLowerCase().replace(/\\s+/g, ' ').trim();
      const groupRows = Array.from(rootMenu.querySelectorAll('[data-testid="model-selector-effort-group-row"]'));
      let modelItem = groupRows.find((row) => {
        const gEl = row.querySelector('[data-testid="model-selector-effort-group"]');
        const gTxt = String((gEl ? gEl.textContent : row.textContent) || '').trim().toLowerCase().replace(/\\s+/g, ' ');
        return gTxt === modelNorm;
      });
      if (!modelItem && modelNorm) {
        modelItem = groupRows.find((row) => {
          const gEl = row.querySelector('[data-testid="model-selector-effort-group"]');
          const gTxt = String((gEl ? gEl.textContent : row.textContent) || '').trim().toLowerCase().replace(/\\s+/g, ' ');
          return gTxt.startsWith(modelNorm) || modelNorm.startsWith(gTxt);
        });
      }
      if (!modelItem && modelNorm) {
        const items = Array.from(rootMenu.querySelectorAll('[role="menuitem"]')).filter((el) => {
          const tid = String(el.getAttribute('data-testid') || '');
          return !/(?:orchestrator|view-usage|plan-footer)/i.test(tid);
        });
        modelItem = items.find((el) => (el.innerText || el.textContent || '').trim().toLowerCase().startsWith(modelNorm));
      }
      if (!modelItem) {
        showToast('未在模型菜单中匹配到当前模型：' + info.modelName);
        return;
      }
      modelItem.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      modelItem.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
      modelItem.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      modelItem.focus();
      modelItem.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await sleep(190);

      const radios = Array.from(document.querySelectorAll('[role="menuitemradio"]')).filter(isVisibleMenu);
      const matched = radios.find((r) => {
        const txt = (r.innerText || r.textContent || '').trim().toLowerCase();
        return targetObj.aliases.some((a) => txt === a.toLowerCase());
      });

      if (matched) {
        matched.click();
        await sleep(120);
        showToast('推理强度已切换：' + targetObj.label + ' (' + targetObj.en + ')');
      } else {
        const avail = radios.map((r) => (r.innerText || r.textContent || '').trim()).filter(Boolean).join(' / ');
        showToast(avail ? ('当前模型支持档位：' + avail) : '当前模型暂不支持多档推理强度');
      }
    } finally {
      effortInternalEscape = true;
      for (let k = 0; k < 2; k++) {
        const stillOpen = findOpenModelMenu();
        if (!stillOpen) break;
        stillOpen.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(60);
      }
      if (findOpenModelMenu()) {
        for (const evType of ['pointerdown', 'mousedown', 'mouseup', 'click']) {
          const Ctor = evType === 'pointerdown' ? PointerEvent : MouseEvent;
          document.body.dispatchEvent(new Ctor(evType, { bubbles: true, clientX: 250, clientY: 8 }));
        }
        await sleep(30);
      }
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

  async function openNativeUsageView(opts) {
    const forceRefresh = Boolean(opts && opts.forceRefresh);
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trig) {
      showToast('未找到原生模型用量入口');
      return false;
    }
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    const isVisibleEl = (el) => Boolean(el && el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0);
    const findVisibleUsage = () => {
      const el = document.querySelector('[data-testid="model-selector-view-usage"]');
      return isVisibleEl(el) ? el : null;
    };
    const findVisibleRefresh = () => {
      const el = document.querySelector('[data-testid="model-selector-header-refresh"]');
      return isVisibleEl(el) ? el : null;
    };

    // 若模型菜单尚未展开才点击触发器，避免菜单已开时二次点击误关；短轮询等待渲染就绪（上限 600ms）
    let usageItem = findVisibleUsage();
    let refreshBtn = findVisibleRefresh();
    if (!usageItem && !refreshBtn) {
      trig.click();
      for (let i = 0; i < 10; i++) {
        await sleep(60);
        usageItem = findVisibleUsage();
        refreshBtn = findVisibleRefresh();
        if (usageItem || refreshBtn) break;
      }
    }

    // 联动 Antigravity 2.41.0+ 模型菜单顶部原生「刷新计划与额度」按钮（纯 UI 点击，零私有 RPC）
    if (forceRefresh) {
      officialQuotaForceToastUntil = Date.now() + 9000;
      refreshBtn = refreshBtn || findVisibleRefresh();
      if (refreshBtn && !refreshBtn.disabled) {
        refreshBtn.click();
        await sleep(160);
      }
      usageItem = findVisibleUsage() || usageItem;
    }
    if (usageItem) {
      usageItem.click();
      vialCardOpen = false;
      renderDock();
      setTimeout(() => scanOfficialUsagePopover(0), 450);
      setTimeout(() => scanOfficialUsagePopover(0), 1500);
      return true;
    } else {
      const openMenu = Array.from(document.querySelectorAll('[role="menu"]')).find(
        (m) => !m.closest('#' + HOST_ID) && isVisibleEl(m)
      );
      if (openMenu) {
        openMenu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      }
      showToast('未在模型菜单中找到官方用量入口');
      return false;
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

  // ---------------- v4.0 效率增强包核心引擎（F1 命令面板与微操 / F2 后台提醒 / F3 检索与 Prompt 库 / F4 占用透视 / F5 导出 / F6 Git 审查与快照） ----------------
  function getActiveChatPane() {
    if (readingPaneEl && document.contains(readingPaneEl)) return readingPaneEl;
    const composer = document.querySelector('.surface-composer-card');
    if (composer) {
      let cur = composer;
      for (let i = 0; i < 10 && cur && cur !== document.body; i++) {
        const mw = getComputedStyle(cur).maxWidth;
        if (cur.getAttribute('data-agy-chat-col') === '1' || (mw && mw !== 'none' && parseFloat(mw) >= 560)) {
          if (cur.parentElement && cur.parentElement.parentElement) {
            return cur.parentElement.parentElement;
          }
        }
        cur = cur.parentElement;
      }
      return composer.closest('.agy-inset-shell') || composer.parentElement;
    }
    return null;
  }

  function getActiveChatViewport() {
    const pane = getActiveChatPane();
    if (!pane) return null;
    const vp = pane.querySelector('[data-testid="autoscroll-viewport"]');
    if (vp && !vp.closest('#' + HOST_ID)) return vp;
    return pane;
  }

  function getActivePromptBubbles() {
    const vp = getActiveChatViewport();
    if (!vp) return [];
    return Array.from(vp.querySelectorAll('[data-testid="user-message-bubble"], .agy-user-bubble'))
      .filter((el) => !el.closest('#' + HOST_ID) && el.offsetParent !== null);
  }

  function flashHighlightElement(el) {
    if (!el || !document.contains(el)) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('agy-jump-highlight');
    void el.offsetWidth;
    el.classList.add('agy-jump-highlight');
    setTimeout(() => {
      try { el.classList.remove('agy-jump-highlight'); } catch (_) {}
    }, 950);
  }

  function scrollToConversationTurn(turnIndex) {
    const bubbles = getActivePromptBubbles();
    if (bubbles.length === 0) {
      showToast('当前对话未检测到可定位的提问节点');
      return;
    }
    const idx = Math.max(0, Math.min(bubbles.length - 1, (Number(turnIndex) || 1) - 1));
    flashHighlightElement(bubbles[idx]);
    showToast('已定位至第 ' + (idx + 1) + ' 轮附近');
  }

  function jumpPromptStep(delta) {
    const bubbles = getActivePromptBubbles();
    if (bubbles.length === 0) {
      showToast('当前对话暂无可跳转的用户提问');
      return;
    }
    const targetY = window.innerHeight * 0.34;
    let curIdx = bubbles.length - 1;
    let bestDist = Infinity;
    for (let i = 0; i < bubbles.length; i++) {
      const d = Math.abs(bubbles[i].getBoundingClientRect().top - targetY);
      if (d < bestDist) {
        bestDist = d;
        curIdx = i;
      }
    }
    const nextIdx = Math.max(0, Math.min(bubbles.length - 1, curIdx + (delta < 0 ? -1 : 1)));
    flashHighlightElement(bubbles[nextIdx]);
    showToast('第 ' + (nextIdx + 1) + ' / ' + bubbles.length + ' 条提问');
  }

  function toggleAllThinkingBlocks() {
    const vp = getActiveChatViewport();
    if (!vp) {
      showToast('未检测到当前活动对话区域');
      return 0;
    }
    const btnRe = /(Show thinking|Hide thinking|Thought for|Thinking|展开思考|收起思考|已思考|思考了|steps|步骤|Explored|已查阅|已浏览|Analyzed|已分析|Edited|已编辑|Read|已读取|Show plan|查看计划|显示计划|Worked for|已耗时|已工作|工作了)/i;
    const allBtns = Array.from(vp.querySelectorAll('button')).filter((btn) => {
      if (btn.closest('#' + HOST_ID) || btn.closest('.surface-composer-card')) return false;
      if (btn.classList.contains('agy-code-fold-btn') || btn.classList.contains('agy-code-fold-bottom')) return false;
      if (btn.offsetParent === null) return false;
      const ariaExp = btn.getAttribute('aria-expanded');
      const txt = (btn.textContent || '').trim();
      if (ariaExp === 'true' || ariaExp === 'false') {
        return txt.length <= 120 && (
          btnRe.test(txt) ||
          Boolean(btn.closest('[data-testid*="thought"], [data-testid*="thinking"], [data-testid*="step"], [data-testid*="tool"], [data-testid*="worked-for"], [data-testid*="collapsible"]'))
        );
      }
      return txt.length > 0 && txt.length <= 90 && btnRe.test(txt);
    });

    const detailsEls = Array.from(vp.querySelectorAll('details')).filter((d) => !d.closest('#' + HOST_ID) && d.offsetParent !== null);

    // 限制单批最多操作视口附近 80 个节点，避免超长会话卡顿
    const midY = window.innerHeight * 0.5;
    allBtns.sort((a, b) => Math.abs(a.getBoundingClientRect().top - midY) - Math.abs(b.getBoundingClientRect().top - midY));
    const targetBtns = allBtns.slice(0, 80);
    const targetDetails = detailsEls.slice(0, 80);

    if (targetBtns.length === 0 && targetDetails.length === 0) {
      showToast('当前对话未检测到可折叠的思考或工具步骤块');
      return 0;
    }

    const isBtnExpanded = (btn) => {
      const a = btn.getAttribute('aria-expanded');
      if (a === 'true') return true;
      if (a === 'false') return false;
      const t = (btn.textContent || '').trim();
      if (/Hide|收起/i.test(t)) return true;
      if (/Show|展开/i.test(t)) return false;
      return false;
    };

    let expandedCnt = 0;
    for (const b of targetBtns) if (isBtnExpanded(b)) expandedCnt++;
    for (const d of targetDetails) if (d.open) expandedCnt++;
    const total = targetBtns.length + targetDetails.length;
    const shouldCollapse = expandedCnt >= Math.ceil(total / 2) && expandedCnt > 0;

    let changed = 0;
    for (const b of targetBtns) {
      const exp = isBtnExpanded(b);
      if (shouldCollapse && exp) {
        b.click();
        changed++;
      } else if (!shouldCollapse && !exp) {
        b.click();
        changed++;
      }
    }
    for (const d of targetDetails) {
      if (shouldCollapse && d.open) {
        d.open = false;
        changed++;
      } else if (!shouldCollapse && !d.open) {
        d.open = true;
        changed++;
      }
    }
    if (changed === 0 && targetBtns.length > 0) {
      for (const b of targetBtns) {
        b.click();
        changed++;
      }
    }
    showToast((shouldCollapse ? '已折叠 ' : '已展开 ') + changed + ' 个思考 / 工具步骤块');
    return changed;
  }

  function extractCleanNodeText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.agy-code-fold-btn, .agy-code-fold-bottom, [data-agy-injected]').forEach((n) => n.remove());
    return (clone.textContent || '').trim();
  }

  function copyLastAssistantReply() {
    const vp = getActiveChatViewport();
    if (!vp) {
      showToast('未检测到当前活动对话区域');
      return false;
    }
    const candidates = Array.from(
      vp.querySelectorAll('[data-testid*="assistant"], [data-testid*="model"], [data-testid*="planner"], [data-testid*="response"], .prose, .markdown-body, article')
    ).filter((el) => {
      if (el.closest('#' + HOST_ID) || el.closest('.surface-composer-card')) return false;
      if (el.closest('[data-testid="user-message-bubble"], .agy-user-bubble')) return false;
      if (el.offsetParent === null) return false;
      return true;
    });

    // 剔除被其它更大候选容器包含的子块，按文档倒序取末条完整回复
    const topLevel = candidates.filter((el) => !candidates.some((other) => other !== el && other.contains(el)));
    for (let i = topLevel.length - 1; i >= 0; i--) {
      const txt = extractCleanNodeText(topLevel[i]);
      if (txt.length >= 2) {
        copyPlainText(txt, '已复制最后一条 AI 回复（' + txt.length + ' 字）');
        return true;
      }
    }
    showToast('当前活动对话中未找到可复制的 AI 回复');
    return false;
  }

  function copyLastCodeBlock() {
    const vp = getActiveChatViewport();
    if (!vp) {
      showToast('未检测到当前活动对话区域');
      return false;
    }
    const pres = Array.from(vp.querySelectorAll('pre')).filter((pre) => {
      if (pre.closest('#' + HOST_ID) || pre.closest('.monaco-editor') || pre.closest('.surface-composer-card')) return false;
      return pre.offsetParent !== null;
    });
    if (pres.length === 0) {
      showToast('当前活动对话中未找到代码块');
      return false;
    }
    const lastPre = pres[pres.length - 1];
    const codeEl = lastPre.querySelector('code');
    const raw = codeEl ? (codeEl.textContent || '') : extractCleanNodeText(lastPre);
    const cleaned = raw.replace(/\\n$/, '');
    if (!cleaned.trim()) {
      showToast('最后一个代码块为空');
      return false;
    }
    const lineCount = cleaned.split('\\n').length;
    copyPlainText(cleaned, '已复制最后一个代码块（' + lineCount + ' 行）');
    return true;
  }

  // ---------------- F3 Prompt 模板写入、Lexical 原生状态同步与静默历史采集 ----------------
  function getComposerInputEl() {
    const selector = '.surface-composer-card [contenteditable="true"], .surface-composer-card textarea';
    const pane = getActiveChatPane();
    if (pane) {
      const paneCandidates = Array.from(pane.querySelectorAll(selector)).filter((el) => !el.closest('#' + HOST_ID));
      const visibleInPane = paneCandidates.find((el) => el.getClientRects().length > 0);
      if (visibleInPane) return visibleInPane;
      if (paneCandidates[0]) return paneCandidates[0];
    }
    const allCandidates = Array.from(document.querySelectorAll(selector)).filter((el) => !el.closest('#' + HOST_ID));
    return allCandidates.find((el) => el.getClientRects().length > 0) || allCandidates[0] || null;
  }

  function getLexicalEditor(ed) {
    if (!ed) return null;
    const lex = ed.__lexicalEditor;
    return (lex && typeof lex.getEditorState === 'function' && typeof lex.dispatchCommand === 'function') ? lex : null;
  }

  function extractLexicalJsonText(node) {
    if (!node || typeof node !== 'object') return '';
    if (typeof node.text === 'string') return node.text;
    if (node.type === 'linebreak') return '\\n';
    if (!Array.isArray(node.children) || node.children.length === 0) return '';
    const isRoot = node.type === 'root';
    return node.children.map((ch) => extractLexicalJsonText(ch)).join(isRoot ? '\\n' : '');
  }

  function readLexicalStateText(ed) {
    const lex = getLexicalEditor(ed);
    if (!lex) return null;
    try {
      const stateObj = lex.getEditorState();
      if (stateObj && typeof stateObj.toJSON === 'function') {
        const json = stateObj.toJSON();
        if (json && json.root) {
          return extractLexicalJsonText(json.root);
        }
      }
    } catch (_) {}
    if (typeof ed.__lexicalTextContent === 'string') return ed.__lexicalTextContent;
    return null;
  }

  function dispatchLexicalCommandByType(lex, cmdType, payload) {
    if (!lex || !lex._commands || typeof lex._commands.keys !== 'function') return false;
    try {
      for (const cmd of lex._commands.keys()) {
        const t = (cmd && typeof cmd === 'object' && cmd.type) ? cmd.type : String(cmd || '');
        if (t === cmdType) {
          return Boolean(lex.dispatchCommand(cmd, payload));
        }
      }
    } catch (_) {}
    return false;
  }

  function readComposerDraftText(ed) {
    if (!ed) return '';
    if (typeof ed.value === 'string') return ed.value.trim();
    const lexTxt = readLexicalStateText(ed);
    if (typeof lexTxt === 'string') {
      const trimmedLex = lexTxt.trim();
      if (trimmedLex.length > 0) return trimmedLex;
    }
    return (ed.textContent || '').trim();
  }

  function setComposerTextContent(ed, text) {
    if (!ed) return false;
    const clean = String(text || '');
    if (ed.tagName === 'TEXTAREA' || ed.tagName === 'INPUT') {
      try { ed.focus(); } catch (_) {}
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ed), 'value')?.set;
      if (setter) setter.call(ed, clean);
      else ed.value = clean;
      try { ed.setSelectionRange(clean.length, clean.length); } catch (_) {}
      ed.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    const lex = getLexicalEditor(ed);
    if (lex) {
      try { lex.focus(() => {}, { defaultSelection: 'rootEnd' }); } catch (_) {
        try { ed.focus(); } catch (_) {}
      }
      // Lexical 官方命令路径：SELECT_ALL_COMMAND 在无焦点/最小化状态下也会自动在 $getRoot() 建立合法 RangeSelection
      dispatchLexicalCommandByType(lex, 'SELECT_ALL_COMMAND', undefined);
      if (clean.length === 0) {
        const removed = dispatchLexicalCommandByType(lex, 'REMOVE_TEXT_COMMAND', null) ||
          dispatchLexicalCommandByType(lex, 'DELETE_CHARACTER_COMMAND', true);
        const afterClear = readLexicalStateText(ed);
        if (removed || (typeof afterClear === 'string' && afterClear.trim().length === 0)) return true;
      } else {
        dispatchLexicalCommandByType(lex, 'CONTROLLED_TEXT_INSERTION_COMMAND', clean);
        const afterCmd = readLexicalStateText(ed);
        if (typeof afterCmd === 'string' && afterCmd.trim().length > 0) return true;
        // 备用路径：通过 ClipboardEvent('paste') 触发 Lexical PASTE_COMMAND -> insertRawText
        try {
          if (typeof DataTransfer !== 'undefined' && typeof ClipboardEvent !== 'undefined') {
            dispatchLexicalCommandByType(lex, 'SELECT_ALL_COMMAND', undefined);
            const dt = new DataTransfer();
            dt.setData('text/plain', clean);
            const pasteEv = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
            ed.dispatchEvent(pasteEv);
            const afterPaste = readLexicalStateText(ed);
            if (typeof afterPaste === 'string' && afterPaste.trim().length > 0) return true;
          }
        } catch (_) {}
      }
    }
    // 非 Lexical 富文本兜底（绝不在 Lexical 节点上直接篡改 ed.textContent，以免破坏虚拟节点对齐）
    try { ed.focus(); } catch (_) {}
    const sel = window.getSelection ? window.getSelection() : null;
    if (sel) {
      try {
        const range = document.createRange();
        range.selectNodeContents(ed);
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (_) {}
    }
    let okExec = false;
    try {
      if (document.execCommand) {
        okExec = clean.length === 0
          ? document.execCommand('delete', false, null)
          : document.execCommand('insertText', false, clean);
      }
    } catch (_) {}
    if (!okExec && !lex) {
      ed.textContent = clean;
      try {
        ed.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: clean ? 'insertText' : 'deleteContentBackward', data: clean || null }));
      } catch (_) {}
      try {
        ed.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: clean ? 'insertText' : 'deleteContentBackward', data: clean || null }));
      } catch (_) {
        ed.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    return clean.length === 0 ? readComposerDraftText(ed).length === 0 : readComposerDraftText(ed).length > 0;
  }

  function clearComposerTextContent(ed) {
    return setComposerTextContent(ed, '');
  }

  async function resolvePromptTemplateVars(rawText) {
    let out = String(rawText || '');
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const dateStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    out = out.replace(/\\{\\{\\s*date\\s*\\}\\}/gi, dateStr);
    if (/\\{\\{\\s*clipboard\\s*\\}\\}/i.test(out)) {
      let clip = '';
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          clip = await navigator.clipboard.readText();
        }
      } catch (_) {}
      out = out.replace(/\\{\\{\\s*clipboard\\s*\\}\\}/gi, clip || '');
    }
    return out;
  }

  async function insertPromptIntoComposer(rawText) {
    const resolved = await resolvePromptTemplateVars(rawText);
    if (!resolved.trim()) return false;
    const ed = getComposerInputEl();
    if (!ed) {
      copyPlainText(resolved, '未找到输入框，已将 Prompt 复制到剪贴板');
      return false;
    }
    try {
      const existing = readComposerDraftText(ed);
      const nextText = existing ? (existing.replace(/\\s+$/, '') + '\\n' + resolved) : resolved;
      const ok = setComposerTextContent(ed, nextText);
      if (ok) {
        showToast('已填入 Prompt 到输入框');
        return true;
      }
      copyPlainText(resolved, '自动写入受限，已复制 Prompt 到剪贴板');
      return false;
    } catch (_) {
      copyPlainText(resolved, '自动写入受限，已复制 Prompt 到剪贴板');
      return false;
    }
  }

  function captureComposerPromptHistory() {
    if (!hasNativeBridge()) return;
    const ed = getComposerInputEl();
    const text = readComposerDraftText(ed);
    if (!text || text.length < 12 || text.length > 4000 || /^\\/[a-zA-Z0-9_-]+(?:\\s|$)/.test(text)) return;
    const now = Date.now();
    if (text === lastCapturedPromptText && now - lastCapturedPromptTs < 1500) return;
    lastCapturedPromptText = text;
    lastCapturedPromptTs = now;
    callNativeBridge('prompts-crud', { op: 'record-history', item: { text } }).catch(() => {});
  }

  function onDocKeyDownCapturePrompt(e) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target;
    if (!target || !target.closest) return;
    if (target.closest('#' + HOST_ID)) return;
    if (target.closest('.surface-composer-card [contenteditable="true"], .surface-composer-card textarea')) {
      captureComposerPromptHistory();
    }
  }

  function onDocClickCapturePrompt(e) {
    const target = e.target;
    if (!target || !target.closest) return;
    if (target.closest('#' + HOST_ID)) return;
    const sendBtn = target.closest('.surface-composer-card button');
    if (!sendBtn) return;
    const tid = String(sendBtn.getAttribute('data-testid') || '');
    const aria = String(sendBtn.getAttribute('aria-label') || '');
    const typeAttr = String(sendBtn.getAttribute('type') || '');
    if (typeAttr === 'submit' || /send|submit/i.test(tid) || /send|发送/i.test(aria)) {
      captureComposerPromptHistory();
    }
  }

  // ---------------- F2 后台任务完成 / 待人工审批智能提醒状态机 ----------------
  function isAgentRunningNow() {
    const pane = getActiveChatPane();
    const scope = pane || document;
    const cancelBtns = Array.from(scope.querySelectorAll('[data-testid="input-cancel-button"]'))
      .filter((el) => !el.closest('#' + HOST_ID));
    if (cancelBtns.some((el) => getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden')) {
      return true;
    }
    if (!pane) return false;
    const btns = pane.querySelectorAll('.surface-composer-card button[aria-label], .surface-composer-card button[data-testid]');
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      if (getComputedStyle(b).display === 'none' || getComputedStyle(b).visibility === 'hidden') continue;
      const aria = String(b.getAttribute('aria-label') || '');
      const tid = String(b.getAttribute('data-testid') || '');
      if (/cancel|stop/i.test(tid) || /stop generating|cancel generation|停止生成|取消生成/i.test(aria)) {
        return true;
      }
    }
    return false;
  }

  function detectApprovalCardNow() {
    const pane = getActiveChatPane();
    if (!pane) return false;
    const approveTextRe = /^(Approve|Allow Once|Always Allow|Run Command|Submit Answer|Trust|Trust Workspace|Trust Folder|Approve Upload|Approve All|Enable Plugin|批准|批准执行|本次允许|允许一次|始终允许|允许执行|确认执行|运行命令|提交回答|信任|信任工作区|信任此工作区|信任文件夹|信任此文件夹|允许上传|批准上传|全部允许|继续启用)$/i;
    const btns = pane.querySelectorAll('button');
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      if (b.closest('#' + HOST_ID) || b.closest('.surface-composer-card') || b.closest('pre, code')) continue;
      if (b.disabled || b.offsetParent === null) continue;
      const tid = String(b.getAttribute('data-testid') || '');
      if (/(?:approve|allow-once|always-allow|permission-allow|accept-command|confirm-action|ask-question-submit|trust-workspace|approve-upload|hook-review-approve|mcp-confirm)/i.test(tid)) return true;
      const txt = (b.textContent || '').trim();
      const aria = String(b.getAttribute('aria-label') || '').trim();
      if ((txt && approveTextRe.test(txt)) || (aria && approveTextRe.test(aria))) {
        return true;
      }
    }
    return false;
  }

  function playAttentionChime(kind) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      if (!attentionAudioCtx || attentionAudioCtx.state === 'closed') {
        attentionAudioCtx = new Ctx();
      }
      const ctx = attentionAudioCtx;
      if (ctx.state === 'suspended' && ctx.resume) {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const notes = kind === 'waiting'
        ? [{ f: 659.25, t: 0, d: 0.11, g: 0.11 }, { f: 659.25, t: 0.14, d: 0.12, g: 0.11 }]
        : [{ f: 523.25, t: 0, d: 0.11, g: 0.12 }, { f: 783.99, t: 0.105, d: 0.14, g: 0.12 }];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const harmonic = ctx.createOscillator();
        const gain = ctx.createGain();
        const hGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        harmonic.type = 'triangle';
        harmonic.frequency.setValueAtTime(n.f * 2, now + n.t);
        gain.gain.setValueAtTime(0.0001, now + n.t);
        gain.gain.linearRampToValueAtTime(n.g, now + n.t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
        hGain.gain.setValueAtTime(0.0001, now + n.t);
        hGain.gain.linearRampToValueAtTime(n.g * 0.22, now + n.t + 0.015);
        hGain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
        osc.connect(gain);
        harmonic.connect(hGain);
        gain.connect(ctx.destination);
        hGain.connect(ctx.destination);
        osc.start(now + n.t);
        harmonic.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
        harmonic.stop(now + n.t + n.d + 0.02);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function triggerAttention(kind, elapsedMs, forceTest) {
    if (!forceTest) {
      if (!state.attentionEnabled) return;
      const inBackground = document.visibilityState === 'hidden' || (typeof document.hasFocus === 'function' && !document.hasFocus());
      if (!inBackground) return;
    }
    if (state.attentionSound || forceTest) {
      playAttentionChime(kind);
    }
    if (!forceTest && state.attentionFlash && hasNativeBridge()) {
      callNativeBridge('notify-attention', { kind, flashTaskbar: true }).catch(() => {});
    }
    if (!forceTest && state.attentionNotify && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const sec = Math.max(1, Math.round((Number(elapsedMs) || 0) / 1000));
        const title = kind === 'waiting' ? 'Antigravity 等待你的确认' : 'Antigravity 任务已完成';
        const body = kind === 'waiting'
          ? '智能体正在等待命令审批或问题回复，点击立即唤起窗口'
          : ('本轮执行已结束（耗时 ' + sec + ' 秒），点击立即返回查看结果');
        const notif = new Notification(title, { body, silent: true, tag: 'agy-attention-' + kind });
        notif.onclick = () => {
          try { notif.close(); } catch (_) {}
          if (hasNativeBridge()) callNativeBridge('wake-window', {}).catch(() => {});
          try { window.focus(); } catch (_) {}
        };
      } catch (_) {}
    }
  }

  function stopAttentionTicker() {
    if (attentionTicker) {
      clearInterval(attentionTicker);
      attentionTicker = null;
    }
  }

  function ensureAttentionTicker() {
    if (attentionTicker) return;
    attentionTicker = setInterval(() => {
      tickAttentionState();
    }, 500);
  }

  function tickAttentionState() {
    if (!state.attentionEnabled) {
      attentionState = 'IDLE';
      stopAttentionTicker();
      return;
    }
    const now = Date.now();
    const running = isAgentRunningNow();
    const waitingCard = detectApprovalCardNow();

    if (attentionState === 'IDLE') {
      if (running) {
        attentionState = 'RUNNING';
        attentionRunStartAt = now;
        attentionWaitingSince = 0;
        attentionStopGoneSince = 0;
        attentionNotifiedForRun = false;
        attentionApprovalNotified = false;
        attentionPrevWaitingCard = waitingCard;
        attentionWaitingSettled = true;
        ensureAttentionTicker();
      } else if (waitingCard) {
        // 仅在已完成初始稳定且审批按钮由无变有（边沿触发）时报警，防止切会话看到历史遗留按钮误报
        if (!attentionWaitingSettled) {
          attentionPrevWaitingCard = true;
          attentionWaitingSettled = true;
        } else if (!attentionPrevWaitingCard) {
          if (!attentionWaitingSince) {
            attentionWaitingSince = now;
            ensureAttentionTicker();
          } else if (now - attentionWaitingSince >= 800) {
            attentionState = 'WAITING_APPROVAL';
            attentionPrevWaitingCard = true;
            if (!attentionApprovalNotified) {
              attentionApprovalNotified = true;
              triggerAttention('waiting', 0, false);
            }
          }
        }
      } else {
        attentionWaitingSettled = true;
        attentionPrevWaitingCard = false;
        attentionWaitingSince = 0;
        stopAttentionTicker();
      }
      return;
    }

    if (attentionState === 'RUNNING') {
      if (waitingCard) {
        if (!attentionWaitingSince) attentionWaitingSince = now;
        if (now - attentionWaitingSince >= 800) {
          attentionState = 'WAITING_APPROVAL';
          if (!attentionApprovalNotified) {
            attentionApprovalNotified = true;
            triggerAttention('waiting', now - attentionRunStartAt, false);
          }
        }
        return;
      }
      attentionWaitingSince = 0;
      if (!running) {
        if (!attentionStopGoneSince) {
          attentionStopGoneSince = now;
        } else if (now - attentionStopGoneSince >= 1200) {
          const elapsed = Math.max(0, now - attentionRunStartAt);
          attentionState = 'COMPLETED';
          const minMs = Math.max(1, Number(state.attentionMinSec) || 5) * 1000;
          if (!attentionNotifiedForRun && elapsed >= minMs) {
            attentionNotifiedForRun = true;
            triggerAttention('completed', elapsed, false);
          }
          stopAttentionTicker();
        }
      } else {
        attentionStopGoneSince = 0;
      }
      return;
    }

    if (attentionState === 'WAITING_APPROVAL') {
      if (!waitingCard) {
        attentionWaitingSince = 0;
        attentionApprovalNotified = false;
        if (running) {
          attentionState = 'RUNNING';
          attentionStopGoneSince = 0;
        } else {
          attentionState = 'IDLE';
          stopAttentionTicker();
        }
      }
      return;
    }

    if (attentionState === 'COMPLETED') {
      if (running) {
        attentionState = 'RUNNING';
        attentionRunStartAt = now;
        attentionWaitingSince = 0;
        attentionStopGoneSince = 0;
        attentionNotifiedForRun = false;
        attentionApprovalNotified = false;
        ensureAttentionTicker();
      } else if (document.visibilityState === 'visible' && (!document.hasFocus || document.hasFocus())) {
        attentionState = 'IDLE';
        stopAttentionTicker();
      }
    }
  }

  function onWindowFocusAttention() {
    if (attentionState === 'COMPLETED') {
      attentionState = 'IDLE';
      stopAttentionTicker();
    }
  }

  // ---------------- F9 额度用尽中断 → 等待额度恢复自动续跑引擎 ----------------
  const AUTO_RESUME_KEY = 'agy_theme_suite_auto_resume_v1';
  const AUTO_RESUME_QUOTA_RE = /(?:resource[_\\s-]?exhausted|resource\\s+has\\s+been\\s+exhausted|insufficient[_\\s-]?g1[_\\s-]?credits(?:[_\\s-]?balance)?|(?:ai\\s+)?credits?\\s+balance\\s+is\\s+too\\s+low|(?:insufficient|not\\s+enough)\\s+(?:ai\\s+)?credits?|\\b(?:http|code|status)\\s*429\\b|exhausted\\s+your\\s+capacity|(?:individual\\s+|model\\s+)?quota\\s+(?:exceeded|exhausted|depleted|reached|limit\\s+exceeded)|(?:usage|rate|5[\\s-]?h(?:our)?|weekly)\\s+limit\\s+(?:exceeded|reached|exhausted|hit)|(?:reached|hit|exceeded|exhausted)\\s+(?:your\\s+)?(?:[\\w\\s-]{0,24})?(?:quota|capacity|limit)|out\\s+of\\s+(?:quota|credits|capacity)|too\\s+many\\s+requests|(?:额度|配额|限额)已?(?:用尽|耗尽|用完)|(?:额度|配额|限额|积分|点数|余额)(?:不足|过低)|(?:已?达到|已达)\\s*(?:5\\s*小时|每周|本周|每日|模型|个人|您的|当前|速率|调用|使用|\\s){0,4}(?:配额|额度|限额|上限|限制)|超出(?:配额|额度|限额|速率)(?:限制|上限)?)/i;
  const AUTO_RESUME_PURE_DUR_RE = /^[\\s<]*(?:\\d+\\s*(?:天|days?|d(?![a-z])|小时|hours?|hrs?|h(?![a-z])|分钟|minutes?|mins?|m(?!s\\b|[a-z])|秒钟?|seconds?|secs?|s(?![a-z]))[\\s,]*)+$/i;
  const AUTO_RESUME_RETRY_BTN_RE = /^(?:Retry|Try again|重试|重新尝试)$/i;
  const AUTO_RESUME_QUOTA_ACTION_BTN_RE = /^(?:Retry|Try again|Add credits|Manage quota|Upgrade|重试|重新尝试|充值|升级)$/i;

  function loadAutoResumeStore() {
    try {
      const raw = localStorage.getItem(AUTO_RESUME_KEY);
      if (!raw) return { task: null, queue: [], dismissed: [] };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return { task: null, queue: [], dismissed: [] };
      const dismissed = Array.isArray(parsed.dismissed)
        ? parsed.dismissed.filter((s) => typeof s === 'string').slice(-40)
        : [];
      const now = Date.now();
      const sanitizeTask = (t) => {
        if (!t || typeof t !== 'object' || !t.convId) return null;
        if (now - (Number(t.detectedAtMs) || 0) > 24 * 3600000) return null;
        if (t.status === 'RESUMING') {
          t.status = 'ARMED';
          t.resumeAtMs = Math.max(now + 5000, Number(t.resumeAtMs) || 0);
          t.deferReason = '页面重载后已自动恢复续跑排期';
        } else if (t.status === 'VERIFYING' && now - (Number(t.firedAtMs) || 0) > 30000) {
          t.status = 'ARMED';
          t.resumeAtMs = now + 5000;
        }
        return t;
      };
      let task = sanitizeTask(parsed.task);
      const queue = Array.isArray(parsed.queue)
        ? parsed.queue.map(sanitizeTask).filter((t) => Boolean(t) && (!task || t.convId !== task.convId)).slice(0, 8)
        : [];
      if (!task && queue.length > 0) {
        task = queue.shift();
      }
      return { task, queue, dismissed };
    } catch (_) {
      return { task: null, queue: [], dismissed: [] };
    }
  }

  let autoResumeStore = loadAutoResumeStore();
  let autoResumeTicker = null;
  let autoResumeLastRunning = false;
  let autoResumePostStopTimer = null;
  let autoResumeExecuting = false;
  let autoResumePageMountedAt = Date.now();
  let autoResumeLastBannerSig = '';
  let autoResumeLastInlineSig = '';
  let autoResumeVerifyRunSeenAt = 0;
  let autoResumeVerifyRunDurationMs = 0;
  let autoResumeLastStartedConvId = '';
  let autoResumeLastStartedAt = 0;

  function saveAutoResumeStore() {
    try {
      const payload = {
        task: autoResumeStore.task || null,
        queue: Array.isArray(autoResumeStore.queue) ? autoResumeStore.queue.slice(0, 8) : [],
        dismissed: Array.isArray(autoResumeStore.dismissed) ? autoResumeStore.dismissed.slice(-40) : [],
      };
      localStorage.setItem(AUTO_RESUME_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function isConvAlreadyQueued(convId) {
    const cid = String(convId || '').trim();
    if (!cid) return false;
    if (autoResumeStore.task && autoResumeStore.task.convId === cid) return true;
    return Array.isArray(autoResumeStore.queue) && autoResumeStore.queue.some((t) => t && t.convId === cid);
  }

  function isQuotaErrorText(rawText) {
    const s = String(rawText || '').trim();
    if (!s) return false;
    return AUTO_RESUME_QUOTA_RE.test(s);
  }

  function parseQuotaWaitMsFromText(rawText, nowMs) {
    const now = Number(nowMs) || Date.now();
    const text = String(rawText || '').trim();
    if (!text) return 0;

    // 1. 相对倒计时解析（严格要求引导词或纯时长字符串，绝不把 "5h limit" 误解析成 5 小时倒计时）
    const cueMatch = text.match(/(?:resets?\\s+(?:after|in)|will\\s+(?:fully\\s+)?(?:reset|refresh)\\s+(?:after|in)|try\\s+again\\s+in|available\\s+(?:again\\s+)?in|wait\\s+|重置倒计时\\s*[:：]|将在\\s*)([^\\r\\n.;!?，。；！？]{1,48})/i);
    let seg = '';
    if (cueMatch) {
      seg = cueMatch[1].trim();
    } else if (text.length <= 36 && AUTO_RESUME_PURE_DUR_RE.test(text)) {
      seg = text;
    }
    if (seg) {
      if (/^<\\s*1\\s*(?:m|min|分钟)/i.test(seg)) return 60000;
      let totalMs = 0;
      const dM = seg.match(/(\\d+)\\s*(?:天|days?|d(?![a-z]))/i);
      const hM = seg.match(/(\\d+)\\s*(?:小时|hours?|hrs?|h(?![a-z]))/i);
      const mM = seg.match(/(\\d+)\\s*(?:分钟|minutes?|mins?|m(?!s\\b|[a-z]))/i);
      const sM = seg.match(/(\\d+)\\s*(?:秒钟?|seconds?|secs?|s(?![a-z]))/i);
      if (dM) totalMs += Number(dM[1]) * 86400000;
      if (hM) totalMs += Number(hM[1]) * 3600000;
      if (mM) totalMs += Number(mM[1]) * 60000;
      if (sM) totalMs += Number(sM[1]) * 1000;
      if (totalMs > 0 && Number.isFinite(totalMs)) {
        return Math.min(8 * 86400000, totalMs);
      }
    }

    // 2. 绝对时刻解析（如 at 14:35 / until 2:35 PM / 于 14:35）
    const clockMatch = text.match(/(?:reset(?:s)?\\s+at|available\\s+(?:again\\s+)?at|until|at|于)\\s*(\\d{1,2}):(\\d{2})(?:\\s*(AM|PM))?/i);
    if (clockMatch) {
      let hh = Number(clockMatch[1]);
      const mm = Number(clockMatch[2]);
      const ampm = String(clockMatch[3] || '').toUpperCase();
      if (ampm === 'PM' && hh < 12) hh += 12;
      if (ampm === 'AM' && hh === 12) hh = 0;
      if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
        const target = new Date(now);
        target.setHours(hh, mm, 0, 0);
        if (target.getTime() <= now + 5000) {
          target.setDate(target.getDate() + 1);
        }
        const diff = target.getTime() - now;
        if (diff > 0 && diff <= 24 * 3600000) return diff;
      }
    }
    return 0;
  }

  function formatExactCountdown(ms) {
    const safe = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (hrs > 0) return pad(hrs) + ':' + pad(mins) + ':' + pad(secs);
    return pad(mins) + ':' + pad(secs);
  }

  function formatResumeClock(tsMs) {
    try {
      const target = new Date(tsMs);
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const hm = pad(target.getHours()) + ':' + pad(target.getMinutes());
      const sameDay = target.getFullYear() === now.getFullYear() && target.getMonth() === now.getMonth() && target.getDate() === now.getDate();
      return sameDay ? hm : ('明日 ' + hm);
    } catch (_) {
      return '--:--';
    }
  }

  function readConversationTitleById(targetConvId) {
    const cid = String(targetConvId || extractConversationId() || '').trim();
    try {
      if (cid) {
        if (streeNativeTitles && streeNativeTitles.has(cid)) {
          const cached = String(streeNativeTitles.get(cid) || '').trim();
          if (cached && cached.length <= 80) return cached;
        }
        const sideLink = document.querySelector('.bg-sidebar a[href*="/c/' + cid + '"], a[href*="/c/' + cid + '"]');
        if (sideLink && !sideLink.closest('#' + HOST_ID)) {
          const ariaLabel = String(sideLink.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ');
          if (ariaLabel && ariaLabel.length <= 80) return ariaLabel;
          const rawLinkTxt = String(sideLink.textContent || '').trim().replace(/\\s+/g, ' ');
          if (rawLinkTxt && rawLinkTxt.length <= 80) return rawLinkTxt;
          const rowEl = sideLink.closest('[role="listitem"], li, div');
          if (rowEl) {
            const rowTxt = String(rowEl.textContent || '').trim().replace(/\\s+/g, ' ')
              .replace(/\\s*(?:Ctrl\\+\\d+\\s*)?(?:\\d+\\s*(?:[smhdw]|秒|分钟?|小时|天|周)前?|just now|today|yesterday|刚刚|今天|昨天)\\s*$/i, '').trim();
            if (rowTxt && rowTxt.length <= 80) return rowTxt;
          }
        }
      }
      if (!targetConvId || cid === extractConversationId()) {
        const docTitle = String(document.title || '').replace(/\\s*-\\s*Antigravity\\s*$/i, '').trim();
        if (docTitle && docTitle.length <= 80 && !/^Antigravity$/i.test(docTitle)) {
          return docTitle;
        }
      }
    } catch (_) {}
    return cid ? ('对话 ' + cid.slice(0, 8)) : '当前对话';
  }

  function readCurrentConversationTitle() {
    return readConversationTitleById(extractConversationId());
  }

  function isElementInChatProse(el) {
    if (!el || !el.closest) return true;
    return Boolean(
      el.closest('#' + HOST_ID) ||
      el.closest('[data-agy-injected]') ||
      el.closest('.bg-sidebar') ||
      el.closest('[data-testid="user-message-bubble"]') ||
      el.closest('.agy-user-bubble') ||
      el.closest('.prose') ||
      el.closest('.markdown-body') ||
      el.closest('pre, code, .monaco-editor')
    );
  }

  function findNativeRetryButton() {
    const pane = getActiveChatPane();
    if (!pane) return null;
    const btns = pane.querySelectorAll('button');
    for (let i = btns.length - 1; i >= 0; i--) {
      const b = btns[i];
      if (!b || b.disabled || b.offsetParent === null) continue;
      if (isElementInChatProse(b) || b.closest('.surface-composer-card')) continue;
      const txt = String(b.textContent || '').trim();
      const aria = String(b.getAttribute('aria-label') || '').trim();
      const tid = String(b.getAttribute('data-testid') || '').trim();
      const looksRetry = AUTO_RESUME_RETRY_BTN_RE.test(txt) || AUTO_RESUME_RETRY_BTN_RE.test(aria) || /retry/i.test(tid);
      if (!looksRetry) continue;
      // 校验附近错误卡片确实与配额/错误相关，避免误点无关按钮
      let cur = b.parentElement;
      for (let d = 0; d < 4 && cur && cur !== pane; d++) {
        const boxTxt = String(cur.textContent || '').trim();
        if (boxTxt.length >= 12 && boxTxt.length <= 720) {
          if (isQuotaErrorText(boxTxt) || /retry/i.test(tid)) {
            return b;
          }
        }
        cur = cur.parentElement;
      }
    }
    return null;
  }

  function detectDomQuotaBanner() {
    const pane = getActiveChatPane();
    if (!pane) return null;
    const candidates = pane.querySelectorAll(
      '[role="alert"], [data-testid*="error"], [data-testid*="quota"], [data-testid*="limit"], [data-testid*="rate-limit"], [data-testid*="banner"], [class*="destructive"], [class*="error"], [class*="warning"], [class*="red-"], [class*="amber-"]'
    );
    let bestEl = null;
    let bestText = '';
    for (let i = candidates.length - 1; i >= 0; i--) {
      const el = candidates[i];
      if (!el || el.offsetParent === null) continue;
      if (isElementInChatProse(el)) continue;
      const txt = String(el.textContent || '').trim().replace(/\\s+/g, ' ');
      if (txt.length < 12 || txt.length > 620) continue;
      if (!isQuotaErrorText(txt)) continue;
      // 优先选最紧凑的具体错误块
      if (!bestEl || txt.length < bestText.length) {
        bestEl = el;
        bestText = txt;
      }
    }
    if (!bestEl) {
      // 兜底：若存在原生 Retry / Add credits / Upgrade 按钮且其父卡片包含配额耗尽文案
      const actionBtns = pane.querySelectorAll('button');
      for (let i = actionBtns.length - 1; i >= 0 && !bestEl; i--) {
        const b = actionBtns[i];
        if (!b || b.offsetParent === null || isElementInChatProse(b) || b.closest('.surface-composer-card')) continue;
        const bTxt = String(b.textContent || '').trim();
        const bAria = String(b.getAttribute('aria-label') || '').trim();
        const bTid = String(b.getAttribute('data-testid') || '').trim();
        if (!AUTO_RESUME_QUOTA_ACTION_BTN_RE.test(bTxt) && !AUTO_RESUME_QUOTA_ACTION_BTN_RE.test(bAria) && !/retry|credit|quota/i.test(bTid)) continue;
        let cur = b.parentElement;
        for (let d = 0; d < 5 && cur && cur !== pane; d++) {
          const txt = String(cur.textContent || '').trim().replace(/\\s+/g, ' ');
          if (txt.length >= 12 && txt.length <= 620 && isQuotaErrorText(txt)) {
            bestEl = cur;
            bestText = txt;
            break;
          }
          cur = cur.parentElement;
        }
      }
    }
    if (!bestEl) return null;
    const resetMs = parseQuotaWaitMsFromText(bestText, Date.now());
    const retryBtn = findNativeRetryButton();
    const normSig = bestText.replace(/\\d+/g, '#').slice(0, 96);
    return {
      text: bestText.slice(0, 220),
      resetMs,
      hasRetryBtn: Boolean(retryBtn),
      signature: 'dom:' + extractConversationId() + ':' + normSig,
    };
  }

  function getActivePoolIdForResume() {
    const raw = String((readNativeModelEffort().modelName || '') + ' ' + (telemetry.model || '')).toLowerCase();
    if (/claude|\\bgpt\\b|\\bfable\\b/.test(raw)) return 'claude';
    if (/flash|hydrogen|helium|lite/.test(raw)) return 'geminiFlash';
    return 'geminiPro';
  }

  function resolveQuotaResetTarget(detectedResetMs, poolId, explicitResetAtMs) {
    const now = Date.now();
    const bufMs = Math.max(5, Number(state.quotaResumeBufferSec) || 20) * 1000;
    if (explicitResetAtMs && explicitResetAtMs > now) {
      return { resetAtMs: explicitResetAtMs, resumeAtMs: explicitResetAtMs + bufMs, source: 'error' };
    }
    if (detectedResetMs && detectedResetMs > 0) {
      const rAt = now + detectedResetMs;
      return { resetAtMs: rAt, resumeAtMs: rAt + bufMs, source: 'error' };
    }
    const cal = getCalibratedQuotaView(telemetry);
    const poolObj = (cal.pools || []).find((p) => p.id === poolId) || cal.primaryPool;
    if (poolObj && poolObj.calibrated5h && poolObj.resetAtMs && poolObj.resetAtMs > now) {
      return { resetAtMs: poolObj.resetAtMs, resumeAtMs: poolObj.resetAtMs + bufMs, source: 'official' };
    }
    if (poolObj && poolObj.resetAtMs && poolObj.resetAtMs > now && (poolObj.resetAtMs - now) <= 5.2 * 3600000) {
      return { resetAtMs: poolObj.resetAtMs, resumeAtMs: poolObj.resetAtMs + bufMs, source: 'local-5h' };
    }
    // 无法获知精确重置时间时，采用 5 分钟智能探测续跑
    const probeMs = 5 * 60 * 1000;
    return { resetAtMs: now + probeMs, resumeAtMs: now + probeMs, source: 'probe' };
  }

  function dismissAutoResumeSignature(sig) {
    if (!sig) return;
    if (!Array.isArray(autoResumeStore.dismissed)) autoResumeStore.dismissed = [];
    if (!autoResumeStore.dismissed.includes(sig)) {
      autoResumeStore.dismissed.push(sig);
      if (autoResumeStore.dismissed.length > 30) {
        autoResumeStore.dismissed = autoResumeStore.dismissed.slice(-30);
      }
    }
  }

  function isSignatureDismissed(sig) {
    return Boolean(sig && Array.isArray(autoResumeStore.dismissed) && autoResumeStore.dismissed.includes(sig));
  }

  function ensureAutoResumeTicker() {
    if (autoResumeTicker) return;
    autoResumeTicker = setInterval(() => {
      tickAutoResume();
    }, 1000);
  }

  function stopAutoResumeTicker() {
    if (autoResumeTicker) {
      clearInterval(autoResumeTicker);
      autoResumeTicker = null;
    }
    if (autoResumePostStopTimer) {
      clearTimeout(autoResumePostStopTimer);
      autoResumePostStopTimer = null;
    }
  }

  function armQuotaAutoResume(opts = {}) {
    const now = Date.now();
    const convId = String(opts.convId || extractConversationId() || '').trim();
    if (!convId) {
      if (opts.manual) showToast('请先进入一个具体对话后再预约自动续跑');
      return null;
    }
    const poolId = opts.poolId || getActivePoolIdForResume();
    const modelName = opts.modelName || readNativeModelEffort().modelName || telemetry.modelDisplay || '当前模型';
    let target;
    if (opts.waitMs && Number(opts.waitMs) > 0) {
      const wait = Math.max(5000, Number(opts.waitMs));
      target = { resetAtMs: now + wait, resumeAtMs: now + wait, source: opts.manual ? 'manual' : 'error' };
    } else {
      target = resolveQuotaResetTarget(opts.resetMs || 0, poolId, opts.resetAtMs || 0);
    }
    const task = {
      id: 'ar_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      convId,
      convTitle: opts.convTitle || readConversationTitleById(convId),
      poolId,
      modelName,
      detectedAtMs: now,
      resetAtMs: target.resetAtMs,
      resumeAtMs: target.resumeAtMs,
      resetSource: target.source,
      reason: opts.reason || (opts.manual ? '手动预约额度恢复续跑' : '检测到模型额度耗尽中断'),
      errorSnippet: String(opts.errorSnippet || '').slice(0, 220),
      stepIdx: Number(opts.stepIdx) || 0,
      hasExplicitReset: Boolean(opts.hasExplicitReset || (opts.resetMs && opts.resetMs > 0) || (opts.resetAtMs && opts.resetAtMs > now)),
      isCreditsLow: Boolean(opts.isCreditsLow),
      attempt: 0,
      quotaProbeCount: 0,
      maxRetries: Math.max(1, Number(state.quotaResumeMaxRetries) || 3),
      status: 'ARMED',
      deferReason: '',
      signature: opts.signature || ('manual:' + convId + ':' + now),
      firedAtMs: 0,
      baselineStepIdx: Number(opts.stepIdx) || 0,
      method: '',
      manual: Boolean(opts.manual),
      armedWhileRunning: Boolean(convId === extractConversationId() && isAgentRunningNow()),
    };
    if (!Array.isArray(autoResumeStore.queue)) autoResumeStore.queue = [];
    if (autoResumeStore.task && !opts.manual) {
      if (isConvAlreadyQueued(convId)) return autoResumeStore.task;
      if (autoResumeStore.queue.length < 8) {
        autoResumeStore.queue.push(task);
        saveAutoResumeStore();
        ensureAutoResumeTicker();
        renderAutoResumeBanner();
        renderVial();
        if (panelOpen) renderDock();
        showToast('后台会话「' + task.convTitle + '」因额度中断，已加入续跑队列（共 ' + (1 + autoResumeStore.queue.length) + ' 个）');
      }
      return task;
    }
    // 手动预约时若该 convId 原先在 queue 里则移除防重复
    autoResumeStore.queue = autoResumeStore.queue.filter((t) => t && t.convId !== convId);
    autoResumeStore.task = task;
    saveAutoResumeStore();
    ensureAutoResumeTicker();
    renderAutoResumeBanner();
    renderVial();
    if (panelOpen) renderDock();
    const etaStr = formatExactCountdown(task.resumeAtMs - now) + '（预计 ' + formatResumeClock(task.resumeAtMs) + '）';
    showToast((opts.manual ? '已预约额度恢复自动续跑 · ' : '检测到额度用尽，已自动排期续跑 · ') + etaStr);
    return task;
  }

  function cancelQuotaAutoResume(toastMsg, markDismissed = true, clearAll = false) {
    const prev = autoResumeStore.task;
    if (prev && markDismissed && prev.signature) {
      dismissAutoResumeSignature(prev.signature);
    }
    if (!Array.isArray(autoResumeStore.queue)) autoResumeStore.queue = [];
    if (clearAll) {
      for (const q of autoResumeStore.queue) {
        if (q && markDismissed && q.signature) dismissAutoResumeSignature(q.signature);
      }
      autoResumeStore.queue = [];
      autoResumeStore.task = null;
    } else if (autoResumeStore.queue.length > 0) {
      const nextTask = autoResumeStore.queue.shift();
      // 若上一个任务刚刚成功触发续跑，给下一个排队任务留 12 秒错峰缓冲再切页
      const now = Date.now();
      if (autoResumeLastStartedConvId && prev && prev.convId === autoResumeLastStartedConvId) {
        nextTask.resumeAtMs = Math.max(Number(nextTask.resumeAtMs) || 0, now + 12000);
        nextTask.resetAtMs = Math.max(Number(nextTask.resetAtMs) || 0, nextTask.resumeAtMs);
      }
      autoResumeStore.task = nextTask;
    } else {
      autoResumeStore.task = null;
    }
    autoResumeVerifyRunSeenAt = 0;
    autoResumeVerifyRunDurationMs = 0;
    saveAutoResumeStore();
    renderAutoResumeBanner();
    renderVial();
    if (panelOpen) renderDock();
    if (toastMsg) showToast(toastMsg);
  }

  function snoozeQuotaAutoResume(extraMs) {
    const task = autoResumeStore.task;
    if (!task) return;
    const add = Math.max(60000, Number(extraMs) || 300000);
    const base = Math.max(Date.now(), Number(task.resumeAtMs) || Date.now());
    task.resumeAtMs = base + add;
    task.resetAtMs = task.resumeAtMs;
    task.status = 'ARMED';
    task.deferReason = '';
    saveAutoResumeStore();
    renderAutoResumeBanner();
    renderVial();
    if (panelOpen) renderDock();
    showToast('已延后自动续跑至 ' + formatResumeClock(task.resumeAtMs));
  }

  function onOfficialQuotaUpdated(anchor) {
    const allTasks = [];
    if (autoResumeStore.task) allTasks.push(autoResumeStore.task);
    if (Array.isArray(autoResumeStore.queue)) {
      for (const q of autoResumeStore.queue) if (q) allTasks.push(q);
    }
    if (allTasks.length === 0 || !anchor) return;
    const now = Date.now();
    const bufMs = Math.max(5, Number(state.quotaResumeBufferSec) || 20) * 1000;
    let changed = false;
    let recoveredPct = 0;
    for (const task of allTasks) {
      if (task.status !== 'ARMED' && task.status !== 'DEFERRED') continue;
      const slotGroup = task.poolId === 'claude' ? anchor.claude : anchor.gemini;
      const fiveH = slotGroup && slotGroup.fiveH;
      const weekly = slotGroup && slotGroup.weekly;
      if (!fiveH || !fiveH.syncedAtMs) continue;
      // 若在中断后刷新官方用量发现 5h 额度已恢复（>=5%）且周配额非 0，提前解除等待立即续跑
      const weeklyOk = !weekly || typeof weekly.pct !== 'number' || weekly.pct > 0;
      if (fiveH.syncedAtMs > task.detectedAtMs + 3000 && typeof fiveH.pct === 'number' && fiveH.pct >= 5 && weeklyOk) {
        task.resumeAtMs = now + 2000;
        task.resetSource = 'official';
        recoveredPct = fiveH.pct;
        changed = true;
        continue;
      }
      // 若此前仅靠探测/本地估算，官方用量提供了精确倒计时则自动校准
      if (fiveH.pct === 0 && fiveH.resetAtMs > now && task.resetSource !== 'error' && !task.manual) {
        task.resetAtMs = fiveH.resetAtMs;
        task.resumeAtMs = fiveH.resetAtMs + bufMs;
        task.resetSource = 'official';
        changed = true;
      } else if (weekly && weekly.pct === 0 && weekly.resetAtMs > now && task.resetSource !== 'error' && !task.manual) {
        task.resetAtMs = weekly.resetAtMs;
        task.resumeAtMs = weekly.resetAtMs + bufMs;
        task.resetSource = 'official';
        changed = true;
      }
    }
    if (changed) {
      saveAutoResumeStore();
      renderAutoResumeBanner();
      if (recoveredPct > 0) {
        showToast('官方用量显示额度已恢复（' + recoveredPct + '%），即将自动续跑');
      }
    }
  }

  async function switchToConversationById(convId) {
    const safeId = String(convId || '').trim();
    if (!safeId) return false;
    if (extractConversationId() === safeId) return true;
    try {
      if (typeof navigateToConversation === 'function') {
        navigateToConversation(safeId);
      } else {
        const links = Array.from(document.querySelectorAll('a[href*="/c/' + safeId + '"]'))
          .filter((el) => !el.closest('#' + HOST_ID));
        if (!links[0]) return false;
        links[0].click();
      }
    } catch (_) {
      return false;
    }
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    for (let i = 0; i < 24; i++) {
      await sleep(100);
      if (extractConversationId() === safeId && getComposerInputEl()) {
        await sleep(180);
        return true;
      }
    }
    return extractConversationId() === safeId;
  }

  let lastAutoResumeInsertedPrompt = '';

  function inspectNativeComposerSendButton(ed) {
    const pane = getActiveChatPane();
    const card = (ed && ed.closest && ed.closest('.surface-composer-card')) ||
      (pane && pane.querySelector('.surface-composer-card')) ||
      document.querySelector('.surface-composer-card');
    if (!card) return { card: null, btn: null, isDisabled: false, isPending: false, tooltipReason: '' };
    const isPending = Boolean(card.querySelector('[data-testid="send-button-pending"], [data-testid="send-button-loading"]'));
    const candidates = Array.from(card.querySelectorAll('button, [role="button"]')).filter((b) => {
      if (!b || b.hasAttribute('data-agy-injected') || b.closest('[data-agy-injected]')) return false;
      const cs = getComputedStyle(b);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const tid = String(b.getAttribute('data-testid') || '');
      if (/(?:voice|add-context|model-selector|permissions-selector|cancel|stop|record)/i.test(tid)) return false;
      return true;
    });
    let matched = null;
    for (const b of candidates) {
      const tid = String(b.getAttribute('data-testid') || '');
      const aria = String(b.getAttribute('aria-label') || '');
      const typeAttr = String(b.getAttribute('type') || '');
      if (tid === 'send-button' || tid === 'input-send-button' || typeAttr === 'submit' || /send|submit/i.test(tid) || /send|submit|发送|提交/i.test(aria)) {
        matched = b;
        break;
      }
    }
    if (!matched) return { card, btn: null, isDisabled: false, isPending, tooltipReason: '' };
    const isDisabled = Boolean(matched.disabled || matched.getAttribute('aria-disabled') === 'true');
    const tipId = matched.getAttribute('data-tooltip-id');
    const tipEl = tipId ? document.getElementById(tipId) : document.getElementById('input-send-button-send-tooltip');
    const tooltipReason = tipEl ? String(tipEl.textContent || '').trim().replace(/\\s+/g, ' ') : '';
    return { card, btn: matched, isDisabled, isPending, tooltipReason };
  }

  function findNativeComposerSendButton(ed) {
    const info = inspectNativeComposerSendButton(ed);
    return (info.btn && !info.isDisabled) ? info.btn : null;
  }

  async function triggerSilentNativeQuotaRefresh() {
    const trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trig) return false;
    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    const isVisibleEl = (el) => Boolean(el && !el.closest('#' + HOST_ID) && el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0);
    const findOpenModelMenu = () => {
      const panel = document.querySelector('[data-testid="model-selector-panel"]');
      if (isVisibleEl(panel)) return panel.closest('[role="menu"]') || panel;
      const menus = document.querySelectorAll('[role="menu"]');
      for (let i = 0; i < menus.length; i++) {
        if (isVisibleEl(menus[i])) return menus[i];
      }
      return null;
    };
    const hadOpenMenu = Boolean(findOpenModelMenu());
    document.documentElement.classList.add('agy-silent-menu-pick');
    let clicked = false;
    try {
      if (!hadOpenMenu) {
        trig.click();
        for (let i = 0; i < 8; i++) {
          await sleep(45);
          const btn = document.querySelector('[data-testid="model-selector-header-refresh"]');
          if (isVisibleEl(btn)) break;
        }
      }
      const refreshBtn = document.querySelector('[data-testid="model-selector-header-refresh"]');
      if (refreshBtn && !refreshBtn.disabled) {
        officialQuotaForceRefreshAt = Date.now();
        refreshBtn.click();
        clicked = true;
        await sleep(140);
      }
      return clicked;
    } catch (_) {
      return false;
    } finally {
      if (!hadOpenMenu) {
        effortInternalEscape = true;
        const stillOpen = findOpenModelMenu();
        if (stillOpen) {
          stillOpen.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          await sleep(50);
        }
        if (findOpenModelMenu()) {
          for (const evType of ['pointerdown', 'mousedown', 'mouseup', 'click']) {
            const Ctor = evType === 'pointerdown' && typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
            document.body.dispatchEvent(new Ctor(evType, { bubbles: true, clientX: 250, clientY: 8 }));
          }
          await sleep(30);
        }
        effortInternalEscape = false;
      }
      document.documentElement.classList.remove('agy-silent-menu-pick');
    }
  }

  function normalizePromptCompare(s) {
    return String(s || '').trim().replace(/\\s+/g, ' ');
  }

  function isKnownAutoResumePromptText(text, currentPrompt) {
    const norm = normalizePromptCompare(text);
    if (!norm) return false;
    return Boolean(
      norm === normalizePromptCompare(currentPrompt) ||
      norm === normalizePromptCompare(state.quotaResumePrompt) ||
      norm === normalizePromptCompare(PAYLOAD.defaults.quotaResumePrompt) ||
      (lastAutoResumeInsertedPrompt && norm === normalizePromptCompare(lastAutoResumeInsertedPrompt))
    );
  }

  async function submitComposerPrompt(promptText, opts = {}) {
    const manualTrigger = Boolean(opts && opts.manualTrigger);
    const clean = String(promptText || '').trim();
    if (!clean) return { ok: false, reason: '续跑提示词为空' };
    const ed = getComposerInputEl();
    if (!ed) return { ok: false, reason: '未找到对话输入框' };
    const existing = readComposerDraftText(ed);
    const isOurPrompt = isKnownAutoResumePromptText(existing, clean);

    // 仅当后台自动倒计时（!manualTrigger）且输入框内是用户自己的非续跑草稿时才安全延后；
    // 若输入框内正是上一次遗留的续跑指令，或用户主动点击了「立即继续」，绝不进入 12 秒草稿死循环
    if (existing.length > 0 && !isOurPrompt && !manualTrigger) {
      return { ok: false, deferred: true, reason: '输入框存在未发送草稿，清空后自动续跑' };
    }

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
    let weOwnComposerText = false;
    try {
      if (existing.length === 0 || isOurPrompt) {
        weOwnComposerText = true;
        lastAutoResumeInsertedPrompt = clean;
        const lexTxt = readLexicalStateText(ed);
        const lexAlreadyHasIt = typeof lexTxt === 'string' && normalizePromptCompare(lexTxt) === normalizePromptCompare(clean);
        if (!lexAlreadyHasIt) {
          setComposerTextContent(ed, clean);
        }
      } else {
        // 用户手动点击「立即继续」且输入框内有其自定义/修改后的文本：确保 Lexical 状态非空并直接提交用户文本
        const lexTxt = readLexicalStateText(ed);
        if (typeof lexTxt === 'string' && lexTxt.trim().length === 0) {
          setComposerTextContent(ed, existing);
        }
      }

      // 等待 React / Lexical 状态提交使 [data-testid="send-button"] 解除空输入禁用（最多 360ms）
      let sendInfo = inspectNativeComposerSendButton(ed);
      for (let i = 0; i < 6 && (!sendInfo.btn || sendInfo.isDisabled); i++) {
        await sleep(60);
        sendInfo = inspectNativeComposerSendButton(ed);
      }

      // 若输入框已有文本但官方发送按钮仍被禁用（常见于长时间挂机后前端 hasQuotaOrCredits 缓存未刷新，或服务端配额差几十秒才真正解锁）
      if (sendInfo.btn && sendInfo.isDisabled) {
        const refreshed = await triggerSilentNativeQuotaRefresh();
        const pollLoops = refreshed ? 10 : 3;
        for (let i = 0; i < pollLoops && sendInfo.btn && sendInfo.isDisabled; i++) {
          await sleep(100);
          sendInfo = inspectNativeComposerSendButton(ed);
        }
        if (sendInfo.btn && sendInfo.isDisabled) {
          if (weOwnComposerText) {
            clearComposerTextContent(ed);
          }
          return {
            ok: false,
            quotaStillBlocked: true,
            reason: sendInfo.tooltipReason && isQuotaErrorText(sendInfo.tooltipReason)
              ? sendInfo.tooltipReason
              : '官方发送按钮仍处于配额锁定状态，额度解锁后将自动继续',
          };
        }
      }

      const didActuallySubmit = () => {
        if (isAgentRunningNow()) return true;
        const curInfo = inspectNativeComposerSendButton(ed);
        if (curInfo.isPending) return true;
        return normalizePromptCompare(readComposerDraftText(ed)).length === 0;
      };

      // 优先点击原生 [data-testid="send-button"]（不受用户 Enter / Ctrl+Enter 发送偏好影响），并验真输入框确实已清空或开始运行
      if (sendInfo.btn && !sendInfo.isDisabled) {
        sendInfo.btn.click();
        for (let i = 0; i < 6; i++) {
          await sleep(70);
          if (didActuallySubmit()) {
            lastAutoResumeInsertedPrompt = '';
            return { ok: true, method: 'composer-btn' };
          }
        }
        // 兜底补发完整指针事件序列
        for (const evType of ['pointerdown', 'mousedown', 'mouseup', 'click']) {
          const Ctor = evType === 'pointerdown' && typeof PointerEvent !== 'undefined' ? PointerEvent : MouseEvent;
          sendInfo.btn.dispatchEvent(new Ctor(evType, { bubbles: true, cancelable: true }));
        }
        for (let i = 0; i < 4; i++) {
          await sleep(70);
          if (didActuallySubmit()) {
            lastAutoResumeInsertedPrompt = '';
            return { ok: true, method: 'composer-btn' };
          }
        }
      }

      // 键盘提交兜底（依次尝试 Enter 与 Ctrl/Cmd+Enter，兼容两种发送快捷键设置）
      try { ed.focus(); } catch (_) {}
      ed.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true,
      }));
      for (let i = 0; i < 3; i++) {
        await sleep(70);
        if (didActuallySubmit()) {
          lastAutoResumeInsertedPrompt = '';
          return { ok: true, method: 'composer-enter' };
        }
      }
      const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || '');
      ed.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        ctrlKey: !isMac,
        metaKey: isMac,
        bubbles: true,
        cancelable: true,
      }));
      for (let i = 0; i < 4; i++) {
        await sleep(70);
        if (didActuallySubmit()) {
          lastAutoResumeInsertedPrompt = '';
          return { ok: true, method: 'composer-mod-enter' };
        }
      }

      if (weOwnComposerText && !manualTrigger) {
        clearComposerTextContent(ed);
      }
      return { ok: false, reason: '未能触发输入框发送，稍后自动重试' };
    } catch (err) {
      if (weOwnComposerText && !manualTrigger) {
        try { clearComposerTextContent(ed); } catch (_) {}
      }
      return { ok: false, reason: '自动发送失败：' + (err && err.message ? err.message : '未知错误') };
    }
  }

  function notifyAutoResumeEvent(title, body, kind) {
    if (state.attentionSound) {
      playAttentionChime(kind === 'failed' ? 'waiting' : 'completed');
    }
    if (state.attentionNotify && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification(title, { body, silent: true, tag: 'agy-auto-resume-' + kind });
        n.onclick = () => {
          try { n.close(); } catch (_) {}
          if (hasNativeBridge()) callNativeBridge('wake-window', {}).catch(() => {});
          try { window.focus(); } catch (_) {}
        };
      } catch (_) {}
    }
  }

  async function executeQuotaAutoResume(manualTrigger) {
    const task = autoResumeStore.task;
    if (!task || autoResumeExecuting) return false;
    autoResumeExecuting = true;
    try {
      const curCid = extractConversationId();
      // 若当前所在会话是我们刚刚自动续跑启动的会话，且下一个任务是另一个排队会话，允许平滑切过去继续拉起其余中断任务
      const runningOurJustResumed = Boolean(
        autoResumeLastStartedConvId &&
        curCid === autoResumeLastStartedConvId &&
        task.convId &&
        task.convId !== curCid &&
        (Date.now() - autoResumeLastStartedAt) < 120000
      );
      // 安全护栏 1：若有任务正在执行（且不是刚由本引擎拉起的上一排队任务），先延后 10 秒再试，绝不打断进行中的任务
      if (isAgentRunningNow() && !runningOurJustResumed) {
        task.status = 'DEFERRED';
        task.deferReason = '当前有任务运行中，完成后自动续跑';
        task.resumeAtMs = Date.now() + 10000;
        saveAutoResumeStore();
        renderAutoResumeBanner();
        return false;
      }

      // 安全护栏 2：检查是否在中断的原对话中
      if (task.convId && curCid !== task.convId) {
        const edCur = getComposerInputEl();
        const curDraft = edCur ? readComposerDraftText(edCur) : '';
        if (curDraft.length > 0 && !isKnownAutoResumePromptText(curDraft, state.quotaResumePrompt) && !manualTrigger) {
          task.status = 'DEFERRED';
          task.deferReason = '当前输入框有草稿，暂缓切回原对话';
          task.resumeAtMs = Date.now() + 15000;
          saveAutoResumeStore();
          renderAutoResumeBanner();
          return false;
        }
        if (state.quotaResumeAutoSwitch || manualTrigger) {
          const switched = await switchToConversationById(task.convId);
          if (!switched) {
            task.status = 'DEFERRED';
            task.deferReason = '未能在侧栏定位原对话，请手动切回「' + (task.convTitle || task.convId.slice(0, 8)) + '」';
            task.resumeAtMs = Date.now() + 30000;
            saveAutoResumeStore();
            renderAutoResumeBanner();
            notifyAutoResumeEvent('配额已恢复 · 请切回原对话', task.deferReason, 'waiting');
            return false;
          }
        } else {
          task.status = 'DEFERRED';
          task.deferReason = '配额已恢复，请切回「' + (task.convTitle || task.convId.slice(0, 8)) + '」后自动续跑';
          task.resumeAtMs = Date.now() + 15000;
          saveAutoResumeStore();
          renderAutoResumeBanner();
          notifyAutoResumeEvent('配额已恢复 · 等待切回对话', task.deferReason, 'waiting');
          return false;
        }
      }

      task.status = 'RESUMING';
      task.deferReason = '';
      saveAutoResumeStore();
      renderAutoResumeBanner();

      // 优先策略 1：若错误卡片自带原生 Retry / 重试 按钮，直接点击无额外消息污染
      let res = null;
      const retryBtn = findNativeRetryButton();
      if (retryBtn) {
        retryBtn.click();
        res = { ok: true, method: 'native-retry' };
      } else {
        // 策略 2：向输入框写入续跑提示词并自动提交（透传 manualTrigger 避免误判续跑词为草稿导致 12s 死循环）
        const promptText = state.quotaResumePrompt || PAYLOAD.defaults.quotaResumePrompt;
        res = await submitComposerPrompt(promptText, { manualTrigger: Boolean(manualTrigger) });
      }

      if (res && res.deferred) {
        task.status = 'DEFERRED';
        task.deferReason = res.reason || '等待输入框空闲';
        task.resumeAtMs = Date.now() + 12000;
        saveAutoResumeStore();
        renderAutoResumeBanner();
        return false;
      }

      if (res && res.quotaStillBlocked) {
        const nowBlocked = Date.now();
        const bufMs = Math.max(5, Number(state.quotaResumeBufferSec) || 20) * 1000;
        const cal = getCalibratedQuotaView(telemetry);
        const poolObj = (cal.pools || []).find((p) => p.id === task.poolId) || cal.primaryPool;
        const officialResetAt = (poolObj && poolObj.calibrated5h && poolObj.remainingPct === 0 && poolObj.resetAtMs > nowBlocked + 15000)
          ? (poolObj.resetAtMs + bufMs)
          : 0;
        const probeCount = (Number(task.quotaProbeCount) || 0) + (manualTrigger ? 0 : 1);
        task.quotaProbeCount = probeCount;
        const nextWaitMs = manualTrigger ? 60000 : Math.min(900000, 60000 * Math.max(1, probeCount));
        task.status = 'ARMED';
        task.resetSource = officialResetAt > 0 ? 'official' : task.resetSource;
        task.resumeAtMs = officialResetAt > 0 ? officialResetAt : (nowBlocked + nextWaitMs);
        task.resetAtMs = task.resumeAtMs;
        task.deferReason = res.reason || '官方发送按钮仍处于配额锁定状态，额度解锁后将自动继续';
        saveAutoResumeStore();
        renderAutoResumeBanner();
        renderVial();
        if (panelOpen) renderDock();
        if (manualTrigger) {
          showToast('官方额度尚未解锁（发送按钮仍禁用），已刷新配额并将继续自动等待');
        }
        return false;
      }

      if (!res || !res.ok) {
        task.attempt = (Number(task.attempt) || 0) + 1;
        if (task.attempt >= (Number(task.maxRetries) || 3)) {
          task.status = 'FAILED';
          task.deferReason = (res && res.reason) || '自动续跑失败，请手动继续';
          saveAutoResumeStore();
          renderAutoResumeBanner();
          notifyAutoResumeEvent('自动续跑失败', task.deferReason, 'failed');
        } else {
          task.status = 'DEFERRED';
          task.deferReason = ((res && res.reason) || '续跑重试中') + '（15s 后重试）';
          task.resumeAtMs = Date.now() + 15000;
          saveAutoResumeStore();
          renderAutoResumeBanner();
        }
        return false;
      }

      // 触发成功，进入 20s 验真阶段（并主动安排 2.5s / 6.5s 快速拉取本地会话库以第一时间捕捉新 429 或成功步骤）
      task.status = 'VERIFYING';
      task.attempt = (Number(task.attempt) || 0) + 1;
      task.firedAtMs = Date.now();
      task.baselineStepTs = (telemetry && telemetry.convId === task.convId) ? (Number(telemetry.lastStepTs) || 0) : 0;
      const curQiForTask = (telemetry && Array.isArray(telemetry.quotaInterrupts))
        ? telemetry.quotaInterrupts.find((q) => q && q.convId === task.convId)
        : (telemetry && telemetry.convId === task.convId ? telemetry.quotaInterrupt : null);
      task.baselineStepIdx = curQiForTask ? (Number(curQiForTask.stepIdx) || 0) : (Number(task.stepIdx) || 0);
      task.method = res.method || 'composer';
      autoResumeVerifyRunSeenAt = 0;
      autoResumeVerifyRunDurationMs = 0;
      saveAutoResumeStore();
      renderAutoResumeBanner();
      renderVial();
      if (panelOpen) renderDock();
      setTimeout(() => { refreshRemoteTelemetry(true); }, 2500);
      setTimeout(() => { refreshRemoteTelemetry(true); }, 6500);
      showToast(res.method === 'native-retry' ? '额度已恢复 · 已自动点击原生重试' : '额度已恢复 · 已自动发送续跑指令');
      return true;
    } finally {
      autoResumeExecuting = false;
    }
  }

  function checkAndArmQuotaInterruption() {
    if (!state.quotaAutoResume) return;
    const cid = extractConversationId();
    const curRunning = isAgentRunningNow();
    const curApproval = detectApprovalCardNow();
    const now = Date.now();

    // 信号 1：跨会话本地数据库（conversations/<id>.db step_type=17）与 transcript.jsonl 尾部配额中断（支持前台与后台多会话）
    const interruptList = [];
    const seenConvIds = new Set();
    if (telemetry && Array.isArray(telemetry.quotaInterrupts)) {
      for (const item of telemetry.quotaInterrupts) {
        if (item && item.convId && !seenConvIds.has(item.convId)) {
          seenConvIds.add(item.convId);
          interruptList.push(item);
        }
      }
    }
    if (telemetry && telemetry.convId && telemetry.quotaInterrupt && !seenConvIds.has(telemetry.convId)) {
      seenConvIds.add(telemetry.convId);
      interruptList.push(Object.assign({ convId: telemetry.convId }, telemetry.quotaInterrupt));
    }

    for (const qi of interruptList) {
      const targetCid = String(qi.convId || '').trim();
      if (!targetCid || !qi.signature) continue;
      if (isConvAlreadyQueued(targetCid) || isSignatureDismissed(qi.signature)) continue;
      // 当前正在前台活跃运行/等待审批的会话不重复挂起
      if (targetCid === cid && (curRunning || curApproval)) continue;
      const evTs = Number(qi.ts) || 0;
      const isFresh =
        (qi.resetAtMs && qi.resetAtMs > now) ||
        (evTs > 0 && (now - evTs) < 45 * 60 * 1000) ||
        (evTs >= autoResumePageMountedAt - 5000);
      if (isFresh && (now - evTs) < 6 * 3600000) {
        armQuotaAutoResume({
          convId: targetCid,
          convTitle: readConversationTitleById(targetCid),
          poolId: qi.pool || getActivePoolIdForResume(),
          modelName: qi.model ? qi.model : (targetCid === cid ? (readNativeModelEffort().modelName || telemetry.modelDisplay) : '当前模型'),
          resetMs: qi.resetMs || 0,
          resetAtMs: qi.resetAtMs || 0,
          hasExplicitReset: Boolean(qi.hasExplicitReset || (qi.resetMs && qi.resetMs > 0)),
          isCreditsLow: Boolean(qi.isCreditsLow),
          stepIdx: Number(qi.stepIdx) || 0,
          reason: qi.source === 'conv-db' ? '会话记录检测到配额耗尽中断' : '日志检测到模型配额耗尽',
          errorSnippet: qi.errorSnippet || '',
          signature: qi.signature,
          manual: false,
        });
      }
    }

    // 信号 2：活动对话视口内可见的非正文配额耗尽错误卡片 / Retry / Add credits 提示
    if (!cid || curRunning || curApproval || isConvAlreadyQueued(cid)) return;
    const domHit = detectDomQuotaBanner();
    if (domHit && domHit.signature && !isSignatureDismissed(domHit.signature)) {
      armQuotaAutoResume({
        convId: cid,
        convTitle: readConversationTitleById(cid),
        poolId: getActivePoolIdForResume(),
        modelName: readNativeModelEffort().modelName || telemetry.modelDisplay,
        resetMs: domHit.resetMs || 0,
        hasExplicitReset: (Number(domHit.resetMs) || 0) > 0,
        isCreditsLow: /credits?\\s+balance\\s+is\\s+too\\s+low|insufficient/i.test(domHit.text || ''),
        reason: '界面检测到模型配额耗尽提示',
        errorSnippet: domHit.text || '',
        signature: domHit.signature,
        manual: false,
      });
    }
  }

  function tickAutoResume() {
    const now = Date.now();
    const running = isAgentRunningNow();

    // 检测「运行中 → 停止」边沿：立即延迟 850ms 拉取一次本地会话库与日志（即使窗口在后台），第一时间捕捉刚写入的配额中断
    if (autoResumeLastRunning && !running && state.quotaAutoResume) {
      if (autoResumePostStopTimer) clearTimeout(autoResumePostStopTimer);
      autoResumePostStopTimer = setTimeout(() => {
        autoResumePostStopTimer = null;
        refreshRemoteTelemetry(true);
        tickAutoResume();
      }, 850);
    }
    autoResumeLastRunning = running;

    // 无论当前是否已有排队任务，都持续检查后台会话是否新出现配额中断并入队
    if (state.quotaAutoResume) {
      checkAndArmQuotaInterruption();
    }

    const task = autoResumeStore.task;
    if (!task) {
      renderAutoResumeBanner();
      return;
    }

    const curCid = extractConversationId();

    // 若在等待期间用户自己在原对话手动发起了任务，自动解除排队避免重复发送
    if (running && curCid && Array.isArray(autoResumeStore.queue) && autoResumeStore.queue.length > 0) {
      const beforeLen = autoResumeStore.queue.length;
      autoResumeStore.queue = autoResumeStore.queue.filter((q) => {
        if (q && q.convId === curCid) {
          if (q.signature) dismissAutoResumeSignature(q.signature);
          return false;
        }
        return true;
      });
      if (autoResumeStore.queue.length !== beforeLen) {
        saveAutoResumeStore();
        renderAutoResumeBanner();
      }
    }
    if ((task.status === 'ARMED' || task.status === 'DEFERRED') && curCid === task.convId) {
      if (!running && task.armedWhileRunning) {
        task.armedWhileRunning = false;
      } else if (running && !task.armedWhileRunning) {
        cancelQuotaAutoResume('检测到你已手动继续该对话，已自动取消排队续跑', true);
        return;
      }
    }

    // 验真阶段：确认任务确实跑起来了且没有秒吃新的 429
    if (task.status === 'VERIFYING') {
      const elapsed = now - (Number(task.firedAtMs) || now);
      if (running) {
        if (!autoResumeVerifyRunSeenAt) autoResumeVerifyRunSeenAt = now;
        autoResumeVerifyRunDurationMs = Math.max(autoResumeVerifyRunDurationMs, now - autoResumeVerifyRunSeenAt);
      }
      const sameConvTel = telemetry && telemetry.convId === task.convId;
      const qiFromList = (telemetry && Array.isArray(telemetry.quotaInterrupts))
        ? telemetry.quotaInterrupts.find((q) => q && q.convId === task.convId)
        : null;
      const qi = qiFromList || (sameConvTel ? telemetry.quotaInterrupt : null);
      const freshLogErr = Boolean(
        qi && (
          (Number(qi.ts) || 0) >= (Number(task.firedAtMs) || 0) - 2000 ||
          ((Number(qi.stepIdx) || 0) > 0 && (Number(qi.stepIdx) || 0) > (Number(task.baselineStepIdx) || 0))
        )
      );
      const domHit = curCid === task.convId ? detectDomQuotaBanner() : null;
      const newStepOk = Boolean(
        sameConvTel &&
        !qi &&
        (Number(telemetry.lastStepTs) || 0) > Math.max(Number(task.baselineStepTs) || 0, (Number(task.firedAtMs) || 0) - 1000)
      );

      // 情形 A：持续运行 >= 3.5s，或日志/会话库已确认落盘新一轮成功回复，或短暂运行 >= 1.5s 后正常结束且无配额报错 -> 续跑成功
      if (
        (running && autoResumeVerifyRunDurationMs >= 3500) ||
        newStepOk ||
        (!running && autoResumeVerifyRunDurationMs >= 1500 && elapsed >= 3500 && !freshLogErr && !domHit)
      ) {
        const title = task.convTitle || '中断任务';
        autoResumeLastStartedConvId = task.convId;
        autoResumeLastStartedAt = now;
        const remainCount = Array.isArray(autoResumeStore.queue) ? autoResumeStore.queue.length : 0;
        const msg = remainCount > 0
          ? ('额度已恢复 · 已续跑「' + title + '」，12s 后自动继续下一排队任务')
          : ('额度已恢复 · 已成功自动续跑「' + title + '」');
        cancelQuotaAutoResume(msg, true, false);
        notifyAutoResumeEvent('Antigravity 已自动续跑任务', '模型额度恢复后已继续执行「' + title + '」', 'completed');
        return;
      }

      // 情形 B：超过 4.5s 仍停机且出现新的配额错误（或 18s 无启动信号）-> 智能长周期探测 / 退避重排或宣告超限
      if (elapsed >= 4500 && !running) {
        if (freshLogErr || domHit || elapsed >= 18000) {
          const freshResetMs = (freshLogErr && qi.resetMs) ? qi.resetMs : (domHit ? domHit.resetMs : 0);
          const bufMs = Math.max(5, Number(state.quotaResumeBufferSec) || 20) * 1000;
          const isStillQuotaErr = Boolean(freshLogErr || domHit);

          // 情形 B1：明确是配额耗尽但错误文案不含倒计时（如 Your AI credits balance is too low / INSUFFICIENT_G1_CREDITS_BALANCE）
          // 启用最长 6 小时的长周期渐进探测（5m -> 10m -> 15m -> 20m -> 30m...），绝不在 12 分钟就提前放弃导致挂机失败
          if (isStillQuotaErr && freshResetMs <= 0) {
            const probeCount = (Number(task.quotaProbeCount) || 0) + 1;
            const waitedTotalMs = now - (Number(task.detectedAtMs) || now);
            if (waitedTotalMs < 6 * 3600000 && probeCount <= 14) {
              const probeSchedule = [300000, 600000, 900000, 1200000, 1800000];
              const nextWaitMs = probeSchedule[Math.min(probeSchedule.length - 1, Math.max(0, probeCount - 1))];
              // 若官方用量锚点提供了明确未到期的重置时刻，优先直接等到官方重置时刻
              const cal = getCalibratedQuotaView(telemetry);
              const poolObj = (cal.pools || []).find((p) => p.id === task.poolId) || cal.primaryPool;
              const officialResetAt = (poolObj && poolObj.calibrated5h && poolObj.remainingPct === 0 && poolObj.resetAtMs > now + 30000)
                ? (poolObj.resetAtMs + bufMs)
                : 0;
              task.quotaProbeCount = probeCount;
              task.status = 'ARMED';
              task.resetSource = officialResetAt > 0 ? 'official' : 'probe';
              task.resumeAtMs = officialResetAt > 0 ? officialResetAt : (now + nextWaitMs);
              task.resetAtMs = task.resumeAtMs;
              task.deferReason = officialResetAt > 0
                ? '额度尚未恢复 · 已按官方重置时间重排'
                : ('额度尚未恢复 · 第 ' + probeCount + ' 次长周期探测（最长等待 6h）');
              if (freshLogErr && qi.stepIdx) task.baselineStepIdx = Number(qi.stepIdx) || task.baselineStepIdx;
              autoResumeVerifyRunSeenAt = 0;
              autoResumeVerifyRunDurationMs = 0;
              saveAutoResumeStore();
              renderAutoResumeBanner();
              renderVial();
              if (panelOpen) renderDock();
              return;
            }
          }

          // 情形 B2：错误带有明确倒计时 或 无启动信号（非配额原因），严格遵循 maxRetries
          if (task.attempt < (Number(task.maxRetries) || 3)) {
            const backoffArr = [120000, 300000, 600000];
            const backoffMs = backoffArr[Math.min(backoffArr.length - 1, Math.max(0, task.attempt - 1))];
            task.status = 'ARMED';
            task.resetSource = freshResetMs > 0 ? 'error' : task.resetSource;
            task.deferReason = isStillQuotaErr ? '额度尚未完全恢复，已按退避策略重排' : '未检测到启动信号，稍后重试';
            task.resumeAtMs = freshResetMs > 0 ? (now + freshResetMs + bufMs) : (now + backoffMs);
            task.resetAtMs = task.resumeAtMs;
            if (freshLogErr && qi.stepIdx) task.baselineStepIdx = Number(qi.stepIdx) || task.baselineStepIdx;
            autoResumeVerifyRunSeenAt = 0;
            autoResumeVerifyRunDurationMs = 0;
            saveAutoResumeStore();
            renderAutoResumeBanner();
            renderVial();
            if (panelOpen) renderDock();
            return;
          } else {
            task.status = 'FAILED';
            task.deferReason = isStillQuotaErr
              ? '连续等待超时仍提示额度不足，请检查 5h / 周配额或手动重试'
              : ('已达最大自动重试次数（' + task.attempt + ' 次），请检查会话状态或手动重试');
            autoResumeVerifyRunSeenAt = 0;
            autoResumeVerifyRunDurationMs = 0;
            saveAutoResumeStore();
            renderAutoResumeBanner();
            renderVial();
            if (panelOpen) renderDock();
            notifyAutoResumeEvent('自动续跑已停止', task.deferReason, 'failed');
            return;
          }
        }
      }
      renderAutoResumeBanner();
      return;
    }

    // 倒计时到达 → 执行续跑
    if ((task.status === 'ARMED' || task.status === 'DEFERRED') && now >= (Number(task.resumeAtMs) || 0)) {
      executeQuotaAutoResume(false);
      return;
    }

    // 轻量原地刷新倒计时文本
    updateAutoResumeCountdownInPlace();
  }

  function updateAutoResumeCountdownInPlace() {
    const task = autoResumeStore.task;
    if (task && typeof autoResumeBanner !== 'undefined' && autoResumeBanner.classList.contains('open')) {
      const cdEl = autoResumeBanner.querySelector('[data-ar-countdown]');
      if (cdEl && (task.status === 'ARMED' || task.status === 'DEFERRED')) {
        const rem = Math.max(0, (Number(task.resumeAtMs) || 0) - Date.now());
        cdEl.textContent = formatExactCountdown(rem);
      }
    }
    const curMatch = findAutoResumeTaskForConv(extractConversationId());
    if (curMatch && curMatch.task && (curMatch.task.status === 'ARMED' || curMatch.task.status === 'DEFERRED')) {
      const inlineHost = document.querySelector('[data-agy-injected="ar-inline-notice"]');
      const inlineCd = inlineHost && inlineHost.shadowRoot ? inlineHost.shadowRoot.querySelector('[data-ar-inline-countdown]') : null;
      if (inlineCd) {
        const rem = Math.max(0, (Number(curMatch.task.resumeAtMs) || 0) - Date.now());
        inlineCd.textContent = formatExactCountdown(rem);
      }
    }
    if (task && vialCardOpen && vialTab === 'quota') {
      const vCd = vialCard.querySelector('[data-vial-ar-countdown]');
      if (vCd && (task.status === 'ARMED' || task.status === 'DEFERRED')) {
        const rem = Math.max(0, (Number(task.resumeAtMs) || 0) - Date.now());
        vCd.textContent = formatExactCountdown(rem);
      }
    }
  }

  function findAutoResumeTaskForConv(convId) {
    const cid = String(convId || '').trim();
    if (!cid) return null;
    if (autoResumeStore.task && autoResumeStore.task.convId === cid) {
      return { task: autoResumeStore.task, queueIndex: 0 };
    }
    if (Array.isArray(autoResumeStore.queue)) {
      for (let i = 0; i < autoResumeStore.queue.length; i++) {
        const q = autoResumeStore.queue[i];
        if (q && q.convId === cid) return { task: q, queueIndex: i + 1 };
      }
    }
    return null;
  }

  function cancelQuotaAutoResumeForConv(convId) {
    const cid = String(convId || '').trim();
    if (!cid) return;
    if (autoResumeStore.task && autoResumeStore.task.convId === cid) {
      cancelQuotaAutoResume('已取消本会话的自动续跑', true, false);
      return;
    }
    if (Array.isArray(autoResumeStore.queue)) {
      const idx = autoResumeStore.queue.findIndex((q) => q && q.convId === cid);
      if (idx >= 0) {
        const removed = autoResumeStore.queue.splice(idx, 1)[0];
        if (removed && removed.signature) dismissAutoResumeSignature(removed.signature);
        saveAutoResumeStore();
        renderAutoResumeBanner();
        renderVial();
        if (panelOpen) renderDock();
        showToast('已取消本会话的自动续跑');
      }
    }
  }

  function snoozeQuotaAutoResumeForConv(convId, extraMs) {
    const match = findAutoResumeTaskForConv(convId);
    if (!match || !match.task) return;
    if (match.queueIndex === 0) {
      snoozeQuotaAutoResume(extraMs);
      return;
    }
    const add = Math.max(60000, Number(extraMs) || 300000);
    const base = Math.max(Date.now(), Number(match.task.resumeAtMs) || Date.now());
    match.task.resumeAtMs = base + add;
    match.task.resetAtMs = match.task.resumeAtMs;
    match.task.status = 'ARMED';
    match.task.deferReason = '';
    saveAutoResumeStore();
    renderAutoResumeBanner();
    renderVial();
    if (panelOpen) renderDock();
    showToast('已延后本会话自动续跑至 ' + formatResumeClock(match.task.resumeAtMs));
  }

  function triggerQuotaAutoResumeForConv(convId) {
    const match = findAutoResumeTaskForConv(convId);
    if (!match || !match.task) return;
    if (match.queueIndex > 0 && Array.isArray(autoResumeStore.queue)) {
      const idx = match.queueIndex - 1;
      const promoted = autoResumeStore.queue.splice(idx, 1)[0];
      if (promoted) {
        if (autoResumeStore.task) autoResumeStore.queue.unshift(autoResumeStore.task);
        autoResumeStore.task = promoted;
        saveAutoResumeStore();
      }
    }
    executeQuotaAutoResume(true);
  }

  function isInlineNoticeLightMode() {
    if (state.theme && state.theme !== 'native' && PAYLOAD.themes[state.theme]) {
      return PAYLOAD.themes[state.theme].mode === 'light';
    }
    const cl = document.documentElement.classList;
    return cl.contains('light') && !cl.contains('dark');
  }

  const AR_INLINE_SHADOW_CSS = [
    ':host { display: block; width: 100%; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }',
    '.ar-inline { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; border-radius: 14px; border: 1px solid rgba(245,158,11,0.34); background: linear-gradient(135deg, rgba(245,158,11,0.12), rgba(20,24,34,0.78)); color: rgba(244,247,252,0.95); box-shadow: 0 6px 20px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.08); box-sizing: border-box; overflow: hidden; }',
    '.ar-inline::before { content: ""; position: absolute; left: 0; top: 8px; bottom: 8px; width: 3px; border-radius: 999px; background: #F59E0B; }',
    '.ar-inline.deferred { border-color: rgba(96,165,250,0.38); background: linear-gradient(135deg, rgba(96,165,250,0.12), rgba(20,24,34,0.78)); }',
    '.ar-inline.deferred::before { background: #60A5FA; }',
    '.ar-inline.resuming { border-color: rgba(52,211,153,0.42); background: linear-gradient(135deg, rgba(52,211,153,0.13), rgba(20,24,34,0.78)); }',
    '.ar-inline.resuming::before { background: #34D399; }',
    '.ar-inline.failed { border-color: rgba(244,63,94,0.42); background: linear-gradient(135deg, rgba(244,63,94,0.13), rgba(20,24,34,0.78)); }',
    '.ar-inline.failed::before { background: #F43F5E; }',
    '.ar-inline.light { background: linear-gradient(135deg, rgba(245,158,11,0.10), rgba(255,252,246,0.94)); color: #1E2430; border-color: rgba(217,119,6,0.34); box-shadow: 0 4px 14px rgba(15,23,42,0.06), inset 0 1px 0 rgba(255,255,255,0.9); }',
    '.ar-inline.light.deferred { background: linear-gradient(135deg, rgba(59,130,246,0.09), rgba(248,251,255,0.95)); border-color: rgba(37,99,235,0.32); }',
    '.ar-inline.light.resuming { background: linear-gradient(135deg, rgba(16,185,129,0.09), rgba(245,254,250,0.95)); border-color: rgba(5,150,105,0.34); }',
    '.ar-inline.light.failed { background: linear-gradient(135deg, rgba(244,63,94,0.09), rgba(255,247,248,0.95)); border-color: rgba(225,29,72,0.34); }',
    '.ar-left { display: flex; align-items: flex-start; gap: 10px; min-width: 0; flex: 1; padding-left: 4px; }',
    '.ar-dot { width: 8px; height: 8px; border-radius: 999px; margin-top: 5px; flex: 0 0 auto; background: #F59E0B; box-shadow: 0 0 8px rgba(245,158,11,0.72); animation: arPulse 2s ease-in-out infinite; }',
    '.ar-inline.deferred .ar-dot { background: #60A5FA; box-shadow: 0 0 8px rgba(96,165,250,0.72); }',
    '.ar-inline.resuming .ar-dot { background: #34D399; box-shadow: 0 0 8px rgba(52,211,153,0.78); }',
    '.ar-inline.failed .ar-dot { background: #F43F5E; box-shadow: 0 0 8px rgba(244,63,94,0.72); animation: none; }',
    '@keyframes arPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.86); } }',
    '.ar-body { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }',
    '.ar-head { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 12.5px; line-height: 1.35; font-weight: 600; }',
    '.ar-title { display: inline-flex; align-items: center; gap: 5px; }',
    '.ar-title svg { flex: 0 0 auto; opacity: 0.9; }',
    '.ar-cd { font-family: ui-monospace, "Cascadia Code", Consolas, monospace; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 700; padding: 1px 7px; border-radius: 999px; color: #FBBF24; background: rgba(245,158,11,0.16); border: 1px solid rgba(245,158,11,0.28); }',
    '.ar-inline.light .ar-cd { color: #B45309; background: rgba(245,158,11,0.14); border-color: rgba(217,119,6,0.28); }',
    '.ar-inline.deferred .ar-cd { color: #60A5FA; background: rgba(96,165,250,0.15); border-color: rgba(96,165,250,0.28); }',
    '.ar-inline.light.deferred .ar-cd { color: #1D4ED8; background: rgba(59,130,246,0.12); border-color: rgba(37,99,235,0.25); }',
    '.ar-meta { font-size: 11px; font-weight: 500; opacity: 0.72; }',
    '.ar-pill { font-size: 10.5px; font-weight: 600; padding: 1px 6px; border-radius: 999px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); }',
    '.ar-inline.light .ar-pill { background: rgba(15,23,42,0.06); border-color: rgba(15,23,42,0.10); }',
    '.ar-sub { font-size: 11.5px; line-height: 1.4; opacity: 0.76; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.ar-actions { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }',
    '.ar-btn { appearance: none; display: inline-flex; align-items: center; gap: 4px; height: 27px; padding: 0 10px; border-radius: 8px; font-size: 11.5px; font-weight: 600; cursor: pointer; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.06); color: inherit; transition: background 140ms ease, border-color 140ms ease, transform 120ms ease; white-space: nowrap; }',
    '.ar-btn:hover { background: rgba(255,255,255,0.13); border-color: rgba(255,255,255,0.24); }',
    '.ar-btn:active { transform: scale(0.97); }',
    '.ar-inline.light .ar-btn { border-color: rgba(15,23,42,0.14); background: rgba(15,23,42,0.04); }',
    '.ar-inline.light .ar-btn:hover { background: rgba(15,23,42,0.09); border-color: rgba(15,23,42,0.24); }',
    '.ar-btn.primary { background: rgba(245,158,11,0.20); border-color: rgba(245,158,11,0.44); color: #FDE68A; }',
    '.ar-btn.primary:hover { background: rgba(245,158,11,0.30); border-color: rgba(245,158,11,0.62); }',
    '.ar-inline.light .ar-btn.primary { background: rgba(245,158,11,0.16); border-color: rgba(217,119,6,0.44); color: #92400E; }',
    '.ar-inline.light .ar-btn.primary:hover { background: rgba(245,158,11,0.26); }',
    '.ar-btn.cancel:hover { background: rgba(244,63,94,0.18); border-color: rgba(244,63,94,0.45); color: #FDA4AF; }',
    '.ar-inline.light .ar-btn.cancel:hover { background: rgba(244,63,94,0.12); border-color: rgba(225,29,72,0.42); color: #BE123C; }',
    '@media (max-width: 640px) { .ar-inline { flex-direction: column; align-items: stretch; } .ar-actions { justify-content: flex-end; } }',
  ].join('\\n');

  function removeAutoResumeInlineNotice() {
    const existing = document.querySelectorAll('[data-agy-injected="ar-inline-notice"]');
    if (existing.length > 0) {
      isUpdatingInjected = true;
      try {
        existing.forEach((el) => el.remove());
      } finally {
        isUpdatingInjected = false;
      }
    }
    autoResumeLastInlineSig = '';
  }

  function renderAutoResumeInlineNotice() {
    const curCid = extractConversationId();
    const match = findAutoResumeTaskForConv(curCid);
    if (!match || !match.task) {
      removeAutoResumeInlineNotice();
      return false;
    }
    const card = document.querySelector('.surface-composer-card');
    const surfaceComposer = card && (card.closest('.surface-composer') || card.parentElement);
    const inputBox = surfaceComposer && surfaceComposer.parentElement;
    if (!surfaceComposer || !inputBox) {
      return false;
    }

    const task = match.task;
    const isLight = isInlineNoticeLightMode();
    const remMs = Math.max(0, (Number(task.resumeAtMs) || 0) - Date.now());
    const srcMap = { error: '官方报错倒计时', official: '官方用量对齐', 'local-5h': '5h 滚动窗推算', probe: '6h 智能探测', manual: '手动预约' };
    const srcTag = srcMap[task.resetSource] || '自动排期';
    const totalCount = (autoResumeStore.task ? 1 : 0) + (Array.isArray(autoResumeStore.queue) ? autoResumeStore.queue.length : 0);
    const otherQueued = Math.max(0, totalCount - 1);

    const statusMap = {
      ARMED: {
        cls: 'armed',
        title: match.queueIndex > 0
          ? ('额度已用尽 · 已加入自动续跑队列（第 ' + (match.queueIndex + 1) + ' 位）')
          : '额度已用尽 · 将自动继续当前任务',
      },
      DEFERRED: { cls: 'deferred', title: '等待安全时机 · 将自动继续当前任务' },
      RESUMING: { cls: 'resuming', title: '额度已恢复 · 正在自动继续当前任务...' },
      VERIFYING: { cls: 'resuming', title: '已触发续跑 · 正在确认模型恢复响应' },
      FAILED: { cls: 'failed', title: '自动续跑已停止' },
    };
    const stInfo = statusMap[task.status] || statusMap.ARMED;

    let hostEl = inputBox.querySelector('[data-agy-injected="ar-inline-notice"]');
    if (!hostEl) {
      isUpdatingInjected = true;
      try {
        // 清理其他容器里的旧节点
        document.querySelectorAll('[data-agy-injected="ar-inline-notice"]').forEach((el) => el.remove());
        hostEl = document.createElement('div');
        hostEl.setAttribute('data-agy-injected', 'ar-inline-notice');
        hostEl.setAttribute('data-agy-no-i18n', '1');
        hostEl.style.cssText = 'display:block;width:100%;margin:0 0 8px 0;';
        const sr = hostEl.attachShadow({ mode: 'open' });
        const stEl = document.createElement('style');
        stEl.textContent = AR_INLINE_SHADOW_CSS;
        const wrapEl = document.createElement('div');
        wrapEl.setAttribute('data-ar-inline-wrap', '1');
        sr.appendChild(stEl);
        sr.appendChild(wrapEl);
        sr.addEventListener('click', (e) => {
          const btn = e.target && e.target.closest ? e.target.closest('[data-ar-inline-act]') : null;
          if (!btn) return;
          e.preventDefault();
          e.stopPropagation();
          const act = btn.getAttribute('data-ar-inline-act');
          const targetCid = btn.getAttribute('data-ar-conv') || extractConversationId();
          if (act === 'now') {
            triggerQuotaAutoResumeForConv(targetCid);
          } else if (act === 'snooze') {
            snoozeQuotaAutoResumeForConv(targetCid, 5 * 60 * 1000);
          } else if (act === 'cancel') {
            cancelQuotaAutoResumeForConv(targetCid);
          }
        });
        surfaceComposer.insertAdjacentElement('beforebegin', hostEl);
      } finally {
        isUpdatingInjected = false;
      }
      autoResumeLastInlineSig = '';
    }

    const sig = [
      task.id,
      task.convId,
      task.status,
      task.attempt,
      task.quotaProbeCount || 0,
      task.resumeAtMs,
      task.deferReason || '',
      srcTag,
      match.queueIndex,
      otherQueued,
      isLight ? 'L' : 'D',
    ].join('|');

    if (sig === autoResumeLastInlineSig) {
      updateAutoResumeCountdownInPlace();
      return true;
    }
    autoResumeLastInlineSig = sig;

    const wrap = hostEl.shadowRoot && hostEl.shadowRoot.querySelector('[data-ar-inline-wrap]');
    if (!wrap) return false;

    const etaHtml = (task.status === 'ARMED' || task.status === 'DEFERRED')
      ? ('<strong class="ar-cd" data-ar-inline-countdown="1">' + formatExactCountdown(remMs) + '</strong><span class="ar-meta">预计 ' + escHtml(formatResumeClock(task.resumeAtMs)) + '</span>')
      : (task.status === 'FAILED'
          ? ''
          : ('<span class="ar-meta">第 ' + (task.attempt || 1) + '/' + (task.maxRetries || 3) + ' 次</span>'));
    const otherPillHtml = otherQueued > 0 ? ('<span class="ar-pill">另有 ' + otherQueued + ' 个会话排队</span>') : '';

    const subParts = [escHtml(task.modelName || '当前模型') + ' · ' + escHtml(srcTag)];
    if (task.deferReason) {
      subParts.push(escHtml(task.deferReason));
    } else if (task.status === 'ARMED') {
      subParts.push('额度恢复后将自动续跑，无需操作；也可随时点击右侧取消');
    } else if (task.status === 'VERIFYING') {
      subParts.push('已自动发送续跑请求，正在验证模型开始输出...');
    }

    const convAttr = escHtml(task.convId);
    const nowLabel = task.status === 'FAILED' ? '重试一次' : '立即继续';
    const cancelLabel = task.status === 'FAILED' ? '关闭' : '取消自动续跑';

    wrap.innerHTML =
      '<div class="ar-inline ' + stInfo.cls + (isLight ? ' light' : '') + '" role="status" aria-live="polite">' +
        '<div class="ar-left">' +
          '<span class="ar-dot"></span>' +
          '<div class="ar-body">' +
            '<div class="ar-head">' +
              '<span class="ar-title">' + uiIcon('clock', 13) + '<span>' + stInfo.title + '</span></span>' +
              etaHtml +
              otherPillHtml +
            '</div>' +
            '<div class="ar-sub" title="' + escHtml(task.errorSnippet || '') + '">' + subParts.join(' · ') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ar-actions">' +
          (task.status !== 'RESUMING' && task.status !== 'VERIFYING'
            ? '<button type="button" class="ar-btn primary" data-ar-inline-act="now" data-ar-conv="' + convAttr + '" title="不等待倒计时，立即尝试继续本会话任务">' + uiIcon('play', 11) + '<span>' + nowLabel + '</span></button>'
            : '') +
          (task.status === 'ARMED' || task.status === 'DEFERRED'
            ? '<button type="button" class="ar-btn" data-ar-inline-act="snooze" data-ar-conv="' + convAttr + '" title="将本会话自动续跑延后 5 分钟">+5m</button>'
            : '') +
          '<button type="button" class="ar-btn cancel" data-ar-inline-act="cancel" data-ar-conv="' + convAttr + '" title="取消本会话的自动续跑">' + cancelLabel + '</button>' +
        '</div>' +
      '</div>';
    return true;
  }

  function renderAutoResumeBanner() {
    if (typeof autoResumeBanner === 'undefined') return;
    // 优先在当前中断会话内部（输入框正上方）呈现 Claude Code 风格内联提示卡片；
    // 若当前会话已显示内联卡片，则自动收起顶部悬浮横幅，避免视觉重复；切到其他会话时顶部横幅自动浮现提醒。
    const inlineShown = renderAutoResumeInlineNotice();
    const task = autoResumeStore.task;
    if (!task || inlineShown) {
      if (autoResumeLastBannerSig !== '') {
        autoResumeLastBannerSig = '';
        autoResumeBanner.classList.remove('open');
        autoResumeBanner.innerHTML = '';
      }
      return;
    }
    const remMs = Math.max(0, (Number(task.resumeAtMs) || 0) - Date.now());
    const curCid = extractConversationId();
    const otherConv = Boolean(task.convId && curCid && curCid !== task.convId);
    const srcMap = { error: '官方报错倒计时', official: '官方用量对齐', 'local-5h': '5h 滚动窗推算', probe: '6h 智能探测', manual: '手动预约' };
    const srcTag = srcMap[task.resetSource] || '自动排期';
    const statusMap = {
      ARMED: { cls: 'armed', label: '等待额度恢复自动续跑' },
      DEFERRED: { cls: 'deferred', label: '等待安全时机续跑' },
      RESUMING: { cls: 'resuming', label: '正在自动续跑...' },
      VERIFYING: { cls: 'resuming', label: '已触发续跑 · 验真中' },
      FAILED: { cls: 'failed', label: '自动续跑未成功' },
    };
    const stInfo = statusMap[task.status] || statusMap.ARMED;
    const extraQueueCount = Array.isArray(autoResumeStore.queue) ? autoResumeStore.queue.length : 0;
    const sig = task.id + '|' + task.status + '|' + task.attempt + '|' + (task.quotaProbeCount || 0) + '|' + task.resumeAtMs + '|' + (task.deferReason || '') + '|' + (otherConv ? '1' : '0') + '|' + srcTag + '|' + extraQueueCount + '|' + state.hudPlacement;
    if (sig === autoResumeLastBannerSig) {
      updateAutoResumeCountdownInPlace();
      return;
    }
    autoResumeLastBannerSig = sig;
    const etaHtml = (task.status === 'ARMED' || task.status === 'DEFERRED')
      ? ('<strong class="ar-cd" data-ar-countdown="1">' + formatExactCountdown(remMs) + '</strong><span class="ar-eta">预计 ' + escHtml(formatResumeClock(task.resumeAtMs)) + '</span>')
      : ('<span class="ar-eta">第 ' + (task.attempt || 1) + '/' + (task.maxRetries || 3) + ' 次</span>');
    const queueBadgeHtml = extraQueueCount > 0 ? ('<span class="ar-eta">+' + extraQueueCount + ' 排队</span>') : '';
    const subParts = [escHtml(task.modelName || '模型') + ' · ' + escHtml(srcTag)];
    if (otherConv) subParts.push('目标会话：' + escHtml(task.convTitle || task.convId.slice(0, 8)));
    if (task.deferReason) subParts.push(escHtml(task.deferReason));
    autoResumeBanner.className = 'ar-banner open ' + stInfo.cls + (state.hudPlacement === 'below-topbar' ? ' below-hud' : '');
    autoResumeBanner.innerHTML =
      '<div class="ar-main">' +
        '<span class="ar-dot"></span>' +
        '<div class="ar-info">' +
          '<div class="ar-head">' +
            '<span class="ar-title">' + uiIcon('clock', 12) + '<span>' + stInfo.label + '</span></span>' +
            etaHtml +
            queueBadgeHtml +
          '</div>' +
          '<div class="ar-sub">' + subParts.join(' · ') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ar-actions">' +
        (otherConv
          ? '<button type="button" class="ar-btn" data-ar-act="goto" title="跳转到等待续跑的会话">查看会话</button>'
          : '') +
        (task.status !== 'RESUMING' && task.status !== 'VERIFYING'
          ? '<button type="button" class="ar-btn primary" data-ar-act="now" title="立即尝试续跑当前中断任务">' + uiIcon('play', 11) + '<span>立即续跑</span></button>'
          : '') +
        (task.status === 'ARMED' || task.status === 'DEFERRED'
          ? '<button type="button" class="ar-btn" data-ar-act="snooze" title="延后 5 分钟再自动续跑">+5m</button>'
          : '') +
        '<button type="button" class="ar-btn" data-ar-act="cancel" title="取消本次自动续跑预约">取消</button>' +
      '</div>';
  }

  // ---------------- F1 / F3 全能命令面板（Alt+K · 指令 / ? 跨会话检索 / > Prompt 模板库） ----------------
  const PINYIN_INITIALS = {
    '切':'q','换':'h','主':'z','题':'t','黑':'h','银':'y','丝':'s','绸':'c','暖':'n','纸':'z','莫':'m','兰':'l','迪':'d',
    '墨':'m','玉':'y','暗':'a','霜':'s','瓷':'c','极':'j','简':'j','苹':'p','果':'g','液':'y','态':'t','玻':'b','璃':'l',
    '绯':'f','撞':'z','色':'s','恢':'h','复':'f','原':'y','生':'s','默':'m','认':'r','视':'s','觉':'j','居':'j','中':'z',
    '全':'q','息':'x','遥':'y','测':'c','配':'p','额':'e','占':'z','用':'y','透':'t','导':'d','出':'c','对':'d','话':'h',
    '改':'g','动':'d','审':'s','查':'c','快':'k','照':'z','回':'h','退':'t','跨':'k','会':'h','搜':'s','索':'s','检':'j',
    '模':'m','板':'b','库':'k','历':'l','史':'s','压':'y','缩':'s','上':'s','下':'x','文':'w','后':'h','台':'t','提':'t',
    '醒':'x','折':'z','叠':'d','展':'z','开':'k','思':'s','考':'k','工':'g','具':'j','步':'b','骤':'z','制':'z','最':'z',
    '条':'t','代':'d','码':'m','块':'k','跳':'t','转':'z','一':'y','问':'w','清':'q','理':'l','缓':'h','存':'c','命':'m',
    '令':'l','热':'r','更':'g','新':'x','瞬':'s','隐':'y','窗':'c','口':'k','推':'t','强':'q','度':'d','光':'g','学':'x',
    '效':'x','英':'y','汉':'h','化':'h','设':'s','置':'z','面':'m','交':'j','接':'j','摘':'z','要':'y','精':'j','完':'w',
    '整':'z','脱':'t','敏':'m','安':'a','分':'f','支':'z',
  };

  function toPinyinInitials(str) {
    let out = '';
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (PINYIN_INITIALS[ch]) out += PINYIN_INITIALS[ch];
      else if (/[a-zA-Z0-9]/.test(ch)) out += ch.toLowerCase();
    }
    return out;
  }

  function fuzzyScoreText(haystack, query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return 1;
    const h = String(haystack || '').toLowerCase();
    const idx = h.indexOf(q);
    if (idx === 0) return 100;
    if (idx > 0) return 75 - Math.min(30, idx);
    let qi = 0;
    let gapPenalty = 0;
    let lastMatch = -1;
    for (let i = 0; i < h.length && qi < q.length; i++) {
      if (h[i] === q[qi]) {
        if (lastMatch >= 0 && i - lastMatch > 1) gapPenalty += Math.min(4, i - lastMatch - 1);
        lastMatch = i;
        qi++;
      }
    }
    return qi === q.length ? Math.max(10, 50 - gapPenalty) : 0;
  }

  function getAllCommands() {
    const cmds = [];
    for (const id of PAYLOAD.themeOrder) {
      const th = PAYLOAD.themes[id];
      cmds.push({
        id: 'theme:' + id,
        group: '视觉主题',
        icon: 'palette',
        title: '切换主题 · ' + th.name,
        sub: th.subtitle,
        kbd: th.shortcut,
        keywords: 'theme zhuti ' + id + ' ' + th.name + ' ' + th.subtitle,
      });
    }
    cmds.push({
      id: 'theme:native',
      group: '视觉主题',
      icon: 'reset',
      title: '恢复官方原生默认样式',
      sub: '关闭主题配色并还原官方默认外观',
      kbd: 'Alt+0',
      keywords: 'native yuansheng reset theme',
    });
    cmds.push(
      { id: 'open-context', group: '分析与效率', icon: 'layers', title: '/context 上下文占用透视', sub: '四维构成比例 + Top 5 吞噬源排行', kbd: '', keywords: 'context breakdown zhanyong toushi token' },
      { id: 'open-export', group: '分析与效率', icon: 'download', title: '/export 导出对话与交接摘要', sub: '精简 / 完整 / 新会话 Handoff（默认隐私脱敏）', kbd: '', keywords: 'export markdown handoff daochu jiaojie' },
      { id: 'open-git', group: '分析与效率', icon: 'gitBranch', title: 'Git 改动审查与安全快照抽屉', sub: '查看未提交 Diff、创建零污染悬空快照与回退', kbd: '', keywords: 'git diff status snapshot rewind kuaizhao huitui' },
      { id: 'toggle-session-tree', group: '分析与效率', icon: 'layers', title: '切换左侧栏多级父子会话树视图', sub: '当前：' + (state.sidebarTreeMode === 'tree' ? '多级会话树（含 Subagent）' : '原生列表'), kbd: '', keywords: 'tree subagent session sidebar huihuashu zihuihua' },
      { id: 'mode-search', group: '分析与效率', icon: 'search', title: '跨会话全文检索 (? )', sub: '按关键词秒搜历史对话提问、回复与文件', kbd: '?', keywords: 'search find sousuo jiansuo huihua' },
      { id: 'mode-prompts', group: '分析与效率', icon: 'bookmark', title: 'Prompt 历史与快捷模板库 (> )', sub: '管理置顶模板、动态变量并一键写入输入框', kbd: '>', keywords: 'prompt template vault moban lishi' },
      { id: 'quick-compact', group: '分析与效率', icon: 'compact', title: '一键填入 /compact 压缩上下文', sub: '快速唤醒斜杠菜单选中压缩上下文', kbd: '', keywords: 'compact yasuo shangxiawen' },
      { id: 'open-telemetry', group: '分析与效率', icon: 'gauge', title: '打开全息遥测与 5h / 7d 配额卡', sub: '查看液位试管、缓存命中与冒险日志', kbd: 'Alt+⇧+Q', keywords: 'telemetry quota vial yaoce peie' },
      { id: 'toggle-thinking', group: '键盘流微操', icon: 'foldAll', title: '一键折叠 / 展开全部思考块与工具步骤', sub: '仅作用于当前活动对话视口（最多 80 节点）', kbd: '', keywords: 'fold collapse expand thinking sikao zhedie zhankai' },
      { id: 'copy-last-reply', group: '键盘流微操', icon: 'copy', title: '复制最后一条 AI 回复', sub: '从当前活动对话提取末条助手回复纯文本', kbd: '', keywords: 'copy reply last assistant fuzhi huifu' },
      { id: 'copy-last-code', group: '键盘流微操', icon: 'codeFold', title: '复制最后一个代码块', sub: '直接复制当前活动对话最末一个代码块内容', kbd: '', keywords: 'copy code block last fuzhi daima' },
      { id: 'jump-prev-prompt', group: '键盘流微操', icon: 'arrowUp', title: '跳转到上一条用户提问', sub: '在当前活动对话内向上定位上一轮提问', kbd: 'Alt+[', keywords: 'prev jump prompt shangyitiao tiwen tiaozhuan' },
      { id: 'jump-next-prompt', group: '键盘流微操', icon: 'arrowDown', title: '跳转到下一条用户提问', sub: '在当前活动对话内向下定位下一轮提问', kbd: 'Alt+]', keywords: 'next jump prompt xiayitiao tiwen tiaozhuan' },
      { id: 'toggle-center', group: '界面与系统', icon: 'alignCenter', title: '切换正文视觉居中 / 原生居中', sub: '当前：' + (state.contentAlign === 'viewport' ? '视觉绝对居中' : '原生区域居中'), kbd: '', keywords: 'center align juzhong paiban' },
      { id: 'toggle-attention', group: '界面与系统', icon: 'bell', title: '切换后台完成 / 待审批智能提醒', sub: '当前：' + (state.attentionEnabled ? '已开启（前台零打扰）' : '已关闭'), kbd: '', keywords: 'attention notify bell sound tixing houtai' },
      { id: 'toggle-auto-resume', group: '分析与效率', icon: 'clock', title: '切换额度耗尽后自动续跑', sub: '当前：' + (state.quotaAutoResume ? '已开启（额度恢复自动继续中断任务）' : '已关闭'), kbd: '', keywords: 'quota resume auto continue xupao edu peie huifu' },
      { id: 'arm-auto-resume', group: '分析与效率', icon: 'play', title: '手动预约当前对话额度恢复续跑', sub: '按当前 5h 重置倒计时（或 5m 探测）排队等待自动继续', kbd: '', keywords: 'quota resume arm schedule yuyue xupao jixu' },
      { id: 'cancel-auto-resume', group: '分析与效率', icon: 'reset', title: '取消当前排期的自动续跑任务', sub: (autoResumeStore && autoResumeStore.task) ? ('当前排队：预计 ' + formatResumeClock(autoResumeStore.task.resumeAtMs)) : '当前无排队中的自动续跑任务', kbd: '', keywords: 'quota resume cancel quxiao xupao' },
      { id: 'toggle-lang', group: '界面与系统', icon: 'globe', title: '切换中文汉化 / 英文原版界面', sub: '当前：' + (state.langZh ? '简体中文' : '原生英文'), kbd: 'Alt+⇧+L', keywords: 'lang zh en hanhua zhongwen yingwen' },
      { id: 'cycle-optical', group: '界面与系统', icon: 'sparkles', title: '切换光学动效档位（沉浸 / 柔光 / 关闭）', sub: '当前：' + state.optical, kbd: 'Alt+⇧+O', keywords: 'optical aurora dongxiao guangxue' },
      { id: 'open-effort', group: '界面与系统', icon: 'sliders', title: '调整模型推理强度滑条', sub: '快捷切换低 / 中 / 高 / 极高推理档位', kbd: 'Alt+⇧+E', keywords: 'effort reasoning tuili qiangdu' },
      { id: 'open-panel', group: '界面与系统', icon: 'sliders', title: '打开外观与设置控制面板', sub: '主题、阅读排版、后台提醒与热更新设置', kbd: 'Alt+⇧+T', keywords: 'panel settings shezhi mianban' },
      { id: 'clean-scratch', group: '界面与系统', icon: 'clean', title: '清理本地临时 scratch 缓存', sub: '仅清理临时脚本，不触碰真实对话记录', kbd: '', keywords: 'clean scratch cache qingli huancun' },
      { id: 'check-update', group: '界面与系统', icon: 'download', title: '检查套件热更新（GitHub Releases）', sub: 'SHA256 校验免重启平滑更新', kbd: '', keywords: 'update release gengxin regengxin' },
      { id: 'boss-hide', group: '界面与系统', icon: 'command', title: '立即瞬隐窗口到后台', sub: '不销毁进程、保留对话与草稿', kbd: String(state.bossKey || 'Alt+Shift+H').replace(/\\bShift\\b/gi, '⇧'), keywords: 'hide boss shunyin chuangkou' }
    );
    return cmds;
  }

  function getFilteredCommands(query) {
    const all = getAllCommands();
    const q = String(query || '').trim();
    if (!q) return all;
    const scored = [];
    for (const c of all) {
      const target = c.title + ' ' + c.sub + ' ' + c.keywords + ' ' + toPinyinInitials(c.title + ' ' + c.sub);
      const sc = fuzzyScoreText(target, q);
      if (sc > 0) scored.push({ sc, c });
    }
    scored.sort((a, b) => b.sc - a.sc);
    return scored.map((x) => x.c);
  }

  function getFilteredPromptItems(query) {
    const q = String(query || '').trim().toLowerCase();
    const matchFn = (it) => {
      if (!q) return true;
      const hay = ((it.title || '') + ' ' + (it.text || '') + ' ' + (Array.isArray(it.tags) ? it.tags.join(' ') : '')).toLowerCase();
      return hay.includes(q);
    };
    const pinnedAndTemplates = [];
    for (const t of (cmdpVault.templates || [])) {
      if (matchFn(t)) pinnedAndTemplates.push(Object.assign({ _bucket: 'templates' }, t));
    }
    for (const h of (cmdpVault.history || [])) {
      if (h && h.pinned && matchFn(h)) pinnedAndTemplates.push(Object.assign({ _bucket: 'history' }, h));
    }
    const recentHistory = [];
    for (const h of (cmdpVault.history || [])) {
      if (h && !h.pinned && matchFn(h)) recentHistory.push(Object.assign({ _bucket: 'history' }, h));
    }
    return { pinnedAndTemplates, recentHistory, flat: [...pinnedAndTemplates, ...recentHistory] };
  }

  async function runGlobalSearch(q) {
    const seq = ++cmdpSearchSeq;
    if (!hasNativeBridge()) {
      cmdpSearchHits = [];
      cmdpSearchMeta = { indexedSessions: 0, tookMs: 0, query: q };
      cmdpSearchLoading = false;
      renderCommandPaletteList();
      return;
    }
    cmdpSearchLoading = true;
    renderCommandPaletteList();
    const res = await callNativeBridge('search-transcripts', { query: q, limit: 25 });
    if (seq !== cmdpSearchSeq) return;
    cmdpSearchLoading = false;
    if (res && res.ok) {
      cmdpSearchHits = Array.isArray(res.hits) ? res.hits : [];
      cmdpSearchMeta = {
        indexedSessions: Number(res.indexedSessions) || 0,
        tookMs: Number(res.tookMs) || 0,
        query: q,
      };
    } else {
      cmdpSearchHits = [];
      cmdpSearchMeta = { indexedSessions: 0, tookMs: 0, query: q, error: (res && res.error) || '搜索失败' };
    }
    cmdpActiveIdx = 0;
    renderCommandPaletteList();
  }

  function scheduleGlobalSearch(q) {
    if (cmdpSearchTimer) clearTimeout(cmdpSearchTimer);
    cmdpSearchTimer = setTimeout(() => {
      cmdpSearchTimer = null;
      runGlobalSearch(q);
    }, 160);
  }

  async function loadPromptVault() {
    if (!hasNativeBridge()) {
      cmdpVault = { history: [], templates: [] };
      cmdpVaultLoading = false;
      renderCommandPaletteList();
      return;
    }
    cmdpVaultLoading = true;
    renderCommandPaletteList();
    const res = await callNativeBridge('prompts-crud', { op: 'list' });
    cmdpVaultLoading = false;
    if (res && res.ok) {
      cmdpVault = {
        history: Array.isArray(res.history) ? res.history : [],
        templates: Array.isArray(res.templates) ? res.templates : [],
      };
    }
    cmdpActiveIdx = 0;
    renderCommandPaletteList();
  }

  function highlightEscapedSnippet(snippet, matchStart, matchEnd) {
    const raw = String(snippet || '');
    const s = Math.max(0, Math.min(raw.length, Number(matchStart) || 0));
    const e = Math.max(s, Math.min(raw.length, Number(matchEnd) || 0));
    if (e <= s) return escHtml(raw);
    return escHtml(raw.slice(0, s)) + '<mark class="cmdp-mark">' + escHtml(raw.slice(s, e)) + '</mark>' + escHtml(raw.slice(e));
  }

  function formatShortTime(isoStr) {
    if (!isoStr) return '';
    const ts = Date.parse(isoStr);
    if (!Number.isFinite(ts)) return '';
    const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (diffMin < 1) return '刚刚';
    if (diffMin < 60) return diffMin + 'm 前';
    const diffH = Math.round(diffMin / 60);
    if (diffH < 24) return diffH + 'h 前';
    const d = new Date(ts);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  function syncCmdpActiveDom() {
    const items = cmdpBackdrop.querySelectorAll('[data-cmdp-row]');
    if (items.length === 0) return;
    cmdpActiveIdx = Math.max(0, Math.min(items.length - 1, cmdpActiveIdx));
    items.forEach((el, idx) => {
      const isAct = idx === cmdpActiveIdx;
      el.classList.toggle('active', isAct);
      if (isAct) {
        try { el.scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
    });
  }

  function renderCommandPaletteList() {
    const listEl = cmdpBackdrop.querySelector('#agy-cmdp-list');
    const footStat = cmdpBackdrop.querySelector('#agy-cmdp-stat');
    if (!listEl) return;

    if (cmdpMode === 'commands') {
      const items = getFilteredCommands(cmdpQuery);
      if (footStat) footStat.textContent = '共 ' + items.length + ' 条可用指令';
      if (items.length === 0) {
        listEl.innerHTML = '<div class="cmdp-empty">未匹配到指令 · 试试输入 <code>? 关键词</code> 搜索历史会话，或 <code>&gt; </code> 打开 Prompt 模板库</div>';
        return;
      }
      cmdpActiveIdx = Math.max(0, Math.min(items.length - 1, cmdpActiveIdx));
      let lastGroup = '';
      const htmlParts = [];
      items.forEach((c, idx) => {
        if (c.group !== lastGroup) {
          lastGroup = c.group;
          htmlParts.push('<div class="cmdp-sec-label"><span>' + escHtml(c.group) + '</span></div>');
        }
        htmlParts.push(
          '<button type="button" class="cmdp-item' + (idx === cmdpActiveIdx ? ' active' : '') + '" data-cmdp-row="' + idx + '" data-cmd-id="' + escHtml(c.id) + '">' +
            '<span class="cmdp-item-l">' +
              '<span class="cmdp-item-ico">' + uiIcon(c.icon, 13) + '</span>' +
              '<span class="cmdp-item-txt">' +
                '<span class="cmdp-item-title">' + escHtml(c.title) + '</span>' +
                '<span class="cmdp-item-sub">' + escHtml(c.sub) + '</span>' +
              '</span>' +
            '</span>' +
            (c.kbd ? ('<span class="kbd">' + escHtml(c.kbd) + '</span>') : '') +
          '</button>'
        );
      });
      listEl.innerHTML = htmlParts.join('');
      return;
    }

    if (cmdpMode === 'search') {
      if (footStat) {
        footStat.textContent = cmdpSearchLoading
          ? '正在增量检索本地会话...'
          : ('已索引 ' + (cmdpSearchMeta.indexedSessions || 0) + ' 个会话 · ' + (cmdpSearchMeta.tookMs || 0) + 'ms');
      }
      if (cmdpSearchLoading && cmdpSearchHits.length === 0) {
        listEl.innerHTML = '<div class="cmdp-empty">正在增量检索本地会话轨迹...</div>';
        return;
      }
      if (cmdpSearchMeta.error) {
        listEl.innerHTML = '<div class="cmdp-empty">' + escHtml(cmdpSearchMeta.error) + '</div>';
        return;
      }
      if (cmdpSearchHits.length === 0) {
        listEl.innerHTML = '<div class="cmdp-empty">' + (cmdpQuery.trim() ? '未找到匹配的历史会话记录' : '暂无已索引的历史会话') + '</div>';
        return;
      }
      const typeLabelMap = { prompt: '提问', response: '回复', file: '文件', recent: '近期', content: '内容' };
      cmdpActiveIdx = Math.max(0, Math.min(cmdpSearchHits.length - 1, cmdpActiveIdx));
      listEl.innerHTML = cmdpSearchHits.map((h, idx) => {
        const expanded = cmdpExpandedHitId === h.convId;
        const snipHtml = highlightEscapedSnippet(h.snippet, h.matchStart, h.matchEnd);
        const typeLbl = typeLabelMap[h.matchType] || '命中';
        return (
          '<div class="cmdp-hit-card' + (idx === cmdpActiveIdx ? ' active' : '') + '" data-cmdp-row="' + idx + '" data-hit-conv="' + escHtml(h.convId) + '">' +
            '<div class="cmdp-hit-head">' +
              '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escHtml(h.title || h.convId) + '</span>' +
              '<span class="cmdp-hit-meta">' +
                (h.workspace ? ('<span class="pill-badge">' + escHtml(h.workspace) + '</span>') : '') +
                '<span>' + escHtml(typeLbl) + '</span>' +
                '<span>' + escHtml(formatShortTime(h.updatedAt)) + '</span>' +
              '</span>' +
            '</div>' +
            '<div class="cmdp-hit-snip">' + snipHtml + '</div>' +
            (expanded
              ? ('<div class="cmdp-hit-detail">' +
                  '<div style="color:var(--d-muted);font-family:ui-monospace,Consolas,monospace;font-size:10px;">ID: ' + escHtml(h.convId) + ' · 提问轮次: ' + (h.promptCount || 0) + '</div>' +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                    '<button type="button" class="pv-btn active" data-hit-act="open" data-hit-conv="' + escHtml(h.convId) + '">' + uiIcon('external', 11) + '<span>打开此会话</span></button>' +
                    '<button type="button" class="mini-act-btn" data-hit-act="feed" data-hit-conv="' + escHtml(h.convId) + '" data-hit-title="' + escHtml(h.title || h.convId) + '">' + uiIcon('layers', 11) + '<span>分屏预览</span></button>' +
                    '<button type="button" class="mini-act-btn" data-hit-act="copy" data-hit-idx="' + idx + '">' + uiIcon('copy', 11) + '<span>复制摘要</span></button>' +
                    '<button type="button" class="mini-act-btn" data-hit-act="export" data-hit-conv="' + escHtml(h.convId) + '">' + uiIcon('download', 11) + '<span>导出此会话</span></button>' +
                  '</div>' +
                '</div>')
              : '') +
          '</div>'
        );
      }).join('');
      return;
    }

    // prompts mode
    const filtered = getFilteredPromptItems(cmdpQuery);
    if (footStat) {
      footStat.textContent = '模板 ' + (cmdpVault.templates || []).length + ' · 历史 ' + (cmdpVault.history || []).length;
    }
    const parts = [];
    parts.push(
      '<div class="cmdp-sec-label">' +
        '<span>点击一键写入输入框（支持 {{date}} / {{clipboard}}）</span>' +
        '<button type="button" class="mini-act-btn" data-prompt-act="toggle-form">' + uiIcon('plus', 11) + '<span>' + (cmdpPromptFormOpen ? '收起表单' : '新建模板') + '</span></button>' +
      '</div>'
    );
    if (cmdpPromptFormOpen) {
      parts.push(
        '<div class="cmdp-prompt-form">' +
          '<input type="text" class="font-input" id="agy-prompt-title" placeholder="模板标题（例如：代码审查清单）" />' +
          '<textarea class="cmdp-textarea" id="agy-prompt-body" placeholder="输入模板正文，支持 {{date}} 与 {{clipboard}} 动态变量..."></textarea>' +
          '<div style="display:flex;justify-content:flex-end;gap:6px;">' +
            '<button type="button" class="mini-act-btn" data-prompt-act="cancel-form">取消</button>' +
            '<button type="button" class="pv-btn active" data-prompt-act="save-form">保存模板</button>' +
          '</div>' +
        '</div>'
      );
    }
    if (cmdpVaultLoading && filtered.flat.length === 0) {
      parts.push('<div class="cmdp-empty">正在加载本地 Prompt 模板库...</div>');
      listEl.innerHTML = parts.join('');
      return;
    }
    if (filtered.flat.length === 0) {
      parts.push('<div class="cmdp-empty">暂无匹配的 Prompt 模板或历史记录 · 发送 12 字以上提问会自动收录历史</div>');
      listEl.innerHTML = parts.join('');
      return;
    }
    cmdpActiveIdx = Math.max(0, Math.min(filtered.flat.length - 1, cmdpActiveIdx));
    let flatIdx = 0;
    const renderPromptGroup = (label, arr) => {
      if (arr.length === 0) return;
      parts.push('<div class="cmdp-sec-label"><span>' + escHtml(label) + '</span><span>' + arr.length + '</span></div>');
      for (const it of arr) {
        const idx = flatIdx++;
        const title = it.title || String(it.text || '').replace(/[\\r\\n]+/g, ' ').slice(0, 42);
        const sub = String(it.text || '').replace(/[\\r\\n]+/g, ' ').slice(0, 96);
        parts.push(
          '<div class="cmdp-item' + (idx === cmdpActiveIdx ? ' active' : '') + '" data-cmdp-row="' + idx + '" data-prompt-use="' + escHtml(it.id) + '" data-prompt-bucket="' + escHtml(it._bucket) + '">' +
            '<span class="cmdp-item-l">' +
              '<span class="cmdp-item-ico">' + uiIcon(it._bucket === 'templates' ? 'bookmark' : 'history', 13) + '</span>' +
              '<span class="cmdp-item-txt">' +
                '<span class="cmdp-item-title">' + (it.pinned ? (uiIcon('pin', 11) + ' ') : '') + escHtml(title) + '</span>' +
                '<span class="cmdp-item-sub">' + escHtml(sub) + '</span>' +
              '</span>' +
            '</span>' +
            '<span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">' +
              '<button type="button" class="icon-btn" data-prompt-act="pin" data-prompt-id="' + escHtml(it.id) + '" data-prompt-bucket="' + escHtml(it._bucket) + '" title="' + (it.pinned ? '取消置顶' : '置顶') + '">' + uiIcon('pin', 12) + '</button>' +
              '<button type="button" class="icon-btn" data-prompt-act="del" data-prompt-id="' + escHtml(it.id) + '" data-prompt-bucket="' + escHtml(it._bucket) + '" title="删除">' + uiIcon('trash', 12) + '</button>' +
            '</span>' +
          '</div>'
        );
      }
    };
    renderPromptGroup('置顶与快捷模板', filtered.pinnedAndTemplates);
    renderPromptGroup('近期历史 Prompt', filtered.recentHistory);
    listEl.innerHTML = parts.join('');
  }

  function renderCommandPaletteShell() {
    cmdpBackdrop.className = 'cmdp-backdrop' + (cmdpOpen ? ' open' : '');
    if (!cmdpOpen) return;
    const prefix = cmdpMode === 'search' ? '? ' : (cmdpMode === 'prompts' ? '> ' : '');
    const ph = cmdpMode === 'search'
      ? '输入关键词跨会话秒搜（空格多词 AND 匹配）...'
      : (cmdpMode === 'prompts'
          ? '筛选 Prompt 模板与历史记录（点击直接填入输入框）...'
          : '搜索指令、主题、中文或拼音首字母（输入 ? 搜会话，> 开模板库）...');

    cmdpBackdrop.innerHTML =
      '<div class="cmdp-modal">' +
        '<div class="cmdp-modes">' +
          '<div class="cmdp-mode-tabs">' +
            '<button type="button" class="cmdp-mode-tab' + (cmdpMode === 'commands' ? ' active' : '') + '" data-cmdp-mode="commands">' + uiIcon('command', 11) + '<span>指令</span></button>' +
            '<button type="button" class="cmdp-mode-tab' + (cmdpMode === 'search' ? ' active' : '') + '" data-cmdp-mode="search">' + uiIcon('search', 11) + '<span>? 跨会话检索</span></button>' +
            '<button type="button" class="cmdp-mode-tab' + (cmdpMode === 'prompts' ? ' active' : '') + '" data-cmdp-mode="prompts">' + uiIcon('bookmark', 11) + '<span>&gt; Prompt 库</span></button>' +
          '</div>' +
          '<span class="kbd">Alt+K</span>' +
        '</div>' +
        '<div class="cmdp-input-row">' +
          uiIcon(cmdpMode === 'prompts' ? 'bookmark' : 'search', 15) +
          '<input type="text" class="cmdp-input" id="agy-cmdp-input" value="' + escHtml(prefix + cmdpQuery) + '" placeholder="' + escHtml(ph) + '" autocomplete="off" spellcheck="false" />' +
          '<button type="button" class="icon-btn" data-cmdp-close="1" title="关闭 (Esc)">×</button>' +
        '</div>' +
        '<div class="cmdp-list" id="agy-cmdp-list"></div>' +
        '<div class="cmdp-foot">' +
          '<span>↑↓ 选择 · Enter 执行 · ? 搜会话 · &gt; 模板库 · Esc 关闭</span>' +
          '<span id="agy-cmdp-stat"></span>' +
        '</div>' +
      '</div>';

    renderCommandPaletteList();
    const inp = cmdpBackdrop.querySelector('#agy-cmdp-input');
    if (inp) {
      inp.focus();
      const len = inp.value.length;
      try { inp.setSelectionRange(len, len); } catch (_) {}
    }
  }

  function closeFloatingOverlays(except) {
    if (except !== 'panel') panelOpen = false;
    if (except !== 'vial') vialCardOpen = false;
    if (except !== 'effort') effortCardOpen = false;
    if (except !== 'cmdp' && cmdpOpen) closeCommandPalette();
    if (except !== 'export' && exportOpen) closeExportModal();
    if (except !== 'git' && gitOpen) closeGitDrawer();
    if (except !== 'subfeed' && subfeedOpen) closeSubsessionFeedDrawer();
    if (except !== 'streePick' && streePickOpen) closeStreePickerModal();
  }

  function openCommandPalette(mode, presetQuery) {
    closeFloatingOverlays('cmdp');
    renderDock();
    cmdpOpen = true;
    cmdpMode = ['commands', 'search', 'prompts'].includes(mode) ? mode : 'commands';
    cmdpQuery = typeof presetQuery === 'string' ? presetQuery : '';
    cmdpActiveIdx = 0;
    cmdpPromptFormOpen = false;
    cmdpExpandedHitId = '';
    renderCommandPaletteShell();
    if (cmdpMode === 'search') runGlobalSearch(cmdpQuery);
    else if (cmdpMode === 'prompts') loadPromptVault();
  }

  function closeCommandPalette() {
    if (!cmdpOpen) return;
    cmdpOpen = false;
    cmdpPromptFormOpen = false;
    if (cmdpSearchTimer) {
      clearTimeout(cmdpSearchTimer);
      cmdpSearchTimer = null;
    }
    cmdpBackdrop.classList.remove('open');
  }

  async function executeCommand(id) {
    if (!id) return;
    if (id.startsWith('theme:')) {
      const thId = id.slice(6);
      closeCommandPalette();
      const label = thId === 'native' ? '官方原生默认' : (PAYLOAD.themes[thId] ? PAYLOAD.themes[thId].name : thId);
      switchThemeWithTransition(thId, null, '已切换 · ' + label);
      return;
    }
    if (id === 'mode-search') {
      cmdpMode = 'search';
      cmdpQuery = '';
      cmdpActiveIdx = 0;
      renderCommandPaletteShell();
      runGlobalSearch('');
      return;
    }
    if (id === 'mode-prompts') {
      cmdpMode = 'prompts';
      cmdpQuery = '';
      cmdpActiveIdx = 0;
      renderCommandPaletteShell();
      loadPromptVault();
      return;
    }
    closeCommandPalette();
    if (id === 'open-context') {
      panelOpen = false;
      effortCardOpen = false;
      vialTab = 'breakdown';
      vialCardOpen = true;
      renderDock();
      loadContextBreakdown(true);
    } else if (id === 'open-export') {
      openExportModal();
    } else if (id === 'open-git') {
      openGitDrawer();
    } else if (id === 'toggle-session-tree') {
      toggleSidebarTreeMode();
    } else if (id === 'quick-compact') {
      triggerQuickCompact();
    } else if (id === 'open-telemetry') {
      panelOpen = false;
      effortCardOpen = false;
      vialTab = 'quota';
      vialCardOpen = true;
      refreshRemoteTelemetry(true);
      renderDock();
    } else if (id === 'toggle-thinking') {
      toggleAllThinkingBlocks();
    } else if (id === 'copy-last-reply') {
      copyLastAssistantReply();
    } else if (id === 'copy-last-code') {
      copyLastCodeBlock();
    } else if (id === 'jump-prev-prompt') {
      jumpPromptStep(-1);
    } else if (id === 'jump-next-prompt') {
      jumpPromptStep(1);
    } else if (id === 'toggle-center') {
      state.contentAlign = state.contentAlign === 'viewport' ? 'pane' : 'viewport';
      state.contentOffset = 0;
      syncAndRender(state.contentAlign === 'viewport' ? '正文对齐 · 视觉绝对居中' : '正文对齐 · 原生区域居中');
    } else if (id === 'toggle-attention') {
      state.attentionEnabled = !state.attentionEnabled;
      saveState(state);
      renderDock();
      showToast(state.attentionEnabled ? '已开启后台完成 / 待审批提醒' : '已关闭后台智能提醒');
    } else if (id === 'toggle-auto-resume') {
      state.quotaAutoResume = !state.quotaAutoResume;
      saveState(state);
      if (state.quotaAutoResume) ensureAutoResumeTicker();
      else if (!autoResumeStore.task) stopAutoResumeTicker();
      renderDock();
      showToast(state.quotaAutoResume ? '已开启额度耗尽自动续跑' : '已关闭额度耗尽自动续跑');
    } else if (id === 'arm-auto-resume') {
      armQuotaAutoResume({ manual: true });
    } else if (id === 'cancel-auto-resume') {
      if (autoResumeStore && autoResumeStore.task) {
        cancelQuotaAutoResume('已取消额度恢复自动续跑', true);
      } else {
        showToast('当前没有排期中的自动续跑任务');
      }
    } else if (id === 'toggle-lang') {
      state.langZh = !state.langZh;
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
    } else if (id === 'cycle-optical') {
      const order = ['immersive', 'soft', 'off'];
      state.optical = order[(order.indexOf(state.optical) + 1) % order.length];
      const optObj = PAYLOAD.opticalLevels.find((o) => o.id === state.optical);
      syncAndRender('光学动效 · ' + (optObj ? optObj.label : state.optical));
    } else if (id === 'open-effort') {
      toggleEffortCard();
    } else if (id === 'open-panel') {
      vialCardOpen = false;
      effortCardOpen = false;
      panelOpen = true;
      renderDock();
    } else if (id === 'clean-scratch') {
      const r = await callNativeBridge('clean-scratch', {});
      showToast(r && r.ok
        ? (r.removedFiles > 0 ? ('已清理 ' + r.removedFiles + ' 个临时文件（释放 ' + r.freedMb + ' MB）') : '临时 scratch 缓存已非常干净')
        : ((r && r.error) || '清理失败'));
    } else if (id === 'check-update') {
      runSuiteUpdateAction({ openPanelOnUpdate: true });
    } else if (id === 'boss-hide') {
      const r = await callNativeBridge('boss-hide', {});
      if (r && !r.ok) showToast('瞬隐失败：' + (r.error || '请确认守护进程已启动'));
    }
  }

  cmdpBackdrop.addEventListener('input', (e) => {
    const inp = e.target;
    if (!inp || inp.id !== 'agy-cmdp-input') return;
    const raw = String(inp.value || '');
    let nextMode = 'commands';
    let nextQuery = raw;
    if (/^[?？]/.test(raw)) {
      nextMode = 'search';
      nextQuery = raw.replace(/^[?？]\s*/, '');
    } else if (/^[>》]/.test(raw)) {
      nextMode = 'prompts';
      nextQuery = raw.replace(/^[>》]\s*/, '');
    }
    const modeChanged = nextMode !== cmdpMode;
    cmdpMode = nextMode;
    cmdpQuery = nextQuery;
    cmdpActiveIdx = 0;
    if (modeChanged) {
      cmdpBackdrop.querySelectorAll('[data-cmdp-mode]').forEach((tab) => {
        tab.classList.toggle('active', tab.getAttribute('data-cmdp-mode') === cmdpMode);
      });
      if (cmdpMode === 'prompts') loadPromptVault();
    }
    if (cmdpMode === 'search') {
      scheduleGlobalSearch(cmdpQuery);
    } else {
      renderCommandPaletteList();
    }
  });

  cmdpBackdrop.addEventListener('keydown', async (e) => {
    const inFormField = e.target && (e.target.id === 'agy-prompt-title' || e.target.id === 'agy-prompt-body');
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (cmdpPromptFormOpen) {
        cmdpPromptFormOpen = false;
        renderCommandPaletteList();
        const inp = cmdpBackdrop.querySelector('#agy-cmdp-input');
        if (inp) inp.focus();
      } else {
        closeCommandPalette();
      }
      return;
    }
    if (inFormField) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const rows = cmdpBackdrop.querySelectorAll('[data-cmdp-row]');
      if (rows.length > 0) {
        cmdpActiveIdx = (cmdpActiveIdx + 1) % rows.length;
        syncCmdpActiveDom();
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const rows = cmdpBackdrop.querySelectorAll('[data-cmdp-row]');
      if (rows.length > 0) {
        cmdpActiveIdx = (cmdpActiveIdx - 1 + rows.length) % rows.length;
        syncCmdpActiveDom();
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const activeRow = cmdpBackdrop.querySelector('[data-cmdp-row="' + cmdpActiveIdx + '"]');
      if (!activeRow) return;
      if (cmdpMode === 'commands') {
        executeCommand(activeRow.getAttribute('data-cmd-id'));
      } else if (cmdpMode === 'search') {
        const cid = activeRow.getAttribute('data-hit-conv') || '';
        cmdpExpandedHitId = cmdpExpandedHitId === cid ? '' : cid;
        renderCommandPaletteList();
      } else if (cmdpMode === 'prompts') {
        const pid = activeRow.getAttribute('data-prompt-use');
        const bucket = activeRow.getAttribute('data-prompt-bucket');
        const list = bucket === 'templates' ? (cmdpVault.templates || []) : (cmdpVault.history || []);
        const found = list.find((x) => x && x.id === pid);
        if (found && found.text) {
          closeCommandPalette();
          await insertPromptIntoComposer(found.text);
        }
      }
    }
  });

  cmdpBackdrop.addEventListener('click', async (e) => {
    if (e.target === cmdpBackdrop || e.target.closest('[data-cmdp-close]')) {
      closeCommandPalette();
      return;
    }
    const modeTab = e.target.closest('[data-cmdp-mode]');
    if (modeTab) {
      const m = modeTab.getAttribute('data-cmdp-mode') || 'commands';
      cmdpMode = m;
      cmdpQuery = '';
      cmdpActiveIdx = 0;
      cmdpPromptFormOpen = false;
      renderCommandPaletteShell();
      if (m === 'search') runGlobalSearch('');
      else if (m === 'prompts') loadPromptVault();
      return;
    }
    const hitAct = e.target.closest('[data-hit-act]');
    if (hitAct) {
      e.stopPropagation();
      const act = hitAct.getAttribute('data-hit-act');
      if (act === 'open') {
        const cid = hitAct.getAttribute('data-hit-conv') || '';
        closeCommandPalette();
        navigateToConversation(cid);
      } else if (act === 'feed') {
        const cid = hitAct.getAttribute('data-hit-conv') || '';
        const hTitle = hitAct.getAttribute('data-hit-title') || cid;
        closeCommandPalette();
        openSubsessionFeedDrawer(cid, hTitle);
      } else if (act === 'copy') {
        const idx = Number(hitAct.getAttribute('data-hit-idx'));
        const h = cmdpSearchHits[idx];
        if (h) copyPlainText((h.title ? (h.title + '\\n') : '') + (h.snippet || ''), '已复制命中摘要');
      } else if (act === 'export') {
        const cid = hitAct.getAttribute('data-hit-conv') || '';
        closeCommandPalette();
        openExportModal(cid);
      }
      return;
    }
    const promptAct = e.target.closest('[data-prompt-act]');
    if (promptAct) {
      e.stopPropagation();
      const act = promptAct.getAttribute('data-prompt-act');
      if (act === 'toggle-form') {
        cmdpPromptFormOpen = !cmdpPromptFormOpen;
        renderCommandPaletteList();
        const tInp = cmdpBackdrop.querySelector('#agy-prompt-title');
        if (tInp) tInp.focus();
      } else if (act === 'cancel-form') {
        cmdpPromptFormOpen = false;
        renderCommandPaletteList();
      } else if (act === 'save-form') {
        const titleEl = cmdpBackdrop.querySelector('#agy-prompt-title');
        const bodyEl = cmdpBackdrop.querySelector('#agy-prompt-body');
        const title = titleEl ? titleEl.value.trim() : '';
        const text = bodyEl ? bodyEl.value.trim() : '';
        if (!text) {
          showToast('模板内容不能为空');
          return;
        }
        const r = await callNativeBridge('prompts-crud', { op: 'save-template', item: { title, text, pinned: true } });
        if (r && r.ok) {
          cmdpVault = { history: r.history || [], templates: r.templates || [] };
          cmdpPromptFormOpen = false;
          renderCommandPaletteList();
          showToast('已保存 Prompt 模板');
        } else {
          showToast((r && r.error) || '保存模板失败');
        }
      } else if (act === 'pin' || act === 'del') {
        const id = promptAct.getAttribute('data-prompt-id');
        const bucket = promptAct.getAttribute('data-prompt-bucket');
        const r = await callNativeBridge('prompts-crud', {
          op: act === 'pin' ? 'toggle-pin' : 'delete',
          item: { id, bucket },
        });
        if (r && r.ok) {
          cmdpVault = { history: r.history || [], templates: r.templates || [] };
          renderCommandPaletteList();
          showToast(act === 'pin' ? '已更新置顶状态' : '已删除该条目');
        }
      }
      return;
    }
    const cmdRow = e.target.closest('[data-cmd-id]');
    if (cmdRow) {
      executeCommand(cmdRow.getAttribute('data-cmd-id'));
      return;
    }
    const hitCard = e.target.closest('[data-hit-conv]');
    if (hitCard && cmdpMode === 'search') {
      const cid = hitCard.getAttribute('data-hit-conv') || '';
      cmdpExpandedHitId = cmdpExpandedHitId === cid ? '' : cid;
      renderCommandPaletteList();
      return;
    }
    const promptRow = e.target.closest('[data-prompt-use]');
    if (promptRow) {
      const pid = promptRow.getAttribute('data-prompt-use');
      const bucket = promptRow.getAttribute('data-prompt-bucket');
      const list = bucket === 'templates' ? (cmdpVault.templates || []) : (cmdpVault.history || []);
      const found = list.find((x) => x && x.id === pid);
      if (found && found.text) {
        closeCommandPalette();
        await insertPromptIntoComposer(found.text);
      }
    }
  });

  // ---------------- F4 /context 上下文大户透视加载器 ----------------
  async function loadContextBreakdown(force) {
    if (!hasNativeBridge()) return;
    if (breakdownLoading && !force) return;
    const seq = ++breakdownSeq;
    breakdownLoading = true;
    renderVial();
    try {
      const res = await callNativeBridge('inspect-context', { conversationId: extractConversationId() });
      if (seq !== breakdownSeq) return;
      if (res && res.ok) {
        breakdownData = res;
      }
    } catch (_) {
    } finally {
      if (seq === breakdownSeq) {
        breakdownLoading = false;
        renderVial();
      }
    }
  }

  // ---------------- F5 /export 脱敏导出与交接摘要弹窗 ----------------
  function renderExportModal() {
    exportBackdrop.className = 'export-backdrop' + (exportOpen ? ' open' : '');
    if (!exportOpen) return;
    const stats = (exportData && exportData.stats) || { turns: 0, toolSteps: 0, chars: 0, redacted: exportRedact };
    const previewRaw = exportData && exportData.markdown ? exportData.markdown : '';
    const previewText = previewRaw.length > 8000
      ? (previewRaw.slice(0, 8000) + '\\n\\n...（预览已截断，完整内容共 ' + previewRaw.length + ' 字符）')
      : previewRaw;
    const errMsg = exportData && !exportData.ok ? (exportData.error || '导出失败') : '';

    exportBackdrop.innerHTML =
      '<div class="export-modal">' +
        '<div class="export-head">' +
          '<div class="head-title">' + uiIcon('download', 14) + '<span>导出会话与交接摘要</span><span class="kbd">/export</span></div>' +
          '<button type="button" class="icon-btn" data-exp-act="close" title="关闭 (Esc)">×</button>' +
        '</div>' +
        '<div class="export-controls">' +
          '<div class="row">' +
            '<span class="row-label">导出形态</span>' +
            '<div class="seg">' +
              '<button type="button" class="seg-btn' + (exportMode === 'clean' ? ' active' : '') + '" data-exp-mode="clean">精简问答</button>' +
              '<button type="button" class="seg-btn' + (exportMode === 'full' ? ' active' : '') + '" data-exp-mode="full">完整审计</button>' +
              '<button type="button" class="seg-btn' + (exportMode === 'handoff' ? ' active' : '') + '" data-exp-mode="handoff">新会话交接摘要</button>' +
            '</div>' +
          '</div>' +
          '<div class="row">' +
            '<div>' +
              '<div class="row-label">默认隐私脱敏</div>' +
              '<div class="row-sub">自动隐藏本机用户路径（替换为 ~）与常见凭据 Token</div>' +
            '</div>' +
            '<button type="button" class="switch' + (exportRedact ? ' on' : '') + '" data-exp-act="toggle-redact" aria-label="切换隐私脱敏"></button>' +
          '</div>' +
          '<div class="holo-kv-strip">' +
            '<span>轮次 <strong>' + (stats.turns || 0) + '</strong></span>' +
            '<span>工具步数 <strong>' + (stats.toolSteps || 0) + '</strong></span>' +
            '<span>字符数 <strong>' + formatCompactNum(stats.chars || 0) + '</strong></span>' +
            '<span>' + (exportRedact ? '已开启脱敏' : '原文未脱敏') + '</span>' +
          '</div>' +
        '</div>' +
        '<pre class="export-preview">' +
          (exportLoading
            ? '正在本地解析会话日志并生成 Markdown...'
            : (errMsg ? escHtml(errMsg) : (previewText ? escHtml(previewText) : '当前暂无可导出的会话内容'))) +
        '</pre>' +
        '<div class="export-foot">' +
          '<div style="font-size:11px;color:var(--d-muted);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
            (exportData && exportData.savedPath
              ? ('<span>已保存：' + escHtml(exportData.savedPath) + '</span> <button type="button" class="mini-act-btn" data-exp-act="reveal-saved">' + uiIcon('folder', 11) + '<span>打开目录</span></button>')
              : '纯本地解析生成 · 零额外模型请求') +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
            '<button type="button" class="pv-btn" data-exp-act="copy"' + (exportLoading || !previewRaw ? ' disabled' : '') + '>' + uiIcon('copy', 12) + ' 复制 Markdown</button>' +
            '<button type="button" class="pv-btn active" data-exp-act="save"' + (exportLoading || exportSaving || !previewRaw ? ' disabled' : '') + '>' + uiIcon('download', 12) + (exportSaving ? ' 保存中...' : ' 保存为 .md 文件') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  async function fetchExportPreview(saveToFile) {
    const seq = ++exportFetchSeq;
    if (!hasNativeBridge()) {
      exportData = { ok: false, error: '本地桥接未连接，请确认后台守护进程正在运行' };
      renderExportModal();
      return;
    }
    if (saveToFile) exportSaving = true;
    else exportLoading = true;
    renderExportModal();
    const res = await callNativeBridge('export-session', {
      conversationId: exportConvId || extractConversationId(),
      mode: exportMode,
      redactPaths: exportRedact,
      saveToFile: Boolean(saveToFile),
    });
    if (seq !== exportFetchSeq) return;
    exportLoading = false;
    exportSaving = false;
    if (res) {
      exportData = res;
      if (saveToFile) {
        showToast(res.ok && res.savedPath ? '已导出为 Markdown 文件' : ((res && res.error) || '保存失败'));
      }
    }
    renderExportModal();
  }

  function openExportModal(convId) {
    closeFloatingOverlays('export');
    renderDock();
    exportConvId = typeof convId === 'string' ? convId : '';
    exportOpen = true;
    exportData = null;
    renderExportModal();
    fetchExportPreview(false);
  }

  function closeExportModal() {
    if (!exportOpen) return;
    exportOpen = false;
    exportBackdrop.classList.remove('open');
  }

  exportBackdrop.addEventListener('click', (e) => {
    if (e.target === exportBackdrop) {
      closeExportModal();
      return;
    }
    const modeBtn = e.target.closest('[data-exp-mode]');
    if (modeBtn) {
      const m = modeBtn.getAttribute('data-exp-mode');
      if (m && m !== exportMode) {
        exportMode = m;
        fetchExportPreview(false);
      }
      return;
    }
    const actBtn = e.target.closest('[data-exp-act]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-exp-act');
    if (act === 'close') closeExportModal();
    else if (act === 'toggle-redact') {
      exportRedact = !exportRedact;
      fetchExportPreview(false);
    } else if (act === 'copy') {
      if (exportData && exportData.markdown) {
        copyPlainText(exportData.markdown, '已复制 ' + exportData.markdown.length + ' 字符 Markdown');
      }
    } else if (act === 'save') {
      fetchExportPreview(true);
    } else if (act === 'reveal-saved' && exportData && exportData.savedPath) {
      callNativeBridge('reveal', exportData.savedPath).then((r) => {
        showToast(r && r.ok ? '已在资源管理器中定位导出文件' : ((r && r.error) || '打开目录失败'));
      });
    }
  });

  // ---------------- F6 Git 改动审查与悬空快照回退抽屉 ----------------
  function detectWorkspaceCwd() {
    const dirs = [];
    const scope = getActiveChatViewport() || document;
    const links = scope.querySelectorAll('a[href^="file://"], [data-uri]');
    for (let i = 0; i < links.length && dirs.length < 24; i++) {
      const el = links[i];
      if (el.closest('#' + HOST_ID)) continue;
      const p = decodeFileUriToPath(el.getAttribute('data-uri') || el.getAttribute('href') || '');
      if (!p) continue;
      if (/\\.gemini[\\\\/]antigravity[\\\\/]brain/i.test(p)) continue;
      const sepIdx = Math.max(p.lastIndexOf('\\\\'), p.lastIndexOf('/'));
      if (sepIdx > 2) dirs.push(p.slice(0, sepIdx));
    }
    if (dirs.length > 0) {
      // 取最短公共祖先或最短有效目录，通常即为工作区根目录或其直接子目录（git rev-parse 会自动向上寻根）
      dirs.sort((a, b) => a.length - b.length);
      return dirs[0];
    }
    return state.lastGitCwd || '';
  }

  function renderUnifiedDiffHtml(patchText) {
    if (!patchText) return '<div class="cmdp-empty">该文件暂无文本 Diff 内容</div>';
    const lines = String(patchText).split(/\\r?\\n/);
    const maxLines = 600;
    const shown = lines.slice(0, maxLines);
    let oldLine = 0;
    let newLine = 0;
    const out = shown.map((line) => {
      let cls = 'ctx';
      let lnOld = '';
      let lnNew = '';
      if (line.startsWith('@@')) {
        cls = 'hunk';
        const hm = line.match(/^@@\\s+-(\\d+)(?:,\\d+)?\\s+\\+(\\d+)(?:,\\d+)?\\s+@@/);
        if (hm) {
          oldLine = parseInt(hm[1], 10) || 0;
          newLine = parseInt(hm[2], 10) || 0;
        }
      } else if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('diff ') || line.startsWith('index ')) {
        cls = 'meta';
      } else if (line.startsWith('+')) {
        cls = 'add';
        if (newLine > 0) lnNew = String(newLine++);
      } else if (line.startsWith('-')) {
        cls = 'del';
        if (oldLine > 0) lnOld = String(oldLine++);
      } else {
        if (oldLine > 0) lnOld = String(oldLine++);
        if (newLine > 0) lnNew = String(newLine++);
      }
      return (
        '<div class="git-diff-line ' + cls + '">' +
          '<span class="git-diff-ln">' + lnOld + '</span>' +
          '<span class="git-diff-ln git-diff-ln-r">' + lnNew + '</span>' +
          '<span class="git-diff-code">' + escHtml(line || ' ') + '</span>' +
        '</div>'
      );
    });
    if (lines.length > maxLines) {
      out.push(
        '<div class="git-diff-line meta">' +
          '<span class="git-diff-ln"></span><span class="git-diff-ln git-diff-ln-r"></span>' +
          '<span class="git-diff-code">...（前端已截断，仅展示前 ' + maxLines + ' / ' + lines.length + ' 行）</span>' +
        '</div>'
      );
    }
    return out.join('');
  }

  function renderGitDrawer() {
    gitBackdrop.className = 'git-backdrop' + (gitOpen ? ' open' : '');
    if (!gitOpen) return;

    const isRepo = Boolean(gitStatusData && gitStatusData.isRepo);
    const files = (gitStatusData && Array.isArray(gitStatusData.files)) ? gitStatusData.files : [];
    const totalAdd = files.reduce((s, f) => s + (Number(f.additions) || 0), 0);
    const totalDel = files.reduce((s, f) => s + (Number(f.deletions) || 0), 0);
    const branchBadge = isRepo
      ? ('<span class="pill-badge" style="display:inline-flex;align-items:center;gap:4px;">' + uiIcon('gitBranch', 11) + '<span>' + escHtml(gitStatusData.branch || 'HEAD') + '</span></span>')
      : '<span class="kbd">未定位仓库</span>';

    let bodyHtml = '';
    if (gitTab === 'diff') {
      const filesHtml = gitStatusLoading
        ? '<div class="cmdp-empty">正在读取工作区 Git 状态...</div>'
        : (!isRepo
            ? '<div class="cmdp-empty">未检测到有效 Git 仓库 · 请在上方输入本地工作区目录并点击「加载」</div>'
            : (files.length === 0
                ? '<div class="cmdp-empty">工作区非常干净 · 暂无未提交改动</div>'
                : files.map((f) =>
                    '<button type="button" class="git-file-item' + (gitSelectedFile === f.path ? ' active' : '') + '" data-git-file="' + escHtml(f.path) + '">' +
                      '<span style="display:inline-flex;align-items:center;gap:6px;min-width:0;flex:1;">' +
                        '<span class="git-st-badge">' + escHtml(f.status || 'M') + '</span>' +
                        '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + escHtml(f.path) + '">' + escHtml(f.path) + '</span>' +
                      '</span>' +
                      '<span style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">' +
                        (f.additions > 0 ? ('<span class="git-stat-add">+' + f.additions + '</span>') : '') +
                        (f.deletions > 0 ? ('<span class="git-stat-del">-' + f.deletions + '</span>') : '') +
                      '</span>' +
                    '</button>'
                  ).join('')));

      const diffBody = gitDiffLoading
        ? '<div class="cmdp-empty">正在加载 Unified Diff...</div>'
        : (gitSelectedFile
            ? renderUnifiedDiffHtml(gitDiffPatch)
            : '<div class="cmdp-empty">点击上方任意改动文件查看逐行 Diff 预览</div>');

      bodyHtml =
        '<div class="row" style="font-size:11px;color:var(--d-muted);">' +
          '<span>共 ' + files.length + ' 个改动文件</span>' +
          '<span><span class="git-stat-add">+' + totalAdd + '</span> / <span class="git-stat-del">-' + totalDel + '</span></span>' +
        '</div>' +
        '<div class="git-file-list">' + filesHtml + '</div>' +
        '<div class="git-diff-box">' + diffBody + '</div>';
    } else {
      const undoBanner = gitUndoBackupSha
        ? ('<div class="git-undo-banner">' +
            '<span>已回退至 <code>' + escHtml(gitUndoFromSha.slice(0, 7)) + '</code> · 已自动保存保险快照</span>' +
            '<button type="button" class="pv-btn active" data-git-act="undo-restore">' + uiIcon('undo', 12) + ' 撤销本次回退</button>' +
          '</div>')
        : '';
      const selBase = gitSelectedFile ? gitSelectedFile.split('/').pop() : '';
      const snapsHtml = gitSnapLoading
        ? '<div class="cmdp-empty">正在读取悬空安全快照列表...</div>'
        : (!isRepo
            ? '<div class="cmdp-empty">请先定位有效 Git 仓库目录</div>'
            : (gitSnapshots.length === 0
                ? '<div class="cmdp-empty">暂无安全快照 · 点击上方「创建安全快照」即可零污染留存工作区现场</div>'
                : gitSnapshots.map((s) =>
                    '<div class="git-snap-card">' +
                      '<div class="row">' +
                        '<span style="font-weight:600;font-size:12px;display:inline-flex;align-items:center;gap:5px;min-width:0;">' +
                          uiIcon('history', 12) +
                          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escHtml(s.label || '安全快照') + '</span>' +
                          (s.isAutoBackup ? '<span class="pill-badge">自动保险</span>' : '') +
                        '</span>' +
                        '<span class="kbd">' + escHtml(String(s.sha || '').slice(0, 7)) + '</span>' +
                      '</div>' +
                      '<div class="row-sub">' + escHtml(s.branch || '') + ' · ' + escHtml(formatShortTime(s.createdAt)) + ' · ' + (s.filesCount || 0) + ' 个变更文件</div>' +
                      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                        '<button type="button" class="mini-act-btn" data-git-restore="' + escHtml(s.sha) + '" data-git-scope="all">' + uiIcon('undo', 11) + '<span>整轮回退</span></button>' +
                        (gitSelectedFile
                          ? ('<button type="button" class="mini-act-btn" data-git-restore="' + escHtml(s.sha) + '" data-git-scope="file">' + uiIcon('file', 11) + '<span>仅回退 ' + escHtml(selBase) + '</span></button>')
                          : '') +
                      '</div>' +
                    '</div>'
                  ).join('')));

      bodyHtml =
        '<div class="row-sub">基于 <code>git stash create</code> 悬空对象，绝不污染提交历史与 stash 栈；回退前强制生成自动保险快照。</div>' +
        '<div style="display:flex;gap:6px;">' +
          '<input type="text" class="font-input" id="agy-snap-label" placeholder="快照备注（可选，例如：重构前保存）" />' +
          '<button type="button" class="pv-btn active" data-git-act="create-snap"' + (!isRepo ? ' disabled' : '') + '>' + uiIcon('plus', 12) + ' 创建安全快照</button>' +
        '</div>' +
        undoBanner +
        '<div class="git-snap-list">' + snapsHtml + '</div>';
    }

    gitBackdrop.innerHTML =
      '<div class="git-drawer">' +
        '<div class="git-head">' +
          '<div class="head-title">' + uiIcon('gitBranch', 14) + '<span>Git 改动审查</span>' + branchBadge + '</div>' +
          '<div style="display:flex;align-items:center;gap:5px;">' +
            '<div class="holo-tabs">' +
              '<button type="button" class="holo-tab' + (gitTab === 'diff' ? ' active' : '') + '" data-git-tab="diff">改动 Diff</button>' +
              '<button type="button" class="holo-tab' + (gitTab === 'snapshots' ? ' active' : '') + '" data-git-tab="snapshots">安全快照 (' + gitSnapshots.length + ')</button>' +
            '</div>' +
            '<button type="button" class="icon-btn" data-git-act="close" title="关闭 (Esc)">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="git-cwd-bar">' +
          '<input type="text" class="font-input" id="agy-git-cwd" value="' + escHtml(gitCwd) + '" placeholder="输入本地 Git 工作区路径..." />' +
          '<button type="button" class="mini-act-btn" data-git-act="reload">刷新</button>' +
        '</div>' +
        '<div class="git-body">' + bodyHtml + '</div>' +
      '</div>';
  }

  async function refreshGitStatus(fileToLoad) {
    const seq = ++gitStatusSeq;
    if (!hasNativeBridge() || !gitCwd.trim()) {
      gitStatusLoading = false;
      gitDiffLoading = false;
      renderGitDrawer();
      return;
    }
    if (fileToLoad) gitDiffLoading = true;
    else gitStatusLoading = true;
    renderGitDrawer();
    const res = await callNativeBridge('git-status-diff', { cwd: gitCwd.trim(), file: fileToLoad || '' });
    if (seq !== gitStatusSeq) return;
    gitStatusLoading = false;
    gitDiffLoading = false;
    if (res && res.ok) {
      gitStatusData = res;
      if (res.repoRoot) {
        gitCwd = res.repoRoot;
        if (state.lastGitCwd !== res.repoRoot) {
          state.lastGitCwd = res.repoRoot;
          saveState(state);
        }
      }
      if (fileToLoad) {
        gitSelectedFile = fileToLoad;
        gitDiffPatch = res.patch || '';
        gitDiffTruncated = Boolean(res.truncated);
      } else if (gitSelectedFile && !(res.files || []).some((f) => f.path === gitSelectedFile)) {
        gitSelectedFile = '';
        gitDiffPatch = '';
      }
    } else if (res && res.error) {
      showToast(res.error);
    }
    renderGitDrawer();
  }

  async function refreshGitSnapshots() {
    if (!hasNativeBridge() || !gitCwd.trim()) {
      gitSnapshots = [];
      gitSnapLoading = false;
      renderGitDrawer();
      return;
    }
    gitSnapLoading = true;
    renderGitDrawer();
    const res = await callNativeBridge('git-snapshot', { cwd: gitCwd.trim(), op: 'list' });
    gitSnapLoading = false;
    if (res && res.ok) {
      gitSnapshots = Array.isArray(res.snapshots) ? res.snapshots : [];
    }
    renderGitDrawer();
  }

  async function openGitDrawer() {
    closeFloatingOverlays('git');
    renderDock();
    gitOpen = true;
    if (!gitCwd) gitCwd = detectWorkspaceCwd();
    renderGitDrawer();
    if (gitCwd) {
      await refreshGitStatus('');
      await refreshGitSnapshots();
    }
  }

  function closeGitDrawer() {
    if (!gitOpen) return;
    gitOpen = false;
    gitBackdrop.classList.remove('open');
  }

  gitBackdrop.addEventListener('click', async (e) => {
    if (e.target === gitBackdrop) {
      closeGitDrawer();
      return;
    }
    const tabBtn = e.target.closest('[data-git-tab]');
    if (tabBtn) {
      gitTab = tabBtn.getAttribute('data-git-tab') || 'diff';
      renderGitDrawer();
      if (gitTab === 'snapshots') refreshGitSnapshots();
      return;
    }
    const fileBtn = e.target.closest('[data-git-file]');
    if (fileBtn) {
      const fPath = fileBtn.getAttribute('data-git-file') || '';
      if (fPath) {
        gitSelectedFile = fPath;
        await refreshGitStatus(fPath);
      }
      return;
    }
    const restoreBtn = e.target.closest('[data-git-restore]');
    if (restoreBtn) {
      const sha = restoreBtn.getAttribute('data-git-restore') || '';
      const scope = restoreBtn.getAttribute('data-git-scope') || 'all';
      const files = scope === 'file' && gitSelectedFile ? [gitSelectedFile] : [];
      const res = await callNativeBridge('git-snapshot', { cwd: gitCwd.trim(), op: 'restore', sha, files });
      if (res && res.ok) {
        gitSnapshots = Array.isArray(res.snapshots) ? res.snapshots : gitSnapshots;
        gitUndoBackupSha = res.backupSha || '';
        gitUndoFromSha = sha;
        gitUndoFiles = files.slice();
        showToast(files.length > 0 ? ('已回退文件 ' + files[0]) : ('已回退至快照 ' + sha.slice(0, 7)));
        await refreshGitStatus(gitSelectedFile || '');
      } else {
        showToast((res && res.error) || '回退快照失败');
      }
      return;
    }
    const actBtn = e.target.closest('[data-git-act]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-git-act');
    if (act === 'close') {
      closeGitDrawer();
    } else if (act === 'reload') {
      const cwdInp = gitBackdrop.querySelector('#agy-git-cwd');
      if (cwdInp) gitCwd = cwdInp.value.trim();
      gitUndoBackupSha = '';
      await refreshGitStatus('');
      await refreshGitSnapshots();
    } else if (act === 'create-snap') {
      const labelInp = gitBackdrop.querySelector('#agy-snap-label');
      const label = labelInp ? labelInp.value.trim() : '';
      const res = await callNativeBridge('git-snapshot', { cwd: gitCwd.trim(), op: 'create', label });
      if (res && res.ok) {
        gitSnapshots = Array.isArray(res.snapshots) ? res.snapshots : gitSnapshots;
        showToast('已创建零污染安全快照 ' + (res.snapshot && res.snapshot.sha ? res.snapshot.sha.slice(0, 7) : ''));
        renderGitDrawer();
      } else {
        showToast((res && res.error) || '创建快照失败');
      }
    } else if (act === 'undo-restore' && gitUndoBackupSha) {
      const targetSha = gitUndoBackupSha;
      const undoScopeFiles = Array.isArray(gitUndoFiles) ? gitUndoFiles.slice() : [];
      const res = await callNativeBridge('git-snapshot', { cwd: gitCwd.trim(), op: 'restore', sha: targetSha, files: undoScopeFiles });
      if (res && res.ok) {
        gitSnapshots = Array.isArray(res.snapshots) ? res.snapshots : gitSnapshots;
        gitUndoBackupSha = '';
        gitUndoFromSha = '';
        gitUndoFiles = [];
        showToast('已从自动保险快照无损撤销上次回退');
        await refreshGitStatus(gitSelectedFile || '');
      } else {
        showToast((res && res.error) || '撤销回退失败');
      }
    }
  });

  gitBackdrop.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'agy-git-cwd') {
      e.preventDefault();
      gitCwd = e.target.value.trim();
      refreshGitStatus('').then(() => refreshGitSnapshots());
    }
  });

  // ---------------- F8 左侧栏多级父子会话树与子会话实时分屏追踪 ----------------
  function scheduleSessionTreeAutoRefresh(delayMs = 480, withFollowup = false) {
    if (!hasNativeBridge()) return;
    if (streeAutoRefreshTimer) clearTimeout(streeAutoRefreshTimer);
    streeAutoRefreshTimer = setTimeout(() => {
      streeAutoRefreshTimer = null;
      if (document.visibilityState === 'visible' || state.sidebarTreeMode === 'tree') {
        refreshSessionTree(true);
      }
    }, Math.max(80, delayMs));
    if (withFollowup) {
      if (streeFollowupTimer) clearTimeout(streeFollowupTimer);
      streeFollowupTimer = setTimeout(() => {
        streeFollowupTimer = null;
        if (document.visibilityState === 'visible') {
          refreshSessionTree(true);
        }
      }, 2400);
    }
  }

  function scrapeNativeSidebarTitles() {
    const sidebar = document.querySelector('[data-testid="conversation-list-sidebar"]');
    if (!sidebar) return;
    const rows = sidebar.querySelectorAll('[data-testid="conversation-row-sidebar"]');
    const sigParts = [];
    let hasUnknownInTree = false;
    const knownNodeIds = (streeData && Array.isArray(streeData.nodes))
      ? new Set(streeData.nodes.map((n) => n.convId))
      : null;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const link = row.querySelector('a[href^="/c/"]');
      if (!link) continue;
      const href = String(link.getAttribute('href') || '');
      const m = href.match(/\\/c\\/([a-zA-Z0-9_-]{4,120})/);
      if (!m || !m[1]) continue;
      const cid = m[1];
      const clone = row.cloneNode(true);
      clone.querySelectorAll('[data-testid="sidebar-row-shortcut-badge"], [data-testid*="remote"], [data-testid*="device"], [data-agy-injected], button').forEach((n) => n.remove());
      const raw = (clone.textContent || '').replace(/[\\r\\n\\t]+/g, ' ').replace(/\\s{2,}/g, ' ').trim();
      const cleaned = raw.replace(/\\s*(?:Ctrl\\+\\d+|\\d+\\s*(?:[smhdw]|秒|分钟?|小时|天|周)前?|刚刚|今天|昨天|just now|today|yesterday)\\s*$/gi, '').trim();
      if (cleaned) streeNativeTitles.set(cid, cleaned);
      if (i < 16) sigParts.push(cid + ':' + cleaned);
      if (knownNodeIds && !knownNodeIds.has(cid)) {
        hasUnknownInTree = true;
      }
    }
    const nextSig = sigParts.join('|');
    if (streeData && (hasUnknownInTree || (streeNativeSig && nextSig && nextSig !== streeNativeSig))) {
      scheduleSessionTreeAutoRefresh(hasUnknownInTree ? 350 : 750, hasUnknownInTree);
    }
    if (nextSig) streeNativeSig = nextSig;
  }

  function navigateToConversation(convId) {
    if (!convId) return;
    const sidebar = document.querySelector('[data-testid="conversation-list-sidebar"]');
    if (sidebar) {
      const link = sidebar.querySelector('a[href^="/c/' + CSS.escape(convId) + '"]');
      if (link) {
        link.click();
        return;
      }
    }
    try {
      const sp = new URLSearchParams(location.search || '');
      sp.delete('tab');
      const qs = sp.toString();
      const targetUrl = '/c/' + encodeURIComponent(convId) + (qs ? ('?' + qs) : '');
      window.history.pushState(null, '', targetUrl);
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (_) {
      location.href = '/c/' + encodeURIComponent(convId);
    }
  }

  async function refreshSessionTree(force) {
    if (!hasNativeBridge()) return;
    const now = Date.now();
    if (!force && streeData && (now - streeLastLoadedAt < 4000)) return;
    const seq = ++streeSeq;
    streeLoading = true;
    const res = await callNativeBridge('get-session-tree', { activeConvId: extractConversationId() });
    if (seq !== streeSeq) return;
    streeLoading = false;
    if (res && res.ok) {
      streeData = res;
      streeLastLoadedAt = Date.now();
      syncSidebarTreeUI();
      if (streePickOpen) renderStreePickerModal();
    }
  }

  function getStreeDisplayTitle(node) {
    if (!node) return '';
    if (node.alias) return node.alias;
    if (node.isSubagent) return node.role || node.title || node.convId;
    return streeNativeTitles.get(node.convId) || node.title || node.convId;
  }

  let streeShowArchived = false;
  let activeKebabCleanup = null;

  function buildSidebarTreeHierarchy(opts = {}) {
    const includeArchived = opts.includeArchived !== undefined ? Boolean(opts.includeArchived) : streeShowArchived;
    const activeCid = opts.activeCid !== undefined ? opts.activeCid : extractConversationId();
    const rawNodes = (streeData && Array.isArray(streeData.nodes)) ? streeData.nodes : [];
    const rawById = new Map();
    const rawSessionKids = new Map();
    let totalArchivedCount = 0;
    for (const n of rawNodes) {
      rawById.set(n.convId, n);
      rawSessionKids.set(n.convId, []);
      if (!n.isSubagent && n.archived) totalArchivedCount++;
    }
    for (const n of rawNodes) {
      if (!n.isSubagent && n.parentId && rawById.has(n.parentId)) {
        rawSessionKids.get(n.parentId).push(n);
      }
    }

    // 判断某个会话子树是否包含活跃（未归档或当前正打开）的会话节点：
    // 若父会话已归档但其派生子会话仍在活跃使用，保留该父会话作为树根以维持父子脉络，同时单独隐藏无活跃后代的已归档会话
    const activeSubtreeMemo = new Map();
    const hasVisibleUnarchivedSession = (cid, seen = new Set()) => {
      if (activeSubtreeMemo.has(cid)) return activeSubtreeMemo.get(cid);
      if (seen.has(cid)) return false;
      seen.add(cid);
      const self = rawById.get(cid);
      if (!self) return false;
      let keep = !self.archived || (Boolean(activeCid) && self.convId === activeCid);
      if (!keep) {
        for (const sk of (rawSessionKids.get(cid) || [])) {
          if (hasVisibleUnarchivedSession(sk.convId, seen)) {
            keep = true;
            break;
          }
        }
      }
      seen.delete(cid);
      activeSubtreeMemo.set(cid, keep);
      return keep;
    };

    const nodes = includeArchived
      ? rawNodes
      : rawNodes.filter((n) => {
          if (n.isSubagent) {
            return n.parentId && rawById.has(n.parentId) ? hasVisibleUnarchivedSession(n.parentId) : true;
          }
          return hasVisibleUnarchivedSession(n.convId);
        });

    const byId = new Map();
    const childrenMap = new Map();
    const sessionChildrenMap = new Map();
    const subagentChildrenMap = new Map();
    for (const n of nodes) {
      byId.set(n.convId, n);
      childrenMap.set(n.convId, []);
      sessionChildrenMap.set(n.convId, []);
      subagentChildrenMap.set(n.convId, []);
    }
    const roots = [];
    for (const n of nodes) {
      if (n.parentId && byId.has(n.parentId)) {
        childrenMap.get(n.parentId).push(n);
        if (n.isSubagent) subagentChildrenMap.get(n.parentId).push(n);
        else sessionChildrenMap.get(n.parentId).push(n);
      } else {
        roots.push(n);
      }
    }
    for (const kids of childrenMap.values()) {
      kids.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
    }
    for (const sKids of sessionChildrenMap.values()) {
      sKids.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
    }
    for (const aKids of subagentChildrenMap.values()) {
      aKids.sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
    }

    // 计算整棵父子会话子树最近活跃时间（使拥有最新活跃子会话的父会话树排在最前）
    const subtreeLatestMemo = new Map();
    const getSubtreeLatestMs = (cid, seen = new Set()) => {
      if (subtreeLatestMemo.has(cid)) return subtreeLatestMemo.get(cid);
      if (seen.has(cid)) return 0;
      seen.add(cid);
      const self = byId.get(cid);
      let best = (self && self.updatedAtMs) || 0;
      for (const sk of (sessionChildrenMap.get(cid) || [])) {
        const subBest = getSubtreeLatestMs(sk.convId, seen);
        if (subBest > best) best = subBest;
      }
      seen.delete(cid);
      subtreeLatestMemo.set(cid, best);
      return best;
    };
    const subtreeHasPinned = (cid, seen = new Set()) => {
      if (seen.has(cid)) return false;
      seen.add(cid);
      const self = byId.get(cid);
      if (self && self.pinned) return true;
      for (const sk of (sessionChildrenMap.get(cid) || [])) {
        if (subtreeHasPinned(sk.convId, seen)) return true;
      }
      return false;
    };

    roots.sort((a, b) => {
      const aPin = subtreeHasPinned(a.convId) ? 1 : 0;
      const bPin = subtreeHasPinned(b.convId) ? 1 : 0;
      if (aPin !== bPin) return bPin - aPin;
      return getSubtreeLatestMs(b.convId) - getSubtreeLatestMs(a.convId);
    });
    return { roots, childrenMap, sessionChildrenMap, subagentChildrenMap, byId, totalArchivedCount };
  }

  function findMountedNativeSidebarRow(sidebar, convId) {
    if (!sidebar || !convId) return null;
    const rows = sidebar.querySelectorAll('[data-testid="conversation-row-sidebar"]');
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r.getAttribute('data-cascade-id') === convId) return r;
      const link = r.querySelector('a[href^="/c/"]');
      if (link && String(link.getAttribute('href') || '').includes('/c/' + convId)) return r;
    }
    return null;
  }

  async function ensureNativeSidebarRow(convId) {
    const sidebar = document.querySelector('[data-testid="conversation-list-sidebar"]');
    if (!sidebar || !convId) return { sidebar: null, row: null, restoreScrollTop: null };
    const immediate = findMountedNativeSidebarRow(sidebar, convId);
    if (immediate) return { sidebar, row: immediate, restoreScrollTop: null };

    // 若目标会话位于虚拟列表下方且当前原生列表处于隐藏态，静默步进虚拟滚动挂载该行（零视觉闪烁）
    const maxScroll = Math.max(0, sidebar.scrollHeight - sidebar.clientHeight);
    if (maxScroll <= 16) return { sidebar, row: null, restoreScrollTop: null };
    const origScroll = sidebar.scrollTop;
    const step = Math.max(220, Math.floor(sidebar.clientHeight * 0.78));
    for (let pos = 0, guard = 0; pos <= maxScroll + step && guard < 14; pos += step, guard++) {
      sidebar.scrollTop = Math.min(maxScroll, pos);
      sidebar.dispatchEvent(new Event('scroll'));
      await new Promise((r) => setTimeout(r, 18));
      const found = findMountedNativeSidebarRow(sidebar, convId);
      if (found) {
        return { sidebar, row: found, restoreScrollTop: origScroll };
      }
    }
    sidebar.scrollTop = origScroll;
    return { sidebar, row: null, restoreScrollTop: null };
  }

  function clearActiveKebabAnchor() {
    if (typeof activeKebabCleanup === 'function') {
      const fn = activeKebabCleanup;
      activeKebabCleanup = null;
      try { fn(); } catch (_) {}
    }
  }

  async function triggerTreeRowNativeArchive(convId) {
    if (!convId) return;
    const { sidebar, row, restoreScrollTop } = await ensureNativeSidebarRow(convId);
    const archBtn = row && row.querySelector('[data-testid="conversation-archive-button"]');
    if (!archBtn) {
      if (sidebar && restoreScrollTop !== null) sidebar.scrollTop = restoreScrollTop;
      showToast('该会话已归档或不在原生活跃列表中');
      return;
    }
    archBtn.click();
    if (sidebar && restoreScrollTop !== null) {
      setTimeout(() => { try { sidebar.scrollTop = restoreScrollTop; } catch (_) {} }, 60);
    }
    if (streeData && Array.isArray(streeData.nodes)) {
      const target = streeData.nodes.find((n) => n.convId === convId);
      if (target) target.archived = true;
    }
    syncSidebarTreeUI();
    showToast('已归档对话（可点会话树顶部「归档」随时查看）');
    setTimeout(() => refreshSessionTree(true), 420);
    setTimeout(() => refreshSessionTree(true), 1300);
  }

  async function triggerTreeRowNativeMenu(convId, anchorEl, clientX, clientY) {
    if (!convId) return;
    clearActiveKebabAnchor();
    hideCtxMenu();

    let targetX = (typeof clientX === 'number' && clientX > 0) ? clientX : 180;
    let targetY = (typeof clientY === 'number' && clientY > 0) ? clientY : 180;
    if (anchorEl && anchorEl.getBoundingClientRect) {
      const ar = anchorEl.getBoundingClientRect();
      if (ar.width > 0 || ar.height > 0) {
        targetX = Math.round(ar.left);
        targetY = Math.round(ar.top);
      } else {
        const hostRow = anchorEl.closest && anchorEl.closest('[data-stree-node]');
        if (hostRow) {
          const rr = hostRow.getBoundingClientRect();
          if (rr.width > 0 || rr.height > 0) {
            targetX = Math.max(16, Math.round(rr.right - 28));
            targetY = Math.round(rr.top + 4);
          }
        }
      }
    }

    const node = streeData && Array.isArray(streeData.nodes)
      ? streeData.nodes.find((n) => n.convId === convId)
      : null;

    if (!node || !node.isSubagent) {
      const { sidebar, row, restoreScrollTop } = await ensureNativeSidebarRow(convId);
      const kebab = row && row.querySelector('[data-testid="conversation-kebab"]');
      if (kebab) {
        kebab.style.transform = '';
        const kr = kebab.getBoundingClientRect();
        const dx = Math.round(targetX - kr.left);
        const dy = Math.round(targetY - kr.top);
        kebab.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
        kebab.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
        kebab.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 }));
        kebab.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, detail: 1 }));

        if (state.langZh) {
          requestAnimationFrame(() => applyI18n(document.body));
          setTimeout(() => { if (state.langZh) applyI18n(document.body); }, 32);
        }

        const onMenuActionCapture = (ev) => {
          const t = ev.target && (ev.target.nodeType === 1 ? ev.target : ev.target.parentElement);
          const mi = t && t.closest && t.closest('[role="menuitem"]');
          if (!mi) return;
          const label = String(mi.textContent || '').trim();
          if (/^(Archive|归档|Archive Conversation|归档对话)$/i.test(label) && node) {
            node.archived = true;
            setTimeout(() => syncSidebarTreeUI(), 80);
          }
          setTimeout(() => {
            scrapeNativeSidebarTitles();
            refreshSessionTree(true);
            if (state.langZh) applyI18n(document.body);
          }, 380);
          setTimeout(() => {
            scrapeNativeSidebarTitles();
            refreshSessionTree(true);
          }, 1450);
        };
        document.addEventListener('click', onMenuActionCapture, true);

        let pollCount = 0;
        const closePoll = setInterval(() => {
          pollCount++;
          if (!document.querySelector('[role="menu"]') || pollCount > 160) {
            clearActiveKebabAnchor();
          } else if (state.langZh) {
            // 确保悬停展开的二级子菜单（Copy / Fork / Split）同样实时完成汉化
            applyI18n(document.body);
          }
        }, 180);

        activeKebabCleanup = () => {
          clearInterval(closePoll);
          document.removeEventListener('click', onMenuActionCapture, true);
          try { kebab.style.transform = ''; } catch (_) {}
          if (sidebar && restoreScrollTop !== null) {
            try { sidebar.scrollTop = restoreScrollTop; } catch (_) {}
          }
        };
        return;
      }
      if (sidebar && restoreScrollTop !== null) {
        try { sidebar.scrollTop = restoreScrollTop; } catch (_) {}
      }
    }

    // 降级菜单：针对已归档父节点或子智能体（不在原生未归档列表中），提供会话树专属右键菜单
    showCtxMenu(
      {
        kind: 'stree-fallback',
        convId,
        title: getStreeDisplayTitle(node || { convId }),
        isSubagent: Boolean(node && node.isSubagent),
        clientX: targetX,
        clientY: targetY,
      },
      targetX,
      targetY,
    );
  }

  function renderSidebarTreeOverlay(overlayEl) {
    if (!overlayEl) return;
    const activeCid = extractConversationId();
    // collapsedSet 控制「父会话 -> 子会话」（默认不在此集合 = 默认展开父子会话）
    const collapsedSet = new Set((streeData && Array.isArray(streeData.collapsedIds)) ? streeData.collapsedIds : []);
    // expandedSubSet 控制「子智能体 Subagents」（默认不在此集合 = 默认折叠子智能体）
    const expandedSubSet = new Set((streeData && Array.isArray(streeData.expandedSubagentIds)) ? streeData.expandedSubagentIds : []);
    if (!streeData) {
      const emptyHtml = '<div class="agy-stree-empty">' + (streeLoading ? '正在扫描本地多级父子会话树...' : '暂无本地会话记录') + '</div>';
      if (emptyHtml !== streeLastOverlayHtml || !overlayEl.childElementCount) {
        streeLastOverlayHtml = emptyHtml;
        overlayEl.innerHTML = emptyHtml;
      }
      return;
    }
    const { roots, sessionChildrenMap, subagentChildrenMap } = buildSidebarTreeHierarchy();
    if (roots.length === 0) {
      const emptyHtml = '<div class="agy-stree-empty">暂无可显示的会话树节点</div>';
      if (emptyHtml !== streeLastOverlayHtml || !overlayEl.childElementCount) {
        streeLastOverlayHtml = emptyHtml;
        overlayEl.innerHTML = emptyHtml;
      }
      return;
    }

    const chevSvg = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>';
    const eyeSvg = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.8 8s2.4-4.2 6.2-4.2S14.2 8 14.2 8s-2.4 4.2-6.2 4.2S1.8 8 1.8 8Z"/><circle cx="8" cy="8" r="1.8"/></svg>';
    const branchSvg = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="4.5" cy="3.5" r="1.5"/><circle cx="11.5" cy="6.5" r="1.5"/><circle cx="4.5" cy="12.5" r="1.5"/><path d="M4.5 5v6M6 3.5h3a2.5 2.5 0 0 1 2.5 2.5v-.5"/></svg>';
    const editSvg = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11.2 2.6l2.2 2.2-7.8 7.8-2.8.6.6-2.8 7.8-7.8Z"/></svg>';
    const archiveSvg = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="3" rx="1"/><path d="M3.2 5.5v7a1 1 0 0 0 1 1h7.6a1 1 0 0 0 1-1v-7M6.3 8.5h3.4"/></svg>';
    const moreSvg = '<svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor"><circle cx="3.5" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.5" cy="8" r="1.25"/></svg>';
    const botMiniSvg = '<svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="11" height="8.5" rx="2"/><path d="M8 2v2.5M5.8 8.5h.01M10.2 8.5h.01"/></svg>';

    const parts = [];
    const childSessCnt = streeData.totalChildSessions || 0;
    const subCnt = streeData.totalSubagents || 0;
    parts.push(
      '<div class="agy-stree-sec">' +
        '<span>父子会话树</span>' +
        '<span>' + childSessCnt + ' 子会话 · ' + subCnt + ' 子智能体(默认折叠)</span>' +
      '</div>'
    );

    const visited = new Set();
    const renderSubagentRow = (subNode, depth) => {
      if (!subNode || visited.has(subNode.convId)) return;
      visited.add(subNode.convId);
      const isActive = activeCid && subNode.convId === activeCid;
      const title = getStreeDisplayTitle(subNode);
      const padLeft = 6 + depth * 14;
      const isRunning = subNode.status === 'running';
      const statusDot = '<span class="agy-stree-dot ' + (isRunning ? 'running' : 'completed') + '" title="' + (isRunning ? '子智能体运行中' : '子智能体已完成') + '"></span>';
      const tipParts = [title, '子智能体 (' + (isRunning ? '运行中' : '已完成') + ')'];
      if (subNode.updatedAt) tipParts.push(formatShortTime(subNode.updatedAt));
      parts.push(
        '<div class="agy-stree-row' + (isActive ? ' active' : '') + ' is-child is-subagent" style="padding-left:' + padLeft + 'px;--stree-depth:' + depth + ';" data-stree-node="' + escHtml(subNode.convId) + '" data-stree-sub="1" title="' + escHtml(tipParts.join(' · ')) + '">' +
          '<span class="agy-stree-chev-spacer">' + statusDot + '</span>' +
          '<span class="agy-stree-title">' + escHtml(title) + '</span>' +
          '<span class="agy-stree-acts">' +
            '<button type="button" class="agy-stree-act-btn" data-stree-act="feed" data-stree-id="' + escHtml(subNode.convId) + '" title="右侧分屏实时查看轨迹">' + eyeSvg + '</button>' +
            '<button type="button" class="agy-stree-act-btn" data-stree-act="alias" data-stree-id="' + escHtml(subNode.convId) + '" title="设置本地显示别名">' + editSvg + '</button>' +
          '</span>' +
        '</div>'
      );
    };

    const walkSession = (node, depth) => {
      if (!node || visited.has(node.convId) || depth > 5) return;
      visited.add(node.convId);
      const sKids = sessionChildrenMap.get(node.convId) || [];
      const aKids = subagentChildrenMap.get(node.convId) || [];
      const hasSessionKids = sKids.length > 0;
      const hasSubKids = aKids.length > 0;
      const hasRunningSub = aKids.some((a) => a.status === 'running');

      // 父子会话默认展开（!collapsedSet.has），子智能体默认折叠（expandedSubSet.has）
      const isSessionCollapsed = hasSessionKids && collapsedSet.has(node.convId);
      const isSubExpanded = hasSubKids && expandedSubSet.has(node.convId);
      const isActive = activeCid && node.convId === activeCid;
      const title = getStreeDisplayTitle(node);
      const padLeft = 6 + depth * 14;
      const shortTime = formatShortTime(node.updatedAt);

      let chevHtml = '';
      if (hasSessionKids) {
        chevHtml = '<button type="button" class="agy-stree-chev' + (isSessionCollapsed ? ' collapsed' : '') + '" data-stree-toggle="' + escHtml(node.convId) + '" title="' + (isSessionCollapsed ? '展开子会话' : '收起子会话') + '">' + chevSvg + '</button>';
      } else if (hasSubKids) {
        chevHtml = '<button type="button" class="agy-stree-chev' + (!isSubExpanded ? ' collapsed' : '') + '" data-stree-subtoggle="' + escHtml(node.convId) + '" title="' + (isSubExpanded ? '收起子智能体' : ('展开 ' + aKids.length + ' 个子智能体')) + '">' + chevSvg + '</button>';
      } else if (depth > 0) {
        chevHtml = '<span class="agy-stree-chev-spacer"><span class="agy-stree-child-glyph">↳</span></span>';
      } else {
        chevHtml = '<span class="agy-stree-chev-spacer"></span>';
      }

      let badgeHtml = '';
      if (hasSessionKids) {
        badgeHtml = '<span class="agy-stree-cnt has-session-kids" title="包含 ' + sKids.length + ' 个子会话">↳' + sKids.length + '</span>';
      } else if (hasSubKids) {
        badgeHtml =
          '<span class="agy-stree-cnt" data-stree-subtoggle="' + escHtml(node.convId) + '" title="' + (isSubExpanded ? '点击收起子智能体' : ('点击展开 ' + aKids.length + ' 个子智能体')) + '">' +
            (hasRunningSub ? '<span class="agy-stree-dot running"></span>' : botMiniSvg) +
            '<span>' + aKids.length + '</span>' +
          '</span>';
      }

      const tipParts = [title];
      if (depth > 0) tipParts.push('子会话');
      if (node.archived) tipParts.push('已归档父会话');
      if (node.workspace) tipParts.push('工作区: ' + node.workspace);
      if (shortTime) tipParts.push(shortTime);

      parts.push(
        '<div class="agy-stree-row' + (isActive ? ' active' : '') + (depth > 0 ? ' is-child' : '') + (node.archived ? ' is-archived-node' : '') + '" style="padding-left:' + padLeft + 'px;--stree-depth:' + depth + ';" data-stree-node="' + escHtml(node.convId) + '" data-stree-sub="0" title="' + escHtml(tipParts.join(' · ')) + '">' +
          chevHtml +
          '<span class="agy-stree-title">' + escHtml(title) + '</span>' +
          (node.archived ? '<span class="agy-stree-arch-tag">已归档</span>' : '') +
          badgeHtml +
          (shortTime ? ('<span class="agy-stree-time">' + escHtml(shortTime) + '</span>') : '') +
          '<span class="agy-stree-acts">' +
            '<button type="button" class="agy-stree-act-btn" data-stree-act="feed" data-stree-id="' + escHtml(node.convId) + '" title="右侧分屏实时查看轨迹">' + eyeSvg + '</button>' +
            '<button type="button" class="agy-stree-act-btn" data-stree-act="parent" data-stree-id="' + escHtml(node.convId) + '" title="调整父子会话层级 / 本地别名">' + branchSvg + '</button>' +
            (!node.archived ? ('<button type="button" class="agy-stree-act-btn" data-stree-act="archive" data-stree-id="' + escHtml(node.convId) + '" title="归档此对话">' + archiveSvg + '</button>') : '') +
            '<button type="button" class="agy-stree-act-btn" data-stree-act="menu" data-stree-id="' + escHtml(node.convId) + '" title="更多操作（重命名 / 置顶 / 分叉 / 归档 / 删除）">' + moreSvg + '</button>' +
          '</span>' +
        '</div>'
      );

      if (hasSessionKids && !isSessionCollapsed) {
        for (const sk of sKids) {
          walkSession(sk, depth + 1);
        }
        // 若该父会话同时拥有子会话与子智能体，把子智能体收纳为默认折叠的紧凑分组行，绝不抢占子会话视觉主次
        if (hasSubKids) {
          const subGroupDepth = depth + 1;
          const subPadLeft = 6 + subGroupDepth * 14;
          parts.push(
            '<button type="button" class="agy-stree-subgroup" style="padding-left:' + subPadLeft + 'px;--stree-depth:' + subGroupDepth + ';" data-stree-subtoggle="' + escHtml(node.convId) + '" title="' + (isSubExpanded ? '收起子智能体列表' : '展开查看该会话派生的子智能体') + '">' +
              '<span class="agy-stree-chev' + (!isSubExpanded ? ' collapsed' : '') + '">' + chevSvg + '</span>' +
              (hasRunningSub ? '<span class="agy-stree-dot running"></span>' : botMiniSvg) +
              '<span>子智能体 (' + aKids.length + ')</span>' +
            '</button>'
          );
          if (isSubExpanded) {
            for (const ak of aKids) {
              renderSubagentRow(ak, depth + 2);
            }
          }
        }
      } else if (!hasSessionKids && hasSubKids && isSubExpanded) {
        for (const ak of aKids) {
          renderSubagentRow(ak, depth + 1);
        }
      }
    };

    for (const r of roots) {
      if (r.isSubagent) renderSubagentRow(r, 0);
      else walkSession(r, 0);
    }
    const nextOverlayHtml = parts.join('');
    if (nextOverlayHtml !== streeLastOverlayHtml || !overlayEl.childElementCount) {
      const prevScrollTop = overlayEl.scrollTop;
      streeLastOverlayHtml = nextOverlayHtml;
      overlayEl.innerHTML = nextOverlayHtml;
      if (prevScrollTop > 0) overlayEl.scrollTop = prevScrollTop;
    }
  }

  function syncNativeRowChildBadges(sidebar) {
    if (!sidebar || !streeData) return;
    const { sessionChildrenMap, subagentChildrenMap, byId } = buildSidebarTreeHierarchy();
    const rows = sidebar.querySelectorAll('[data-testid="conversation-row-sidebar"]');
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const link = row.querySelector('a[href^="/c/"]');
      if (!link) continue;
      const m = String(link.getAttribute('href') || '').match(/\\/c\\/([a-zA-Z0-9_-]{4,120})/);
      const cid = m ? m[1] : '';
      const existing = row.querySelector('[data-agy-injected="sidebar-child-pill"]');
      const sKids = cid ? (sessionChildrenMap.get(cid) || []) : [];
      const aKids = cid ? (subagentChildrenMap.get(cid) || []) : [];
      const selfNode = cid ? byId.get(cid) : null;
      const isChildSess = Boolean(selfNode && selfNode.isChildSession);
      const totalCnt = sKids.length + aKids.length;

      if (totalCnt === 0 && !isChildSess) {
        if (existing) existing.remove();
        continue;
      }

      const label = sKids.length > 0
        ? ('↳ ' + sKids.length)
        : (isChildSess && aKids.length === 0 ? '↳ 子' : ('↳ ' + aKids.length));
      const tip = sKids.length > 0
        ? ('包含 ' + sKids.length + ' 个子会话' + (aKids.length > 0 ? ('与 ' + aKids.length + ' 个子智能体') : '') + '（点击切至会话树查看）')
        : (isChildSess
            ? ('隶属父会话树' + (aKids.length > 0 ? (' · 含 ' + aKids.length + ' 个子智能体') : '') + '（点击切至会话树查看）')
            : ('包含 ' + aKids.length + ' 个子智能体（点击切至会话树按需展开）'));

      const statusHost = row.querySelector('.agy-row-status') || row;
      if (existing) {
        if (existing.parentElement !== statusHost) {
          statusHost.insertBefore(existing, statusHost.firstChild);
        }
        if (existing.textContent !== label) existing.textContent = label;
        existing.title = tip;
        existing.classList.toggle('is-session-pill', sKids.length > 0 || isChildSess);
        continue;
      }
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'agy-stree-native-pill' + ((sKids.length > 0 || isChildSess) ? ' is-session-pill' : '');
      pill.setAttribute('data-agy-injected', 'sidebar-child-pill');
      pill.setAttribute('data-agy-no-i18n', '1');
      pill.setAttribute('data-stree-jump-parent', cid);
      pill.title = tip;
      pill.textContent = label;
      pill.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        state.sidebarTreeMode = 'tree';
        saveState(state);
        syncSidebarTreeUI();
        refreshSessionTree(true);
      });
      statusHost.insertBefore(pill, statusHost.firstChild);
    }
  }

  function cleanupSidebarTree() {
    clearActiveKebabAnchor();
    streeLastBarHtml = '';
    streeLastOverlayHtml = '';
    isUpdatingInjected = true;
    try {
      document.querySelectorAll('[data-agy-injected="sidebar-tree-bar"], [data-agy-injected="sidebar-tree-view"], [data-agy-injected="sidebar-child-pill"]').forEach((el) => el.remove());
      document.querySelectorAll('[data-agy-stree-host="1"]').forEach((el) => el.removeAttribute('data-agy-stree-host'));
      const sidebar = document.querySelector('[data-testid="conversation-list-sidebar"]');
      if (sidebar) sidebar.style.visibility = '';
    } finally {
      isUpdatingInjected = false;
    }
    if (typeof renderAutoResumeBanner === 'function') {
      renderAutoResumeBanner();
    }
  }

  function syncSidebarTreeUI() {
    const sidebar = document.querySelector('[data-testid="conversation-list-sidebar"]');
    if (!sidebar || !sidebar.parentElement) return;
    const hostParent = sidebar.parentElement;

    scrapeNativeSidebarTitles();
    if (!streeData && !streeLoading && hasNativeBridge()) {
      refreshSessionTree(false);
    }

    isUpdatingInjected = true;
    try {
      if (hostParent.getAttribute('data-agy-stree-host') !== '1') {
        hostParent.setAttribute('data-agy-stree-host', '1');
      }
      let bar = hostParent.querySelector('[data-agy-injected="sidebar-tree-bar"]');
      if (!bar) {
        streeLastBarHtml = '';
        bar = document.createElement('div');
        bar.className = 'agy-stree-bar';
        bar.setAttribute('data-agy-injected', 'sidebar-tree-bar');
        bar.setAttribute('data-agy-no-i18n', '1');
        hostParent.insertBefore(bar, sidebar);
        bar.addEventListener('click', (e) => {
          const modeBtn = e.target.closest('[data-stree-mode]');
          if (modeBtn) {
            const m = modeBtn.getAttribute('data-stree-mode') === 'tree' ? 'tree' : 'native';
            if (state.sidebarTreeMode !== m) {
              state.sidebarTreeMode = m;
              saveState(state);
              syncSidebarTreeUI();
              if (m === 'tree') refreshSessionTree(true);
            }
            return;
          }
          const archToggleBtn = e.target.closest('[data-stree-archived-toggle]');
          if (archToggleBtn) {
            streeShowArchived = !streeShowArchived;
            syncSidebarTreeUI();
            showToast(streeShowArchived ? '已显示已归档会话' : '已隐藏独立归档会话');
            return;
          }
          const refBtn = e.target.closest('[data-stree-refresh]');
          if (refBtn) {
            refreshSessionTree(true);
            showToast('已刷新多级父子会话树');
          }
        });
      }

      const childSessTotal = (streeData && streeData.totalChildSessions) || 0;
      const archivedTotal = streeData
        ? ((streeData.nodes || []).filter((n) => !n.isSubagent && n.archived).length)
        : 0;
      const isTree = state.sidebarTreeMode === 'tree';
      const nextBarHtml =
        '<div class="agy-stree-seg">' +
          '<button type="button" class="agy-stree-seg-btn' + (!isTree ? ' active' : '') + '" data-stree-mode="native">原生列表</button>' +
          '<button type="button" class="agy-stree-seg-btn' + (isTree ? ' active' : '') + '" data-stree-mode="tree">会话树' + (childSessTotal > 0 ? (' (' + childSessTotal + ')') : '') + '</button>' +
        '</div>' +
        '<div class="agy-stree-bar-tools">' +
          (isTree && archivedTotal > 0
            ? ('<button type="button" class="agy-stree-mini-btn' + (streeShowArchived ? ' active' : '') + '" data-stree-archived-toggle="1" title="' + (streeShowArchived ? '点击隐藏已归档对话' : ('点击显示 ' + archivedTotal + ' 个已归档对话')) + '">归档 ' + archivedTotal + '</button>')
            : '') +
          '<button type="button" class="agy-stree-mini-btn" data-stree-refresh="1" title="重新扫描父子会话树">↻</button>' +
        '</div>';
      if (nextBarHtml !== streeLastBarHtml || !bar.childElementCount) {
        streeLastBarHtml = nextBarHtml;
        bar.innerHTML = nextBarHtml;
      }

      let overlay = hostParent.querySelector('[data-agy-injected="sidebar-tree-view"]');
      if (isTree) {
        if (!overlay) {
          streeLastOverlayHtml = '';
          overlay = document.createElement('div');
          overlay.className = 'agy-stree-overlay';
          overlay.setAttribute('data-agy-injected', 'sidebar-tree-view');
          overlay.setAttribute('data-agy-no-i18n', '1');
          hostParent.appendChild(overlay);
          overlay.addEventListener('click', async (e) => {
            const subToggleBtn = e.target.closest('[data-stree-subtoggle]');
            if (subToggleBtn) {
              e.stopPropagation();
              const cid = subToggleBtn.getAttribute('data-stree-subtoggle');
              if (cid) {
                const res = await callNativeBridge('update-session-tree', { op: 'toggle-subagents', convId: cid });
                if (res && res.ok && streeData) {
                  streeData.expandedSubagentIds = res.expandedSubagentIds || [];
                  renderSidebarTreeOverlay(overlay);
                }
              }
              return;
            }
            const toggleBtn = e.target.closest('[data-stree-toggle]');
            if (toggleBtn) {
              e.stopPropagation();
              const cid = toggleBtn.getAttribute('data-stree-toggle');
              if (cid) {
                const res = await callNativeBridge('update-session-tree', { op: 'toggle-collapse', convId: cid });
                if (res && res.ok && streeData) {
                  streeData.collapsedIds = res.collapsedIds || [];
                  renderSidebarTreeOverlay(overlay);
                }
              }
              return;
            }
            const actBtn = e.target.closest('[data-stree-act]');
            if (actBtn) {
              e.stopPropagation();
              const act = actBtn.getAttribute('data-stree-act');
              const cid = actBtn.getAttribute('data-stree-id') || '';
              if (!cid) return;
              const node = streeData && (streeData.nodes || []).find((n) => n.convId === cid);
              if (act === 'feed') {
                openSubsessionFeedDrawer(cid, getStreeDisplayTitle(node || { convId: cid }));
              } else if (act === 'parent') {
                openStreePickerModal(cid, 'parent');
              } else if (act === 'alias') {
                openStreePickerModal(cid, 'alias');
              } else if (act === 'archive') {
                await triggerTreeRowNativeArchive(cid);
              } else if (act === 'menu') {
                await triggerTreeRowNativeMenu(cid, actBtn, e.clientX, e.clientY);
              }
              return;
            }
            const row = e.target.closest('[data-stree-node]');
            if (row) {
              const cid = row.getAttribute('data-stree-node') || '';
              const isSub = row.getAttribute('data-stree-sub') === '1';
              if (!cid) return;
              const node = streeData && (streeData.nodes || []).find((n) => n.convId === cid);
              if (isSub) {
                openSubsessionFeedDrawer(cid, getStreeDisplayTitle(node || { convId: cid }));
              } else {
                navigateToConversation(cid);
                setTimeout(() => syncSidebarTreeUI(), 180);
              }
            }
          });
          overlay.addEventListener('contextmenu', async (e) => {
            const row = e.target && e.target.closest && e.target.closest('[data-stree-node]');
            if (!row) return;
            e.preventDefault();
            e.stopPropagation();
            const cid = row.getAttribute('data-stree-node') || '';
            if (!cid) return;
            await triggerTreeRowNativeMenu(cid, null, e.clientX, e.clientY);
          });
        }
        const barH = Math.max(32, Math.round(bar.getBoundingClientRect().height) || 36);
        if (overlay.style.top !== (barH + 'px')) overlay.style.top = barH + 'px';
        sidebar.style.visibility = 'hidden';
        renderSidebarTreeOverlay(overlay);
      } else {
        if (overlay) {
          overlay.remove();
          streeLastOverlayHtml = '';
        }
        sidebar.style.visibility = '';
        syncNativeRowChildBadges(sidebar);
      }
    } finally {
      isUpdatingInjected = false;
    }
    if (typeof renderAutoResumeBanner === 'function') {
      renderAutoResumeBanner();
    }
  }

  function toggleSidebarTreeMode(forceMode) {
    const next = (forceMode === 'tree' || forceMode === 'native')
      ? forceMode
      : (state.sidebarTreeMode === 'tree' ? 'native' : 'tree');
    state.sidebarTreeMode = next;
    saveState(state);
    syncSidebarTreeUI();
    if (next === 'tree') refreshSessionTree(true);
    showToast(next === 'tree' ? '已切换至左侧栏多级父子会话树' : '已切换回原生会话列表');
    return next;
  }

  function stopSubfeedAutoTimer() {
    if (subfeedAutoTimer) {
      clearInterval(subfeedAutoTimer);
      subfeedAutoTimer = null;
    }
  }

  function renderSubsessionFeedDrawer() {
    subfeedBackdrop.className = 'subfeed-backdrop' + (subfeedOpen ? ' open' : '');
    if (!subfeedOpen) return;
    const d = subfeedData;
    const statusBadge = d && d.ok
      ? (d.status === 'running'
          ? '<span class="pill-badge" style="color:#38BDF8;border-color:rgba(56,189,248,0.45);">运行中</span>'
          : '<span class="holo-badge-verified">已完成</span>')
      : '<span class="kbd">加载中</span>';

    let listHtml = '';
    if (subfeedLoading && !d) {
      listHtml = '<div class="cmdp-empty">正在读取子会话本地轨迹...</div>';
    } else if (!d || !d.ok) {
      listHtml = '<div class="cmdp-empty">' + escHtml((d && d.error) || '暂无子会话轨迹数据') + '</div>';
    } else if (!Array.isArray(d.turns) || d.turns.length === 0) {
      listHtml = '<div class="cmdp-empty">该子会话尚未产生可读对话步骤</div>';
    } else {
      listHtml = d.turns.map((it) =>
        '<div class="subfeed-item kind-' + escHtml(it.kind || 'assistant') + '">' +
          '<div class="subfeed-item-head">' +
            '<span>' + escHtml(it.label || it.kind) + '</span>' +
            '<span>' + escHtml(formatShortTime(it.ts)) + '</span>' +
          '</div>' +
          '<div class="subfeed-item-body">' + escHtml(it.text || '') + '</div>' +
        '</div>'
      ).join('');
    }

    subfeedBackdrop.innerHTML =
      '<div class="subfeed-drawer">' +
        '<div class="git-head">' +
          '<div class="head-title" style="min-width:0;">' +
            uiIcon('layers', 14) +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escHtml(subfeedTitle || subfeedConvId) + '</span>' +
            statusBadge +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">' +
            '<button type="button" class="mini-act-btn" data-subfeed-act="open-native" title="直接切换到此原生全屏会话">' + uiIcon('external', 11) + '<span>全屏打开</span></button>' +
            '<button type="button" class="mini-act-btn" data-subfeed-act="export" title="导出此子会话 Markdown">' + uiIcon('download', 11) + '</button>' +
            '<button type="button" class="mini-act-btn" data-subfeed-act="refresh" title="刷新轨迹">↻</button>' +
            '<button type="button" class="icon-btn" data-subfeed-act="close" title="关闭 (Esc)">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="git-cwd-bar" style="justify-content:space-between;font-size:10.5px;color:var(--d-muted);">' +
          '<span style="font-family:ui-monospace,Consolas,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">ID: ' + escHtml(subfeedConvId) + '</span>' +
          (d && d.ok ? ('<span>' + (d.totalTurns || 0) + ' 轮 · ' + (d.totalToolSteps || 0) + ' 工具步</span>') : '') +
        '</div>' +
        '<div class="subfeed-list">' + listHtml + '</div>' +
      '</div>';
  }

  async function refreshSubsessionFeed() {
    if (!hasNativeBridge() || !subfeedConvId) return;
    const seq = ++subfeedSeq;
    subfeedLoading = true;
    renderSubsessionFeedDrawer();
    const res = await callNativeBridge('read-subsession-feed', { conversationId: subfeedConvId, limit: 40 });
    if (seq !== subfeedSeq) return;
    subfeedLoading = false;
    subfeedData = res;
    renderSubsessionFeedDrawer();
    if (res && res.ok && res.status === 'running' && subfeedOpen) {
      if (!subfeedAutoTimer) {
        subfeedAutoTimer = setInterval(() => {
          if (subfeedOpen) refreshSubsessionFeed();
          else stopSubfeedAutoTimer();
        }, 3500);
      }
    } else {
      stopSubfeedAutoTimer();
    }
  }

  function openSubsessionFeedDrawer(convId, title) {
    if (!convId) return;
    closeFloatingOverlays('subfeed');
    renderDock();
    subfeedConvId = convId;
    subfeedTitle = title || convId;
    subfeedData = null;
    subfeedOpen = true;
    stopSubfeedAutoTimer();
    renderSubsessionFeedDrawer();
    refreshSubsessionFeed();
  }

  function closeSubsessionFeedDrawer() {
    if (!subfeedOpen) return;
    subfeedOpen = false;
    stopSubfeedAutoTimer();
    subfeedBackdrop.classList.remove('open');
  }

  subfeedBackdrop.addEventListener('click', (e) => {
    if (e.target === subfeedBackdrop) {
      closeSubsessionFeedDrawer();
      return;
    }
    const actBtn = e.target.closest('[data-subfeed-act]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-subfeed-act');
    if (act === 'close') closeSubsessionFeedDrawer();
    else if (act === 'refresh') refreshSubsessionFeed();
    else if (act === 'export' && subfeedConvId) {
      const cid = subfeedConvId;
      closeSubsessionFeedDrawer();
      openExportModal(cid);
    } else if (act === 'open-native' && subfeedConvId) {
      const cid = subfeedConvId;
      closeSubsessionFeedDrawer();
      navigateToConversation(cid);
    }
  });

  function renderStreePickerModal() {
    streePickBackdrop.className = 'stree-pick-backdrop' + (streePickOpen ? ' open' : '');
    if (!streePickOpen) return;
    const nodes = (streeData && Array.isArray(streeData.nodes)) ? streeData.nodes : [];
    const targetNode = nodes.find((n) => n.convId === streePickTargetId);
    const targetTitle = getStreeDisplayTitle(targetNode || { convId: streePickTargetId });

    if (streePickMode === 'alias') {
      const curAlias = (targetNode && targetNode.alias) || '';
      streePickBackdrop.innerHTML =
        '<div class="stree-pick-modal">' +
          '<div class="git-head">' +
            '<div class="head-title">' + uiIcon('layers', 13) + '<span>设置会话本地别名</span></div>' +
            '<button type="button" class="icon-btn" data-stpick-close="1">×</button>' +
          '</div>' +
          '<div style="padding:12px 14px;display:flex;flex-direction:column;gap:9px;">' +
            '<div class="row-sub">原会话：' + escHtml(targetNode ? targetNode.rawTitle : streePickTargetId) + '</div>' +
            '<input type="text" class="font-input" id="agy-stpick-alias" value="' + escHtml(curAlias) + '" placeholder="输入易读显示名（留空则恢复默认标题）" maxlength="64" />' +
            '<div style="display:flex;justify-content:flex-end;gap:6px;">' +
              '<button type="button" class="mini-act-btn" data-stpick-close="1">取消</button>' +
              '<button type="button" class="pv-btn active" data-stpick-save-alias="1">保存别名</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      const inp = streePickBackdrop.querySelector('#agy-stpick-alias');
      if (inp) inp.focus();
      return;
    }

    // parent picker mode：过滤掉自身与所有后代（前端提前规避循环嵌套）
    const { childrenMap } = buildSidebarTreeHierarchy();
    const blocked = new Set([streePickTargetId]);
    const collectDesc = (id) => {
      for (const k of (childrenMap.get(id) || [])) {
        if (!blocked.has(k.convId)) {
          blocked.add(k.convId);
          collectDesc(k.convId);
        }
      }
    };
    collectDesc(streePickTargetId);

    const q = streePickQuery.trim().toLowerCase();
    const candidates = nodes.filter((n) => {
      if (blocked.has(n.convId) || n.isSubagent) return false;
      if (!q) return true;
      const hay = (getStreeDisplayTitle(n) + ' ' + (n.workspace || '') + ' ' + n.convId).toLowerCase();
      return hay.includes(q);
    }).slice(0, 35);

    const isNested = Boolean(targetNode && (targetNode.isManualParent || targetNode.isChildSession));
    const listHtml = candidates.length > 0
      ? candidates.map((n) =>
          '<button type="button" class="stree-pick-item" data-stpick-parent="' + escHtml(n.convId) + '">' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">' + escHtml(getStreeDisplayTitle(n)) + '</span>' +
            '<span class="cmdp-hit-meta">' + (n.workspace ? ('<span class="pill-badge">' + escHtml(n.workspace) + '</span>') : '') + '<span>' + escHtml(formatShortTime(n.updatedAt)) + '</span></span>' +
          '</button>'
        ).join('')
      : '<div class="cmdp-empty">未找到可选的父会话</div>';

    streePickBackdrop.innerHTML =
      '<div class="stree-pick-modal">' +
        '<div class="git-head">' +
          '<div class="head-title">' + uiIcon('gitBranch', 13) + '<span>将「' + escHtml(targetTitle.slice(0, 22)) + '」挂为子会话</span></div>' +
          '<button type="button" class="icon-btn" data-stpick-close="1">×</button>' +
        '</div>' +
        '<div class="git-cwd-bar">' +
          '<input type="text" class="font-input" id="agy-stpick-search" value="' + escHtml(streePickQuery) + '" placeholder="筛选目标父会话..." />' +
          '<button type="button" class="mini-act-btn" data-stpick-switch-alias="1">本地别名</button>' +
          (isNested ? '<button type="button" class="mini-act-btn" data-stpick-unparent="1">移回顶层</button>' : '') +
        '</div>' +
        '<div class="stree-pick-list">' + listHtml + '</div>' +
      '</div>';

    const sInp = streePickBackdrop.querySelector('#agy-stpick-search');
    if (sInp) {
      sInp.focus();
      try { sInp.setSelectionRange(sInp.value.length, sInp.value.length); } catch (_) {}
    }
  }

  function openStreePickerModal(targetConvId, mode) {
    closeFloatingOverlays('streePick');
    renderDock();
    streePickTargetId = targetConvId;
    streePickMode = mode === 'alias' ? 'alias' : 'parent';
    streePickQuery = '';
    streePickOpen = true;
    renderStreePickerModal();
  }

  function closeStreePickerModal() {
    if (!streePickOpen) return;
    streePickOpen = false;
    streePickBackdrop.classList.remove('open');
  }

  streePickBackdrop.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'agy-stpick-search') {
      streePickQuery = e.target.value || '';
      renderStreePickerModal();
    }
  });

  streePickBackdrop.addEventListener('click', async (e) => {
    if (e.target === streePickBackdrop || e.target.closest('[data-stpick-close]')) {
      closeStreePickerModal();
      return;
    }
    if (e.target.closest('[data-stpick-switch-alias]')) {
      streePickMode = 'alias';
      renderStreePickerModal();
      return;
    }
    if (e.target.closest('[data-stpick-unparent]')) {
      const res = await callNativeBridge('update-session-tree', { op: 'unparent', convId: streePickTargetId });
      closeStreePickerModal();
      if (res && res.ok) {
        await refreshSessionTree(true);
        showToast('已将该会话移回顶层');
      } else {
        showToast((res && res.error) || '操作失败');
      }
      return;
    }
    if (e.target.closest('[data-stpick-save-alias]')) {
      const inp = streePickBackdrop.querySelector('#agy-stpick-alias');
      const alias = inp ? inp.value.trim() : '';
      const res = await callNativeBridge('update-session-tree', { op: 'set-alias', convId: streePickTargetId, alias });
      closeStreePickerModal();
      if (res && res.ok) {
        await refreshSessionTree(true);
        showToast(alias ? ('已更新别名：' + alias) : '已恢复默认标题');
      } else {
        showToast((res && res.error) || '保存别名失败');
      }
      return;
    }
    const pBtn = e.target.closest('[data-stpick-parent]');
    if (pBtn) {
      const parentId = pBtn.getAttribute('data-stpick-parent') || '';
      const res = await callNativeBridge('update-session-tree', { op: 'set-parent', convId: streePickTargetId, parentId });
      closeStreePickerModal();
      if (res && res.ok) {
        await refreshSessionTree(true);
        showToast('已挂接为多级子会话');
      } else {
        showToast((res && res.error) || '挂接父会话失败');
      }
    }
  });

  topCmdPill.addEventListener('click', () => {
    openCommandPalette('commands', '');
  });

  topGitPill.addEventListener('click', () => {
    openGitDrawer();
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
    const turnBtn = e.target.closest('[data-breakdown-turn]');
    if (turnBtn) {
      const tIdx = Number(turnBtn.getAttribute('data-breakdown-turn')) || 1;
      vialCardOpen = false;
      renderDock();
      scrollToConversationTurn(tIdx);
      return;
    }
    const tabBtn = e.target.closest('[data-holo-tab]');
    if (tabBtn) {
      vialTab = tabBtn.getAttribute('data-holo-tab') || 'quota';
      if (vialTab === 'breakdown') {
        loadContextBreakdown(true);
      } else {
        renderVial();
      }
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
      if (vialTab === 'breakdown') await loadContextBreakdown(true);
      showToast('已刷新本地遥测与 5h / 7d 配额统计');
    } else if (act === 'quick-compact') {
      vialCardOpen = false;
      renderDock();
      triggerQuickCompact();
    } else if (act === 'official-usage') {
      await openNativeUsageView();
    } else if (act === 'refresh-official-usage') {
      await openNativeUsageView({ forceRefresh: true });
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
    } else if (act === 'open-export') {
      vialCardOpen = false;
      renderDock();
      openExportModal();
    } else if (act === 'toggle-auto-resume') {
      state.quotaAutoResume = !state.quotaAutoResume;
      saveState(state);
      if (state.quotaAutoResume) ensureAutoResumeTicker();
      else if (!autoResumeStore.task) stopAutoResumeTicker();
      renderVial();
      renderDock();
      showToast(state.quotaAutoResume ? '已开启额度耗尽自动续跑' : '已关闭额度耗尽自动续跑');
    } else if (act === 'arm-auto-resume-5h') {
      armQuotaAutoResume({ manual: true });
    } else if (act === 'arm-auto-resume-5m') {
      armQuotaAutoResume({ manual: true, waitMs: 5 * 60 * 1000, reason: '手动预约 5 分钟后自动续跑' });
    } else if (act === 'arm-auto-resume-30m') {
      armQuotaAutoResume({ manual: true, waitMs: 30 * 60 * 1000, reason: '手动预约 30 分钟后自动续跑' });
    } else if (act === 'ar-now') {
      vialCardOpen = false;
      renderDock();
      executeQuotaAutoResume(true);
    } else if (act === 'ar-snooze') {
      snoozeQuotaAutoResume(5 * 60 * 1000);
    } else if (act === 'ar-cancel') {
      cancelQuotaAutoResume('已取消额度恢复自动续跑', true);
    }
  });

  let vialBtnRefs = null;
  let vialCardRefs = null;
  let lastHoloMainHtml = '';

  function ensureMiniVialBtnDom() {
    if (vialBtnRefs && vialBtn.contains(vialBtnRefs.levelG)) return vialBtnRefs;
    vialBtn.innerHTML =
      '<span class="vial-glass">' +
        '<svg class="vial-svg" viewBox="0 0 16 22" preserveAspectRatio="none">' +
          '<g class="vial-mini-level" style="transform:translate3d(0,18px,0);">' +
            '<path class="vial-wave-back" d="M0 2 Q4 0.5 8 2 T16 2 T24 2 T32 2 L32 28 L0 28 Z" fill="#7C5CFA" />' +
            '<path class="vial-wave" d="M0 2 Q4 3.6 8 2 T16 2 T24 2 T32 2 L32 28 L0 28 Z" fill="#4F6DF5" />' +
          '</g>' +
        '</svg>' +
      '</span>' +
      '<span class="vial-pct-txt">0%</span>';
    vialBtnRefs = {
      levelG: vialBtn.querySelector('.vial-mini-level'),
      waveBack: vialBtn.querySelector('.vial-wave-back'),
      waveFront: vialBtn.querySelector('.vial-wave'),
      pctTxt: vialBtn.querySelector('.vial-pct-txt'),
    };
    return vialBtnRefs;
  }

  function ensureVialCardDom() {
    if (vialCardRefs && vialCard.contains(vialCardRefs.liquidG)) return vialCardRefs;
    vialCard.innerHTML =
      '<div class="holo-top">' +
        '<div class="holo-tabs">' +
          '<button type="button" class="holo-tab" data-holo-tab="quota">遥测与配额</button>' +
          '<button type="button" class="holo-tab" data-holo-tab="breakdown">占用透视</button>' +
          '<button type="button" class="holo-tab" data-holo-tab="activity">冒险日志</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:4px;">' +
          '<button type="button" class="mini-act-btn" data-holo-act="open-export" title="导出当前会话 Markdown / 新会话交接摘要 (/export)">' + uiIcon('download', 11) + '<span>导出</span></button>' +
          '<button type="button" class="mini-act-btn holo-effort-btn" data-holo-act="open-effort">✦ 高</button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="refresh" title="刷新遥测">↻</button>' +
          '<button type="button" class="icon-btn" data-holo-act="close" title="关闭">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="holo-body">' +
        '<div class="holo-vial-col">' +
          '<div class="holo-vial-head"><span>512K</span><strong class="holo-pct-strong">0.0%</strong></div>' +
          '<div class="holo-tube-wrap">' +
            '<div class="holo-tube">' +
              '<svg class="vial-svg" viewBox="0 0 34 148" preserveAspectRatio="none">' +
                '<defs>' +
                  '<linearGradient id="agyTubeGrad" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop class="holo-grad-top" offset="0%" stop-color="#4F6DF5" stop-opacity="0.96" />' +
                    '<stop class="holo-grad-bot" offset="100%" stop-color="#7C5CFA" stop-opacity="0.99" />' +
                  '</linearGradient>' +
                  '<clipPath id="agyTubeLiquidClip">' +
                    '<rect class="holo-clip-rect" x="0" y="138" width="34" height="12" />' +
                  '</clipPath>' +
                '</defs>' +
                '<g class="holo-liquid-group" style="transform:translate3d(0,136px,0);">' +
                  '<path class="vial-wave-back" d="M0 4 Q8.5 1.8 17 4 T34 4 T51 4 T68 4 L68 164 L0 164 Z" fill="#7C5CFA" />' +
                  '<path class="vial-wave" d="M0 4 Q8.5 6.6 17 4 T34 4 T51 4 T68 4 L68 164 L0 164 Z" fill="url(#agyTubeGrad)" />' +
                  '<path class="vial-wave-crest" d="M0 4 Q8.5 6.6 17 4 T34 4 T51 4 T68 4" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="0.9" />' +
                '</g>' +
                '<g clip-path="url(#agyTubeLiquidClip)">' +
                  '<circle class="vial-bubble" cx="10.5" cy="142" r="1.55" fill="#FFFFFF" />' +
                  '<circle class="vial-bubble-b" cx="23.5" cy="144" r="1.2" fill="#FFFFFF" />' +
                  '<circle class="vial-bubble-c" cx="17" cy="145" r="0.95" fill="#FFFFFF" />' +
                '</g>' +
              '</svg>' +
            '</div>' +
            '<div class="holo-ticks"><span>384k</span><span>256k</span><span>128k</span></div>' +
          '</div>' +
          '<div class="holo-status-pill"><span class="holo-status-dot idle"></span><span class="holo-status-txt">IDLE</span></div>' +
        '</div>' +
        '<div class="holo-main-col"></div>' +
      '</div>' +
      '<div class="holo-foot">' +
        '<span class="holo-storage-txt">本地轨迹 0 MB</span>' +
        '<div class="holo-foot-actions">' +
          '<button type="button" class="mini-act-btn" data-holo-act="open-brain">' + uiIcon('folder', 12) + '<span>目录</span></button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="clean-scratch">' + uiIcon('clean', 12) + '<span>清理临时</span></button>' +
        '</div>' +
      '</div>';
    lastHoloMainHtml = '';
    vialCardRefs = {
      tabs: Array.from(vialCard.querySelectorAll('.holo-tab[data-holo-tab]')),
      effortBtn: vialCard.querySelector('.holo-effort-btn'),
      pctStrong: vialCard.querySelector('.holo-pct-strong'),
      gradTop: vialCard.querySelector('.holo-grad-top'),
      gradBot: vialCard.querySelector('.holo-grad-bot'),
      clipRect: vialCard.querySelector('.holo-clip-rect'),
      liquidG: vialCard.querySelector('.holo-liquid-group'),
      waveBack: vialCard.querySelector('.holo-tube .vial-wave-back'),
      statusDot: vialCard.querySelector('.holo-status-dot'),
      statusTxt: vialCard.querySelector('.holo-status-txt'),
      mainCol: vialCard.querySelector('.holo-main-col'),
      storageTxt: vialCard.querySelector('.holo-storage-txt'),
    };
    return vialCardRefs;
  }

  function renderVial() {
    const showVialBtn = Boolean(state.showVial);
    const showQuotaBtn = Boolean(state.showTopQuota);
    const showCmdBtn = Boolean(state.showTopCmd);
    const showGitBtn = Boolean(state.showTopGit);
    const canShowCard = showVialBtn || showQuotaBtn;

    vialBtn.classList.toggle('hidden', !showVialBtn);
    topQuotaPill.classList.toggle('hidden', !showQuotaBtn);
    topCmdPill.classList.toggle('hidden', !showCmdBtn);
    topGitPill.classList.toggle('hidden', !showGitBtn);
    vialCard.className = 'vial-card' + (vialCardOpen ? ' open' : '');
    if (!showVialBtn && !showQuotaBtn && !vialCardOpen) return;

    const active = PAYLOAD.themes[state.theme];
    const isLight = Boolean(active && active.mode === 'light');
    const pct = Math.min(100, Math.max(0, Number(telemetry.pct) || 0));
    const pctRound = Math.round(pct);
    let liquidColor = active ? active.tokens.vialLiquid : '#4F6DF5';
    let liquidDeep = active ? active.tokens.vialLiquidDeep : '#7C5CFA';
    if (telemetry.compactedPending) {
      liquidColor = active ? active.tokens.success : '#34D399';
      liquidDeep = '#059669';
    } else if (pct >= 80) {
      liquidColor = active ? active.tokens.error : '#F43F5E';
      liquidDeep = '#BE123C';
    } else if (pct >= 55) {
      liquidColor = isLight ? '#F59E0B' : (active ? active.tokens.warning : '#FBBF24');
      liquidDeep = '#D97706';
    }

    if (showVialBtn) {
      const yLevel = Math.round(22 - (pct / 100) * 18);
      const vialBtnSig = yLevel + '|' + pctRound + '|' + liquidColor + '|' + liquidDeep;
      if (vialBtnSig !== lastVialBtnSig) {
        lastVialBtnSig = vialBtnSig;
        const mini = ensureMiniVialBtnDom();
        mini.levelG.style.transform = 'translate3d(0,' + (yLevel - 2) + 'px,0)';
        mini.waveBack.setAttribute('fill', liquidDeep);
        mini.waveFront.setAttribute('fill', liquidColor);
        mini.pctTxt.textContent = pctRound + '%';
      }
    }

    // 5h 额度 & 缓存命中迷你胶囊 + 详情弹窗共享校准配额视图（即使关闭顶栏额度按钮，展开详情卡片仍可正常渲染）
    const calQuota = (showQuotaBtn || vialCardOpen) ? getCalibratedQuotaView(telemetry) : null;
    const primaryPool = (calQuota && calQuota.primaryPool) || { remainingPct: 100, resetText: 'READY' };
    const weeklyInfo = (calQuota && calQuota.weekly) || { remainingPct: 100, resetText: 'READY', usedTokens7d: 0, calls7d: 0 };

    if (showQuotaBtn) {
      const arTask = autoResumeStore && autoResumeStore.task;
      const topCacheStr = telemetry.source === 'transcript' ? ('缓存 ' + telemetry.cacheHitPct.toFixed(0) + '%') : ('上下文 ' + pctRound + '%');
      const syncHint = calQuota.calibrated ? (' · 官方已对齐(' + formatShortTime(new Date(calQuota.syncedAtMs).toISOString()) + ')') : ' · 划过官方用量可自动对齐';
      const arHint = arTask ? (' · 自动续跑排期中（预计 ' + formatResumeClock(arTask.resumeAtMs) + '）') : '';
      topQuotaPill.classList.toggle('has-resume', Boolean(arTask));
      topQuotaPill.title = '5h 余量 ' + primaryPool.remainingPct + '%（' + (primaryPool.resetText || 'READY') + '） · 周余量(7d) ' + weeklyInfo.remainingPct + '%（' + (weeklyInfo.resetText || 'READY') + '） · ' + topCacheStr + syncHint + arHint + '（Alt+Shift+Q 展开详情）';
      const topPillSig = (primaryPool.id || '') + '|' + primaryPool.remainingPct + '|' + topCacheStr + '|' + (arTask ? (arTask.status + ':' + arTask.resumeAtMs) : '0');
      if (topPillSig !== lastTopPillSig) {
        lastTopPillSig = topPillSig;
        topQuotaPill.innerHTML =
          (arTask ? '<span class="top-quota-ar-dot" title="额度恢复自动续跑已排期"></span>' : '') +
          '<span class="top-quota-bar"><span class="top-quota-bar-fill" style="width:' + primaryPool.remainingPct + '%;"></span></span>' +
          '<span>5h ' + primaryPool.remainingPct + '%</span>' +
          '<span class="top-quota-muted">· ' + (arTask ? ('续跑 ' + formatResumeClock(arTask.resumeAtMs)) : topCacheStr) + '</span>';
      }
    }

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
    if (vialTab === 'breakdown') {
      const b = breakdownData;
      if (breakdownLoading && !b) {
        rightHtml = '<div class="holo-box"><div class="row-sub">正在分析当前会话的上下文构成与 Top 5 占用源...</div></div>';
      } else if (!b || !b.totalTokens) {
        rightHtml =
          '<div class="holo-box">' +
            '<div class="holo-row"><span style="font-weight:600;">/context 占用透视</span><button type="button" class="mini-act-btn" data-holo-act="refresh">↻ 重新采样</button></div>' +
            '<div class="row-sub">当前会话暂无可拆解的本地上下文记录（开启新对话发送消息后自动可查）。</div>' +
          '</div>';
      } else {
        const cats = Array.isArray(b.categories) ? b.categories : [];
        const segsHtml = cats.map((c) =>
          '<div class="spectrum-seg" style="width:' + Math.max(0, Number(c.pct) || 0) + '%;background:' + escHtml(c.color || '#60A5FA') + ';" title="' + escHtml(c.label) + ' ' + c.pct + '%"></div>'
        ).join('');
        const legendHtml = cats.map((c) =>
          '<div class="breakdown-item">' +
            '<span class="breakdown-l"><span class="breakdown-dot" style="background:' + escHtml(c.color || '#60A5FA') + ';"></span>' + escHtml(c.label) + '</span>' +
            '<span class="breakdown-v">' + formatCompactNum(c.tokens) + ' · ' + c.pct + '%</span>' +
          '</div>'
        ).join('');
        const typeIcoMap = { user: 'user', model: 'cpu', tools: 'terminal' };
        const topList = Array.isArray(b.topConsumers) ? b.topConsumers : [];
        const topHtml = topList.length > 0
          ? topList.map((item) => {
              const dispTurn = Number(item.turnIndex) || 1;
              const jumpTurn = Number(item.domTurnIndex || item.turnIndex) || 1;
              return (
                '<button type="button" class="ctx-top-item" data-breakdown-turn="' + jumpTurn + '" title="点击滚动定位至第 ' + dispTurn + ' 轮附近">' +
                  '<span class="ctx-top-l">' +
                    '<span class="ctx-turn-tag">#T' + dispTurn + '</span>' +
                    uiIcon(typeIcoMap[item.type] || 'layers', 12) +
                    '<span class="ctx-top-meta">' +
                      '<span class="ctx-top-label">' + escHtml(item.label) + '</span>' +
                      '<span class="ctx-top-sum">' + escHtml(item.summary) + '</span>' +
                    '</span>' +
                  '</span>' +
                  '<span class="ctx-top-r">' +
                    '<strong>~' + formatCompactNum(item.tokens) + '</strong>' +
                    '<span style="color:var(--d-muted);">' + item.pct + '%</span>' +
                  '</span>' +
                '</button>'
              );
            }).join('')
          : '<div class="row-sub">当前有效窗口内暂无大体积轮次</div>';

        const compactBanner = b.recommendCompact
          ? ('<div class="ctx-compact-banner">' +
              '<span>' + escHtml(b.reason || '上下文占用偏高，建议立即执行 /compact 压缩释放窗口') + '</span>' +
              '<button type="button" class="mini-act-btn" data-holo-act="quick-compact" style="flex-shrink:0;">' + uiIcon('compact', 11) + '<span>/compact</span></button>' +
            '</div>')
          : '';

        rightHtml =
          '<div class="holo-box">' +
            '<div class="holo-row">' +
              '<span style="font-weight:600;display:inline-flex;align-items:center;gap:5px;">' + uiIcon('layers', 12) + '<span>四维构成透视</span>' + (b.hasCompacted ? '<span class="holo-badge-verified">压缩后基线</span>' : '') + '</span>' +
              '<span style="font-family:ui-monospace,Consolas,monospace;">' + formatCompactNum(b.totalTokens) + ' · ' + b.usedPct + '%</span>' +
            '</div>' +
            '<div class="spectrum-bar">' + segsHtml + '</div>' +
            '<div class="breakdown-list">' + legendHtml + '</div>' +
          '</div>' +
          '<div class="holo-box">' +
            '<div class="holo-row"><span style="font-weight:600;">Top 5 上下文吞噬源</span><span style="font-size:10px;color:var(--d-muted);">点击定位轮次</span></div>' +
            '<div class="ctx-top-list">' + topHtml + '</div>' +
          '</div>' +
          compactBanner;
      }
    } else if (vialTab === 'activity') {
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
      const poolsHtml = (calQuota.pools || []).map((p) => {
        const pctVal = isWeeklyView
          ? (typeof p.remainingPct7d === 'number' ? p.remainingPct7d : 100)
          : (typeof p.remainingPct === 'number' ? p.remainingPct : 100);
        const resetVal = isWeeklyView ? (p.resetText7d || 'READY') : (p.resetText || 'READY');
        const calTag = (isWeeklyView ? p.calibrated7d : p.calibrated5h) ? ' · 官方对齐' : ' · 本地参考';
        const tipText = '5h 余量 ' + (p.remainingPct ?? 100) + '%（' + (p.calls5h || 0) + ' 次） · 7d 周余量 ' + (p.remainingPct7d ?? 100) + '%（' + (p.calls7d || 0) + ' 次 · ' + formatCompactNum(p.usedTokens7d || 0) + ' tok）' + calTag;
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

      const calBadgeHtml = calQuota.calibrated
        ? ('<span class="holo-badge-verified" title="已从原生「查看官方用量」被动对齐，后续新消耗自动按增量推演">官方对齐 · ' + esc(formatShortTime(new Date(calQuota.syncedAtMs).toISOString())) + '</span>')
        : '<span class="pill-badge" title="悬停原生「查看官方用量」一次即可自动精准对齐官方余量与倒计时">本地推算</span>';

      const bottleHint = weeklyInfo.bottleneckLabel ? ('（瓶颈：' + weeklyInfo.bottleneckLabel + '）') : '';
      const weeklyFooterHtml = isWeeklyView
        ? ('<div class="pool-weekly-foot" data-pool-win="5h" title="按最低余量池统计' + esc(bottleHint) + '，点击切回 5h 视图">' +
            '<div class="pool-weekly-summary">' +
              '<span>本周瓶颈余量 <strong>' + weeklyInfo.remainingPct + '%</strong> · ' + esc(weeklyInfo.resetText || 'READY') + '</span>' +
              '<span><strong>' + (weeklyInfo.calls7d || 0) + '</strong> 次 · <strong>' + formatCompactNum(weeklyInfo.usedTokens7d || 0) + '</strong> tok</span>' +
            '</div>' +
          '</div>')
        : ('<div class="pool-weekly-foot" data-pool-win="7d" title="按瓶颈模型池展示' + esc(bottleHint) + '（不再跨池摊薄）· 近 7 天累计 ' + (weeklyInfo.calls7d || 0) + ' 次 · ' + formatCompactNum(weeklyInfo.usedTokens7d || 0) + ' tok（点击看各池明细）">' +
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
            '<span style="font-weight:600;">模型配额池</span>' +
            '<span class="pool-seg">' +
              '<button type="button" class="pool-seg-btn' + (!isWeeklyView ? ' active' : '') + '" data-pool-win="5h">5h</button>' +
              '<button type="button" class="pool-seg-btn' + (isWeeklyView ? ' active' : '') + '" data-pool-win="7d">周 7d</button>' +
            '</span>' +
          '</div>' +
          '<div class="holo-row" style="margin-top:4px;">' +
            calBadgeHtml +
            '<span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">' +
              '<button type="button" class="mini-act-btn" data-holo-act="refresh-official-usage" title="触发 Antigravity 2.41+ 原生「刷新计划与额度」并自动对齐官方 5h / 7d 配额" style="white-space:nowrap;">' + uiIcon('reset', 11) + '<span>刷新对齐</span></button>' +
              '<button type="button" class="mini-act-btn" data-holo-act="official-usage" style="white-space:nowrap;">官方用量 ↗</button>' +
            '</span>' +
          '</div>' +
          '<div class="pool-list">' + poolsHtml + weeklyFooterHtml + '</div>' +
        '</div>' +
        (() => {
          const arTask = autoResumeStore && autoResumeStore.task;
          const arBodyHtml = arTask
            ? ('<div class="row-sub" style="margin-top:3px;">目标：<strong>' + esc(arTask.convTitle || arTask.convId.slice(0, 8)) + '</strong> · 剩余 <strong data-vial-ar-countdown="1" style="font-family:ui-monospace,Consolas,monospace;">' + formatExactCountdown(Math.max(0, (arTask.resumeAtMs || 0) - Date.now())) + '</strong>（预计 ' + esc(formatResumeClock(arTask.resumeAtMs)) + '）</div>' +
              (arTask.deferReason ? '<div class="row-sub" style="margin-top:2px;">' + esc(arTask.deferReason) + '</div>' : '') +
              '<div class="ar-vial-actions">' +
                '<button type="button" class="mini-act-btn" data-holo-act="ar-now">' + uiIcon('play', 11) + '<span>立即续跑</span></button>' +
                '<button type="button" class="mini-act-btn" data-holo-act="ar-snooze">+5m</button>' +
                '<button type="button" class="mini-act-btn" data-holo-act="ar-cancel">取消预约</button>' +
              '</div>')
            : ('<div class="row-sub" style="margin-top:3px;">' + (state.quotaAutoResume ? '自动监测配额耗尽中断；也可一键手动预约当前对话：' : '开启后将在配额耗尽中断时自动计时，恢复后继续原任务') + '</div>' +
              '<div class="ar-vial-actions">' +
                '<button type="button" class="mini-act-btn" data-holo-act="arm-auto-resume-5h" title="按当前模型池 5h 重置时间（或 5m 智能探测）预约续跑">' + uiIcon('clock', 11) + '<span>按重置预约</span></button>' +
                '<button type="button" class="mini-act-btn" data-holo-act="arm-auto-resume-5m">5m 后</button>' +
                '<button type="button" class="mini-act-btn" data-holo-act="arm-auto-resume-30m">30m 后</button>' +
              '</div>');
          return (
            '<div class="holo-box">' +
              '<div class="holo-row">' +
                '<span style="font-weight:600;display:inline-flex;align-items:center;gap:5px;">' + uiIcon('clock', 12) + '<span>额度耗尽自动续跑</span>' + (arTask ? '<span class="holo-badge-verified">排队中</span>' : '') + '</span>' +
                '<button type="button" class="switch' + (state.quotaAutoResume ? ' on' : '') + '" data-holo-act="toggle-auto-resume" aria-label="切换额度耗尽自动续跑"></button>' +
              '</div>' +
              arBodyHtml +
            '</div>'
          );
        })();
    }

    const st = telemetry.storage || { totalMb: 0, scratchMb: 0, scratchFiles: 0 };
    const refs = ensureVialCardDom();
    for (let i = 0; i < refs.tabs.length; i++) {
      const tb = refs.tabs[i];
      tb.classList.toggle('active', tb.getAttribute('data-holo-tab') === vialTab);
    }
    refs.effortBtn.textContent = '✦ ' + effInfo.levelObj.label;
    refs.pctStrong.textContent = pct.toFixed(1) + '%';
    refs.gradTop.setAttribute('stop-color', liquidColor);
    refs.gradBot.setAttribute('stop-color', liquidDeep);
    refs.waveBack.setAttribute('fill', liquidDeep);
    refs.liquidG.style.transform = 'translate3d(0,' + (tubeFillY - 4) + 'px,0)';
    refs.clipRect.setAttribute('y', String(Math.max(2, tubeFillY + 1)));
    refs.clipRect.setAttribute('height', String(Math.max(0, 148 - tubeFillY)));
    refs.statusDot.classList.toggle('idle', !telemetry.isStreaming);
    refs.statusTxt.textContent = telemetry.isStreaming ? 'ACTIVE' : 'IDLE';
    if (rightHtml !== lastHoloMainHtml) {
      lastHoloMainHtml = rightHtml;
      refs.mainCol.innerHTML = rightHtml;
    }
    refs.storageTxt.textContent = '本地轨迹 ' + st.totalMb + ' MB' + (st.scratchFiles > 0 ? ('（临时 ' + st.scratchFiles + ' 项）') : '');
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
    scheduleTopBarLayoutSync();

    const cardsHtml = PAYLOAD.themeOrder.map((id) => {
      const th = PAYLOAD.themes[id];
      const t = th.tokens;
      const isActive = state.theme === id;
      const isStorm = id === 'storm-glass';
      const isSilk = id === 'midnight';
      const isCrimson = id === 'crimson-ink';
      const isInkWash = id === 'ink-wash';
      const isPureMinimal = id === 'pure-minimal';
      const winBg = isStorm
        ? 'background:radial-gradient(circle at 20% 20%, rgba(92,158,216,0.45), transparent 62%), radial-gradient(circle at 82% 78%, rgba(68,166,184,0.34), transparent 60%), linear-gradient(160deg, #0E1722 0%, #080E15 100%);'
        : isSilk
          ? 'background:#000000 radial-gradient(rgba(255,255,255,0.42) 1px, transparent 1.2px) 0 0/6px 6px;'
          : isCrimson
            ? 'background:linear-gradient(148deg, #FAF9F7 0%, #FAF9F7 56%, rgba(229,25,44,0.22) 60%, #FAF9F7 64%, #FAF9F7 100%);'
            : isInkWash
              ? 'background:radial-gradient(circle at 84% 24%, rgba(28,30,32,0.16), transparent 46%), radial-gradient(circle at 24% 86%, rgba(28,30,32,0.10), transparent 52%), linear-gradient(160deg, #F5F4EF 0%, #EAE8E0 100%);'
              : isPureMinimal
                ? 'background:#FFFFFF;'
                : 'background:' + t.background + ';';
      const sideStyle = isStorm
        ? 'background:rgba(255,255,255,0.10);backdrop-filter:blur(8px);border-right:1px solid rgba(255,255,255,0.18);'
        : isSilk
          ? 'background:rgba(10,11,14,0.82);border-right:1px solid rgba(255,255,255,0.14);'
          : isCrimson
            ? 'background:#0A0A0C;border-right:1.5px solid #0A0A0C;'
            : isInkWash
              ? 'background:#EBEAE3;border-right:1px solid rgba(28,30,32,0.12);'
              : isPureMinimal
                ? 'background:#F7F8FA;border-right:1px solid rgba(17,17,19,0.08);'
                : 'background:' + t.sidebar + ';border-right:1px solid ' + t.border + ';';
      const bubbleStyle = isStorm
        ? 'background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.24);border-radius:6px;'
        : isSilk
          ? 'background:rgba(24,25,30,0.86);border:1px solid rgba(255,255,255,0.18);'
          : isCrimson
            ? 'background:#0D0D10;border-left:2.5px solid #E5192C;'
            : isInkWash
              ? 'background:rgba(252,251,247,0.92);border:1px solid rgba(28,30,32,0.14);border-left:2px solid #B82924;'
              : isPureMinimal
                ? 'background:#F1F2F4;border:1px solid rgba(17,17,19,0.06);border-radius:6px;'
                : 'background:' + t.card + ';border:1px solid ' + t.border + ';';
      const codeStyle = isStorm
        ? 'background:rgba(8,14,22,0.62);border:1px solid rgba(255,255,255,0.18);border-radius:5px;'
        : isSilk
          ? 'background:rgba(8,9,11,0.92);border:1px solid rgba(255,255,255,0.14);'
          : isCrimson
            ? 'background:#0C0C0F;border-top:2px solid #E5192C;'
            : isInkWash
              ? 'background:#1D1F21;border:1px solid rgba(28,30,32,0.22);'
              : isPureMinimal
                ? 'background:#F4F5F7;border:1px solid rgba(17,17,19,0.08);'
                : 'background:' + t.codeBg + ';border:1px solid ' + t.border + ';';
      const pillDotBg = isInkWash ? '#B82924' : (isPureMinimal ? '#D71921' : t.primary);
      return (
        '<button type="button" class="theme-card' + (th.wideCard ? ' wide' : '') + (isActive ? ' active' : '') + '" data-theme-id="' + id + '">' +
          '<div class="mini-window" style="' + winBg + '">' +
            '<div class="mini-side" style="' + sideStyle + '">' +
              '<div class="mini-pill" style="background:' + pillDotBg + '"></div>' +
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

    const hudPlacements = [
      { id: 'topbar', label: '顶栏同行' },
      { id: 'below-topbar', label: '顶栏下方' },
      { id: 'dock', label: '底部胶囊' },
    ];
    const hudPlacementBtns = hudPlacements.map((h) =>
      '<button type="button" class="seg-btn' + (state.hudPlacement === h.id ? ' active' : '') + '" data-hud-placement="' + h.id + '">' + h.label + '</button>'
    ).join('');
    const hudPlacementLabelMap = { topbar: '顶栏同行', 'below-topbar': '顶栏下方', dock: '底部胶囊' };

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
    const dockSummary = (state.dockMode === 'topbar'
      ? '已收纳至顶栏'
      : ((dockModeLabelMap[state.dockMode] || '常规') + ' · ' + (cornerLabels[state.dockCorner] || '右下角'))) +
      ' · ' + (hudPlacementLabelMap[state.hudPlacement] || '顶栏同行');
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
              : (updateState.checked ? '当前已是最新版本 v4.3.0' : 'GitHub Releases 定时 SHA256 验签免重启更新')));
    const updateBtnLabel = updateState.busy
      ? '处理中...'
      : (updateState.hasUpdate ? ('立即热更新 v' + updateState.latestVersion) : '检查更新');

    let paneHtml = '';
    if (panelTab === 'features') {
      const attMinBtns = [3, 5, 10, 30].map((sec) =>
        '<button type="button" class="seg-btn' + (Number(state.attentionMinSec) === sec ? ' active' : '') + '" data-att-min-sec="' + sec + '">' + sec + 's</button>'
      ).join('');
      const attSummary = state.attentionEnabled ? ('前台零打扰 · ' + state.attentionMinSec + 's') : '已暂停';
      const arBufBtns = [10, 20, 60].map((sec) =>
        '<button type="button" class="seg-btn' + (Number(state.quotaResumeBufferSec) === sec ? ' active' : '') + '" data-ar-buffer="' + sec + '">' + sec + 's</button>'
      ).join('');
      const arRetryBtns = [1, 3, 5].map((cnt) =>
        '<button type="button" class="seg-btn' + (Number(state.quotaResumeMaxRetries) === cnt ? ' active' : '') + '" data-ar-retries="' + cnt + '">' + cnt + '次</button>'
      ).join('');
      const arTaskNow = autoResumeStore && autoResumeStore.task;
      const arSummary = arTaskNow
        ? ('排期中 · ' + formatResumeClock(arTaskNow.resumeAtMs))
        : (state.quotaAutoResume ? ('自动监测 · 缓冲 ' + state.quotaResumeBufferSec + 's') : '已关闭');
      const safeArPromptAttr = escHtml(state.quotaResumePrompt || PAYLOAD.defaults.quotaResumePrompt);
      paneHtml =
        '<div class="panel-pane">' +
          '<div class="group-card">' +
            '<div class="group-title"><span>效率快捷入口</span><span>点击即达</span></div>' +
            '<div class="quick-act-grid">' +
              '<button type="button" class="chip-toggle" data-action="open-cmdp"><span class="chip-l"><span class="chip-ico">' + uiIcon('search', 13) + '</span><span>命令面板</span></span><span class="kbd">Alt+K</span></button>' +
              '<button type="button" class="chip-toggle" data-action="open-git"><span class="chip-l"><span class="chip-ico">' + uiIcon('gitBranch', 13) + '</span><span>Git 审查</span></span><span class="chip-arrow">›</span></button>' +
              '<button type="button" class="chip-toggle" data-action="open-export"><span class="chip-l"><span class="chip-ico">' + uiIcon('download', 13) + '</span><span>导出 /export</span></span><span class="chip-arrow">›</span></button>' +
              '<button type="button" class="chip-toggle" data-action="open-context"><span class="chip-l"><span class="chip-ico">' + uiIcon('layers', 13) + '</span><span>占用透视</span></span><span class="chip-arrow">›</span></button>' +
            '</div>' +
          '</div>' +
          '<div class="acc-card' + (panelAccordions.attention ? ' open' : '') + '" data-acc="attention">' +
            '<button type="button" class="acc-head" data-acc-toggle="attention" aria-expanded="' + (panelAccordions.attention ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('bell', 13) + '</span><span>后台智能提醒</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary">' + attSummary + '</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="row">' +
                '<div>' +
                  '<div class="row-label">完成 / 待审批提醒总开关</div>' +
                  '<div class="row-sub">仅窗口切后台或瞬隐时提醒；待审批立即触发</div>' +
                '</div>' +
                '<button type="button" class="switch' + (state.attentionEnabled ? ' on' : '') + '" data-action="toggle-attention" aria-label="切换后台智能提醒"></button>' +
              '</div>' +
              (state.attentionEnabled
                ? ('<div class="group-divider"></div>' +
                  '<div class="row">' +
                    '<span class="row-label">合成提示音（完成 / 审批双音）</span>' +
                    '<div style="display:inline-flex;align-items:center;gap:6px;">' +
                      '<button type="button" class="mini-act-btn" data-action="test-att-chime" title="试听完成与待审批合成提示音">试听</button>' +
                      '<button type="button" class="switch' + (state.attentionSound ? ' on' : '') + '" data-action="toggle-att-sound" aria-label="切换合成提示音"></button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="row">' +
                    '<span class="row-label">Win32 任务栏闪烁</span>' +
                    '<button type="button" class="switch' + (state.attentionFlash ? ' on' : '') + '" data-action="toggle-att-flash" aria-label="切换任务栏闪烁"></button>' +
                  '</div>' +
                  '<div class="row">' +
                    '<span class="row-label">系统通知（点击瞬唤窗口）</span>' +
                    '<button type="button" class="switch' + (state.attentionNotify ? ' on' : '') + '" data-action="toggle-att-notify" aria-label="切换系统原生通知"></button>' +
                  '</div>' +
                  '<div class="row">' +
                    '<span class="row-label">完成提醒最短耗时</span>' +
                    '<div class="seg">' + attMinBtns + '</div>' +
                  '</div>')
                : '') +
            '</div></div></div>' +
          '</div>' +
          '<div class="acc-card' + (panelAccordions.autoResume ? ' open' : '') + '" data-acc="autoResume">' +
            '<button type="button" class="acc-head" data-acc-toggle="autoResume" aria-expanded="' + (panelAccordions.autoResume ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('clock', 13) + '</span><span>额度耗尽自动续跑</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary">' + arSummary + '</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="row">' +
                '<div>' +
                  '<div class="row-label">额度恢复自动继续中断任务</div>' +
                  '<div class="row-sub">检测到 429 / 额度用尽停机后自动倒计时，优先点原生重试或发送续跑指令</div>' +
                '</div>' +
                '<button type="button" class="switch' + (state.quotaAutoResume ? ' on' : '') + '" data-action="toggle-auto-resume" aria-label="切换额度耗尽自动续跑"></button>' +
              '</div>' +
              (state.quotaAutoResume
                ? ('<div class="group-divider"></div>' +
                  '<div class="row"><span class="row-label">恢复后缓冲等待</span><div class="seg">' + arBufBtns + '</div></div>' +
                  '<div class="row"><span class="row-label">单次最大自动重试</span><div class="seg">' + arRetryBtns + '</div></div>' +
                  '<div class="row">' +
                    '<div>' +
                      '<div class="row-label">空闲时自动切回中断会话</div>' +
                      '<div class="row-sub">若等待期间浏览了其他对话，无草稿时自动切回续跑</div>' +
                    '</div>' +
                    '<button type="button" class="switch' + (state.quotaResumeAutoSwitch ? ' on' : '') + '" data-action="toggle-ar-autoswitch" aria-label="切换自动切回原会话"></button>' +
                  '</div>' +
                  '<div class="row-sub" style="margin-top:2px;">无原生「重试」按钮时自动发送的续跑指令：</div>' +
                  '<div class="font-input-row">' +
                    '<input type="text" class="font-input" data-ar-prompt="1" value="' + safeArPromptAttr + '" placeholder="例如：继续执行刚才因额度不足中断的任务" />' +
                    '<button type="button" class="mini-act-btn" data-action="reset-ar-prompt" title="恢复默认续跑提示词">默认</button>' +
                  '</div>' +
                  '<div class="row" style="margin-top:2px;">' +
                    '<span class="row-sub">' + (arTaskNow ? ('当前排期：预计 ' + formatResumeClock(arTaskNow.resumeAtMs)) : '也可在当前对话直接手动预约续跑') + '</span>' +
                    '<div style="display:inline-flex;gap:5px;flex-shrink:0;">' +
                      (arTaskNow
                        ? '<button type="button" class="mini-act-btn" data-action="ar-panel-now">立即续跑</button><button type="button" class="mini-act-btn" data-action="ar-panel-cancel">取消</button>'
                        : '<button type="button" class="mini-act-btn" data-action="ar-panel-arm">预约当前对话</button>') +
                    '</div>' +
                  '</div>')
                : '') +
            '</div></div></div>' +
          '</div>' +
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
            '<div class="group-title"><span>画布按钮与小组件</span><span>均可独立开关</span></div>' +
            '<div class="chip-row">' +
              '<button type="button" class="chip-toggle' + (state.showTopCmd ? ' on' : '') + '" data-action="toggle-top-cmd"><span class="chip-l"><span class="chip-ico">' + uiIcon('search', 13) + '</span><span>命令按钮</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.showTopGit ? ' on' : '') + '" data-action="toggle-top-git"><span class="chip-l"><span class="chip-ico">' + uiIcon('gitBranch', 13) + '</span><span>Git 按钮</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.showTopQuota ? ' on' : '') + '" data-action="toggle-top-quota"><span class="chip-l"><span class="chip-ico">' + uiIcon('gauge', 13) + '</span><span>5h 额度胶囊</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.showVial ? ' on' : '') + '" data-action="toggle-vial"><span class="chip-l"><span class="chip-ico">' + uiIcon('layers', 13) + '</span><span>液位药水瓶</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.showComposerWidgets ? ' on' : '') + '" data-action="toggle-composer-widgets"><span class="chip-l"><span class="chip-ico">' + uiIcon('sparkles', 13) + '</span><span>输入框内嵌条</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.showTimeline ? ' on' : '') + '" data-action="toggle-timeline"><span class="chip-l"><span class="chip-ico">' + uiIcon('timeline', 13) + '</span><span>节点刻度轨</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.codeFold ? ' on' : '') + '" data-action="toggle-fold"><span class="chip-l"><span class="chip-ico">' + uiIcon('codeFold', 13) + '</span><span>长代码折叠</span></span><span class="chip-dot"></span></button>' +
              '<button type="button" class="chip-toggle' + (state.autoFollowSystem ? ' on' : '') + '" data-action="toggle-auto"><span class="chip-l"><span class="chip-ico">' + uiIcon('contrast', 13) + '</span><span>自动昼夜</span></span><span class="chip-dot"></span></button>' +
            '</div>' +
          '</div>' +
          '<div class="acc-card' + (panelAccordions.dock ? ' open' : '') + '" data-acc="dock">' +
            '<button type="button" class="acc-head" data-acc-toggle="dock" aria-expanded="' + (panelAccordions.dock ? 'true' : 'false') + '">' +
              '<span class="acc-head-l"><span class="acc-ico">' + uiIcon('dock', 13) + '</span><span>悬浮胶囊与停靠</span></span>' +
              '<span class="acc-head-r"><span class="acc-summary">' + dockSummary + '</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="row"><span class="row-label">快捷条位置</span><div class="seg">' + hudPlacementBtns + '</div></div>' +
              '<div class="row"><span class="row-label">停靠模式</span><div class="seg">' + dockModeBtns + '</div></div>' +
              '<div class="row" style="' + (state.dockMode === 'topbar' ? 'opacity:0.48;' : '') + '"><span class="row-label">悬浮角落</span><div class="seg">' + cornerBtns + '</div></div>' +
            '</div></div></div>' +
          '</div>' +
        '</div>';
    } else if (panelTab === 'system') {
      paneHtml =
        '<div class="panel-pane">' +
          '<div class="group-card">' +
            '<div class="group-title"><span>套件热更新</span><span>v4.3.0</span></div>' +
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
              '<span class="acc-head-r"><span class="acc-summary">9 组热键</span>' + chevronSvg + '</span>' +
            '</button>' +
            '<div class="acc-body-wrap"><div class="acc-body-inner"><div class="acc-body">' +
              '<div class="kbd-grid">' +
                '<div class="kbd-item"><span>命令面板</span><span class="kbd">Alt+K</span></div>' +
                '<div class="kbd-item"><span>提问跳转</span><span class="kbd">Alt+[ / ]</span></div>' +
                '<div class="kbd-item"><span>秒切八主题</span><span class="kbd">Alt+1~8</span></div>' +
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
          '<button type="button" class="native-btn' + (state.theme === 'native' ? ' active' : '') + '" data-theme-id="native" title="保留官方原生主题与 2.43+ /theme 壁纸，同时继续使用套件 HUD、推理滑块与会话树">' +
            '<span style="display:inline-flex;align-items:center;gap:6px;">' + uiIcon('reset', 13) + '<span>官方原生样式（兼容 /theme 壁纸）</span></span>' +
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
              '<div class="typo-slider-row">' +
                '<div class="typo-head"><span>中文字体</span><span class="typo-val">' + ((PAYLOAD.fonts[state.font] && PAYLOAD.fonts[state.font].label) || '更纱研发') + '</span></div>' +
                '<div class="seg seg-grid-4">' + fontBtns + '</div>' +
              '</div>' +
              '<div class="font-input-row">' +
                '<input type="text" class="font-input" data-custom-font="1" value="' + safeCustomFontAttr + '" placeholder="自定义字体名（如 Noto Serif SC / 楷体 / 微软雅黑）" />' +
                '<button type="button" class="mini-act-btn" data-action="reset-typography" title="恢复默认居中与排版">重置</button>' +
              '</div>' +
            '</div></div></div>' +
          '</div>' +
        '</div>';
    }

    panel.innerHTML =
      '<div class="head">' +
        '<div class="head-title"><span>Antigravity 美化汉化套件</span><span class="kbd">v4.3.0</span></div>' +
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
        showToast(res.hasUpdate ? ('发现套件新版本 v' + res.latestVersion + '，点击即可免重启热更新') : ('美化汉化套件已是最新版本 v' + (res.currentVersion || '4.3.0')));
      }
    });
  }

  function injectTitleMenuUpdateOption() {
    // 1. 适配 Antigravity 2.42+ / 2.43+ 左上角 [data-testid="app-logo-menu-trigger"] 弹出层菜单
    const logoItem = document.querySelector('[data-testid="app-logo-menu-zoom-trigger"], [data-testid="app-logo-menu-file-trigger"]');
    const logoPop = logoItem && logoItem.closest ? logoItem.closest('[role="menu"], .agy-overlay') : null;
    if (logoPop && !logoPop.closest('#' + HOST_ID) && logoPop.getClientRects().length > 0) {
      if (!logoPop.querySelector('[data-agy-injected="title-menu-suite-update"]')) {
        isUpdatingInjected = true;
        try {
          const wrap = document.createElement('div');
          wrap.setAttribute('data-agy-injected', 'title-menu-suite-update');
          wrap.setAttribute('data-agy-no-i18n', '1');
          wrap.style.cssText = 'margin-top:4px;padding:4px 4px 2px;border-top:1px solid var(--border, rgba(128,128,128,0.22));';
          const btn = document.createElement('div');
          btn.setAttribute('role', 'menuitem');
          btn.setAttribute('tabindex', '0');
          btn.setAttribute('data-testid', 'app-logo-menu-suite-update');
          btn.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 10px;border-radius:6px;font-size:13px;cursor:pointer;user-select:none;outline:none;';
          const labelTxt = updateState.hasUpdate ? ('热更新美化套件 v' + updateState.latestVersion) : '检查美化套件更新';
          btn.innerHTML =
            '<span>' + labelTxt + '</span>' +
            '<span style="font-size:11px;opacity:0.65;font-family:ui-monospace,Consolas,monospace;">v4.3.0</span>';
          btn.addEventListener('pointerenter', () => { btn.style.background = 'var(--secondary, rgba(128,128,128,0.12))'; });
          btn.addEventListener('pointerleave', () => { btn.style.background = 'transparent'; });
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const logoTrig = document.querySelector('[data-testid="app-logo-menu-trigger"]');
            if (logoTrig && logoPop.getClientRects().length > 0) logoTrig.click();
            runSuiteUpdateAction({ openPanelOnUpdate: true });
          });
          wrap.appendChild(btn);
          logoPop.appendChild(wrap);
        } finally {
          isUpdatingInjected = false;
        }
      }
      if (typeof renderAutoResumeBanner === 'function') {
        renderAutoResumeBanner();
      }
      return;
    }

    // 2. 向下兼容旧版 [data-testid="title-menu-bar"] 主菜单结构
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
        '<span style="font-size:11px;opacity:0.65;margin-left:14px;font-family:ui-monospace,Consolas,monospace;">v4.3.0</span>';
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
    if (typeof renderAutoResumeBanner === 'function') {
      renderAutoResumeBanner();
    }
  }

  function syncAndRender(toastMsg) {
    saveState(state);
    applyTheme();
    applyI18n();
    enhanceLongCodeBlocks();
    computeTelemetry();
    renderDock();
    syncTopBarLayout();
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
    closeFloatingOverlays('panel');
    panelOpen = !panelOpen;
    renderDock();
  });

  vialBtn.addEventListener('click', () => {
    closeFloatingOverlays('vial');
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
    const hudPlacementId = btn.getAttribute('data-hud-placement');
    const attMinSecAttr = btn.getAttribute('data-att-min-sec');
    const arBufferAttr = btn.getAttribute('data-ar-buffer');
    const arRetriesAttr = btn.getAttribute('data-ar-retries');
    const action = btn.getAttribute('data-action');

    if (attMinSecAttr) {
      const sec = Math.max(1, Math.min(120, Math.round(Number(attMinSecAttr) || 5)));
      state.attentionMinSec = sec;
      saveState(state);
      renderDock();
      showToast('完成提醒最短耗时已设为 ' + sec + ' 秒');
      return;
    }
    if (arBufferAttr) {
      const sec = Math.max(5, Math.min(300, Math.round(Number(arBufferAttr) || 20)));
      state.quotaResumeBufferSec = sec;
      saveState(state);
      renderDock();
      showToast('额度恢复缓冲时间已设为 ' + sec + ' 秒');
      return;
    }
    if (arRetriesAttr) {
      const cnt = Math.max(1, Math.min(10, Math.round(Number(arRetriesAttr) || 3)));
      state.quotaResumeMaxRetries = cnt;
      saveState(state);
      renderDock();
      showToast('单次中断最大自动重试已设为 ' + cnt + ' 次');
      return;
    }

    if (themeId) {
      const label = themeId === 'native' ? '官方原生默认' : PAYLOAD.themes[themeId].name;
      switchThemeWithTransition(themeId, { x: e.clientX, y: e.clientY }, '已切换 · ' + label);
    } else if (opticalId) {
      state.optical = opticalId;
      const optObj = PAYLOAD.opticalLevels.find((o) => o.id === opticalId);
      syncAndRender('光学动效 · ' + (optObj ? optObj.label : opticalId));
    } else if (fontId) {
      state.font = fontId;
      state.autoFontFromTheme = '';
      state.fontBeforeTheme = '';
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
      state.autoFontFromTheme = '';
      state.fontBeforeTheme = '';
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
    } else if (hudPlacementId) {
      state.hudPlacement = hudPlacementId;
      const hudNames = { dock: '底部悬浮胶囊栏', 'below-topbar': '顶栏下方独立行', topbar: '顶栏同行' };
      syncAndRender('快捷条位置 · ' + (hudNames[hudPlacementId] || hudPlacementId));
    } else if (action === 'open-cmdp') {
      openCommandPalette('commands', '');
    } else if (action === 'open-git') {
      openGitDrawer();
    } else if (action === 'open-export') {
      openExportModal();
    } else if (action === 'open-context') {
      panelOpen = false;
      effortCardOpen = false;
      vialTab = 'breakdown';
      vialCardOpen = true;
      renderDock();
      loadContextBreakdown(true);
    } else if (action === 'toggle-attention') {
      state.attentionEnabled = !state.attentionEnabled;
      saveState(state);
      if (!state.attentionEnabled) {
        attentionState = 'IDLE';
        stopAttentionTicker();
      }
      renderDock();
      showToast(state.attentionEnabled ? '已开启后台完成 / 待审批提醒' : '已关闭后台提醒');
    } else if (action === 'toggle-auto-resume') {
      state.quotaAutoResume = !state.quotaAutoResume;
      saveState(state);
      if (state.quotaAutoResume) ensureAutoResumeTicker();
      else if (!autoResumeStore.task) stopAutoResumeTicker();
      renderDock();
      showToast(state.quotaAutoResume ? '已开启额度耗尽自动续跑' : '已关闭额度耗尽自动续跑');
    } else if (action === 'toggle-ar-autoswitch') {
      state.quotaResumeAutoSwitch = !state.quotaResumeAutoSwitch;
      saveState(state);
      renderDock();
      showToast(state.quotaResumeAutoSwitch ? '已开启空闲时自动切回中断会话' : '已关闭自动切回（将改为通知提醒）');
    } else if (action === 'reset-ar-prompt') {
      state.quotaResumePrompt = PAYLOAD.defaults.quotaResumePrompt;
      saveState(state);
      renderDock();
      showToast('已恢复默认续跑指令');
    } else if (action === 'ar-panel-arm') {
      armQuotaAutoResume({ manual: true });
      renderDock();
    } else if (action === 'ar-panel-now') {
      panelOpen = false;
      renderDock();
      executeQuotaAutoResume(true);
    } else if (action === 'ar-panel-cancel') {
      cancelQuotaAutoResume('已取消额度恢复自动续跑', true);
      renderDock();
    } else if (action === 'toggle-att-sound') {
      state.attentionSound = !state.attentionSound;
      saveState(state);
      renderDock();
      if (state.attentionSound) playAttentionChime('completed');
      showToast(state.attentionSound ? '已开启合成提示音' : '已静音合成提示音');
    } else if (action === 'test-att-chime') {
      playAttentionChime('completed');
      setTimeout(() => playAttentionChime('waiting'), 380);
      showToast('已试听：任务完成双音 + 待审批提示双叩');
    } else if (action === 'toggle-att-flash') {
      state.attentionFlash = !state.attentionFlash;
      saveState(state);
      renderDock();
      showToast(state.attentionFlash ? '已开启 Win32 任务栏闪烁' : '已关闭任务栏闪烁');
    } else if (action === 'toggle-att-notify') {
      state.attentionNotify = !state.attentionNotify;
      saveState(state);
      renderDock();
      if (state.attentionNotify && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try { Notification.requestPermission().catch(() => {}); } catch (_) {}
      }
      showToast(state.attentionNotify ? '已开启系统通知与点击瞬唤' : '已关闭系统原生通知');
    } else if (action === 'toggle-lang') {
      state.langZh = !state.langZh;
      syncAndRender(state.langZh ? '已开启中文界面' : '已还原英文界面');
    } else if (action === 'toggle-html') {
      state.htmlPreview = !state.htmlPreview;
      syncAndRender(state.htmlPreview ? '已开启 HTML 内置实时渲染' : '已关闭 HTML 自动渲染');
    } else if (action === 'toggle-top-cmd') {
      state.showTopCmd = !state.showTopCmd;
      syncAndRender(state.showTopCmd ? '已显示命令快捷按钮' : '已隐藏命令按钮（仍可按 Alt+K 呼出）');
    } else if (action === 'toggle-top-git') {
      state.showTopGit = !state.showTopGit;
      syncAndRender(state.showTopGit ? '已显示 Git 快捷按钮' : '已隐藏 Git 按钮（面板内仍可打开）');
    } else if (action === 'toggle-top-quota') {
      state.showTopQuota = !state.showTopQuota;
      syncAndRender(state.showTopQuota ? '已显示 5h 额度胶囊' : '已隐藏 5h 额度胶囊（Alt+Shift+Q 仍可查看）');
    } else if (action === 'toggle-composer-widgets') {
      state.showComposerWidgets = !state.showComposerWidgets;
      syncAndRender(state.showComposerWidgets ? '已显示输入框推理强度与遥测微条' : '已隐藏输入框内嵌微条');
    } else if (action === 'toggle-vial') {
      state.showVial = !state.showVial;
      if (!state.showVial && !state.showTopQuota) vialCardOpen = false;
      syncAndRender(state.showVial ? '已显示上下文液位药水瓶' : '已隐藏上下文液位药水瓶');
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
        syncThemeRecommendedFont(state.theme);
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
      if (state.customFont) {
        state.autoFontFromTheme = '';
        state.fontBeforeTheme = '';
      }
      if (customFontTimer) clearTimeout(customFontTimer);
      customFontTimer = setTimeout(() => {
        customFontTimer = null;
        saveState(state);
        applyTheme();
      }, 220);
    } else if (t.getAttribute && t.getAttribute('data-ar-prompt') === '1') {
      const nextVal = String(t.value || '').trim().slice(0, 240);
      state.quotaResumePrompt = nextVal || PAYLOAD.defaults.quotaResumePrompt;
      saveState(state);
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
      if (state.customFont) {
        state.autoFontFromTheme = '';
        state.fontBeforeTheme = '';
      }
      saveState(state);
      applyTheme();
      if (state.customFont) showToast('已应用自定义字体 · ' + state.customFont);
    } else if (t.getAttribute && t.getAttribute('data-ar-prompt') === '1') {
      const nextVal = String(t.value || '').trim().slice(0, 240);
      state.quotaResumePrompt = nextVal || PAYLOAD.defaults.quotaResumePrompt;
      saveState(state);
      showToast('已保存自动续跑指令');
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
      if (streePickOpen) {
        closeStreePickerModal();
        return;
      }
      if (subfeedOpen) {
        closeSubsessionFeedDrawer();
        return;
      }
      if (cmdpOpen) {
        closeCommandPalette();
        return;
      }
      if (exportOpen) {
        closeExportModal();
        return;
      }
      if (gitOpen) {
        closeGitDrawer();
        return;
      }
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

    if (!e.shiftKey && e.code === 'KeyK') {
      e.preventDefault();
      if (cmdpOpen) closeCommandPalette();
      else openCommandPalette('commands', '');
      return;
    }
    if (!e.shiftKey && !inEditor && e.code === 'BracketLeft') {
      e.preventDefault();
      jumpPromptStep(-1);
      return;
    }
    if (!e.shiftKey && !inEditor && e.code === 'BracketRight') {
      e.preventDefault();
      jumpPromptStep(1);
      return;
    }

    if (e.shiftKey && e.code === 'KeyT') {
      e.preventDefault();
      closeFloatingOverlays('panel');
      panelOpen = !panelOpen;
      renderDock();
      return;
    }
    if (e.shiftKey && e.code === 'KeyQ') {
      e.preventDefault();
      closeFloatingOverlays('vial');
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
        Digit7: 'ink-wash',
        Digit8: 'pure-minimal',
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
  let nativeThemeRaf = 0;
  const nativeThemeObserver = new MutationObserver(() => {
    if (state.theme !== 'native' || nativeThemeRaf) return;
    nativeThemeRaf = requestAnimationFrame(() => {
      nativeThemeRaf = 0;
      if (state.theme === 'native') {
        applyDockPalette();
        renderVial();
      }
    });
  });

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
    syncTopBarLayout();
    syncPromptTimeline();
    streeLastConvId = extractConversationId();
    syncSidebarTreeUI();
    refreshRemoteTelemetry();
    if (state.quotaAutoResume || (autoResumeStore && autoResumeStore.task)) {
      ensureAutoResumeTicker();
      renderAutoResumeBanner();
    }
    telemetryPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        if (state.showVial || state.showTopQuota || state.showComposerWidgets || state.quotaAutoResume) refreshRemoteTelemetry();
        if (state.sidebarTreeMode === 'tree') {
          refreshSessionTree(false);
        }
      } else if (state.quotaAutoResume || (autoResumeStore && autoResumeStore.task)) {
        // 后台时保持轻量遥测与自动续跑检测，确保挂机等待额度恢复也能准时触发
        refreshRemoteTelemetry(true);
      }
    }, 15000);
    nativeThemeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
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
    document.addEventListener('click', onDocClickCapturePrompt, true);
    document.addEventListener('keydown', onDocKeyDownCapturePrompt, true);
    document.addEventListener('mouseup', onMouseUpTranslate, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocusAttention);
    window.addEventListener('pointermove', onEffortTrackPointerMove);
    window.addEventListener('pointerup', onEffortTrackPointerUp);
    window.addEventListener('pointercancel', onEffortTrackPointerUp);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('storage', onStorage);
    window.addEventListener('resize', onChatScroll, { passive: true });
    window.addEventListener('resize', syncReadingLayout, { passive: true });
    window.addEventListener('resize', scheduleTopBarLayoutSync, { passive: true });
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
    version: '4.3.0',
    getState() {
      return Object.assign({}, state, {
        panelOpen,
        vialCardOpen,
        effortCardOpen,
        cmdpOpen,
        exportOpen,
        gitOpen,
        attentionState,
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
    openCommandPalette,
    closeCommandPalette,
    openExportModal,
    closeExportModal,
    openGitDrawer,
    closeGitDrawer,
    toggleSidebarTreeMode,
    refreshSessionTree,
    openSubsessionFeedDrawer,
    closeSubsessionFeedDrawer,
    toggleThinkingBlocks: toggleAllThinkingBlocks,
    copyLastAssistantReply,
    copyLastCodeBlock,
    jumpPromptStep,
    playAttentionChime,
    getOfficialQuotaAnchor() { return officialQuotaAnchor; },
    scanOfficialUsagePopover,
    refreshOfficialUsage: () => openNativeUsageView({ forceRefresh: true }),
    parseOfficialQuotaText,
    parseDurationTextToMs,
    setFont(fontId) {
      if (!PAYLOAD.fonts[fontId]) throw new Error('未知字体预设: ' + fontId);
      state.font = fontId;
      state.autoFontFromTheme = '';
      state.fontBeforeTheme = '';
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
    setHudPlacement(mode) {
      if (!['dock', 'below-topbar', 'topbar'].includes(mode)) throw new Error('未知快捷条位置: ' + mode);
      state.hudPlacement = mode;
      const hudNames = { dock: '底部悬浮胶囊栏', 'below-topbar': '顶栏下方独立行', topbar: '顶栏同行' };
      syncAndRender('快捷条位置 · ' + hudNames[mode]);
      syncTopBarLayout();
      return this.getState();
    },
    setButtonVisibility(opts = {}) {
      if (typeof opts.showTopCmd === 'boolean') state.showTopCmd = opts.showTopCmd;
      if (typeof opts.showTopGit === 'boolean') state.showTopGit = opts.showTopGit;
      if (typeof opts.showTopQuota === 'boolean') state.showTopQuota = opts.showTopQuota;
      if (typeof opts.showVial === 'boolean') state.showVial = opts.showVial;
      if (typeof opts.showComposerWidgets === 'boolean') state.showComposerWidgets = opts.showComposerWidgets;
      if (typeof opts.showTimeline === 'boolean') state.showTimeline = opts.showTimeline;
      if (!state.showVial && !state.showTopQuota) vialCardOpen = false;
      syncAndRender();
      syncTopBarLayout();
      return this.getState();
    },
    syncTopBarLayout,
    inspectCssVars,
    getAutoResumeState() {
      const queue = Array.isArray(autoResumeStore.queue) ? autoResumeStore.queue.map((q) => Object.assign({}, q)) : [];
      return {
        enabled: Boolean(state.quotaAutoResume),
        prompt: state.quotaResumePrompt,
        bufferSec: state.quotaResumeBufferSec,
        maxRetries: state.quotaResumeMaxRetries,
        autoSwitch: Boolean(state.quotaResumeAutoSwitch),
        task: autoResumeStore.task ? Object.assign({}, autoResumeStore.task) : null,
        queue,
        queueCount: (autoResumeStore.task ? 1 : 0) + queue.length,
      };
    },
    armAutoResume(opts = {}) {
      return armQuotaAutoResume(Object.assign({ manual: true }, opts));
    },
    cancelAutoResume(clearAll = false) {
      cancelQuotaAutoResume(clearAll ? '已清空全部自动续跑队列' : '已取消自动续跑预约', true, Boolean(clearAll));
      return this.getAutoResumeState();
    },
    triggerAutoResumeNow() {
      return executeQuotaAutoResume(true);
    },
    parseQuotaWaitMsFromText,
    isQuotaErrorText,
    destroy(opts = {}) {
      observer.disconnect();
      nativeThemeObserver.disconnect();
      if (nativeThemeRaf) { cancelAnimationFrame(nativeThemeRaf); nativeThemeRaf = 0; }
      if (mutationTimer) clearTimeout(mutationTimer);
      if (overflowI18nRaf) { cancelAnimationFrame(overflowI18nRaf); overflowI18nRaf = 0; }
      if (overflowI18nFallbackTimer) { clearTimeout(overflowI18nFallbackTimer); overflowI18nFallbackTimer = null; }
      overflowI18nRoots.clear();
      if (telemetryPollTimer) clearInterval(telemetryPollTimer);
      if (streeAutoRefreshTimer) clearTimeout(streeAutoRefreshTimer);
      if (streeFollowupTimer) clearTimeout(streeFollowupTimer);
      if (cmdpSearchTimer) clearTimeout(cmdpSearchTimer);
      if (officialQuotaRetryTimer) {
        clearTimeout(officialQuotaRetryTimer);
        officialQuotaRetryTimer = null;
      }
      stopSubfeedAutoTimer();
      stopAttentionTicker();
      stopAutoResumeTicker();
      if (attentionAudioCtx && attentionAudioCtx.close) {
        try { attentionAudioCtx.close(); } catch (_) {}
        attentionAudioCtx = null;
      }
      if (glowIdleTimer) clearTimeout(glowIdleTimer);
      if (edgeCloseTimer) clearTimeout(edgeCloseTimer);
      if (glowRaf) cancelAnimationFrame(glowRaf);
      if (topBarSyncRaf) cancelAnimationFrame(topBarSyncRaf);
      if (topBarPaneRo) {
        try { topBarPaneRo.disconnect(); } catch (_) {}
        topBarPaneRo = null;
      }
      topBarObservedEl = null;
      unbindChatScroll();
      document.removeEventListener('pointerdown', onDocPointerDown, true);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('contextmenu', onContextMenu, true);
      document.removeEventListener('click', onClickCapture, true);
      document.removeEventListener('click', onDocClickCapturePrompt, true);
      document.removeEventListener('keydown', onDocKeyDownCapturePrompt, true);
      document.removeEventListener('mouseup', onMouseUpTranslate, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocusAttention);
      window.removeEventListener('pointermove', onEffortTrackPointerMove);
      window.removeEventListener('pointerup', onEffortTrackPointerUp);
      window.removeEventListener('pointercancel', onEffortTrackPointerUp);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('storage', onStorage);
      if (customFontTimer) clearTimeout(customFontTimer);
      window.removeEventListener('resize', onChatScroll);
      window.removeEventListener('resize', syncReadingLayout);
      window.removeEventListener('resize', scheduleTopBarLayoutSync);
      if (darkMql && darkMql.removeEventListener) {
        darkMql.removeEventListener('change', onSystemSchemeChange);
      }
      cleanupReadingLayout();
      cleanupSidebarTree();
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
    version: '4.3.0',
    theme: state.theme,
    optical: state.optical,
    silkWebGLActive: Boolean(silkEngine && silkEngine.ok),
    langZh: state.langZh,
    bridgeReady: hasNativeBridge(),
    tokenFormat: ORIG_META.tokenFormat,
  };
})();`;
}
