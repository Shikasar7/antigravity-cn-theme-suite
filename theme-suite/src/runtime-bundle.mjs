/**
 * Antigravity 2.0 美化汉化套件 — 自包含浏览器运行时 v3.6.4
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
    autoFollowSystem: Boolean(initialConfig.defaultAutoFollowSystem),
    lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink'].includes(initialConfig.lightPair)
      ? initialConfig.lightPair
      : 'warm-paper',
    darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(initialConfig.darkPair)
      ? initialConfig.darkPair
      : 'midnight',
    font: FONT_PRESETS[initialConfig.defaultFont] ? initialConfig.defaultFont : 'sarasa',
    radius: RADIUS_PRESETS[initialConfig.defaultRadius] ? initialConfig.defaultRadius : 'balanced',
    scale: SCALE_PRESETS.includes(String(initialConfig.defaultScale))
      ? String(initialConfig.defaultScale)
      : '100',
    dockCorner: ['bottom-right', 'top-right', 'bottom-left'].includes(initialConfig.dockCorner)
      ? initialConfig.dockCorner
      : 'bottom-right',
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

  function compileThemeCss(state) {
    if (!state.theme || state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      return '';
    }
    const theme = PAYLOAD.themes[state.theme];
    const font = PAYLOAD.fonts[state.font] || PAYLOAD.fonts.sarasa;
    const radius = PAYLOAD.radii[state.radius] || PAYLOAD.radii.balanced;
    const scalePct = PAYLOAD.scales.includes(String(state.scale)) ? Number(state.scale) : 100;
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
      '--font-sans: ' + font.sans + ' !important;',
      '--default-font-family: ' + font.sans + ' !important;',
      '--font-mono: ' + font.mono + ' !important;',
      '--default-mono-font-family: ' + font.mono + ' !important;',
      '--editor-font-family: ' + font.mono + ' !important;',
      '--radius: ' + radius.md + ' !important;',
      '--agy-font-sans: ' + font.sans + ';',
      '--agy-font-mono: ' + font.mono + ';',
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
          autoFollowSystem: typeof parsed.autoFollowSystem === 'boolean' ? parsed.autoFollowSystem : PAYLOAD.defaults.autoFollowSystem,
          lightPair: ['warm-paper', 'frosted-ceramic', 'crimson-ink'].includes(parsed.lightPair) ? parsed.lightPair : PAYLOAD.defaults.lightPair,
          darkPair: ['midnight', 'warm-obsidian', 'storm-glass'].includes(parsed.darkPair) ? parsed.darkPair : PAYLOAD.defaults.darkPair,
          font: PAYLOAD.fonts[parsed.font] ? parsed.font : PAYLOAD.defaults.font,
          radius: PAYLOAD.radii[parsed.radius] ? parsed.radius : PAYLOAD.defaults.radius,
          scale: PAYLOAD.scales.includes(String(parsed.scale)) ? String(parsed.scale) : PAYLOAD.defaults.scale,
          dockCorner: ['bottom-right', 'top-right', 'bottom-left'].includes(parsed.dockCorner)
            ? parsed.dockCorner
            : PAYLOAD.defaults.dockCorner,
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

  function translateText(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || isCodeLike(trimmed)) return null;
    let hit = PAYLOAD.exactDict[trimmed] || LOWER_DICT.get(trimmed.toLowerCase());
    if (!hit) {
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

  let isApplyingI18n = false;

  function applyI18nSubtree(root) {
    if (!state.langZh || !root) return;
    isApplyingI18n = true;
    try {
      if (root.nodeType === 1) {
        if (root.id === HOST_ID) return;
        translateAttributes(root);
        if (isProtectedElement(root)) return;
      }
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
        null
      );
      let node = walker.currentNode;
      while (node) {
        if (node.nodeType === 1) {
          if (node.id === HOST_ID) {
            node = walker.nextSibling() || walker.nextNode();
            continue;
          }
          translateAttributes(node);
        } else if (node.nodeType === 3) {
          const parent = node.parentElement;
          if (parent && !isProtectedElement(parent)) {
            const cur = node.nodeValue;
            const prev = origTextMap.get(node);
            // 若仍是上次已写入的中文译文，跳过不重算；若 React 复用节点写入了新值，则以新值为准刷新缓存
            if (prev && cur === prev.zh) {
              node = walker.nextNode();
              continue;
            }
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
        }
        node = walker.nextNode();
      }
      translatedCount = translatedNodes.size + translatedAttrEls.size;
    } finally {
      isApplyingI18n = false;
    }
  }

  // ---------------- 长代码块智能一键折叠 ----------------
  function cleanupCodeFolds() {
    document.querySelectorAll('.agy-code-fold-btn').forEach((btn) => btn.remove());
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

      pre.setAttribute('data-agy-fold-bound', '1');
      pre.setAttribute('data-agy-folded', 'false');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-code-fold-btn';
      btn.setAttribute('data-agy-no-i18n', '1');
      btn.textContent = '收起代码 (' + lineCount + ' 行)';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const folded = pre.getAttribute('data-agy-folded') === 'true';
        pre.setAttribute('data-agy-folded', folded ? 'false' : 'true');
        btn.textContent = folded ? ('收起代码 (' + lineCount + ' 行)') : ('展开全部 (' + lineCount + ' 行)');
      });
      pre.insertBefore(btn, pre.firstChild);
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
      { id: 'geminiPro', label: 'Gemini Pro / Neon', color: '#9D7BF7', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY' },
      { id: 'geminiFlash', label: 'Gemini Flash', color: '#58C4DC', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY' },
      { id: 'claude', label: 'Claude Pool', color: '#5E9EFF', remainingPct: 100, usedTokens5h: 0, calls5h: 0, resetText: 'READY' },
    ],
    trajectory: {
      sessions: 0,
      totalTokens: 0,
      totalNewTokens: 0,
      totalMessages: 0,
      totalCachedTokens: 0,
      adventure: { level: 1, rank: 'F', title: '见习冒险者', color: '#94A3B8', expPct: 0 },
      streakDays: 0,
      topModelDisplay: '',
      heatmap: [],
    },
    storage: { totalMb: 0, scratchMb: 0, scratchFiles: 0 },
    isStreaming: false,
  };
  let remoteTelemetry = null;
  let lastConvIdPolled = '';
  let lastStreamChars = 0;
  let lastStreamTime = 0;
  let streamStartTs = 0;
  let liveStreamTps = 0;
  let liveTtftSec = 0;
  let vialTab = 'quota'; // 'quota' | 'activity'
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
    const codeBlocks = Array.from(document.querySelectorAll('pre')).filter((el) => !el.closest('#' + HOST_ID)).length;
    const mainText = (document.body && document.body.innerText) ? document.body.innerText : '';
    const chars = mainText.length;
    const isStreaming = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    const now = performance.now();

    if (isStreaming) {
      if (!streamStartTs) {
        streamStartTs = now;
        lastStreamChars = chars;
        lastStreamTime = now;
      } else if (chars > lastStreamChars + 6 && now - lastStreamTime >= 250) {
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
    const cur = remoteTelemetry && remoteTelemetry.current;

    if (cur && cur.contextTokens > 0) {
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
        trajectory: (remoteTelemetry && remoteTelemetry.trajectory) || telemetry.trajectory,
        storage: (remoteTelemetry && remoteTelemetry.storage) || telemetry.storage,
        isStreaming,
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
        trajectory: (remoteTelemetry && remoteTelemetry.trajectory) || telemetry.trajectory,
        storage: (remoteTelemetry && remoteTelemetry.storage) || telemetry.storage,
        isStreaming,
      };
    }
    return telemetry;
  }

  function computeTelemetry() {
    return mergeTelemetrySnapshot();
  }

  let telemetryInFlight = false;
  async function refreshRemoteTelemetry() {
    if (!hasNativeBridge() || telemetryInFlight || document.visibilityState === 'hidden') return;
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

  const INSTANT_I18N_SELECTOR = '[data-testid="title-menu-bar"], [role="menu"], [role="listbox"], [role="dialog"], [role="tooltip"], [data-radix-popper-content-wrapper], .agy-overlay, .border-menu-border';

  function shouldTranslateImmediately(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches && el.matches(INSTANT_I18N_SELECTOR)) return true;
    if (el.closest && el.closest(INSTANT_I18N_SELECTOR)) return true;
    if (el.querySelector && el.querySelector('[role="menu"], [role="menuitem"], [role="option"], .border-menu-border')) return true;
    return false;
  }

  let mutationTimer = null;
  const pendingRoots = new Set();
  const observer = new MutationObserver((mutations) => {
    if (isApplyingI18n || isUpdatingInjected) return;
    const instantRoots = [];
    for (const m of mutations) {
      if (m.target && (m.target.id === HOST_ID || (m.target.closest && m.target.closest('[data-agy-injected]')))) continue;
      if (m.type === 'childList') {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1 && n.id !== HOST_ID && !n.hasAttribute('data-agy-injected')) {
            if (state.langZh && shouldTranslateImmediately(n)) {
              instantRoots.push(n);
            } else {
              pendingRoots.add(n);
            }
          } else if (n.nodeType === 3 && n.parentElement && !n.parentElement.closest('[data-agy-injected]')) {
            if (state.langZh && shouldTranslateImmediately(n.parentElement)) {
              instantRoots.push(n.parentElement);
            } else {
              pendingRoots.add(n.parentElement);
            }
          }
        });
      } else if (m.type === 'characterData' && m.target.parentElement) {
        if (m.target.parentElement.closest && m.target.parentElement.closest('[data-agy-injected]')) continue;
        const rec = origTextMap.get(m.target);
        if (rec && m.target.nodeValue === rec.zh) continue;
        if (state.langZh && shouldTranslateImmediately(m.target.parentElement)) {
          instantRoots.push(m.target.parentElement);
        } else {
          pendingRoots.add(m.target.parentElement);
        }
      }
    }

    // 关键：在 MutationObserver 微任务阶段（浏览器首帧绘制前 0ms）同步直翻所有下拉菜单/弹窗，彻底杜绝先闪英文再切中文！
    if (instantRoots.length > 0 && state.langZh) {
      for (const r of instantRoots) {
        if (document.contains(r)) applyI18nSubtree(r);
      }
    }
    if (instantRoots.length > 0 || mutations.some((m) => m.target && m.target.closest && m.target.closest('[data-testid="title-menu-bar"]'))) {
      injectTitleMenuUpdateOption();
    }

    if (pendingRoots.size > 0 && !mutationTimer) {
      mutationTimer = setTimeout(() => {
        mutationTimer = null;
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();
        if (state.langZh) {
          for (const r of roots) {
            if (document.contains(r)) applyI18nSubtree(r);
          }
        }
        if (state.codeFold) enhanceLongCodeBlocks();
        const curCid = extractConversationId();
        if (curCid && curCid !== lastConvIdPolled) {
          refreshRemoteTelemetry();
        }
        computeTelemetry();
        renderVial();
        syncComposerInlineWidgets();
      }, 150);
    }
  });

  // ---------------- 应用样式到页面 ----------------
  function applyTheme() {
    const html = document.documentElement;
    let styleEl = document.getElementById(STYLE_ID);

    if (state.theme === 'native' || !PAYLOAD.themes[state.theme]) {
      if (styleEl) styleEl.remove();
      html.removeAttribute(ATTR_THEME);
      html.classList.toggle('dark', ORIG_META.hadDark);
      html.classList.toggle('light', ORIG_META.hadLight);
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
      width: 356px;
      max-width: calc(100vw - 32px);
      max-height: calc(100vh - 82px);
      overflow-y: auto;
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(22px);
      box-shadow: var(--d-shadow);
      padding: 14px;
      display: none;
      flex-direction: column;
      gap: 10px;
      animation: popIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .panel.open { display: flex; }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(7px) scale(0.975); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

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
    .mini-window { height: 48px; border-radius: 7px; overflow: hidden; display: flex; border: 1px solid rgba(128,128,128,0.22); }
    .mini-side { width: 28%; padding: 5px 4px; display: flex; flex-direction: column; gap: 4px; }
    .mini-pill { height: 7px; border-radius: 999px; width: 88%; }
    .mini-bar { height: 4px; border-radius: 999px; width: 70%; opacity: 0.45; }
    .mini-main { flex: 1; padding: 6px; display: flex; flex-direction: column; justify-content: space-between; }
    .mini-bubble { height: 8px; width: 62%; border-radius: 4px; align-self: flex-end; }
    .mini-code { height: 17px; width: 100%; border-radius: 4px; padding: 4px; display: flex; flex-direction: column; gap: 3px; }
    .mini-line { height: 3px; border-radius: 999px; }

    .card-meta { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
    .card-name { font-size: 12px; font-weight: 600; }
    .card-key { font-size: 10px; color: var(--d-muted); font-family: ui-monospace, Consolas, monospace; }
    .card-tag { font-size: 11px; color: var(--d-muted); }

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

    .chip-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }
    .chip-toggle {
      padding: 6px 6px;
      border-radius: 9px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-muted);
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      text-align: center;
      transition: all 140ms ease;
    }
    .chip-toggle:hover { border-color: var(--d-accent); color: var(--d-fg); }
    .chip-toggle.on {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
      color: var(--d-accent);
      font-weight: 600;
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
      transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      backdrop-filter: blur(14px);
      z-index: 2147483647;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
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

  const topQuotaPill = document.createElement('button');
  topQuotaPill.type = 'button';
  topQuotaPill.className = 'top-quota-pill';
  topQuotaPill.title = '5h 滚动模型额度与缓存命中遥测（Alt+Shift+Q 展开详情）';
  shadow.appendChild(topQuotaPill);

  const effortCard = document.createElement('div');
  effortCard.className = 'effort-card';
  shadow.appendChild(effortCard);

  const ctxMenu = document.createElement('div');
  ctxMenu.className = 'ctx-menu';
  shadow.appendChild(ctxMenu);

  const selTransPill = document.createElement('button');
  selTransPill.type = 'button';
  selTransPill.className = 'sel-trans-pill';
  selTransPill.textContent = '🌐 译为中文';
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
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  // ---------------- 光学动效交互：指针视差聚光 + 闲置休眠 + 点击涟漪 ----------------
  let glowRaf = 0;
  let glowIdleTimer = null;
  let lastPointer = { x: 0, y: 0 };

  function updateOpticalLayerState() {
    const active = state.theme !== 'native' && state.optical !== 'off';
    const hidden = document.visibilityState === 'hidden';
    auroraLayer.className = 'aurora-layer' + (active ? (' ' + state.optical) : '') + (hidden ? ' sleeping' : '');
    vialBtn.classList.toggle('sleeping', hidden || state.optical === 'off');
    if (!active) cursorGlow.classList.remove('active');
  }

  function onPointerMove(e) {
    if (state.theme === 'native' || state.optical !== 'immersive') return;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    if (!glowRaf) {
      glowRaf = requestAnimationFrame(() => {
        glowRaf = 0;
        cursorGlow.style.transform = 'translate3d(' + lastPointer.x + 'px,' + lastPointer.y + 'px,0)';
        cursorGlow.classList.add('active');
      });
    }
    if (glowIdleTimer) clearTimeout(glowIdleTimer);
    glowIdleTimer = setTimeout(() => {
      cursorGlow.classList.remove('active');
    }, 1600);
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
      items.push('<button type="button" class="ctx-item primary" data-ctx="reveal">📂 打开所在文件夹</button>');
      if (f.isHtml) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="preview-html">🌐 内置渲染预览 HTML</button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="open-external">↗ 用系统默认程序打开</button>'
      );
      if (ctxData.selectedText) {
        items.push('<button type="button" class="ctx-item" data-ctx="copy-selection">📋 复制选中内容</button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="copy-path">📋 复制完整路径</button>',
        '<button type="button" class="ctx-item" data-ctx="copy-name">📄 复制文件名</button>'
      );
    } else if (ctxData.kind === 'selection') {
      headText = '已选 ' + ctxData.selectedText.length + ' 字';
      headTitle = ctxData.selectedText.slice(0, 120);
      items.push('<button type="button" class="ctx-item primary" data-ctx="copy-selection">📋 复制 (Ctrl+C)</button>');
      if (ctxData.selectedPath) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="reveal-selected">📂 打开所选路径目录</button>');
      }
      if (/[A-Za-z]{3,}/.test(ctxData.selectedText) && ctxData.selectedText.length <= 2500) {
        items.push('<button type="button" class="ctx-item" data-ctx="translate-selection">🌐 译为中文对照</button>');
      }
      items.push('<button type="button" class="ctx-item" data-ctx="open-brain">🗂 打开会话轨迹目录</button>');
    } else if (ctxData.kind === 'chat') {
      headText = '会话快捷操作';
      headTitle = 'Antigravity 增强右键菜单';
      if (ctxData.blockText) {
        items.push('<button type="button" class="ctx-item primary" data-ctx="copy-block">📋 复制当前段落/消息</button>');
      }
      items.push(
        '<button type="button" class="ctx-item" data-ctx="open-brain">📂 打开本地轨迹目录</button>',
        '<button type="button" class="ctx-item" data-ctx="open-telemetry">🧪 查看用量与 5h 配额</button>',
        '<button type="button" class="ctx-item" data-ctx="open-effort">✦ 调整推理强度</button>'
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
          '<span>推理 · ' + effInfo.levelObj.label + '</span>';
      }

      // 2. 输入框右侧：发送/权限按钮左侧的实时速率 + 缓存命中 + 环形上下文遥测条
      const pct = Math.min(100, Math.max(0, Math.round(telemetry.pct || 0)));
      const tpsTxt = telemetry.tps > 0 ? (telemetry.tps.toFixed(1) + ' tok/s') : (telemetry.isStreaming ? '生成中...' : '待命');
      const cacheTxt = telemetry.source === 'transcript'
        ? ('缓存命中 <strong>' + telemetry.cacheHitPct.toFixed(1) + '%</strong>')
        : ('上下文估算');
      const telSig = tpsTxt + '|' + cacheTxt + '|' + pct + '|' + (telemetry.isStreaming ? '1' : '0');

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
        const ringStroke = pct >= 80 ? '#FF9AA8' : (pct >= 55 ? '#FFE39A' : '#60A5FA');
        telBtn.innerHTML =
          '<span class="agy-tel-tps">' + tpsTxt + '</span>' +
          '<span class="agy-tel-dot agy-tel-sep1">·</span>' +
          '<span class="agy-tel-cache">' + cacheTxt + '</span>' +
          '<span class="agy-tel-dot">·</span>' +
          '<span class="agy-tel-ring">' +
            '<svg width="14" height="14" viewBox="0 0 14 14" style="transform:rotate(-90deg);flex-shrink:0;">' +
              '<circle cx="7" cy="7" r="' + ringR + '" fill="none" stroke="currentColor" stroke-opacity="0.20" stroke-width="1.8" />' +
              '<circle cx="7" cy="7" r="' + ringR + '" fill="none" stroke="' + ringStroke + '" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="' + ringC.toFixed(2) + '" stroke-dashoffset="' + dashOffset + '" />' +
            '</svg>' +
            '<span>' + pct + '%</span>' +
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
        const stripSig = usedStr + '|' + pctExact.toFixed(1) + '|' + telemetry.cacheHitPct.toFixed(1) + '|' + primaryPool.remainingPct + '|' + telemetry.source;
        if (stripSig !== lastCtxStripSig) {
          lastCtxStripSig = stripSig;
          const dotColor = pctExact >= 80 ? '#FF9AA8' : (pctExact >= 55 ? '#FFE39A' : '#60A5FA');
          const rightInfo = pctExact >= 80
            ? '<span class="agy-ctx-warn">上下文偏高 · 建议 /compact</span>'
            : (telemetry.source === 'transcript'
                ? ('<span>缓存命中 <strong>' + telemetry.cacheHitPct.toFixed(1) + '%</strong></span><span>·</span><span>5h 余量 ' + primaryPool.remainingPct + '%</span>')
                : ('<span>实时估算 · 5h 余量 ' + primaryPool.remainingPct + '%</span>'));
          strip.innerHTML =
            '<span class="agy-ctx-left">' +
              '<span class="agy-ctx-dot" style="background:' + dotColor + ';box-shadow:0 0 8px ' + dotColor + ';"></span>' +
              '<span>上下文窗口</span>' +
              '<span class="agy-ctx-pct">' + pctExact.toFixed(1) + '%</span>' +
              '<span style="opacity:0.72;">(' + usedStr + ' / 512k)</span>' +
            '</span>' +
            '<span class="agy-ctx-bar">' +
              '<span class="agy-ctx-seg" style="width:' + sysW.toFixed(2) + '%;background:#60A5FA;"></span>' +
              '<span class="agy-ctx-seg" style="width:' + convW.toFixed(2) + '%;background:#A78BFA;"></span>' +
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

  vialCard.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-holo-tab]');
    if (tabBtn) {
      vialTab = tabBtn.getAttribute('data-holo-tab') || 'quota';
      renderVial();
      return;
    }
    const actBtn = e.target.closest('[data-holo-act]');
    if (!actBtn) return;
    const act = actBtn.getAttribute('data-holo-act');
    if (act === 'close') {
      vialCardOpen = false;
      renderDock();
    } else if (act === 'refresh') {
      await refreshRemoteTelemetry();
      showToast('已刷新本地遥测与 5h 配额统计');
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
    if (pct >= 80) {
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

    // 顶栏右上角常驻 5h 额度 & 缓存命中迷你胶囊
    const primaryPool = (telemetry.pools && telemetry.pools[0]) || { remainingPct: 100, resetText: 'READY' };
    const topCacheStr = telemetry.source === 'transcript' ? ('缓存 ' + telemetry.cacheHitPct.toFixed(0) + '%') : ('上下文 ' + pctRound + '%');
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
      const cells = (tr.heatmap || []).map((c) =>
        '<span class="hm-cell l' + c.level + '" title="' + esc(c.date) + ' · 行动 ' + c.count + ' 回合"></span>'
      ).join('');
      rightHtml =
        '<div class="holo-box">' +
          '<div class="holo-row"><span style="color:var(--d-muted);">✦ 异界远征历 · 近 28 日</span><span class="pill-badge">' + streakLabel + '</span></div>' +
          '<div class="heatmap-grid">' + (cells || '<span class="row-sub">尚未踏出新手村</span>') + '</div>' +
          '<div class="adv-hero-row">' +
            '<div class="milestone-hero"><span class="adv-lv">Lv.' + (adv.level || 1) + '</span><span>' + esc(adv.title || '见习冒险者') + '</span></div>' +
            '<span class="adv-rank-badge" style="color:' + esc(adv.color || '#A78BFA') + ';">RANK ' + esc(adv.rank || 'F') + '</span>' +
          '</div>' +
          '<div class="adv-exp-row">' +
            '<div class="adv-exp-track"><div class="adv-exp-fill" style="width:' + Math.max(4, adv.expPct || 0) + '%;background:' + esc(adv.color || '#A78BFA') + ';color:' + esc(adv.color || '#A78BFA') + ';"></div></div>' +
            '<span class="adv-exp-text">EXP ' + (adv.expPct || 0) + '% → Lv.' + ((adv.level || 1) + 1) + '</span>' +
          '</div>' +
          '<div class="milestone-sub">累计咏唱 ' + formatCompactNum(tr.totalTokens) + ' 魔力（共鸣减耗 ' + formatCompactNum(tr.totalCachedTokens) + '）· ' + (tr.totalMessages || 0) + ' 回合 · ' + (tr.sessions || 0) + ' 场委托</div>' +
          (tr.topModelDisplay ? '<div class="holo-kv-strip"><span>契约伙伴</span><strong>' + esc(tr.topModelDisplay) + '</strong></div>' : '') +
        '</div>';
    } else {
      const poolsHtml = (telemetry.pools || []).map((p) =>
        '<div class="pool-item">' +
          '<div class="pool-head">' +
            '<span class="pool-name"><span style="color:' + p.color + ';">✦</span>' + esc(p.label) + '</span>' +
            '<span class="pool-meta"><strong>' + p.remainingPct + '%</strong><span class="pool-reset">· ' + esc(p.resetText) + '</span></span>' +
          '</div>' +
          '<div class="pool-track"><div class="pool-fill" style="width:' + p.remainingPct + '%;background:' + p.color + ';color:' + p.color + ';"></div></div>' +
        '</div>'
      ).join('');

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
          '<div class="holo-row"><span style="font-weight:600;">上下文光谱</span><span style="font-family:ui-monospace,Consolas,monospace;">' + kTokens + ' / 512k · ' + pct.toFixed(1) + '%</span></div>' +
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
          '<div class="holo-row"><span style="font-weight:600;">5h 模型配额池</span><button type="button" class="mini-act-btn" data-holo-act="official-usage">官方用量 ↗</button></div>' +
          '<div class="pool-list">' + poolsHtml + '</div>' +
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
          '<button type="button" class="mini-act-btn" data-holo-act="open-brain">📂 目录</button>' +
          '<button type="button" class="mini-act-btn" data-holo-act="clean-scratch">🧹 清理临时</button>' +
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
    dockWrap.className = 'dock-wrap ' + state.dockCorner;
    panel.className = 'panel' + (panelOpen ? ' open' : '');
    renderVial();
    renderEffortCard();
    syncComposerInlineWidgets();

    const active = PAYLOAD.themes[state.theme];
    const dots = active ? active.swatches.slice(1, 4) : ['#89B4FA', '#54736A', '#D4956A'];
    triggerBtn.innerHTML =
      '<span class="dots">' +
      dots.map((hex) => '<span class="dot" style="background:' + hex + '"></span>').join('') +
      '</span>' +
      '<span>' + (active ? active.name : '原生默认') + '</span>' +
      '<span class="pill-badge">' + (state.langZh ? '中' : 'EN') + '</span>';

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

    const cornerLabels = { 'bottom-right': '右下角', 'top-right': '右上角', 'bottom-left': '左下角' };
    const bridgeStatus = hasNativeBridge() ? '本地桥接已就绪（右键目录 / HTML 渲染 / 划词译）' : '仅样式模式（请用守护进程开启桥接）';
    const updateSub = updateState.busy
      ? '正在连接 GitHub Releases 验签检查...'
      : (updateState.error
          ? ('检查异常：' + updateState.error)
          : (updateState.hasUpdate
              ? ('发现新版本 v' + updateState.latestVersion + '（点击右侧即可免重启热更新）')
              : (updateState.checked ? '当前已是最新版本 v3.6.4' : 'GitHub Releases 定时 SHA256 验签免重启更新')));
    const updateBtnLabel = updateState.busy
      ? '处理中...'
      : (updateState.hasUpdate ? ('热更新 v' + updateState.latestVersion) : '检查更新');

    panel.innerHTML =
      '<div class="head">' +
        '<div class="head-title"><span>Antigravity 美化汉化套件</span><span class="kbd">v3.6.4</span></div>' +
        '<button type="button" class="icon-btn" data-action="close" title="收起面板">×</button>' +
      '</div>' +
      '<div class="grid">' + cardsHtml + '</div>' +
      '<button type="button" class="native-btn' + (state.theme === 'native' ? ' active' : '') + '" data-theme-id="native">' +
        '<span>↺ 恢复官方原生默认样式</span>' +
        '<span class="kbd">Alt+0</span>' +
      '</button>' +
      '<div class="row"><span class="row-label">光学动效 <span class="kbd">Alt+Shift+O</span></span><div class="seg">' + optBtns + '</div></div>' +
      '<div class="chip-row">' +
        '<button type="button" class="chip-toggle' + (state.showVial ? ' on' : '') + '" data-action="toggle-vial">全息遥测条</button>' +
        '<button type="button" class="chip-toggle' + (state.codeFold ? ' on' : '') + '" data-action="toggle-fold">长代码折叠</button>' +
        '<button type="button" class="chip-toggle' + (state.autoFollowSystem ? ' on' : '') + '" data-action="toggle-auto">自动昼夜</button>' +
      '</div>' +
      '<div class="row">' +
        '<div>' +
          '<div class="row-label">界面中文汉化 <span class="kbd">Alt+Shift+L</span></div>' +
          '<div class="row-sub">' + (state.langZh ? '已开启 · 代码区防误翻（已汉化 ' + translatedCount + ' 处）' : '已暂停 · 显示原生英文界面') + '</div>' +
        '</div>' +
        '<button type="button" class="switch' + (state.langZh ? ' on' : '') + '" data-action="toggle-lang" aria-label="切换中文界面"></button>' +
      '</div>' +
      '<div class="row">' +
        '<div>' +
          '<div class="row-label">HTML 点击直接渲染预览</div>' +
          '<div class="row-sub">' + bridgeStatus + '</div>' +
        '</div>' +
        '<button type="button" class="switch' + (state.htmlPreview ? ' on' : '') + '" data-action="toggle-html" aria-label="切换 HTML 内置渲染"></button>' +
      '</div>' +
      '<div class="row">' +
        '<div>' +
          '<div class="row-label">自动热更新</div>' +
          '<div class="row-sub">' + updateSub + '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
          '<button type="button" class="mini-act-btn" data-action="check-update"' + (updateState.busy ? ' disabled' : '') + '>' + updateBtnLabel + '</button>' +
          '<button type="button" class="switch' + (state.autoUpdate ? ' on' : '') + '" data-action="toggle-auto-update" aria-label="切换自动热更新"></button>' +
        '</div>' +
      '</div>' +
      '<div class="row"><span class="row-label">中文字体</span><div class="seg">' + fontBtns + '</div></div>' +
      '<div class="row"><span class="row-label">圆角质感</span><div class="seg">' + radiusBtns + '</div></div>' +
      '<div class="row"><span class="row-label">字号缩放</span><div class="seg">' + scaleBtns + '</div></div>' +
      '<div class="footer">' +
        '<button type="button" class="util-btn" data-action="cycle-corner">停靠：' + cornerLabels[state.dockCorner] + '</button>' +
        '<button type="button" class="util-btn" data-action="inspect-vars">复制页面 CSS 变量</button>' +
      '</div>' +
      '<div class="row-sub" style="line-height:1.45;">提示：划选英文段落可一键双语对照翻译；右上角系统按钮在「系统设置 → 外观设置」同步选深/浅色即可融合。</div>';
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
          panelOpen = true;
        }
        renderDock();
        showToast(res.hasUpdate ? ('发现套件新版本 v' + res.latestVersion + '，点击即可免重启热更新') : ('美化汉化套件已是最新版本 v' + (res.currentVersion || '3.6.4')));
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
        '<span style="font-size:11px;opacity:0.65;margin-left:14px;font-family:ui-monospace,Consolas,monospace;">v3.6.4</span>';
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
    if (toastMsg) showToast(toastMsg);
  }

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
    const themeId = btn.getAttribute('data-theme-id');
    const opticalId = btn.getAttribute('data-optical-id');
    const fontId = btn.getAttribute('data-font-id');
    const radiusId = btn.getAttribute('data-radius-id');
    const scaleId = btn.getAttribute('data-scale-id');
    const action = btn.getAttribute('data-action');

    if (themeId) {
      state.theme = themeId;
      if (PAYLOAD.themes[themeId]) {
        if (PAYLOAD.themes[themeId].mode === 'dark') state.darkPair = themeId;
        else state.lightPair = themeId;
      }
      const label = themeId === 'native' ? '官方原生默认' : PAYLOAD.themes[themeId].name;
      syncAndRender('已切换 · ' + label);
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
    } else if (action === 'toggle-auto') {
      state.autoFollowSystem = !state.autoFollowSystem;
      if (state.autoFollowSystem && darkMql) {
        state.theme = darkMql.matches ? state.darkPair : state.lightPair;
      }
      syncAndRender(state.autoFollowSystem ? '已开启自动昼夜配对' : '已关闭自动昼夜配对');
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
        state.theme = nextTheme;
        const label = nextTheme === 'native' ? '官方原生默认' : PAYLOAD.themes[nextTheme].name;
        syncAndRender('已切换 · ' + label);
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
    refreshRemoteTelemetry();
    telemetryPollTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && state.showVial) {
        refreshRemoteTelemetry();
      }
    }, 4500);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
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
    version: '3.6.4',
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
      state.theme = id;
      const label = id === 'native' ? '官方原生默认' : PAYLOAD.themes[id].name;
      syncAndRender('已切换 · ' + label);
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
      const s = String(scaleVal);
      if (!PAYLOAD.scales.includes(s)) throw new Error('未知缩放值: ' + s);
      state.scale = s;
      syncAndRender('缩放 · ' + s + '%');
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
      if (telemetryPollTimer) clearInterval(telemetryPollTimer);
      if (glowIdleTimer) clearTimeout(glowIdleTimer);
      if (glowRaf) cancelAnimationFrame(glowRaf);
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
      if (darkMql && darkMql.removeEventListener) {
        darkMql.removeEventListener('change', onSystemSchemeChange);
      }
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
    version: '3.6.4',
    theme: state.theme,
    optical: state.optical,
    silkWebGLActive: Boolean(silkEngine && silkEngine.ok),
    langZh: state.langZh,
    bridgeReady: hasNativeBridge(),
    tokenFormat: ORIG_META.tokenFormat,
  };
})();`;
}
