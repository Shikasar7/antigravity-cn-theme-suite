/**
 * Antigravity 2.0 八套精雕主题体系（完整映射 Antigravity 2.0 全部 65+ 真实 CSS 变量）
 *
 * 覆盖核心令牌组：
 * - 画布与外壳：--background / --color-background / --content / --shell / --onyx-frame
 * - 侧栏与导航：--sidebar / --color-sidebar / --sidebar-muted / --sidebar-secondary / --onyx-selected
 * - 卡片与浮层：--card / --color-card / --onyx-raised / --onyx-well / --onyx-key / --glass / --popover
 * - 文字与边框：--foreground / --muted-foreground / --secondary-foreground / --placeholder / --border / --card-border / --glass-border
 * - 强调与交互：--primary / --cta / --link / --home-glow / --focus-ring-color / --success / --warning / --error
 * - 代码与 Diff：--code-foreground / --editor-code-block-background / --editor-selection-background / --editor-diff-*
 * - 字体体系：--font-sans / --default-font-family / --font-mono / --default-mono-font-family / --editor-font-family
 */

import { buildOpticalPageCss, buildSidebarTreePageCss } from './optical-module.mjs';

// 绯墨撞色（Persona 5 潮流游戏 UI × 极简黑白红手记排版）：纯净细腻颗粒宣纸底纹，四边圆角无缝融合，彻底避免右上/右下边缘黑块裁切瑕疵
const CRIMSON_INK_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice">` +
    `<defs>` +
      `<filter id="paper" x="0%" y="0%" width="100%" height="100%">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" result="n"/>` +
        `<feColorMatrix type="saturate" values="0"/>` +
        `<feComponentTransfer><feFuncA type="linear" slope="0.032"/></feComponentTransfer>` +
      `</filter>` +
    `</defs>` +
    `<rect width="1600" height="960" fill="#EBEAE4"/>` +
    `<rect width="1600" height="960" filter="url(#paper)"/>` +
  `</svg>`
);
const CRIMSON_INK_BG_URI = `data:image/svg+xml,${CRIMSON_INK_SVG}`;

// 国风水墨（素宣纸纹理 × 写意浓淡墨竹簇 × 双燕朱砂点睛 × 淡雅竖排行楷古诗题跋与朱砂闲章 × 远山雾霭，中央阅读区保持极净留白）
const INK_WASH_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice">` +
    `<defs>` +
      `<filter id="xuanPaper" x="0%" y="0%" width="100%" height="100%">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch"/>` +
        `<feColorMatrix type="saturate" values="0"/>` +
        `<feComponentTransfer><feFuncA type="linear" slope="0.028"/></feComponentTransfer>` +
      `</filter>` +
      `<filter id="inkSoft" x="-18%" y="-18%" width="136%" height="136%">` +
        `<feGaussianBlur stdDeviation="2.4"/>` +
      `</filter>` +
      `<filter id="inkCalli" x="-10%" y="-10%" width="120%" height="120%">` +
        `<feGaussianBlur stdDeviation="0.45"/>` +
      `</filter>` +
      `<filter id="inkMist" x="-20%" y="-20%" width="140%" height="140%">` +
        `<feGaussianBlur stdDeviation="16"/>` +
      `</filter>` +
      `<linearGradient id="xuanBase" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0%" stop-color="#F4F3EE"/>` +
        `<stop offset="52%" stop-color="#F1F0EA"/>` +
        `<stop offset="100%" stop-color="#EAE8E1"/>` +
      `</linearGradient>` +
      `<linearGradient id="mistGrad" x1="0%" y1="100%" x2="0%" y2="0%">` +
        `<stop offset="0%" stop-color="#1E2226" stop-opacity="0.095"/>` +
        `<stop offset="46%" stop-color="#2B2F33" stop-opacity="0.036"/>` +
        `<stop offset="100%" stop-color="#2B2F33" stop-opacity="0"/>` +
      `</linearGradient>` +
      `<radialGradient id="inkWashSpot" cx="50%" cy="50%" r="50%">` +
        `<stop offset="0%" stop-color="#23262A" stop-opacity="0.072"/>` +
        `<stop offset="65%" stop-color="#23262A" stop-opacity="0.02"/>` +
        `<stop offset="100%" stop-color="#23262A" stop-opacity="0"/>` +
      `</radialGradient>` +
    `</defs>` +
    `<rect width="1600" height="960" fill="url(#xuanBase)"/>` +
    `<rect width="1600" height="960" filter="url(#xuanPaper)"/>` +
    /* 远景淡墨山水竹林雾霭（融汇黑白水墨深远意境） */
    `<path d="M0,960 L0,785 C190,732 330,824 535,772 C750,718 910,816 1145,760 C1340,712 1480,765 1600,726 L1600,960 Z" fill="url(#mistGrad)" filter="url(#inkMist)"/>` +
    `<ellipse cx="1430" cy="240" rx="235" ry="145" fill="url(#inkWashSpot)"/>` +
    `<ellipse cx="290" cy="810" rx="220" ry="125" fill="url(#inkWashSpot)"/>` +
    /* 淡雅竖排行楷书法诗韵（全简体核心字防缺字回退 + 逐字 x/text-anchor="middle" 绝对水平居中对齐，绝不左右漂移） */
    `<g fill="#1A1C1E" font-family="'STXingkai','Xingkai SC','FZShuTi','STKaiti','KaiTi','Kaiti SC','Noto Serif SC',serif" text-anchor="middle" filter="url(#inkCalli)">` +
      /* 右侧偏上竖排淡墨行楷题跋 */
      `<text x="1292" y="168" font-size="42" opacity="0.115"><tspan x="1292" dy="0">金</tspan><tspan x="1292" dy="50">风</tspan><tspan x="1292" dy="50">玉</tspan><tspan x="1292" dy="50">露</tspan></text>` +
      `<text x="1222" y="218" font-size="33" opacity="0.082"><tspan x="1222" dy="0">清</tspan><tspan x="1222" dy="42">风</tspan><tspan x="1222" dy="42">摇</tspan><tspan x="1222" dy="42">翠</tspan><tspan x="1222" dy="42">竹</tspan></text>` +
      /* 右侧偏下竖排题跋 + 朱砂闲章呼应 */
      `<text x="1364" y="542" font-size="40" opacity="0.11"><tspan x="1364" dy="0">雨</tspan><tspan x="1364" dy="49">打</tspan><tspan x="1364" dy="49">浮</tspan><tspan x="1364" dy="49">萍</tspan></text>` +
      `<text x="1306" y="586" font-size="28" opacity="0.075"><tspan x="1306" dy="0">竹</tspan><tspan x="1306" dy="36">影</tspan><tspan x="1306" dy="36">扫</tspan><tspan x="1306" dy="36">阶</tspan><tspan x="1306" dy="36">尘</tspan><tspan x="1306" dy="36">不</tspan><tspan x="1306" dy="36">动</tspan></text>` +
      /* 左侧上缘极淡书韵呼应 */
      `<text x="356" y="178" font-size="38" opacity="0.078"><tspan x="356" dy="0">我</tspan><tspan x="356" dy="48">自</tspan><tspan x="356" dy="48">飘</tspan><tspan x="356" dy="48">零</tspan></text>` +
      `<text x="298" y="232" font-size="27" opacity="0.056"><tspan x="298" dy="0">墨</tspan><tspan x="298" dy="36">韵</tspan><tspan x="298" dy="36">生</tspan><tspan x="298" dy="36">香</tspan></text>` +
    `</g>` +
    /* 右下题跋旁朱砂小篆闲章（置于题跋下方右侧，留白匀称、不压字） */
    `<g transform="translate(1355, 720)" opacity="0.54">` +
      `<rect x="0" y="0" width="18" height="36" rx="2.5" fill="none" stroke="#B82924" stroke-width="1.5"/>` +
      `<path d="M5,6.5 H13 M9,6.5 V15 M5,10.8 H13 M5,15 H13 M5,20.5 H13 M6,20.5 V30 M12,20.5 V30 M5,25.2 H13 M5,30 H13" stroke="#B82924" stroke-width="1.15" fill="none" stroke-linecap="square"/>` +
    `</g>` +
    /* 左侧上缘极淡朱砂引首小印（与「我」字保持清晰留白间距） */
    `<g transform="translate(316, 146)" opacity="0.34">` +
      `<rect x="0" y="0" width="13" height="24" rx="2" fill="none" stroke="#B82924" stroke-width="1.2"/>` +
      `<path d="M3.5,5.5 H9.5 M6.5,5.5 V18.5 M3.5,12 H9.5 M3.5,18.5 H9.5" stroke="#B82924" stroke-width="1" fill="none"/>` +
    `</g>` +
    /* 远景淡墨生宣水晕竹影（柔焦衬底，拉开前后纵深） */
    `<g fill="#1F2327" opacity="0.115" filter="url(#inkSoft)">` +
      `<path d="M1612,412 Q1458,334 1318,242" stroke="#1F2327" stroke-width="3.6" fill="none"/>` +
      `<path d="M1458,334 C1408,308 1364,296 1310,302 C1358,320 1408,332 1458,334 Z"/>` +
      `<path d="M1468,330 C1434,284 1408,248 1380,210 C1406,256 1430,296 1468,330 Z"/>` +
      `<path d="M1386,288 C1334,286 1288,294 1242,320 C1292,312 1340,304 1386,288 Z"/>` +
      `<path d="M1508,362 C1544,316 1568,274 1588,228 C1556,278 1534,318 1508,362 Z"/>` +
      /* 左下淡墨远竹 */
      `<path d="M220,968 Q302,832 394,708" stroke="#1F2327" stroke-width="3.2" fill="none"/>` +
      `<path d="M306,828 C258,798 220,782 174,782 C220,806 262,820 306,828 Z"/>` +
      `<path d="M342,786 C378,744 416,716 462,694 C416,730 378,760 342,786 Z"/>` +
    `</g>` +
    /* 前景写意浓淡墨竹簇（右上斜逸出枝，宽窄有度、浓淡相宜、个字撇捺生姿） */
    `<g>` +
      `<path d="M1610,456 Q1474,370 1336,304" stroke="#181A1C" stroke-width="3.6" stroke-opacity="0.38" fill="none" stroke-linecap="round"/>` +
      `<path d="M1516,396 Q1458,328 1410,256" stroke="#181A1C" stroke-width="2.4" stroke-opacity="0.32" fill="none" stroke-linecap="round"/>` +
      `<path d="M1444,356 Q1382,350 1308,368" stroke="#181A1C" stroke-width="1.8" stroke-opacity="0.26" fill="none" stroke-linecap="round"/>` +
      /* 浓墨主叶簇（饱满柳叶撇锋） */
      `<g fill="#17191B" fill-opacity="0.42">` +
        `<path d="M1414,264 C1356,246 1304,244 1252,266 C1308,266 1362,272 1414,264 Z"/>` +
        `<path d="M1422,262 C1384,216 1356,178 1330,136 C1358,186 1384,226 1422,262 Z"/>` +
        `<path d="M1428,268 C1422,216 1428,174 1450,130 C1436,180 1432,226 1428,268 Z"/>` +
        `<path d="M1486,374 C1430,372 1380,388 1330,420 C1384,400 1436,386 1486,374 Z"/>` +
        `<path d="M1498,382 C1464,424 1442,466 1426,518 C1454,470 1476,426 1498,382 Z"/>` +
        `<path d="M1548,414 C1516,364 1500,318 1496,268 C1516,320 1532,368 1548,414 Z"/>` +
      `</g>` +
      /* 次淡墨副叶（层次错落，柔化边缘） */
      `<g fill="#262A2E" fill-opacity="0.23">` +
        `<path d="M1344,312 C1292,298 1246,302 1200,326 C1248,320 1296,318 1344,312 Z"/>` +
        `<path d="M1352,310 C1324,266 1306,232 1292,192 C1314,236 1332,274 1352,310 Z"/>` +
        `<path d="M1566,426 C1530,470 1506,514 1488,568 C1518,520 1542,474 1566,426 Z"/>` +
        `<path d="M1588,354 C1542,324 1502,308 1456,304 C1502,324 1544,342 1588,354 Z"/>` +
        `<path d="M1474,368 C1440,398 1410,428 1382,468 C1416,432 1446,400 1474,368 Z"/>` +
      `</g>` +
      /* 水墨飞白点苔 */
      `<circle cx="1302" cy="236" r="2.6" fill="#181A1C" fill-opacity="0.30"/>` +
      `<circle cx="1388" cy="432" r="2.0" fill="#181A1C" fill-opacity="0.24"/>` +
      `<circle cx="1474" cy="226" r="1.7" fill="#181A1C" fill-opacity="0.26"/>` +
      `<circle cx="1272" cy="292" r="1.4" fill="#181A1C" fill-opacity="0.22"/>` +
    `</g>` +
    /* 右上/中右双水墨飞燕 + 唯一朱砂点睛（参考图 2 点睛之笔） */
    `<g transform="translate(1148, 204) rotate(-8)" opacity="0.62">` +
      `<path d="M-28,6 C-12,-2 6,-6 25,-2 C10,4 -6,8 -28,6 Z" fill="#181A1C"/>` +
      `<path d="M-4,-2 C-17,-15 -32,-24 -46,-28 C-30,-15 -17,-4 -6,2 Z" fill="#181A1C" opacity="0.88"/>` +
      `<path d="M2,-4 C9,-17 17,-25 25,-31 C19,-18 13,-8 6,-2 Z" fill="#2A2E32" opacity="0.70"/>` +
      `<path d="M23,-2 L32,-4 L24,1 Z" fill="#181A1C"/>` +
      `<ellipse cx="14.5" cy="-2.2" rx="5.5" ry="2.3" fill="#B82924" opacity="0.95"/>` +
    `</g>` +
    `<g transform="translate(1414, 622) rotate(-14)" opacity="0.58">` +
      `<path d="M-19,6 C-6,0 8,-4 21,-1 C8,5 -4,8 -19,6 Z" fill="#181A1C"/>` +
      `<path d="M-2,-1 C-13,-15 -22,-25 -32,-32 C-19,-17 -11,-6 -4,2 Z" fill="#181A1C" opacity="0.90"/>` +
      `<path d="M2,-2 C8,-14 15,-21 21,-25 C17,-15 11,-6 6,-1 Z" fill="#2A2E32" opacity="0.68"/>` +
      `<path d="M19,-1 L26,-3 L20,1 Z" fill="#181A1C"/>` +
      `<ellipse cx="12.5" cy="-1.2" rx="4.8" ry="2.2" fill="#B82924" opacity="0.95"/>` +
    `</g>` +
    /* 左下疏朗写意墨竹（与右上遥相呼应，保持低饱和不压字） */
    `<g opacity="0.88">` +
      `<path d="M262,968 Q334,872 422,798" stroke="#181A1C" stroke-width="2.8" stroke-opacity="0.28" fill="none" stroke-linecap="round"/>` +
      `<g fill="#181A1C" fill-opacity="0.26">` +
        `<path d="M350,860 C298,846 256,850 214,874 C260,868 306,866 350,860 Z"/>` +
        `<path d="M362,852 C340,808 328,774 322,734 C342,778 354,814 362,852 Z"/>` +
        `<path d="M398,818 C436,784 476,766 522,756 C478,780 438,800 398,818 Z"/>` +
        `<path d="M390,826 C432,834 468,852 504,882 C464,860 426,844 390,826 Z"/>` +
      `</g>` +
    `</g>` +
  `</svg>`
);
const INK_WASH_BG_URI = `data:image/svg+xml,${INK_WASH_SVG}`;

export const FONT_PRESETS = {
  system: {
    id: 'system',
    label: '系统清爽',
    sans: '"PingFang SC", "Microsoft YaHei UI", "Segoe UI Variable", system-ui, -apple-system, sans-serif',
    mono: '"Google Sans Code", "Cascadia Code", "JetBrains Mono", "Consolas", ui-monospace, monospace',
  },
  sarasa: {
    id: 'sarasa',
    label: '更纱研发',
    sans: '"Sarasa UI SC", "Sarasa Gothic SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei UI", "Segoe UI Variable", sans-serif',
    mono: '"JetBrains Mono", "Sarasa Mono SC", "Google Sans Code", "Cascadia Code", Consolas, monospace',
  },
  wenkai: {
    id: 'wenkai',
    label: '霞鹜书卷',
    sans: '"LXGW WenKai Screen", "LXGW WenKai", "STKaiti", "KaiTi", "Noto Serif SC", "PingFang SC", "Microsoft YaHei UI", serif',
    mono: '"JetBrains Mono", "Sarasa Mono SC", "Google Sans Code", "Cascadia Code", Consolas, monospace',
  },
  'ink-serif': {
    id: 'ink-serif',
    label: '墨韵古宋',
    sans: '"Noto Serif SC", "Source Han Serif SC", "Noto Serif CJK SC", "STZhongsong", "STSong", "LXGW WenKai Screen", "FangSong", "Songti SC", "Microsoft YaHei UI", serif',
    mono: '"JetBrains Mono", "Sarasa Mono SC", "Google Sans Code", "Cascadia Code", Consolas, monospace',
  },
};

export const RADIUS_PRESETS = {
  compact: { id: 'compact', label: '利落', sm: '6px', md: '8px', lg: '10px', xl: '14px' },
  balanced: { id: 'balanced', label: '优雅', sm: '8px', md: '11px', lg: '14px', xl: '18px' },
  soft: { id: 'soft', label: '柔和', sm: '10px', md: '14px', lg: '18px', xl: '22px' },
};

export const SCALE_PRESETS = ['95', '100', '105', '110'];

export const THEMES = {
  midnight: {
    id: 'midnight',
    order: 1,
    shortcut: 'Alt+1',
    name: '黑银丝绸',
    subtitle: 'Obsidian Silver · 黑银 WebGL2 丝绸波浪',
    mode: 'dark',
    tag: '黑银丝绸',
    swatches: ['#000000', '#121316', '#E6E8EE', '#8E939E', '#FFFFFF'],
    tokens: {
      background: 'transparent',
      content: 'rgba(6, 7, 9, 0.52)',
      shell: 'transparent',
      sidebar: 'rgba(10, 11, 14, 0.76)',
      sidebarMuted: 'rgba(255, 255, 255, 0.055)',
      sidebarSecondary: 'rgba(255, 255, 255, 0.10)',
      onyxFrame: 'transparent',
      onyxRaised: 'rgba(18, 19, 23, 0.80)',
      onyxWell: 'rgba(5, 6, 8, 0.68)',
      onyxSelected: 'rgba(255, 255, 255, 0.12)',
      onyxKey: 'rgba(255, 255, 255, 0.11)',
      glass: 'rgba(16, 17, 21, 0.82)',
      glassBorder: 'rgba(255, 255, 255, 0.14)',
      glassHighlight: 'rgba(255, 255, 255, 0.18)',
      scrim: 'rgba(0, 0, 0, 0.66)',
      card: 'rgba(17, 18, 22, 0.80)',
      popover: 'rgba(12, 13, 17, 0.97)',
      muted: 'rgba(255, 255, 255, 0.06)',
      input: 'rgba(15, 16, 20, 0.82)',
      codeBg: 'rgba(8, 9, 11, 0.86)',
      codeFg: '#CBD5E1',
      editorCodeBg: 'rgba(8, 9, 11, 0.86)',
      editorLineNumber: '#646873',
      foreground: '#F4F5F7',
      mutedForeground: '#9297A3',
      placeholder: '#686D78',
      border: 'rgba(255, 255, 255, 0.10)',
      cardBorder: 'rgba(255, 255, 255, 0.13)',
      primary: '#E6E8EE',
      primaryHover: '#FFFFFF',
      primaryForeground: '#060708',
      cta: '#E6E8EE',
      ctaForeground: '#060708',
      secondary: 'rgba(255, 255, 255, 0.08)',
      secondaryForeground: '#D5D9E2',
      accent: 'rgba(255, 255, 255, 0.11)',
      accentForeground: '#FFFFFF',
      link: '#7DD3FC',
      ring: '#E6E8EE',
      focusRing: 'rgba(230, 232, 238, 0.44)',
      focusRingOffset: 'rgba(0, 0, 0, 0.85)',
      homeGlow: 'rgba(255, 255, 255, 0.08)',
      success: '#B6E3C6',
      warning: '#E8D7A9',
      error: '#E8A2AA',
      highlight: '#FFFFFF',
      selection: 'rgba(230, 232, 238, 0.24)',
      diffInsertLine: 'rgba(182, 227, 198, 0.12)',
      diffInsertText: 'rgba(182, 227, 198, 0.24)',
      diffRemoveLine: 'rgba(232, 162, 170, 0.13)',
      diffRemoveText: 'rgba(232, 162, 170, 0.25)',
      scrollThumb: 'rgba(255, 255, 255, 0.22)',
      scrollThumbHover: 'rgba(255, 255, 255, 0.42)',
      shadowSm: '0 2px 8px rgba(0, 0, 0, 0.48)',
      shadowMd: '0 6px 20px rgba(0, 0, 0, 0.56)',
      shadowLg: '0 14px 36px rgba(0, 0, 0, 0.68)',
      shadow: '0 10px 32px rgba(0, 0, 0, 0.62)',
      chart1: '#FFFFFF',
      chart2: '#C5CBD6',
      chart3: '#959CA8',
      chart4: '#6F7682',
      chart5: '#B6E3C6',
      chart6: '#E8D7A9',
      auroraA: 'rgba(255, 255, 255, 0.08)',
      auroraB: 'rgba(198, 206, 220, 0.07)',
      auroraC: 'rgba(148, 156, 172, 0.06)',
      spotlight: 'rgba(255, 255, 255, 0.06)',
      ripple: 'rgba(240, 244, 250, 0.42)',
      prismRim: 'rgba(228, 232, 240, 0.46)',
      vialLiquid: '#E2E6EE',
      vialLiquidDeep: '#7B8290',
    },
    extraCss: `
      /* === 高级黑银丝绸（Obsidian Silver + WebGL2 PatternWaves Silk） === */
      html[data-agy-suite-theme="midnight"],
      html[data-agy-suite-theme="midnight"] body {
        background-color: #000000 !important;
      }

      html[data-agy-suite-theme="midnight"] .agy-shell {
        position: relative;
        z-index: 1;
        background: transparent !important;
      }

      /* 正文阅读区横向黑曜丝绒护盾：中间正文列静谧深邃护眼，向两侧平滑渐隐透出流动银色丝绸波浪 */
      html[data-agy-suite-theme="midnight"] .agy-inset-shell {
        background: linear-gradient(
          90deg,
          rgba(0, 0, 0, 0.16) 0%,
          rgba(4, 5, 8, 0.74) 26%,
          rgba(5, 6, 9, 0.88) 50%,
          rgba(4, 5, 8, 0.74) 74%,
          rgba(0, 0, 0, 0.16) 100%
        ) !important;
      }

      /* 侧边栏外容器：烟熏黑曜石毛玻璃（排除顶栏与内部嵌套头，防止截断下拉菜单与僵硬叠底） */
      html[data-agy-suite-theme="midnight"] .agy-shell > .shrink-0.flex.bg-sidebar {
        background: rgba(8, 9, 12, 0.86) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
      }

      html[data-agy-suite-theme="midnight"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,
      html[data-agy-suite-theme="midnight"] aside {
        background: linear-gradient(180deg, rgba(12, 13, 16, 0.88) 0%, rgba(7, 8, 10, 0.85) 100%) !important;
        border-right: 1px solid rgba(255, 255, 255, 0.09) !important;
      }

      /* 主输入框：保留精致黑曜磨砂玻璃 */
      html[data-agy-suite-theme="midnight"] .surface-composer-card {
        background: linear-gradient(180deg, rgba(24, 25, 30, 0.86) 0%, rgba(14, 15, 18, 0.90) 100%) !important;
        backdrop-filter: blur(16px) saturate(110%) !important;
        -webkit-backdrop-filter: blur(16px) saturate(110%) !important;
        border: 1px solid rgba(255, 255, 255, 0.13) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 8px 24px rgba(0, 0, 0, 0.42) !important;
      }

      /* 列表内气泡与常规卡片：高质感半透拉丝银边（免除逐条 backdrop-filter，大幅降低滚动与流式输出 GPU 开销） */
      html[data-agy-suite-theme="midnight"] .agy-user-bubble,
      html[data-agy-suite-theme="midnight"] .surface-opaque:not(.border-menu-border):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="midnight"] .bg-card:not(.border-menu-border):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="midnight"] [data-testid="user-message-bubble"] {
        background: linear-gradient(180deg, rgba(24, 25, 30, 0.90) 0%, rgba(14, 15, 18, 0.93) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.13) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 6px 20px rgba(0, 0, 0, 0.38) !important;
      }

      /* 弹窗、下拉菜单与二级浮层：高遮罩深黑曜底（97% 不透明 + 16px 磨砂），杜绝文字重影 */
      html[data-agy-suite-theme="midnight"] [role="menu"],
      html[data-agy-suite-theme="midnight"] [role="menu"].bg-card,
      html[data-agy-suite-theme="midnight"] .agy-overlay,
      html[data-agy-suite-theme="midnight"] .agy-overlay.bg-card,
      html[data-agy-suite-theme="midnight"] [role="dialog"],
      html[data-agy-suite-theme="midnight"] [aria-modal="true"],
      html[data-agy-suite-theme="midnight"] [role="listbox"],
      html[data-agy-suite-theme="midnight"] [data-testid="title-menu-bar"] .border-menu-border {
        background: rgba(12, 13, 17, 0.97) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 16px 40px rgba(0, 0, 0, 0.68) !important;
      }

      /* 激活导航银色极细亮条 */
      html[data-agy-suite-theme="midnight"] [aria-current="page"],
      html[data-agy-suite-theme="midnight"] [data-active="true"] {
        background: rgba(255, 255, 255, 0.11) !important;
        box-shadow: inset 2px 0 0 #E6E8EE !important;
      }

      html[data-agy-suite-theme="midnight"] pre,
      html[data-agy-suite-theme="midnight"] [data-code-block] {
        background-color: rgba(8, 9, 11, 0.92) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
      }

      html[data-agy-suite-theme="midnight"] .bg-white {
        background-color: rgba(20, 21, 26, 0.86) !important;
      }

      html[data-agy-suite-theme="midnight"] .text-black {
        color: #F4F5F7 !important;
      }
    `,
  },

  'warm-paper': {
    id: 'warm-paper',
    order: 2,
    shortcut: 'Alt+2',
    name: '暖纸莫兰迪',
    subtitle: '暖调浅色 · 古典矿物配色',
    mode: 'light',
    tag: '日间暖纸',
    swatches: ['#EFE9DC', '#F6F2E9', '#54736A', '#A86753', '#2F2C27'],
    tokens: {
      background: '#F6F2E9',
      content: '#F6F2E9',
      shell: '#ECE6D8',
      sidebar: '#EFE9DC',
      sidebarMuted: 'rgba(65, 56, 42, 0.048)',
      sidebarSecondary: 'rgba(65, 56, 42, 0.085)',
      onyxFrame: '#ECE6D8',
      onyxRaised: '#FAF7F0',
      onyxWell: 'rgba(65, 56, 42, 0.06)',
      onyxSelected: '#E4DCCB',
      onyxKey: '#FAF7F0',
      glass: 'rgba(249, 245, 237, 0.92)',
      glassBorder: 'rgba(92, 80, 62, 0.12)',
      glassHighlight: 'rgba(255, 253, 248, 0.85)',
      scrim: 'rgba(42, 36, 28, 0.26)',
      card: '#FAF7F0',
      popover: '#FBF8F2',
      muted: 'rgba(65, 56, 42, 0.048)',
      input: '#FAF7F0',
      codeBg: '#EFEAE0',
      codeFg: '#9A4D38',
      editorCodeBg: '#EFEAE0',
      editorLineNumber: '#8C8375',
      foreground: '#2F2C27',
      mutedForeground: '#736C61',
      placeholder: '#948B7E',
      border: 'rgba(72, 61, 44, 0.11)',
      cardBorder: 'rgba(72, 61, 44, 0.13)',
      primary: '#54736A',
      primaryHover: '#46625A',
      primaryForeground: '#FAF7F0',
      cta: '#54736A',
      ctaForeground: '#FAF7F0',
      secondary: 'rgba(72, 61, 44, 0.075)',
      secondaryForeground: '#474139',
      accent: '#E7E1D3',
      accentForeground: '#2A403A',
      link: '#19766A',
      ring: '#54736A',
      focusRing: 'rgba(84, 115, 106, 0.34)',
      focusRingOffset: 'rgba(246, 242, 233, 0.85)',
      homeGlow: 'rgba(84, 115, 106, 0.10)',
      success: '#4F775C',
      warning: '#B5834B',
      error: '#B5524C',
      highlight: '#A86753',
      selection: 'rgba(84, 115, 106, 0.20)',
      diffInsertLine: 'rgba(79, 119, 92, 0.13)',
      diffInsertText: 'rgba(79, 119, 92, 0.24)',
      diffRemoveLine: 'rgba(181, 82, 76, 0.13)',
      diffRemoveText: 'rgba(181, 82, 76, 0.24)',
      scrollThumb: 'rgba(115, 108, 97, 0.26)',
      scrollThumbHover: 'rgba(115, 108, 97, 0.45)',
      shadowSm: '0 1px 3px rgba(68, 56, 38, 0.07)',
      shadowMd: '0 4px 12px rgba(68, 56, 38, 0.08)',
      shadowLg: '0 10px 26px rgba(68, 56, 38, 0.11)',
      shadow: '0 6px 24px rgba(68, 56, 38, 0.10)',
      chart1: '#54736A',
      chart2: '#A86753',
      chart3: '#8E5A6B',
      chart4: '#B5834B',
      chart5: '#6C7D8E',
      chart6: '#4F775C',
      auroraA: 'rgba(84, 115, 106, 0.15)',
      auroraB: 'rgba(168, 103, 83, 0.12)',
      auroraC: 'rgba(214, 184, 134, 0.14)',
      spotlight: 'rgba(84, 115, 106, 0.08)',
      ripple: 'rgba(84, 115, 106, 0.34)',
      prismRim: 'rgba(84, 115, 106, 0.42)',
      vialLiquid: '#54736A',
      vialLiquidDeep: '#84A398',
    },
    extraCss: `
      html[data-agy-suite-theme="warm-paper"] pre,
      html[data-agy-suite-theme="warm-paper"] [data-code-block] {
        background-color: #EFEAE0 !important;
        border-color: rgba(72, 61, 44, 0.13) !important;
      }
      html[data-agy-suite-theme="warm-paper"] .bg-white {
        background-color: #FAF7F0 !important;
      }
    `,
  },

  'warm-obsidian': {
    id: 'warm-obsidian',
    order: 3,
    shortcut: 'Alt+3',
    name: '墨玉暖暗',
    subtitle: '暖调深色护眼 · 零冷蓝光',
    mode: 'dark',
    tag: '深夜暖暗',
    swatches: ['#151411', '#1C1A17', '#D4956A', '#8FA893', '#EAE3D6'],
    tokens: {
      background: '#1C1A17',
      content: '#1C1A17',
      shell: '#141310',
      sidebar: '#161512',
      sidebarMuted: 'rgba(234, 227, 214, 0.05)',
      sidebarSecondary: 'rgba(234, 227, 214, 0.09)',
      onyxFrame: '#141310',
      onyxRaised: '#25221E',
      onyxWell: 'rgba(14, 13, 10, 0.56)',
      onyxSelected: '#2E2923',
      onyxKey: '#302B25',
      glass: 'rgba(28, 26, 23, 0.92)',
      glassBorder: 'rgba(212, 149, 106, 0.14)',
      glassHighlight: 'rgba(255, 245, 230, 0.05)',
      scrim: 'rgba(8, 7, 5, 0.62)',
      card: '#25221E',
      popover: '#24211D',
      muted: 'rgba(234, 227, 214, 0.055)',
      input: '#221F1B',
      codeBg: '#141310',
      codeFg: '#E2C08D',
      editorCodeBg: '#141310',
      editorLineNumber: '#7D7467',
      foreground: '#EAE3D6',
      mutedForeground: '#9E9587',
      placeholder: '#7D7467',
      border: 'rgba(234, 227, 214, 0.09)',
      cardBorder: 'rgba(234, 227, 214, 0.11)',
      primary: '#D4956A',
      primaryHover: '#E0A67E',
      primaryForeground: '#151411',
      cta: '#D4956A',
      ctaForeground: '#151411',
      secondary: 'rgba(234, 227, 214, 0.08)',
      secondaryForeground: '#D6CEC0',
      accent: '#302A23',
      accentForeground: '#F3DFCF',
      link: '#E2B086',
      ring: '#D4956A',
      focusRing: 'rgba(212, 149, 106, 0.42)',
      focusRingOffset: 'rgba(28, 26, 23, 0.85)',
      homeGlow: 'rgba(212, 149, 106, 0.12)',
      success: '#8FA893',
      warning: '#E2C08D',
      error: '#D9776C',
      highlight: '#E2C08D',
      selection: 'rgba(212, 149, 106, 0.26)',
      diffInsertLine: 'rgba(143, 168, 147, 0.14)',
      diffInsertText: 'rgba(143, 168, 147, 0.26)',
      diffRemoveLine: 'rgba(217, 119, 108, 0.14)',
      diffRemoveText: 'rgba(217, 119, 108, 0.26)',
      scrollThumb: 'rgba(158, 149, 135, 0.26)',
      scrollThumbHover: 'rgba(158, 149, 135, 0.45)',
      shadowSm: '0 2px 6px rgba(6, 5, 4, 0.34)',
      shadowMd: '0 6px 18px rgba(6, 5, 4, 0.42)',
      shadowLg: '0 12px 32px rgba(6, 5, 4, 0.52)',
      shadow: '0 10px 30px rgba(6, 5, 4, 0.46)',
      chart1: '#D4956A',
      chart2: '#8FA893',
      chart3: '#E2C08D',
      chart4: '#C2827A',
      chart5: '#96A6B0',
      chart6: '#B89D7A',
      auroraA: 'rgba(212, 149, 106, 0.20)',
      auroraB: 'rgba(143, 168, 147, 0.15)',
      auroraC: 'rgba(226, 192, 141, 0.12)',
      spotlight: 'rgba(212, 149, 106, 0.10)',
      ripple: 'rgba(212, 149, 106, 0.40)',
      prismRim: 'rgba(212, 149, 106, 0.48)',
      vialLiquid: '#D4956A',
      vialLiquidDeep: '#8FA893',
    },
    extraCss: `
      html[data-agy-suite-theme="warm-obsidian"] pre,
      html[data-agy-suite-theme="warm-obsidian"] [data-code-block] {
        background-color: #141310 !important;
        border-color: rgba(234, 227, 214, 0.10) !important;
      }
      html[data-agy-suite-theme="warm-obsidian"] .bg-white {
        background-color: #25221E !important;
      }
      html[data-agy-suite-theme="warm-obsidian"] .text-black {
        color: #EAE3D6 !important;
      }
    `,
  },

  'frosted-ceramic': {
    id: 'frosted-ceramic',
    order: 4,
    shortcut: 'Alt+4',
    name: '霜瓷极简',
    subtitle: '现代通透浅色 · Bento 质感',
    mode: 'light',
    tag: '通透极简',
    swatches: ['#EEF2F8', '#FFFFFF', '#4F6DF5', '#7C5CFA', '#181C24'],
    tokens: {
      background: '#F4F6FA',
      content: '#FAFBFD',
      shell: '#EBEEF5',
      sidebar: '#EFF2F8',
      sidebarMuted: 'rgba(24, 28, 36, 0.042)',
      sidebarSecondary: 'rgba(79, 109, 245, 0.085)',
      onyxFrame: '#EBEEF5',
      onyxRaised: '#FFFFFF',
      onyxWell: 'rgba(24, 28, 36, 0.048)',
      onyxSelected: '#E5ECFC',
      onyxKey: '#FFFFFF',
      glass: 'rgba(255, 255, 255, 0.86)',
      glassBorder: 'rgba(79, 109, 245, 0.12)',
      glassHighlight: 'rgba(255, 255, 255, 0.96)',
      scrim: 'rgba(15, 23, 42, 0.24)',
      card: '#FFFFFF',
      popover: '#FFFFFF',
      muted: 'rgba(24, 28, 36, 0.042)',
      input: '#FFFFFF',
      codeBg: '#F1F5FA',
      codeFg: '#3248A8',
      editorCodeBg: '#F1F5FA',
      editorLineNumber: '#8591A6',
      foreground: '#181C24',
      mutedForeground: '#647084',
      placeholder: '#8B96A8',
      border: 'rgba(24, 28, 36, 0.085)',
      cardBorder: 'rgba(24, 28, 36, 0.095)',
      primary: '#4F6DF5',
      primaryHover: '#3D5BE3',
      primaryForeground: '#FFFFFF',
      cta: '#4F6DF5',
      ctaForeground: '#FFFFFF',
      secondary: 'rgba(24, 28, 36, 0.055)',
      secondaryForeground: '#333C4D',
      accent: '#EEF2FF',
      accentForeground: '#334EC7',
      link: '#4360E8',
      ring: '#4F6DF5',
      focusRing: 'rgba(79, 109, 245, 0.30)',
      focusRingOffset: 'rgba(255, 255, 255, 0.9)',
      homeGlow: 'rgba(79, 109, 245, 0.11)',
      success: '#16A368',
      warning: '#D9822B',
      error: '#DC4C64',
      highlight: '#7C5CFA',
      selection: 'rgba(79, 109, 245, 0.18)',
      diffInsertLine: 'rgba(22, 163, 104, 0.11)',
      diffInsertText: 'rgba(22, 163, 104, 0.22)',
      diffRemoveLine: 'rgba(220, 76, 100, 0.11)',
      diffRemoveText: 'rgba(220, 76, 100, 0.22)',
      scrollThumb: 'rgba(100, 112, 132, 0.22)',
      scrollThumbHover: 'rgba(100, 112, 132, 0.42)',
      shadowSm: '0 1px 3px rgba(24, 28, 36, 0.06)',
      shadowMd: '0 4px 14px rgba(24, 28, 36, 0.07)',
      shadowLg: '0 12px 28px rgba(24, 28, 36, 0.10)',
      shadow: '0 8px 26px rgba(24, 28, 36, 0.09)',
      chart1: '#4F6DF5',
      chart2: '#7C5CFA',
      chart3: '#0F9D8A',
      chart4: '#D9822B',
      chart5: '#DC4C64',
      chart6: '#38BDF8',
      auroraA: 'rgba(79, 109, 245, 0.14)',
      auroraB: 'rgba(124, 92, 250, 0.12)',
      auroraC: 'rgba(56, 189, 248, 0.11)',
      spotlight: 'rgba(79, 109, 245, 0.08)',
      ripple: 'rgba(79, 109, 245, 0.34)',
      prismRim: 'rgba(79, 109, 245, 0.44)',
      vialLiquid: '#4F6DF5',
      vialLiquidDeep: '#7C5CFA',
    },
    extraCss: `
      html[data-agy-suite-theme="frosted-ceramic"] pre,
      html[data-agy-suite-theme="frosted-ceramic"] [data-code-block] {
        background-color: #F1F5FA !important;
        border-color: rgba(24, 28, 36, 0.085) !important;
        box-shadow: 0 2px 10px rgba(24, 28, 36, 0.035);
      }
    `,
  },

  'storm-glass': {
    id: 'storm-glass',
    order: 5,
    shortcut: 'Alt+5',
    name: '苹果液态玻璃',
    subtitle: 'Apple Liquid Glass · 极简通透磨砂玻璃',
    mode: 'dark',
    tag: '液态玻璃',
    swatches: ['#0B1117', '#162430', '#FFFFFF', '#A5D8FF', '#58B5C4'],
    tokens: {
      background: 'transparent',
      content: 'transparent',
      shell: 'transparent',
      sidebar: 'rgba(255, 255, 255, 0.065)',
      sidebarMuted: 'rgba(255, 255, 255, 0.06)',
      sidebarSecondary: 'rgba(255, 255, 255, 0.11)',
      onyxFrame: 'transparent',
      onyxRaised: 'rgba(255, 255, 255, 0.10)',
      onyxWell: 'rgba(6, 12, 18, 0.32)',
      onyxSelected: 'rgba(255, 255, 255, 0.14)',
      onyxKey: 'rgba(255, 255, 255, 0.13)',
      glass: 'rgba(255, 255, 255, 0.105)',
      glassBorder: 'rgba(255, 255, 255, 0.16)',
      glassHighlight: 'rgba(255, 255, 255, 0.26)',
      scrim: 'rgba(5, 10, 16, 0.46)',
      card: 'rgba(255, 255, 255, 0.095)',
      popover: 'rgba(14, 22, 32, 0.96)',
      muted: 'rgba(255, 255, 255, 0.07)',
      input: 'rgba(255, 255, 255, 0.09)',
      codeBg: 'rgba(8, 13, 20, 0.66)',
      codeFg: '#E6F4FF',
      editorCodeBg: 'rgba(8, 13, 20, 0.66)',
      editorLineNumber: 'rgba(255, 255, 255, 0.44)',
      foreground: '#F7FAFC',
      mutedForeground: 'rgba(235, 243, 250, 0.70)',
      placeholder: 'rgba(235, 243, 250, 0.50)',
      border: 'rgba(255, 255, 255, 0.12)',
      cardBorder: 'rgba(255, 255, 255, 0.16)',
      primary: '#FFFFFF',
      primaryHover: 'rgba(255, 255, 255, 0.90)',
      primaryForeground: '#0B1117',
      cta: '#FFFFFF',
      ctaForeground: '#0B1117',
      secondary: 'rgba(255, 255, 255, 0.11)',
      secondaryForeground: '#F7FAFC',
      accent: 'rgba(255, 255, 255, 0.14)',
      accentForeground: '#FFFFFF',
      link: '#99DBFF',
      ring: 'rgba(255, 255, 255, 0.72)',
      focusRing: 'rgba(255, 255, 255, 0.55)',
      focusRingOffset: 'rgba(11, 17, 23, 0.5)',
      homeGlow: 'rgba(130, 198, 255, 0.12)',
      success: '#7EE8B8',
      warning: '#FFE39A',
      error: '#FF9AA8',
      highlight: '#99DBFF',
      selection: 'rgba(153, 219, 255, 0.24)',
      diffInsertLine: 'rgba(126, 232, 184, 0.13)',
      diffInsertText: 'rgba(126, 232, 184, 0.25)',
      diffRemoveLine: 'rgba(255, 154, 168, 0.13)',
      diffRemoveText: 'rgba(255, 154, 168, 0.25)',
      scrollThumb: 'rgba(255, 255, 255, 0.22)',
      scrollThumbHover: 'rgba(255, 255, 255, 0.42)',
      shadowSm: '0 2px 10px rgba(0, 0, 0, 0.16)',
      shadowMd: '0 8px 24px rgba(0, 0, 0, 0.22)',
      shadowLg: '0 16px 40px rgba(0, 0, 0, 0.30)',
      shadow: '0 12px 34px rgba(0, 0, 0, 0.28)',
      chart1: '#FFFFFF',
      chart2: '#99DBFF',
      chart3: '#7EE8B8',
      chart4: '#FFE39A',
      chart5: '#84C5F4',
      chart6: '#5EC4D4',
      auroraA: 'rgba(110, 178, 240, 0.14)',
      auroraB: 'rgba(165, 224, 242, 0.11)',
      auroraC: 'rgba(72, 150, 172, 0.12)',
      spotlight: 'rgba(255, 255, 255, 0.06)',
      ripple: 'rgba(255, 255, 255, 0.40)',
      prismRim: 'rgba(255, 255, 255, 0.42)',
      vialLiquid: '#99DBFF',
      vialLiquidDeep: '#4F93B8',
    },
    extraCss: `
      /* === 苹果极简液态玻璃（Apple Liquid Glass — 无杂乱背景图，纯粹细腻深雾渐变 + 通透毛玻璃） === */
      @keyframes agyGlassSheen {
        from { transform: translate3d(-150%, 0, 0) skewX(-18deg); }
        to   { transform: translate3d(260%, 0, 0) skewX(-18deg); }
      }

      html[data-agy-suite-theme="storm-glass"],
      html[data-agy-suite-theme="storm-glass"] body {
        background-color: #0B1117 !important;
        background-image:
          radial-gradient(ellipse 72% 55% at 14% 8%, rgba(76, 138, 196, 0.22) 0%, transparent 64%),
          radial-gradient(ellipse 64% 48% at 88% 16%, rgba(56, 152, 168, 0.15) 0%, transparent 62%),
          radial-gradient(ellipse 70% 48% at 52% 100%, rgba(34, 72, 110, 0.18) 0%, transparent 66%),
          linear-gradient(180deg, #0E1620 0%, #0A1017 55%, #070C12 100%) !important;
        font-feature-settings: "kern" 1;
      }

      html[data-agy-suite-theme="storm-glass"] .agy-shell {
        background: transparent !important;
      }

      html[data-agy-suite-theme="storm-glass"] .agy-inset-shell {
        background: transparent !important;
      }

      /* 顶栏：干净一体半透明，不设 backdrop-filter 以免截断左上角下拉菜单 */
      html[data-agy-suite-theme="storm-glass"] .agy-shell > .shrink-0.flex.bg-sidebar {
        background: rgba(14, 21, 30, 0.72) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
      }

      /* 左侧边栏外层：通透冷雾玻璃质感（底色本就是平滑渐变，免除 30 万像素全高 backdrop-filter，避免侧栏状态点动画触发整栏 60fps GPU 模糊重算） */
      html[data-agy-suite-theme="storm-glass"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,
      html[data-agy-suite-theme="storm-glass"] aside {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.075) 0%, rgba(255, 255, 255, 0.042) 100%) !important;
        border-right: 1px solid rgba(255, 255, 255, 0.10) !important;
      }

      /* 侧栏会话项与项目项：Apple 柔和圆角胶囊，取消僵硬方框 */
      html[data-agy-suite-theme="storm-glass"] .agy-inset-shell .bg-sidebar button,
      html[data-agy-suite-theme="storm-glass"] .agy-inset-shell .bg-sidebar a {
        border-radius: 10px !important;
        border-color: transparent !important;
      }

      html[data-agy-suite-theme="storm-glass"] .agy-inset-shell .bg-sidebar button:hover,
      html[data-agy-suite-theme="storm-glass"] .agy-inset-shell .bg-sidebar a:hover {
        background: rgba(255, 255, 255, 0.085) !important;
      }

      /* 液态玻璃主输入框：焦点核心保留真磨砂玻璃 + 镜面高光 */
      html[data-agy-suite-theme="storm-glass"] .agy-user-bubble {
        position: relative;
      }

      html[data-agy-suite-theme="storm-glass"] .surface-composer-card {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.078) 100%) !important;
        backdrop-filter: blur(18px) saturate(155%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(155%) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 28px rgba(0, 0, 0, 0.20) !important;
      }

      /* 对话气泡与常规卡片：同色系通透玻璃渐变 + 镜面顶高光（因底色为丝滑纯渐变，免除逐条 backdrop-filter 视觉一致且 GPU 省电 80%+） */
      html[data-agy-suite-theme="storm-glass"] .agy-user-bubble,
      html[data-agy-suite-theme="storm-glass"] .surface-opaque:not(.border-menu-border):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="storm-glass"] .bg-card:not(.border-menu-border):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="storm-glass"] [data-testid="user-message-bubble"] {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.125) 0%, rgba(255, 255, 255, 0.08) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 6px 22px rgba(0, 0, 0, 0.18) !important;
      }

      html[data-agy-suite-theme="storm-glass"] .agy-user-bubble::after {
        content: "";
        position: absolute;
        inset: 0;
        width: 38%;
        background: linear-gradient(100deg, transparent 0%, rgba(255, 255, 255, 0.14) 50%, transparent 100%);
        pointer-events: none;
        animation: agyGlassSheen 1.15s cubic-bezier(0.22, 0.61, 0.36, 1) 0.45s 1 both;
      }

      /* 弹窗、二级子菜单与左上角下拉菜单：96% 高遮罩深雾磨砂玻璃，保证文字 100% 清晰零重影 */
      html[data-agy-suite-theme="storm-glass"] [role="menu"],
      html[data-agy-suite-theme="storm-glass"] [role="menu"].bg-card,
      html[data-agy-suite-theme="storm-glass"] .agy-overlay,
      html[data-agy-suite-theme="storm-glass"] .agy-overlay.bg-card,
      html[data-agy-suite-theme="storm-glass"] [role="dialog"],
      html[data-agy-suite-theme="storm-glass"] [aria-modal="true"],
      html[data-agy-suite-theme="storm-glass"] [role="listbox"],
      html[data-agy-suite-theme="storm-glass"] [data-testid="title-menu-bar"] .border-menu-border {
        background: rgba(14, 22, 32, 0.96) !important;
        backdrop-filter: blur(18px) saturate(150%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(150%) !important;
        border: 1px solid rgba(255, 255, 255, 0.20) !important;
        border-radius: 12px !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 18px 44px rgba(0, 0, 0, 0.54) !important;
      }

      /* 激活会话项：Apple 轻盈磨砂白胶囊 */
      html[data-agy-suite-theme="storm-glass"] [aria-current="page"],
      html[data-agy-suite-theme="storm-glass"] [data-active="true"] {
        background: rgba(255, 255, 255, 0.14) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20) !important;
      }

      /* 代码块：深邃烟熏质感（免除逐块 backdrop-filter，大幅降低长对话滚动卡顿） */
      html[data-agy-suite-theme="storm-glass"] pre,
      html[data-agy-suite-theme="storm-glass"] [data-code-block] {
        background: rgba(8, 13, 20, 0.78) !important;
        border: 1px solid rgba(255, 255, 255, 0.13) !important;
        border-radius: 14px !important;
      }

      html[data-agy-suite-theme="storm-glass"] .bg-white {
        background: rgba(255, 255, 255, 0.13) !important;
      }

      html[data-agy-suite-theme="storm-glass"] .text-black {
        color: #F7FAFC !important;
      }
    `,
  },

  'crimson-ink': {
    id: 'crimson-ink',
    order: 6,
    shortcut: 'Alt+6',
    name: '绯墨撞色',
    subtitle: 'Crimson Ink · P5 潮流游戏 UI × 黑白红排版',
    mode: 'light',
    tag: 'P5 黑白红',
    swatches: ['#0C0C0E', '#EBEAE4', '#E60012', '#F5F4EE', '#18181B'],
    tokens: {
      background: '#EBEAE4',
      content: 'transparent',
      shell: 'transparent',
      sidebar: '#0B0B0D',
      sidebarMuted: 'rgba(255, 255, 255, 0.08)',
      sidebarSecondary: 'rgba(230, 0, 18, 0.26)',
      onyxFrame: 'transparent',
      onyxRaised: '#F5F4EE',
      onyxWell: 'rgba(12, 12, 14, 0.06)',
      onyxSelected: 'rgba(230, 0, 18, 0.16)',
      onyxKey: '#F5F4EE',
      glass: 'rgba(245, 244, 238, 0.94)',
      glassBorder: 'rgba(12, 12, 14, 0.26)',
      glassHighlight: 'rgba(255, 255, 255, 0.88)',
      scrim: 'rgba(12, 12, 14, 0.44)',
      card: '#F5F4EE',
      popover: '#F5F4EE',
      muted: 'rgba(12, 12, 14, 0.06)',
      input: '#F5F4EE',
      codeBg: '#0C0C0E',
      codeFg: '#F5F4EF',
      editorCodeBg: '#0C0C0E',
      editorLineNumber: '#71717A',
      foreground: '#101012',
      mutedForeground: '#56565E',
      placeholder: '#85858E',
      border: 'rgba(12, 12, 14, 0.20)',
      cardBorder: '#0C0C0E',
      primary: '#E60012',
      primaryHover: '#C80010',
      primaryForeground: '#FFFFFF',
      cta: '#E60012',
      ctaForeground: '#FFFFFF',
      secondary: 'rgba(12, 12, 14, 0.08)',
      secondaryForeground: '#141418',
      accent: 'rgba(230, 0, 18, 0.10)',
      accentForeground: '#C40010',
      link: '#D80011',
      ring: '#E60012',
      focusRing: 'rgba(230, 0, 18, 0.40)',
      focusRingOffset: '#EBEAE4',
      homeGlow: 'rgba(230, 0, 18, 0.08)',
      success: '#166534',
      warning: '#9A3412',
      error: '#E60012',
      highlight: '#E60012',
      selection: 'rgba(230, 0, 18, 0.20)',
      diffInsertLine: 'rgba(22, 101, 52, 0.10)',
      diffInsertText: 'rgba(22, 101, 52, 0.22)',
      diffRemoveLine: 'rgba(230, 0, 18, 0.10)',
      diffRemoveText: 'rgba(230, 0, 18, 0.22)',
      scrollThumb: '#0C0C0E',
      scrollThumbHover: '#E60012',
      shadowSm: '2px 2px 0 rgba(12, 12, 14, 0.24)',
      shadowMd: '4px 4px 0 #0C0C0E',
      shadowLg: '5px 5px 0 #E60012',
      shadow: '4px 4px 0 #0C0C0E',
      chart1: '#E60012',
      chart2: '#0C0C0E',
      chart3: '#52525B',
      chart4: '#FF2A3B',
      chart5: '#27272A',
      chart6: '#9F1239',
      auroraA: 'rgba(230, 0, 18, 0.07)',
      auroraB: 'rgba(12, 12, 14, 0.05)',
      auroraC: 'rgba(230, 0, 18, 0.05)',
      spotlight: 'rgba(230, 0, 18, 0.04)',
      ripple: 'rgba(230, 0, 18, 0.46)',
      prismRim: '#E60012',
      vialLiquid: '#E60012',
      vialLiquidDeep: '#8F000B',
    },
    extraCss: `
      /* === 绯墨撞色（Crimson Ink — 极简颗粒宣纸 × 杂志棱角排版 × 硬核偏移朱砂投影） === */
      html[data-agy-suite-theme="crimson-ink"],
      html[data-agy-suite-theme="crimson-ink"] body {
        background-color: #EBEAE4 !important;
        background-image: url("${CRIMSON_INK_BG_URI}") !important;
        background-size: cover !important;
        background-position: right top !important;
        background-attachment: fixed !important;
      }

      html[data-agy-suite-theme="crimson-ink"] .agy-shell,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > div.flex-1,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > div > div.flex-1.min-h-0.flex.flex-col {
        background: transparent !important;
      }

      /* 顶栏：纯净宣纸白 + 锐利 2px 极黑漫画线；悬浮按钮触发 P5 招牌黑底白字+红影反白 */
      html[data-agy-suite-theme="crimson-ink"] .agy-shell > .shrink-0.flex.bg-sidebar,
      html[data-agy-suite-theme="crimson-ink"] .agy-shell > .shrink-0.flex.bg-sidebar > .bg-sidebar {
        background: rgba(235, 234, 228, 0.96) !important;
        color: #101012 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-shell > .shrink-0.flex.bg-sidebar {
        border-bottom: 2px solid #0C0C0E !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-shell > .shrink-0.flex.bg-sidebar button {
        color: #101012 !important;
        border-radius: 2px !important;
        font-weight: 600 !important;
        letter-spacing: 0.03em;
        transition: background 110ms ease, color 110ms ease, box-shadow 110ms ease !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-shell > .shrink-0.flex.bg-sidebar button:hover {
        color: #FFFFFF !important;
        background: #0C0C0E !important;
        box-shadow: 2px 2px 0 #E60012 !important;
      }

      /* 左上角独立导航条（Logo / 折叠 / 返回 / 前进 / 搜索）：极黑书脊角标 + 纯白高对比图标 */
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 {
        --foreground: #F4F3EE !important;
        --color-foreground: #F4F3EE !important;
        --secondary-foreground: #F4F3EE !important;
        --color-secondary-foreground: #F4F3EE !important;
        --muted-foreground: #C8C8D0 !important;
        --color-muted-foreground: #C8C8D0 !important;
        background: #0B0B0D !important;
        color: #F4F3EE !important;
        padding-right: 8px !important;
        border-bottom-right-radius: 2px !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 button,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 a,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 svg {
        color: #F4F3EE !important;
        border-radius: 3px !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 button:hover,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 a:hover {
        background: rgba(223, 27, 41, 0.24) !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell > .absolute.left-0.top-0 button:hover svg {
        color: #FF3B4A !important;
      }

      /* 左侧边栏 & 设置页左侧栏：极简手记黑书脊（补齐全部 Tailwind v4 --color-* 变量，彻底杜绝黑底黑字） */
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar,
      html[data-agy-suite-theme="crimson-ink"] aside {
        --background: #141418 !important;
        --color-background: #141418 !important;
        --onyx-raised: #18181D !important;
        --card: #141418 !important;
        --color-card: #141418 !important;
        --foreground: #F4F3EE !important;
        --color-foreground: #F4F3EE !important;
        --sidebar-foreground: #F4F3EE !important;
        --color-sidebar-foreground: #F4F3EE !important;
        --muted-foreground: #A6A6B2 !important;
        --color-muted-foreground: #A6A6B2 !important;
        --secondary: rgba(255, 255, 255, 0.10) !important;
        --color-secondary: rgba(255, 255, 255, 0.10) !important;
        --secondary-foreground: #E6E6EE !important;
        --color-secondary-foreground: #E6E6EE !important;
        --accent-foreground: #FFFFFF !important;
        --color-accent-foreground: #FFFFFF !important;
        --border: rgba(255, 255, 255, 0.12) !important;
        --color-border: rgba(255, 255, 255, 0.12) !important;
        background: #0B0B0D !important;
        color: #F4F3EE !important;
        border-right: 2px solid #0C0C0E !important;
      }

      /* 侧栏与设置侧栏内所有文字/标题/图标强保障高对比亮色（防嵌套 span/div 继承暗色） */
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col button,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col a,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col span,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col p,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col h2,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col h3,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar button,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar a,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar span,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar p,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar h2,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar h3,
      html[data-agy-suite-theme="crimson-ink"] aside button,
      html[data-agy-suite-theme="crimson-ink"] aside a,
      html[data-agy-suite-theme="crimson-ink"] aside span,
      html[data-agy-suite-theme="crimson-ink"] aside p,
      html[data-agy-suite-theme="crimson-ink"] aside h2,
      html[data-agy-suite-theme="crimson-ink"] aside h3 {
        color: #E8E8EE !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col .text-muted-foreground,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar .text-muted-foreground,
      html[data-agy-suite-theme="crimson-ink"] aside .text-muted-foreground {
        color: #A6A6B2 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar button,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar a,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar button,
      html[data-agy-suite-theme="crimson-ink"] aside button {
        border-radius: 3px !important;
      }
      /* 侧栏分组标题：P5 潮流斜切小红杠装饰，弹窗内干净不叠加正文装饰 */
      html[data-agy-suite-theme="crimson-ink"] .bg-sidebar h2::before,
      html[data-agy-suite-theme="crimson-ink"] aside h2::before,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] h2::before {
        display: none !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar h2,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell aside h2 {
        border-bottom: none !important;
        padding-bottom: 0 !important;
        letter-spacing: 0.08em !important;
        font-weight: 700 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar h2::before {
        content: "" !important;
        display: inline-block !important;
        width: 3.5px !important;
        height: 10px !important;
        margin-right: 7px !important;
        vertical-align: -1px !important;
        background: #E60012 !important;
        transform: skewX(-18deg) !important;
        box-shadow: none !important;
      }

      /* 「+ 新建对话」主按钮：P5 斜切绯红实体印章块 + 白黑双层锐利剪纸感 */
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-background"],
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-onyx-raised"] {
        background: #E60012 !important;
        color: #FFFFFF !important;
        border: 1.5px solid #FFFFFF !important;
        border-radius: 2px !important;
        transform: skewX(-7deg);
        box-shadow: 4px 4px 0 rgba(255, 255, 255, 0.22) !important;
        font-weight: 700 !important;
        letter-spacing: 0.04em;
        transition: transform 140ms ease, box-shadow 140ms ease, background 140ms ease !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-background"]:hover,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-onyx-raised"]:hover {
        background: #FF1427 !important;
        transform: skewX(-7deg) translate(-1px, -1px);
        box-shadow: 5px 5px 0 #FFFFFF !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-background"] > *,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-onyx-raised"] > * {
        transform: skewX(7deg);
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-background"] *,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col [class*="bg-onyx-raised"] * {
        color: #FFFFFF !important;
      }

      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar button:hover,
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar a:hover,
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar button:hover,
      html[data-agy-suite-theme="crimson-ink"] aside button:hover {
        background: rgba(255, 255, 255, 0.10) !important;
      }

      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar [aria-current="page"],
      html[data-agy-suite-theme="crimson-ink"] .agy-inset-shell .bg-sidebar [data-active="true"],
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar [aria-current="page"],
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"] .bg-sidebar [data-active="true"],
      html[data-agy-suite-theme="crimson-ink"] aside [aria-current="page"],
      html[data-agy-suite-theme="crimson-ink"] aside [data-active="true"] {
        background: linear-gradient(90deg, #E60012 0%, rgba(230, 0, 18, 0.30) 24%, rgba(230, 0, 18, 0.16) 100%) !important;
        box-shadow: inset 4px 0 0 #E60012, inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 0 rgba(255, 255, 255, 0.10) !important;
        color: #FFFFFF !important;
        font-weight: 650 !important;
      }

      /* 设置页等模态对话框：100% 实心宣纸白背景 + P5 粗黑框 + 硬核偏移黑影，彻底不透底不重影 */
      html[data-agy-suite-theme="crimson-ink"] [role="dialog"],
      html[data-agy-suite-theme="crimson-ink"] [role="alertdialog"],
      html[data-agy-suite-theme="crimson-ink"] [aria-modal="true"] {
        background: #EBEAE4 !important;
        color: #101012 !important;
        border: 2px solid #0C0C0E !important;
        border-radius: 3px !important;
        box-shadow: 7px 7px 0 #E60012 !important;
      }

      /* 通用宣纸卡片：锐利棱角 + 1.5px 极黑实框 + 硬核实体偏移阴影（排除输入框以免权重反压） */
      html[data-agy-suite-theme="crimson-ink"] .surface-opaque:not(.surface-composer-card):not(.border-menu-border):not(.agy-user-bubble):not([data-testid="user-message-bubble"]):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="crimson-ink"] .bg-card:not(.surface-composer-card):not(.border-menu-border):not(.agy-user-bubble):not([data-testid="user-message-bubble"]):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]) {
        background: #F5F4EE !important;
        border: 1.5px solid #0C0C0E !important;
        border-radius: 3px !important;
        box-shadow: 3px 3px 0 rgba(12, 12, 14, 0.18) !important;
      }

      /* 用户消息气泡：P5 招牌对白框——极黑实体墨块 + 内白描边线 + 锐利 2px 棱角 + 硬核 P5 绯红偏移投影 */
      html[data-agy-suite-theme="crimson-ink"] .agy-user-bubble,
      html[data-agy-suite-theme="crimson-ink"] .agy-user-bubble.bg-card,
      html[data-agy-suite-theme="crimson-ink"] [data-testid="user-message-bubble"] {
        --foreground: #F5F4EF !important;
        --color-foreground: #F5F4EF !important;
        --muted-foreground: #B8B8C2 !important;
        background: #0C0C0E !important;
        color: #F5F4EF !important;
        border: 2px solid #0C0C0E !important;
        border-radius: 2px !important;
        box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.24), 5px 5px 0 #E60012 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-user-bubble *,
      html[data-agy-suite-theme="crimson-ink"] [data-testid="user-message-bubble"] * {
        color: #F5F4EF !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-user-bubble [data-uri].inline-pill,
      html[data-agy-suite-theme="crimson-ink"] .agy-user-bubble [data-uri].inline-pill span,
      html[data-agy-suite-theme="crimson-ink"] [data-testid="user-message-bubble"] [data-uri].inline-pill {
        color: #FF6B77 !important;
        background: rgba(230, 0, 18, 0.22) !important;
        border-color: rgba(255, 107, 119, 0.62) !important;
        border-radius: 2px !important;
      }

      /* P5 杂志潮流排版：H2 斜切绯红菱形标 + 粗黑底线；引用块绯红竖刀；行内代码黑底剪纸签；文件链接 P5 红影标签 */
      html[data-agy-suite-theme="crimson-ink"] h2 {
        border-bottom: 1.5px solid #0C0C0E !important;
        padding-bottom: 4px !important;
        letter-spacing: 0.02em;
      }
      html[data-agy-suite-theme="crimson-ink"] h2::before {
        content: "";
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 9px;
        vertical-align: 1px;
        background: #E60012;
        transform: skewX(-16deg);
        box-shadow: 2px 2px 0 #0C0C0E;
      }
      html[data-agy-suite-theme="crimson-ink"] blockquote {
        border-left: 4px solid #E60012 !important;
        background: rgba(12, 12, 14, 0.045) !important;
        padding: 6px 12px !important;
        border-radius: 0 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] :not(pre) > code:not([class*="language-"]) {
        background: #101014 !important;
        color: #F5F4EF !important;
        border-radius: 2px !important;
        padding: 1px 6px !important;
        box-shadow: 2px 2px 0 rgba(230, 0, 18, 0.36) !important;
        font-size: 0.88em !important;
      }
      html[data-agy-suite-theme="crimson-ink"] [data-uri].inline-pill,
      html[data-agy-suite-theme="crimson-ink"] .inline-pill[data-uri] {
        border-radius: 2px !important;
        border: 1.5px solid #0C0C0E !important;
        background: #F5F4EE !important;
        color: #D80011 !important;
        box-shadow: 2px 2px 0 #E60012 !important;
        font-weight: 700 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] [data-uri].inline-pill:hover,
      html[data-agy-suite-theme="crimson-ink"] .inline-pill[data-uri]:hover {
        background: #E60012 !important;
        color: #FFFFFF !important;
        border-color: #0C0C0E !important;
        box-shadow: 2px 2px 0 #0C0C0E !important;
      }

      /* 输入框：P5 漫画硬核卡片——宣纸底 + 2px 粗黑框 + 硬核偏移黑影，聚焦瞬间切为 P5 绯红偏移硬影 */
      html[data-agy-suite-theme="crimson-ink"] .surface-composer-card {
        background: #F5F4EE !important;
        border: 2px solid #0C0C0E !important;
        border-radius: 3px !important;
        box-shadow: 5px 5px 0 #0C0C0E !important;
        transition: box-shadow 140ms ease, border-color 140ms ease !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .surface-composer-card:focus-within {
        border-color: #0C0C0E !important;
        box-shadow: 5px 5px 0 #E60012 !important;
      }

      /* 输入框下方上下文进度条：P5 极简数据条 + 硬核细黑框 */
      html[data-agy-suite-theme="crimson-ink"] .agy-composer-ctx-strip {
        background: #F5F4EE !important;
        border: 1.5px solid #0C0C0E !important;
        border-radius: 2px !important;
        box-shadow: 2px 2px 0 rgba(12, 12, 14, 0.25) !important;
        padding: 4px 10px !important;
        margin-top: 9px !important;
      }

      /* 代码块：极黑松烟墨匣 + 顶部 3px P5 绯红锋刃 + 硬核绯红偏移阴影 */
      html[data-agy-suite-theme="crimson-ink"] pre,
      html[data-agy-suite-theme="crimson-ink"] [data-code-block] {
        --foreground: #F5F4EF !important;
        --muted-foreground: #9A9AA6 !important;
        background: #0C0C0E !important;
        color: #F5F4EF !important;
        border: 2px solid #0C0C0E !important;
        border-top: 3px solid #E60012 !important;
        border-radius: 2px !important;
        box-shadow: 5px 5px 0 #E60012 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] pre code {
        color: #F5F4EF !important;
        background: transparent !important;
        box-shadow: none !important;
      }

      /* 下拉菜单：宣纸卡片 + 2px 极黑硬框 + P5 绯红偏移影 */
      html[data-agy-suite-theme="crimson-ink"] [role="menu"],
      html[data-agy-suite-theme="crimson-ink"] [data-testid="title-menu-bar"] .border-menu-border {
        background: #F5F4EE !important;
        border: 2px solid #0C0C0E !important;
        border-radius: 3px !important;
        box-shadow: 4px 4px 0 #E60012 !important;
      }

      /* 推理强度胶囊：P5 斜切风格 + 黑红撞色 */
      html[data-agy-suite-theme="crimson-ink"] .agy-inline-effort {
        border-radius: 2px !important;
        border: 1.5px solid #0C0C0E !important;
        box-shadow: 2px 2px 0 rgba(12, 12, 14, 0.22) !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inline-effort[data-level="extra-high"] {
        background: #0C0C0E !important;
        color: #FFFFFF !important;
        border-color: #0C0C0E !important;
        box-shadow: 2px 2px 0 #E60012 !important;
      }
      html[data-agy-suite-theme="crimson-ink"] .agy-inline-effort[data-level="extra-high"] .agy-ef-bar.on {
        background: #FF2436 !important;
      }
    `,
  },

  'ink-wash': {
    id: 'ink-wash',
    order: 7,
    shortcut: 'Alt+7',
    name: '国风水墨',
    subtitle: 'Ink Wash · 素宣竹影 × 墨韵古宋 × 朱砂点睛',
    mode: 'light',
    tag: '水墨宣纸',
    recommendedFont: 'ink-serif',
    swatches: ['#F2F1EC', '#EAE8E0', '#1C1E20', '#5E6369', '#B82924'],
    tokens: {
      background: '#F2F1EC',
      content: 'transparent',
      shell: 'transparent',
      sidebar: 'rgba(238, 237, 231, 0.88)',
      sidebarMuted: 'rgba(28, 30, 32, 0.05)',
      sidebarSecondary: 'rgba(28, 30, 32, 0.085)',
      onyxFrame: 'transparent',
      onyxRaised: 'rgba(250, 249, 245, 0.92)',
      onyxWell: 'rgba(28, 30, 32, 0.048)',
      onyxSelected: 'rgba(28, 30, 32, 0.08)',
      onyxKey: 'rgba(250, 249, 245, 0.94)',
      glass: 'rgba(249, 248, 244, 0.92)',
      glassBorder: 'rgba(28, 30, 32, 0.13)',
      glassHighlight: 'rgba(255, 255, 255, 0.85)',
      scrim: 'rgba(20, 22, 24, 0.36)',
      card: 'rgba(250, 249, 245, 0.90)',
      popover: 'rgba(251, 250, 247, 0.98)',
      muted: 'rgba(28, 30, 32, 0.055)',
      input: 'rgba(252, 251, 248, 0.94)',
      codeBg: '#1D1F21',
      codeFg: '#E8E6DF',
      editorCodeBg: '#1D1F21',
      editorLineNumber: '#787C82',
      foreground: '#1C1E20',
      mutedForeground: '#5C6168',
      placeholder: '#8A8F96',
      border: 'rgba(28, 30, 32, 0.11)',
      cardBorder: 'rgba(28, 30, 32, 0.14)',
      primary: '#232629',
      primaryHover: '#111315',
      primaryForeground: '#F7F6F2',
      cta: '#232629',
      ctaForeground: '#F7F6F2',
      secondary: 'rgba(28, 30, 32, 0.065)',
      secondaryForeground: '#26292D',
      accent: 'rgba(184, 41, 36, 0.09)',
      accentForeground: '#9E1F1B',
      link: '#9E2622',
      ring: '#B82924',
      focusRing: 'rgba(184, 41, 36, 0.28)',
      focusRingOffset: '#F2F1EC',
      homeGlow: 'rgba(28, 30, 32, 0.05)',
      success: '#2F684E',
      warning: '#9A5B1A',
      error: '#B82924',
      highlight: '#B82924',
      selection: 'rgba(184, 41, 36, 0.14)',
      diffInsertLine: 'rgba(47, 104, 78, 0.10)',
      diffInsertText: 'rgba(47, 104, 78, 0.22)',
      diffRemoveLine: 'rgba(184, 41, 36, 0.10)',
      diffRemoveText: 'rgba(184, 41, 36, 0.22)',
      scrollThumb: 'rgba(28, 30, 32, 0.22)',
      scrollThumbHover: 'rgba(28, 30, 32, 0.42)',
      shadowSm: '0 2px 8px rgba(24, 26, 28, 0.05)',
      shadowMd: '0 8px 24px rgba(24, 26, 28, 0.08)',
      shadowLg: '0 16px 40px rgba(24, 26, 28, 0.12)',
      shadow: '0 12px 32px rgba(24, 26, 28, 0.10)',
      chart1: '#232629',
      chart2: '#B82924',
      chart3: '#5C6168',
      chart4: '#3F6A58',
      chart5: '#8C6239',
      chart6: '#7B8188',
      auroraA: 'rgba(28, 30, 32, 0.04)',
      auroraB: 'rgba(184, 41, 36, 0.035)',
      auroraC: 'rgba(92, 97, 104, 0.04)',
      spotlight: 'rgba(28, 30, 32, 0.025)',
      ripple: 'rgba(184, 41, 36, 0.28)',
      prismRim: 'rgba(184, 41, 36, 0.48)',
      vialLiquid: '#B82924',
      vialLiquidDeep: '#7A1A16',
    },
    extraCss: `
      /* === 国风水墨（Ink Wash — 素宣竹影 × 竖排行草墨韵 × 朱砂点睛 × 清晰古宋排版） === */
      html[data-agy-suite-theme="ink-wash"],
      html[data-agy-suite-theme="ink-wash"] body {
        background-color: #F2F1EC !important;
        background-image: url("${INK_WASH_BG_URI}") !important;
        background-size: cover !important;
        background-position: center center !important;
        background-attachment: fixed !important;
      }

      /* 令主壳层、主内容画布与滚动区底部纯色遮罩透明，使水墨竹影、竖排题跋与朱砂闲章丝滑舒展无断层横线 */
      html[data-agy-suite-theme="ink-wash"] .agy-shell,
      html[data-agy-suite-theme="ink-wash"] .agy-inset-shell,
      html[data-agy-suite-theme="ink-wash"] .agy-sheet,
      html[data-agy-suite-theme="ink-wash"] .browser-hole-opaque,
      html[data-agy-suite-theme="ink-wash"] .agy-inset-shell .group\\/pane,
      html[data-agy-suite-theme="ink-wash"] .agy-sheet div.flex-1.min-h-0.flex.flex-col {
        background: transparent !important;
      }
      html[data-agy-suite-theme="ink-wash"] .agy-sheet .absolute.bottom-0.pointer-events-none {
        background: none !important;
        background-image: none !important;
      }

      /* 顶栏：淡宣微透 + 极细淡墨底线 */
      html[data-agy-suite-theme="ink-wash"] .agy-shell > .shrink-0.flex.bg-sidebar,
      html[data-agy-suite-theme="ink-wash"] .agy-shell > .shrink-0.flex.bg-sidebar > .bg-sidebar {
        background: rgba(242, 241, 236, 0.86) !important;
        color: #1C1E20 !important;
      }
      html[data-agy-suite-theme="ink-wash"] .agy-shell > .shrink-0.flex.bg-sidebar {
        border-bottom: 1px solid rgba(28, 30, 32, 0.10) !important;
      }

      /* 左侧边栏：素宣淡墨卷轴 + 选中项朱砂细竖签 */
      html[data-agy-suite-theme="ink-wash"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,
      html[data-agy-suite-theme="ink-wash"] aside {
        background: rgba(239, 238, 232, 0.86) !important;
        border-right: 1px solid rgba(28, 30, 32, 0.10) !important;
      }
      html[data-agy-suite-theme="ink-wash"] .agy-inset-shell .bg-sidebar [aria-current="page"],
      html[data-agy-suite-theme="ink-wash"] .agy-inset-shell .bg-sidebar [data-active="true"] {
        background: rgba(28, 30, 32, 0.075) !important;
        box-shadow: inset 2.5px 0 0 #B82924 !important;
        color: #151719 !important;
        font-weight: 600 !important;
      }

      /* 通用宣纸卡片与弹窗：轻盈通透宣纸实底，保障阅读 100% 清晰无底纹干扰（排除输入框以免权重覆盖） */
      html[data-agy-suite-theme="ink-wash"] .surface-opaque:not(.surface-composer-card):not(.border-menu-border):not(.agy-user-bubble):not([data-testid="user-message-bubble"]):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="ink-wash"] .bg-card:not(.surface-composer-card):not(.border-menu-border):not(.agy-user-bubble):not([data-testid="user-message-bubble"]):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]) {
        background: rgba(251, 250, 247, 0.90) !important;
        border: 1px solid rgba(28, 30, 32, 0.12) !important;
        box-shadow: 0 3px 14px rgba(24, 26, 28, 0.045) !important;
      }
      html[data-agy-suite-theme="ink-wash"] [role="dialog"],
      html[data-agy-suite-theme="ink-wash"] [role="alertdialog"],
      html[data-agy-suite-theme="ink-wash"] [aria-modal="true"],
      html[data-agy-suite-theme="ink-wash"] [role="menu"],
      html[data-agy-suite-theme="ink-wash"] [data-testid="title-menu-bar"] .border-menu-border {
        background: rgba(251, 250, 247, 0.98) !important;
        border: 1px solid rgba(28, 30, 32, 0.15) !important;
        box-shadow: 0 14px 36px rgba(24, 26, 28, 0.12) !important;
      }

      /* 用户消息气泡：素宣纸笺 + 极雅致浓墨细框与右侧/左侧墨韵微边 */
      html[data-agy-suite-theme="ink-wash"] .agy-user-bubble,
      html[data-agy-suite-theme="ink-wash"] .agy-user-bubble.bg-card,
      html[data-agy-suite-theme="ink-wash"] [data-testid="user-message-bubble"] {
        background: rgba(247, 246, 241, 0.94) !important;
        color: #1A1C1E !important;
        border: 1px solid rgba(28, 30, 32, 0.15) !important;
        border-left: 2.5px solid #2A2D31 !important;
        border-radius: 12px !important;
        box-shadow: 0 2px 10px rgba(24, 26, 28, 0.045) !important;
      }

      /* 东方书卷排版：清晰古宋标题 + 极克制朱砂方印点睛 + 朱砂竖线引用 */
      html[data-agy-suite-theme="ink-wash"] [data-agy-chat-col="1"] h1,
      html[data-agy-suite-theme="ink-wash"] [data-agy-chat-col="1"] h2,
      html[data-agy-suite-theme="ink-wash"] [data-agy-chat-col="1"] h3 {
        font-family: "Noto Serif SC", "Source Han Serif SC", "STZhongsong", "STSong", "LXGW WenKai", var(--agy-font-sans), serif !important;
        letter-spacing: 0.03em;
        color: #16181A !important;
      }
      html[data-agy-suite-theme="ink-wash"] [data-agy-chat-col="1"] h2 {
        border-bottom: 1px solid rgba(28, 30, 32, 0.12) !important;
        padding-bottom: 4px !important;
      }
      html[data-agy-suite-theme="ink-wash"] [data-agy-chat-col="1"] h2::before {
        content: "";
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-right: 8px;
        vertical-align: 2px;
        border-radius: 1.5px;
        background: #B82924;
        box-shadow: 0 0 0 1.5px rgba(184, 41, 36, 0.18);
      }
      html[data-agy-suite-theme="ink-wash"] blockquote {
        border-left: 2.5px solid #B82924 !important;
        background: rgba(28, 30, 32, 0.032) !important;
        padding: 6px 13px !important;
        border-radius: 0 8px 8px 0 !important;
      }
      html[data-agy-suite-theme="ink-wash"] :not(pre) > code:not([class*="language-"]) {
        background: rgba(28, 30, 32, 0.075) !important;
        color: #232629 !important;
        border: 1px solid rgba(28, 30, 32, 0.10) !important;
        border-radius: 5px !important;
        padding: 1px 5px !important;
      }

      /* 代码块：松烟墨砚台深底 + 素宣柔亮代码字，沉稳对比极易扫读 */
      html[data-agy-suite-theme="ink-wash"] pre,
      html[data-agy-suite-theme="ink-wash"] [data-code-block] {
        --foreground: #E8E6DF !important;
        --muted-foreground: #969A9F !important;
        background: #1D1F21 !important;
        color: #E8E6DF !important;
        border: 1px solid rgba(28, 30, 32, 0.22) !important;
        box-shadow: 0 6px 20px rgba(24, 26, 28, 0.10) !important;
      }
      html[data-agy-suite-theme="ink-wash"] pre code {
        color: #E8E6DF !important;
        background: transparent !important;
        border: none !important;
      }

      /* 输入框卡片：素宣书案笺，聚焦现细朱砂微韵 */
      html[data-agy-suite-theme="ink-wash"] .surface-composer-card {
        background: rgba(252, 251, 248, 0.95) !important;
        border: 1px solid rgba(28, 30, 32, 0.16) !important;
        box-shadow: 0 6px 22px rgba(24, 26, 28, 0.065) !important;
      }
      html[data-agy-suite-theme="ink-wash"] .surface-composer-card:focus-within {
        border-color: rgba(184, 41, 36, 0.48) !important;
        box-shadow: 0 0 0 1px rgba(184, 41, 36, 0.22), 0 8px 26px rgba(24, 26, 28, 0.08) !important;
      }
      html[data-agy-suite-theme="ink-wash"] .agy-composer-ctx-strip {
        background: rgba(250, 249, 245, 0.86) !important;
        border: 1px solid rgba(28, 30, 32, 0.10) !important;
      }
    `,
  },

  'pure-minimal': {
    id: 'pure-minimal',
    order: 8,
    shortcut: 'Alt+8',
    name: '极简纯白',
    subtitle: 'Pure Minimal · 纯白层级 × 柔灰胶囊 × 红点点睛',
    mode: 'light',
    tag: '极简纯白',
    swatches: ['#FFFFFF', '#F5F6F8', '#111113', '#8E929B', '#D71921'],
    tokens: {
      background: '#F5F6F8',
      content: '#FFFFFF',
      shell: '#F5F6F8',
      sidebar: '#FAFAFB',
      sidebarMuted: 'rgba(17, 17, 19, 0.04)',
      sidebarSecondary: 'rgba(17, 17, 19, 0.07)',
      onyxFrame: '#F5F6F8',
      onyxRaised: '#FFFFFF',
      onyxWell: '#F1F2F4',
      onyxSelected: '#FFFFFF',
      onyxKey: '#FFFFFF',
      glass: 'rgba(255, 255, 255, 0.94)',
      glassBorder: 'rgba(17, 17, 19, 0.085)',
      glassHighlight: 'rgba(255, 255, 255, 0.96)',
      scrim: 'rgba(17, 17, 19, 0.26)',
      card: '#FFFFFF',
      popover: '#FFFFFF',
      muted: '#F2F3F5',
      input: '#FFFFFF',
      codeBg: '#F4F5F7',
      codeFg: '#1D2129',
      editorCodeBg: '#F4F5F7',
      editorLineNumber: '#9BA0AA',
      foreground: '#111113',
      mutedForeground: '#6E727B',
      placeholder: '#9EA3AC',
      border: 'rgba(17, 17, 19, 0.08)',
      cardBorder: 'rgba(17, 17, 19, 0.09)',
      primary: '#111113',
      primaryHover: '#26272B',
      primaryForeground: '#FFFFFF',
      cta: '#111113',
      ctaForeground: '#FFFFFF',
      secondary: '#F1F2F4',
      secondaryForeground: '#18191C',
      accent: 'rgba(215, 25, 33, 0.08)',
      accentForeground: '#C4161D',
      link: '#111113',
      ring: '#111113',
      focusRing: 'rgba(17, 17, 19, 0.18)',
      focusRingOffset: '#FFFFFF',
      homeGlow: 'rgba(17, 17, 19, 0.03)',
      success: '#15803D',
      warning: '#B45309',
      error: '#D71921',
      highlight: '#D71921',
      selection: 'rgba(17, 17, 19, 0.11)',
      diffInsertLine: 'rgba(21, 128, 61, 0.08)',
      diffInsertText: 'rgba(21, 128, 61, 0.18)',
      diffRemoveLine: 'rgba(215, 25, 33, 0.08)',
      diffRemoveText: 'rgba(215, 25, 33, 0.18)',
      scrollThumb: 'rgba(17, 17, 19, 0.14)',
      scrollThumbHover: 'rgba(17, 17, 19, 0.30)',
      shadowSm: '0 1px 4px rgba(17, 17, 19, 0.045)',
      shadowMd: '0 6px 20px rgba(17, 17, 19, 0.065)',
      shadowLg: '0 14px 36px rgba(17, 17, 19, 0.10)',
      shadow: '0 10px 30px rgba(17, 17, 19, 0.08)',
      chart1: '#111113',
      chart2: '#D71921',
      chart3: '#6E727B',
      chart4: '#A1A6B0',
      chart5: '#2D3036',
      chart6: '#E05258',
      auroraA: 'rgba(17, 17, 19, 0.02)',
      auroraB: 'rgba(215, 25, 33, 0.02)',
      auroraC: 'rgba(17, 17, 19, 0.015)',
      spotlight: 'rgba(17, 17, 19, 0.018)',
      ripple: 'rgba(17, 17, 19, 0.16)',
      prismRim: 'rgba(17, 17, 19, 0.28)',
      vialLiquid: '#D71921',
      vialLiquidDeep: '#991117',
    },
    extraCss: `
      /* === 极简纯白（Pure Minimal — 参考 Nothing × Move 极净灰白层次 × 柔和胶囊 × 克制红点点睛） === */
      html[data-agy-suite-theme="pure-minimal"],
      html[data-agy-suite-theme="pure-minimal"] body {
        background-color: #F5F6F8 !important;
        background-image: none !important;
      }

      /* 顶栏：洁净纯白微雾 + 极细 1px 分割线 */
      html[data-agy-suite-theme="pure-minimal"] .agy-shell > .shrink-0.flex.bg-sidebar,
      html[data-agy-suite-theme="pure-minimal"] .agy-shell > .shrink-0.flex.bg-sidebar > .bg-sidebar {
        background: #FAFAFB !important;
        color: #111113 !important;
      }
      html[data-agy-suite-theme="pure-minimal"] .agy-shell > .shrink-0.flex.bg-sidebar {
        border-bottom: 1px solid rgba(17, 17, 19, 0.065) !important;
      }

      /* 主工作区圆角卡片：精准仅命中唯一圆角画布卡片，外层保持 #F5F6F8 柔灰背板拉开空间层级 */
      html[data-agy-suite-theme="pure-minimal"] .agy-sheet .browser-hole-opaque > div.flex-1.min-h-0.flex.flex-col:not(.browser-hole-opaque):not(.browser-hole-ancestor):not(.relative) {
        background: #FFFFFF !important;
        box-shadow: 0 1px 8px rgba(17, 17, 19, 0.035), inset 0 0 0 1px rgba(17, 17, 19, 0.055) !important;
      }

      /* 左侧边栏：一阶柔白 #FAFAFB，选中项浮起为纯白胶囊并缀一颗精致 Nothing 红点 */
      html[data-agy-suite-theme="pure-minimal"] .agy-inset-shell .bg-sidebar.h-full.w-full.flex-col,
      html[data-agy-suite-theme="pure-minimal"] aside {
        background: #FAFAFB !important;
        border-right: 1px solid rgba(17, 17, 19, 0.065) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] .agy-inset-shell .bg-sidebar [aria-current="page"],
      html[data-agy-suite-theme="pure-minimal"] .agy-inset-shell .bg-sidebar [data-active="true"] {
        background: #FFFFFF !important;
        color: #111113 !important;
        font-weight: 600 !important;
        box-shadow: 0 1px 4px rgba(17, 17, 19, 0.06), inset 0 0 0 1px rgba(17, 17, 19, 0.075), inset 3px 0 0 #D71921 !important;
      }

      /* 用户消息气泡（图 5 灵魂）：柔和冷浅灰胶囊 + 高对比纯黑炭字 + 极简无重影 */
      html[data-agy-suite-theme="pure-minimal"] .agy-user-bubble,
      html[data-agy-suite-theme="pure-minimal"] .agy-user-bubble.bg-card,
      html[data-agy-suite-theme="pure-minimal"] [data-testid="user-message-bubble"] {
        background: #F1F2F4 !important;
        color: #111113 !important;
        border: 1px solid rgba(17, 17, 19, 0.055) !important;
        border-radius: 18px !important;
        box-shadow: none !important;
      }

      /* 通用卡片与弹窗：极净纯白 + 超细腻 1px 灰框 + 轻盈投影（排除输入框以免权重反压） */
      html[data-agy-suite-theme="pure-minimal"] .surface-opaque:not(.surface-composer-card):not(.border-menu-border):not(.agy-user-bubble):not([data-testid="user-message-bubble"]):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]),
      html[data-agy-suite-theme="pure-minimal"] .bg-card:not(.surface-composer-card):not(.border-menu-border):not(.agy-user-bubble):not([data-testid="user-message-bubble"]):not([role="menu"]):not(.agy-overlay):not([role="dialog"]):not([role="listbox"]) {
        background: #FFFFFF !important;
        border: 1px solid rgba(17, 17, 19, 0.08) !important;
        box-shadow: 0 2px 10px rgba(17, 17, 19, 0.035) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] [role="dialog"],
      html[data-agy-suite-theme="pure-minimal"] [role="alertdialog"],
      html[data-agy-suite-theme="pure-minimal"] [aria-modal="true"],
      html[data-agy-suite-theme="pure-minimal"] [role="menu"],
      html[data-agy-suite-theme="pure-minimal"] [data-testid="title-menu-bar"] .border-menu-border {
        background: #FFFFFF !important;
        border: 1px solid rgba(17, 17, 19, 0.09) !important;
        box-shadow: 0 12px 34px rgba(17, 17, 19, 0.09) !important;
      }

      /* 浅灰工业风代码块：与纯白界面浑然一体，高可读清晰炭墨字 */
      html[data-agy-suite-theme="pure-minimal"] pre,
      html[data-agy-suite-theme="pure-minimal"] [data-code-block] {
        background: #F4F5F7 !important;
        color: #1D2129 !important;
        border: 1px solid rgba(17, 17, 19, 0.08) !important;
        box-shadow: none !important;
      }
      html[data-agy-suite-theme="pure-minimal"] :not(pre) > code:not([class*="language-"]) {
        background: #F1F2F4 !important;
        color: #111113 !important;
        border: 1px solid rgba(17, 17, 19, 0.07) !important;
        border-radius: 6px !important;
        padding: 1px 5px !important;
      }

      /* 文件链接胶囊与正文普通外链：胶囊用冷灰描边，普通外链配克制炭灰细下划线、悬停点睛红 */
      html[data-agy-suite-theme="pure-minimal"] [data-agy-chat-col="1"] a:not(.inline-pill):not([data-uri]) {
        color: #111113 !important;
        text-decoration: underline !important;
        text-underline-offset: 3px !important;
        text-decoration-thickness: 1px !important;
        text-decoration-color: rgba(17, 17, 19, 0.34) !important;
        transition: color 140ms ease, text-decoration-color 140ms ease !important;
      }
      html[data-agy-suite-theme="pure-minimal"] [data-agy-chat-col="1"] a:not(.inline-pill):not([data-uri]):hover {
        color: #D71921 !important;
        text-decoration-color: rgba(215, 25, 33, 0.65) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] [data-uri].inline-pill,
      html[data-agy-suite-theme="pure-minimal"] .inline-pill[data-uri],
      html[data-agy-suite-theme="pure-minimal"] a[href^="file://"] {
        color: #111113 !important;
        background: #F3F4F6 !important;
        border: 1px solid rgba(17, 17, 19, 0.10) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] [data-uri].inline-pill:hover,
      html[data-agy-suite-theme="pure-minimal"] .inline-pill[data-uri]:hover,
      html[data-agy-suite-theme="pure-minimal"] a[href^="file://"]:hover {
        color: #D71921 !important;
        background: rgba(215, 25, 33, 0.06) !important;
        border-color: rgba(215, 25, 33, 0.28) !important;
      }

      /* 浮空纯白大圆角输入框（融合图 4 分段控件与图 5 胶囊输入框质感） */
      html[data-agy-suite-theme="pure-minimal"] .surface-composer-card {
        background: #FFFFFF !important;
        border: 1px solid rgba(17, 17, 19, 0.10) !important;
        border-radius: 22px !important;
        box-shadow: 0 4px 18px rgba(17, 17, 19, 0.05) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] .surface-composer-card:focus-within {
        border-color: rgba(17, 17, 19, 0.30) !important;
        box-shadow: 0 0 0 1px rgba(17, 17, 19, 0.14), 0 6px 24px rgba(17, 17, 19, 0.075) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] .agy-composer-ctx-strip {
        background: #F7F8FA !important;
        border: 1px solid rgba(17, 17, 19, 0.06) !important;
      }

      /* 引用块：极简纯黑细竖线 + 柔白微灰底 */
      html[data-agy-suite-theme="pure-minimal"] blockquote {
        border-left: 2.5px solid #111113 !important;
        background: #F8F9FA !important;
        padding: 6px 13px !important;
        border-radius: 0 8px 8px 0 !important;
      }

      /* 推理强度极高档：极简炭黑底 + Nothing 红点能量条 */
      html[data-agy-suite-theme="pure-minimal"] .agy-inline-effort[data-level="extra-high"] {
        background: #111113 !important;
        color: #FFFFFF !important;
        border-color: #111113 !important;
        box-shadow: 0 2px 8px rgba(17, 17, 19, 0.12) !important;
      }
      html[data-agy-suite-theme="pure-minimal"] .agy-inline-effort[data-level="extra-high"] .agy-ef-bar.on {
        background: #D71921 !important;
      }
    `,
  },
};

export const THEME_ORDER = ['midnight', 'warm-paper', 'warm-obsidian', 'frosted-ceramic', 'storm-glass', 'crimson-ink', 'ink-wash', 'pure-minimal'];

export function hexToHslChannels(hex) {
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
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return `${Math.round(h * 10) / 10} ${Math.round(s * 1000) / 10}% ${Math.round(l * 1000) / 10}%`;
}

export function hexToRgbChannels(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

/**
 * 为「官方原生默认 (native)」模式生成纯效率组件与多级会话树结构样式：
 * 100% 复用 Antigravity 2.43+ 原生 CSS 变量（--foreground / --card / --primary / --border 等），
 * 不覆盖 :root 调色板、字体、画布底色或官方 /theme 主页/对话壁纸，使官方壁纸主题与本套件全部效率组件完美共存。
 */
export function buildNativeWidgetsCss() {
  const nt = {
    background: 'var(--background, #090A0D)',
    foreground: 'var(--foreground, #E5E9F0)',
    sidebar: 'var(--sidebar, #111114)',
    card: 'var(--card, #131317)',
    popover: 'var(--card, #131317)',
    muted: 'var(--muted, rgba(128, 128, 128, 0.08))',
    mutedForeground: 'var(--muted-foreground, #87888F)',
    secondary: 'var(--secondary, rgba(128, 128, 128, 0.12))',
    accent: 'var(--sidebar-muted, var(--muted, rgba(128, 128, 128, 0.10)))',
    border: 'var(--border, rgba(128, 128, 128, 0.16))',
    cardBorder: 'var(--card-border, rgba(128, 128, 128, 0.20))',
    glass: 'var(--glass, var(--card, rgba(20, 20, 26, 0.90)))',
    glassBorder: 'var(--glass-border, var(--card-border, rgba(128, 128, 128, 0.20)))',
    primary: 'var(--primary, #2F71E3)',
    primaryForeground: 'var(--primary-foreground, #FFFFFF)',
    success: 'var(--success, #34D399)',
    warning: 'var(--warning, #FBBF24)',
    error: 'var(--error, #E5484D)',
    link: 'var(--link, #60A5FA)',
    codeBg: 'var(--editor-code-block-background, var(--secondary, rgba(128, 128, 128, 0.08)))',
    shadowSm: '0 2px 8px rgba(0, 0, 0, 0.14)',
    shadowMd: '0 6px 18px rgba(0, 0, 0, 0.22)',
  };

  return `
/* Antigravity Theme Suite — Native Mode Efficiency Widgets & Session Tree (compatible with 2.43+ /theme & wallpapers) */
html.agy-silent-menu-pick [role="menu"],
html.agy-silent-menu-pick [data-radix-popper-content-wrapper] {
  opacity: 0.001 !important;
  pointer-events: none !important;
}
.agy-composer-footer {
  container-type: inline-size !important;
  container-name: input-footer !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
.agy-composer-footer > :first-child { min-width: 0 !important; overflow: hidden !important; }
.agy-composer-footer > :last-child { min-width: 0 !important; max-width: 100% !important; }

.agy-inline-effort {
  display: inline-flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 9px !important;
  margin-left: 4px !important;
  border-radius: 999px !important;
  border: 1px solid ${nt.glassBorder} !important;
  background: ${nt.muted} !important;
  color: ${nt.foreground} !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  line-height: 1 !important;
  cursor: pointer;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease;
}
.agy-inline-effort:hover {
  border-color: ${nt.primary} !important;
  background: ${nt.secondary} !important;
  transform: translateY(-0.5px);
}
.agy-inline-effort[data-level="extra-high"] {
  border-color: color-mix(in srgb, #A855F7 46%, transparent) !important;
  background: color-mix(in srgb, #9333EA 15%, transparent) !important;
}
.agy-inline-effort[data-level="high"] {
  border-color: color-mix(in srgb, ${nt.primary} 42%, transparent) !important;
  background: color-mix(in srgb, ${nt.primary} 13%, transparent) !important;
}
.agy-inline-effort .agy-ef-bars {
  display: inline-flex !important;
  align-items: flex-end !important;
  gap: 1.5px !important;
  height: 10px !important;
  flex-shrink: 0 !important;
}
.agy-inline-effort .agy-ef-bar {
  display: inline-block !important;
  width: 2.5px !important;
  border-radius: 99px !important;
  background: currentColor;
  opacity: 0.25;
}
.agy-inline-effort .agy-ef-bar.on { opacity: 0.96; }
.agy-inline-effort[data-level="extra-high"] .agy-ef-bar.on { background: #A855F7 !important; }
.agy-inline-effort[data-level="high"] .agy-ef-bar.on { background: ${nt.primary} !important; }

.agy-inline-telemetry {
  display: inline-flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 6px !important;
  height: 26px !important;
  padding: 0 9px !important;
  margin-right: 4px !important;
  border-radius: 999px !important;
  border: 1px solid transparent !important;
  background: transparent !important;
  color: ${nt.mutedForeground} !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1 !important;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  white-space: nowrap !important;
  flex-shrink: 1 !important;
  min-width: 0;
  overflow: hidden;
  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;
}
.agy-inline-telemetry:hover {
  color: ${nt.foreground} !important;
  background: ${nt.muted} !important;
  border-color: ${nt.glassBorder} !important;
}
.agy-inline-telemetry > span { display: inline-flex !important; align-items: center !important; white-space: nowrap !important; flex-shrink: 0; }
.agy-inline-telemetry .agy-tel-dot { opacity: 0.45; }
.agy-inline-telemetry .agy-tel-cache strong { color: ${nt.success} !important; font-weight: 650 !important; margin-left: 2px; }
.agy-inline-telemetry .agy-tel-ring { display: inline-flex !important; align-items: center !important; gap: 4px !important; color: ${nt.foreground} !important; font-weight: 650 !important; }

@container input-footer (max-width: 680px) {
  .agy-inline-telemetry { padding: 0 6px !important; gap: 5px !important; margin-right: 2px !important; }
  .agy-inline-telemetry .agy-tel-tps, .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }
}
@container input-footer (max-width: 590px) {
  .agy-inline-telemetry { padding: 0 5px !important; margin-right: 1px !important; }
  .agy-inline-telemetry .agy-tel-cache, .agy-inline-telemetry .agy-tel-sep2 { display: none !important; }
  .agy-inline-effort { padding: 0 7px !important; gap: 4px !important; margin-left: 2px !important; }
  .agy-inline-effort .agy-ef-prefix { display: none !important; }
}
@container input-footer (max-width: 450px) { .agy-inline-telemetry { display: none !important; } }
@container input-footer (max-width: 350px) {
  .agy-inline-effort { padding: 0 6px !important; gap: 0 !important; }
  .agy-inline-effort .agy-ef-label { display: none !important; }
}

.agy-composer-ctx-strip {
  container-type: inline-size !important;
  container-name: agy-ctx-strip !important;
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px !important;
  width: 100% !important;
  max-width: 100% !important;
  overflow: hidden !important;
  margin-top: 6px !important;
  padding: 3px 10px !important;
  border-radius: 999px !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1.2 !important;
  font-variant-numeric: tabular-nums;
  color: ${nt.mutedForeground} !important;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box !important;
  transition: color 150ms ease, background 150ms ease;
}
.agy-composer-ctx-strip:hover { color: ${nt.foreground} !important; background: ${nt.muted} !important; }
.agy-ctx-left { display: inline-flex !important; align-items: center !important; gap: 6px !important; white-space: nowrap !important; flex-shrink: 0 !important; min-width: 0 !important; }
.agy-ctx-dot { display: inline-block !important; width: 6px !important; height: 6px !important; border-radius: 99px !important; flex-shrink: 0 !important; }
.agy-ctx-pct { color: ${nt.foreground} !important; font-weight: 700 !important; }
.agy-ctx-bar { display: flex !important; flex: 1 1 auto !important; min-width: 28px !important; height: 4.5px !important; border-radius: 999px !important; background: color-mix(in srgb, ${nt.foreground} 12%, transparent) !important; overflow: hidden !important; gap: 1px !important; }
.agy-ctx-seg { display: block !important; height: 100% !important; transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1); }
.agy-ctx-right { display: inline-flex !important; align-items: center !important; gap: 6px !important; white-space: nowrap !important; flex-shrink: 0 !important; }
.agy-ctx-right strong { color: ${nt.success} !important; font-weight: 650 !important; }
.agy-ctx-compact-btn {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  padding: 2px 8px !important;
  border-radius: 999px !important;
  border: 1px solid color-mix(in srgb, ${nt.error} 48%, transparent) !important;
  background: color-mix(in srgb, ${nt.error} 15%, transparent) !important;
  color: ${nt.error} !important;
  font-size: 10.5px !important;
  font-weight: 650 !important;
  line-height: 1.25 !important;
  cursor: pointer !important;
  white-space: nowrap !important;
}
.agy-ctx-compacted-badge {
  display: inline-flex !important;
  align-items: center !important;
  gap: 3px !important;
  padding: 1px 6px !important;
  border-radius: 999px !important;
  font-size: 10px !important;
  font-weight: 650 !important;
  color: ${nt.success} !important;
  background: color-mix(in srgb, ${nt.success} 14%, transparent) !important;
  border: 1px solid color-mix(in srgb, ${nt.success} 38%, transparent) !important;
}
.agy-ctx-compacted { color: ${nt.success} !important; font-weight: 600 !important; }

@container agy-ctx-strip (max-width: 580px) { .agy-ctx-sep, .agy-ctx-pool { display: none !important; } }
@container agy-ctx-strip (max-width: 470px) { .agy-ctx-right:not(:has(.agy-ctx-compact-btn)) { display: none !important; } .agy-ctx-left { gap: 5px !important; } }
@container agy-ctx-strip (max-width: 350px) { .agy-ctx-tokens { display: none !important; } }
@container agy-ctx-strip (max-width: 270px) { .agy-ctx-title { display: none !important; } }

@keyframes agyJumpPulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, ${nt.primary} 65%, transparent); }
  55% { box-shadow: 0 0 0 4px color-mix(in srgb, ${nt.primary} 36%, transparent); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
.agy-jump-highlight { animation: agyJumpPulse 900ms cubic-bezier(0.22, 1, 0.36, 1) 1 !important; }

pre[data-agy-fold-bound="1"] { position: relative; transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1); }
pre[data-agy-folded="true"] { max-height: 248px !important; overflow: hidden !important; }
pre[data-agy-folded="true"]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 76px;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, ${nt.card} 86%);
}
.agy-code-fold-btn {
  position: sticky;
  float: right;
  top: 8px;
  right: 8px;
  z-index: 6;
  margin: 6px 6px -30px 0;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid ${nt.glassBorder};
  background: ${nt.glass};
  color: ${nt.foreground};
  backdrop-filter: blur(10px);
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  opacity: 0.90;
  box-shadow: ${nt.shadowSm};
}
.agy-code-fold-btn:hover { opacity: 1; border-color: ${nt.primary}; }
.agy-fold-lang {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 9.5px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 999px;
  background: color-mix(in srgb, ${nt.primary} 16%, transparent);
  color: ${nt.primary};
  text-transform: uppercase;
}
.agy-code-fold-bottom {
  display: none;
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  z-index: 7;
  padding: 4px 14px;
  border-radius: 999px;
  border: 1px solid ${nt.glassBorder};
  background: ${nt.glass};
  color: ${nt.foreground};
  backdrop-filter: blur(12px);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: ${nt.shadowMd};
  white-space: nowrap;
}
pre[data-agy-folded="true"] > .agy-code-fold-bottom { display: inline-flex; align-items: center; gap: 6px; }
${buildSidebarTreePageCss({ id: 'native', mode: 'auto', tokens: nt })}
`.trim();
}

export function buildCoreLayoutCss(theme) {
  if (!theme) return '';
  const t = theme.tokens;
  const isLight = theme.mode === 'light';
  const sel = `html[data-agy-suite-theme="${theme.id}"]`;
  const efExtraBg = isLight
    ? 'linear-gradient(135deg, rgba(109, 40, 217, 0.12), rgba(147, 51, 234, 0.08))'
    : 'linear-gradient(135deg, rgba(124, 58, 237, 0.24), rgba(192, 132, 252, 0.14))';
  const efExtraBorder = isLight ? 'rgba(109, 40, 217, 0.36)' : 'rgba(168, 85, 247, 0.52)';
  const efExtraAccent = isLight ? '#6D28D9' : '#C084FC';
  const efHighBg = isLight
    ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.11), rgba(14, 165, 233, 0.07))'
    : 'linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(56, 189, 248, 0.14))';
  const efHighBorder = isLight ? 'rgba(2, 132, 199, 0.34)' : 'rgba(56, 189, 248, 0.45)';
  const efHighAccent = isLight ? '#0369A1' : '#38BDF8';
  const efMedAccent = isLight ? '#475569' : '#94A3B8';
  const ctxTrackBg = isLight ? 'rgba(24, 28, 36, 0.10)' : 'rgba(255, 255, 255, 0.11)';
  const menuPopBg = isLight
    ? t.popover
    : (theme.id === 'storm-glass' ? 'rgba(14, 22, 32, 0.96)' : (theme.id === 'midnight' ? 'rgba(12, 13, 17, 0.97)' : t.popover));
  return `
/* 全局层叠、圆角输入框与柔和侧栏基础修复（始终生效，不受光学档位关闭影响） */
${sel} .agy-shell > .shrink-0.flex.bg-sidebar,
${sel} div:has(> * > [data-testid="title-menu-bar"]),
${sel} div:has(> [data-testid="title-menu-bar"]) {
  position: relative !important;
  z-index: 90 !important;
  overflow: visible !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

${sel} [data-testid="title-menu-bar"] {
  position: relative !important;
  z-index: 91 !important;
  overflow: visible !important;
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

${sel} [data-testid="title-menu-bar"] .border-menu-border {
  position: absolute !important;
  top: 100% !important;
  left: 0 !important;
}

${sel} [data-testid="title-menu-bar"] .border-menu-border,
${sel} [role="menu"],
${sel} [role="menu"].bg-card,
${sel} .agy-overlay,
${sel} .agy-overlay.bg-card,
${sel} [role="listbox"],
${sel} [role="dialog"],
${sel} [aria-modal="true"] {
  background: ${menuPopBg} !important;
  border: 1px solid ${t.cardBorder} !important;
  border-radius: 12px !important;
  box-shadow: ${t.shadowLg} !important;
}

${sel} [role="menu"],
${sel} .agy-overlay,
${sel} [data-radix-popper-content-wrapper] {
  z-index: 200 !important;
}

${sel} .agy-inset-shell {
  position: relative;
  z-index: 1;
}

/* 左侧会话栏：消除嵌套 .bg-sidebar 重复叠底与僵硬灰框（严禁命中顶栏下拉菜单 .border-menu-border 与 [role="menu"]） */
${sel} .bg-sidebar .bg-sidebar:not(.border-menu-border):not([role="menu"]) {
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  box-shadow: none !important;
}

${sel} .bg-sidebar [data-testid="project-header"],
${sel} .bg-sidebar a,
${sel} .bg-sidebar button {
  border-radius: 10px !important;
}

${sel} .bg-sidebar .group\\/section-header {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  opacity: 0.78;
  letter-spacing: 0.02em;
}

/* 圆角输入框外层 (.surface-composer-card)：彻底清除内层直角焦点框 */
${sel} .surface-composer-card {
  border-radius: 20px !important;
  border: 1px solid ${t.cardBorder} !important;
  transition: border-color 180ms ease, box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

${sel} .surface-composer-card [contenteditable="true"],
${sel} .surface-composer-card [contenteditable="true"]:focus,
${sel} .surface-composer-card [contenteditable="true"]:focus-visible,
${sel} .surface-composer-card div:has(> [contenteditable="true"]),
${sel} .surface-composer-card textarea,
${sel} .surface-composer-card textarea:focus,
${sel} .surface-composer-card textarea:focus-visible {
  outline: none !important;
  border: none !important;
  box-shadow: none !important;
}

${sel} .surface-composer-card:focus-within {
  border-color: ${t.prismRim} !important;
  box-shadow: inset 0 1px 0 ${t.glassHighlight}, 0 0 0 1px ${t.prismRim} !important;
}

/* 静默切换原生模型推理档位时短暂隐藏原生弹出菜单闪烁 */
html.agy-silent-menu-pick [role="menu"],
html.agy-silent-menu-pick [data-radix-popper-content-wrapper] {
  opacity: 0.001 !important;
  pointer-events: none !important;
}

/* 输入框底栏容器隔离与窄屏渐进折叠（基于 @container 响应右侧边栏挤压，杜绝任何重叠或裁切） */
${sel} .agy-composer-footer {
  container-type: inline-size !important;
  container-name: input-footer !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}
${sel} .agy-composer-footer > :first-child {
  min-width: 0 !important;
  overflow: hidden !important;
}
${sel} .agy-composer-footer > :last-child {
  min-width: 0 !important;
  max-width: 100% !important;
}

/* 输入框底栏内嵌：快捷光学推理强度胶囊 & 实时用量/缓存命中遥测条（全 8 套浅/深色主题统一强锁单行防折行） */
${sel} .agy-inline-effort {
  display: inline-flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 5px !important;
  height: 26px !important;
  padding: 0 9px !important;
  margin-left: 4px !important;
  border-radius: 999px !important;
  border: 1px solid ${t.glassBorder} !important;
  background: ${t.muted} !important;
  color: ${t.foreground} !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  line-height: 1 !important;
  letter-spacing: 0.01em;
  cursor: pointer;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 160ms ease, background 160ms ease, box-shadow 180ms ease;
}
${sel} .agy-inline-effort:hover {
  border-color: ${t.primary} !important;
  background: ${t.secondary} !important;
  transform: translateY(-0.5px);
}
${sel} .agy-inline-effort[data-level="extra-high"] {
  border-color: ${efExtraBorder} !important;
  background: ${efExtraBg} !important;
  color: ${isLight ? '#5B21B6' : t.foreground} !important;
  box-shadow: 0 0 12px rgba(147, 51, 234, ${isLight ? '0.12' : '0.22'});
}
${sel} .agy-inline-effort[data-level="high"] {
  border-color: ${efHighBorder} !important;
  background: ${efHighBg} !important;
  color: ${isLight ? '#075985' : t.foreground} !important;
}
${sel} .agy-inline-effort[data-level="medium"] {
  border-color: ${t.cardBorder} !important;
}
${sel} .agy-inline-effort .agy-ef-bars {
  display: inline-flex !important;
  align-items: flex-end !important;
  gap: 1.5px !important;
  height: 10px !important;
  flex-shrink: 0 !important;
}
${sel} .agy-inline-effort .agy-ef-bar {
  display: inline-block !important;
  width: 2.5px !important;
  border-radius: 99px !important;
  background: currentColor;
  opacity: 0.24;
  transition: opacity 160ms ease, background 160ms ease;
}
${sel} .agy-inline-effort .agy-ef-bar.on {
  opacity: 0.96;
}
${sel} .agy-inline-effort[data-level="extra-high"] .agy-ef-bar.on { background: ${efExtraAccent} !important; }
${sel} .agy-inline-effort[data-level="high"] .agy-ef-bar.on { background: ${efHighAccent} !important; }
${sel} .agy-inline-effort[data-level="medium"] .agy-ef-bar.on { background: ${efMedAccent} !important; }

${sel} .agy-inline-telemetry {
  display: inline-flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 6px !important;
  height: 26px !important;
  padding: 0 9px !important;
  margin-right: 4px !important;
  border-radius: 999px !important;
  border: 1px solid transparent !important;
  background: transparent !important;
  color: ${t.mutedForeground} !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1 !important;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  white-space: nowrap !important;
  flex-shrink: 1 !important;
  min-width: 0;
  overflow: hidden;
  transition: color 150ms ease, background 150ms ease, border-color 150ms ease;
}
${sel} .agy-inline-telemetry:hover {
  color: ${t.foreground} !important;
  background: ${t.muted} !important;
  border-color: ${t.glassBorder} !important;
}
${sel} .agy-inline-telemetry > span {
  display: inline-flex !important;
  align-items: center !important;
  white-space: nowrap !important;
  flex-shrink: 0;
}
${sel} .agy-inline-telemetry .agy-tel-dot {
  opacity: 0.45;
}
${sel} .agy-inline-telemetry .agy-tel-cache strong {
  color: ${t.success} !important;
  font-weight: 650 !important;
  margin-left: 2px;
}
${sel} .agy-inline-telemetry .agy-tel-ring {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  color: ${t.foreground} !important;
  font-weight: 650 !important;
}
@container input-footer (max-width: 680px) {
  ${sel} .agy-inline-telemetry {
    padding: 0 6px !important;
    gap: 5px !important;
    margin-right: 2px !important;
  }
  ${sel} .agy-inline-telemetry .agy-tel-tps,
  ${sel} .agy-inline-telemetry .agy-tel-sep1 { display: none !important; }
}
@container input-footer (max-width: 590px) {
  ${sel} .agy-inline-telemetry {
    padding: 0 5px !important;
    margin-right: 1px !important;
  }
  ${sel} .agy-inline-telemetry .agy-tel-cache,
  ${sel} .agy-inline-telemetry .agy-tel-sep2 { display: none !important; }
  ${sel} .agy-inline-effort {
    padding: 0 7px !important;
    gap: 4px !important;
    margin-left: 2px !important;
  }
  ${sel} .agy-inline-effort .agy-ef-prefix { display: none !important; }
}
@container input-footer (max-width: 450px) {
  ${sel} .agy-inline-telemetry { display: none !important; }
}
@container input-footer (max-width: 350px) {
  ${sel} .agy-inline-effort {
    padding: 0 6px !important;
    gap: 0 !important;
  }
  ${sel} .agy-inline-effort .agy-ef-label { display: none !important; }
}

/* 输入框正下方：极简通透上下文窗口占用百分比与三段微光进度条（基于 @container 自适应窄侧栏挤压） */
${sel} .agy-composer-ctx-strip {
  container-type: inline-size !important;
  container-name: agy-ctx-strip !important;
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px !important;
  width: 100% !important;
  max-width: 100% !important;
  overflow: hidden !important;
  margin-top: 6px !important;
  padding: 3px 10px !important;
  border-radius: 999px !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  line-height: 1.2 !important;
  font-variant-numeric: tabular-nums;
  color: ${t.mutedForeground} !important;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box !important;
  transition: color 150ms ease, background 150ms ease;
}
${sel} .agy-composer-ctx-strip:hover {
  color: ${t.foreground} !important;
  background: ${t.muted} !important;
}
${sel} .agy-ctx-left {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  min-width: 0 !important;
}
${sel} .agy-ctx-dot {
  display: inline-block !important;
  width: 6px !important;
  height: 6px !important;
  border-radius: 99px !important;
  flex-shrink: 0 !important;
}
${sel} .agy-ctx-pct {
  color: ${t.foreground} !important;
  font-weight: 700 !important;
}
${sel} .agy-ctx-bar {
  display: flex !important;
  flex: 1 1 auto !important;
  min-width: 28px !important;
  height: 4.5px !important;
  border-radius: 999px !important;
  background: ${ctxTrackBg} !important;
  overflow: hidden !important;
  gap: 1px !important;
}
${sel} .agy-ctx-seg {
  display: block !important;
  height: 100% !important;
  transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
${sel} .agy-ctx-right {
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
}
${sel} .agy-ctx-right strong {
  color: ${t.success} !important;
  font-weight: 650 !important;
}
${sel} .agy-ctx-warn {
  color: ${t.error} !important;
  font-weight: 650 !important;
}
${sel} .agy-ctx-compact-btn {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  padding: 2px 8px !important;
  border-radius: 999px !important;
  border: 1px solid color-mix(in srgb, ${t.error} 48%, transparent) !important;
  background: color-mix(in srgb, ${t.error} ${isLight ? '12%' : '18%'}, transparent) !important;
  color: ${t.error} !important;
  font-size: 10.5px !important;
  font-weight: 650 !important;
  line-height: 1.25 !important;
  cursor: pointer !important;
  white-space: nowrap !important;
  transition: background 140ms ease, border-color 140ms ease, transform 140ms ease !important;
}
${sel} .agy-ctx-compact-btn:hover {
  background: color-mix(in srgb, ${t.error} ${isLight ? '20%' : '28%'}, transparent) !important;
  border-color: ${t.error} !important;
  transform: translateY(-0.5px);
}
${sel} .agy-ctx-compacted-badge {
  display: inline-flex !important;
  align-items: center !important;
  gap: 3px !important;
  padding: 1px 6px !important;
  border-radius: 999px !important;
  font-size: 10px !important;
  font-weight: 650 !important;
  line-height: 1.25 !important;
  color: ${t.success} !important;
  background: color-mix(in srgb, ${t.success} ${isLight ? '12%' : '16%'}, transparent) !important;
  border: 1px solid color-mix(in srgb, ${t.success} 38%, transparent) !important;
}
${sel} .agy-ctx-compacted {
  color: ${t.success} !important;
  font-weight: 600 !important;
}

/* 主题切换 View Transition 圆形扩散光波（光学动效开启时由运行时驱动 clipPath） */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none !important;
  mix-blend-mode: normal !important;
}
::view-transition-old(root) { z-index: 1; }
::view-transition-new(root) { z-index: 2147483647; }

/* 长对话节点跳转高亮脉冲 */
@keyframes agyJumpPulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, ${t.primary} 65%, transparent); }
  55% { box-shadow: 0 0 0 4px color-mix(in srgb, ${t.primary} 36%, transparent); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
${sel} .agy-jump-highlight {
  animation: agyJumpPulse 900ms cubic-bezier(0.22, 1, 0.36, 1) 1 !important;
}

/* 长代码块折叠基础布局（关闭光学动效时亦完整生效，含底部磨砂展开栏与语言标签） */
${sel} pre[data-agy-fold-bound="1"] {
  position: relative;
  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);
}
${sel} pre[data-agy-folded="true"] {
  max-height: 248px !important;
  overflow: hidden !important;
}
${sel} pre[data-agy-folded="true"]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 76px;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, ${t.codeBg} 82%);
}
${sel} .agy-code-fold-btn {
  position: sticky;
  float: right;
  top: 8px;
  right: 8px;
  z-index: 6;
  margin: 6px 6px -30px 0;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid ${t.glassBorder};
  background: ${t.glass};
  color: ${t.foreground};
  backdrop-filter: blur(10px);
  font-size: 11px;
  font-family: var(--agy-font-sans);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  opacity: 0.90;
  box-shadow: ${t.shadowSm};
  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
}
${sel} .agy-code-fold-btn:hover {
  opacity: 1;
  border-color: ${t.primary};
  transform: translateY(-1px);
}
${sel} .agy-fold-lang {
  font-family: var(--agy-font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  padding: 1px 5px;
  border-radius: 999px;
  background: color-mix(in srgb, ${t.primary} 16%, transparent);
  color: ${t.primary};
  text-transform: uppercase;
}
${sel} .agy-code-fold-bottom {
  display: none;
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  z-index: 7;
  padding: 4px 14px;
  border-radius: 999px;
  border: 1px solid ${t.glassBorder};
  background: ${t.glass};
  color: ${t.foreground};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  font-size: 11px;
  font-weight: 600;
  font-family: var(--agy-font-sans);
  cursor: pointer;
  box-shadow: ${t.shadowMd};
  white-space: nowrap;
  transition: border-color 150ms ease, background 150ms ease, transform 150ms ease;
}
${sel} pre[data-agy-folded="true"] > .agy-code-fold-bottom {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
${sel} .agy-code-fold-bottom:hover {
  border-color: ${t.primary};
  transform: translateX(-50%) translateY(-1px);
}
@container agy-ctx-strip (max-width: 580px) {
  ${sel} .agy-ctx-sep,
  ${sel} .agy-ctx-pool { display: none !important; }
}
@container agy-ctx-strip (max-width: 470px) {
  ${sel} .agy-ctx-right:not(:has(.agy-ctx-compact-btn)) { display: none !important; }
  ${sel} .agy-ctx-left { gap: 5px !important; }
}
@container agy-ctx-strip (max-width: 350px) {
  ${sel} .agy-ctx-tokens { display: none !important; }
}
@container agy-ctx-strip (max-width: 270px) {
  ${sel} .agy-ctx-title { display: none !important; }
}

/* 可点击文件链接胶囊（[data-uri] / .inline-pill）：用主题强调链接色 + 同色微透底框，与正文及普通行内代码清晰区分 */
${sel} [data-uri].inline-pill,
${sel} .inline-pill[data-uri],
${sel} a[href^="file://"] {
  color: ${t.link} !important;
  background: color-mix(in srgb, ${t.link} ${isLight ? '10%' : '13%'}, transparent) !important;
  border: 1px solid color-mix(in srgb, ${t.link} ${isLight ? '30%' : '32%'}, transparent) !important;
  border-radius: 6px !important;
  padding: 0 5px !important;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease !important;
}
${sel} [data-uri].inline-pill:hover,
${sel} .inline-pill[data-uri]:hover,
${sel} a[href^="file://"]:hover {
  background: color-mix(in srgb, ${t.link} ${isLight ? '18%' : '22%'}, transparent) !important;
  border-color: color-mix(in srgb, ${t.link} 54%, transparent) !important;
}

/* 正文视觉居中（仿 Claude Code 屏幕对称居中）与宽度自由调节（零 transform，不破坏浮层定位） */
${sel} [data-agy-chat-wrap="1"] {
  padding-left: calc(var(--agy-wrap-base-pad, 16px) + var(--agy-col-pad-l, 0px)) !important;
  padding-right: calc(var(--agy-wrap-base-pad, 16px) + var(--agy-col-pad-r, 0px)) !important;
  box-sizing: border-box !important;
  transition: padding-left 220ms cubic-bezier(0.22, 1, 0.36, 1), padding-right 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
${sel} [data-agy-chat-col="1"] {
  max-width: var(--agy-col-max-w, 768px) !important;
  transition: max-width 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* 对话正文行高与段落间距自由控制（仅作用于消息阅读区，零影响侧栏与编辑器） */
${sel} [data-agy-chat-col="1"] .select-text,
${sel} [data-agy-chat-col="1"] .prose,
${sel} [data-agy-chat-col="1"] .leading-relaxed {
  line-height: var(--agy-line-height, 1.68) !important;
}
${sel} [data-agy-chat-col="1"] .select-text p,
${sel} [data-agy-chat-col="1"] .select-text li,
${sel} [data-agy-chat-col="1"] .prose p,
${sel} [data-agy-chat-col="1"] .prose li {
  line-height: var(--agy-line-height, 1.68) !important;
}
${sel} [data-agy-chat-col="1"] .select-text > p + p,
${sel} [data-agy-chat-col="1"] .select-text > p + ul,
${sel} [data-agy-chat-col="1"] .select-text > p + ol,
${sel} [data-agy-chat-col="1"] .select-text > ul + p,
${sel} [data-agy-chat-col="1"] .select-text > ol + p,
${sel} [data-agy-chat-col="1"] .select-text > pre + p,
${sel} [data-agy-chat-col="1"] .select-text > p + pre,
${sel} [data-agy-chat-col="1"] .select-text > div + p,
${sel} [data-agy-chat-col="1"] .select-text > p + div,
${sel} [data-agy-chat-col="1"] .prose > p + p {
  margin-top: var(--agy-para-gap, 10px) !important;
}
${sel} [data-agy-chat-col="1"] .select-text li + li,
${sel} [data-agy-chat-col="1"] .prose li + li {
  margin-top: calc(var(--agy-para-gap, 10px) * 0.48) !important;
}
${sel} [data-agy-chat-col="1"] .select-text h1,
${sel} [data-agy-chat-col="1"] .select-text h2,
${sel} [data-agy-chat-col="1"] .select-text h3,
${sel} [data-agy-chat-col="1"] .select-text h4 {
  margin-top: calc(var(--agy-para-gap, 10px) * 1.35) !important;
  margin-bottom: calc(var(--agy-para-gap, 10px) * 0.5) !important;
}
`.trim();
}

export function buildThemeCss(themeId, options = {}) {
  if (!themeId || themeId === 'native' || !THEMES[themeId]) {
    return '';
  }
  const theme = THEMES[themeId];
  const font = FONT_PRESETS[options.font] || FONT_PRESETS.sarasa;
  const radius = RADIUS_PRESETS[options.radius] || RADIUS_PRESETS.balanced;
  const scalePct = SCALE_PRESETS.includes(String(options.scale)) ? Number(options.scale) : 100;
  const tokenFormat = options.tokenFormat || 'direct';
  const t = theme.tokens;

  const fmt = (val) => {
    if (tokenFormat === 'hsl-channels') return hexToHslChannels(val) || val;
    if (tokenFormat === 'rgb-channels') return hexToRgbChannels(val) || val;
    return val;
  };

  // 所有 Antigravity 2.0 核心变量均加 !important，以压过根节点内联浅/深色变量
  const varDecls = [
    `--background: ${fmt(t.background)} !important;`,
    `--color-background: ${fmt(t.background)} !important;`,
    `--content: ${fmt(t.content)} !important;`,
    `--shell: ${fmt(t.shell)} !important;`,
    `--shell-canvas: ${fmt(t.background)} !important;`,
    `--sidebar: ${fmt(t.sidebar)} !important;`,
    `--color-sidebar: ${fmt(t.sidebar)} !important;`,
    `--sidebar-background: ${fmt(t.sidebar)} !important;`,
    `--sidebar-muted: ${t.sidebarMuted} !important;`,
    `--color-sidebar-muted: ${t.sidebarMuted} !important;`,
    `--sidebar-secondary: ${t.sidebarSecondary} !important;`,
    `--color-sidebar-secondary: ${t.sidebarSecondary} !important;`,
    `--sidebar-foreground: ${fmt(t.foreground)} !important;`,
    `--sidebar-primary: ${fmt(t.primary)} !important;`,
    `--sidebar-primary-foreground: ${fmt(t.primaryForeground)} !important;`,
    `--sidebar-accent: ${fmt(t.accent)} !important;`,
    `--sidebar-accent-foreground: ${fmt(t.accentForeground)} !important;`,
    `--sidebar-border: ${t.border} !important;`,
    `--sidebar-ring: ${fmt(t.ring)} !important;`,
    `--onyx-frame: ${fmt(t.onyxFrame)} !important;`,
    `--onyx-raised: ${fmt(t.onyxRaised)} !important;`,
    `--onyx-well: ${t.onyxWell} !important;`,
    `--onyx-selected: ${fmt(t.onyxSelected)} !important;`,
    `--onyx-key: ${fmt(t.onyxKey)} !important;`,
    `--glass: ${t.glass} !important;`,
    `--glass-border: ${t.glassBorder} !important;`,
    `--glass-highlight: ${t.glassHighlight} !important;`,
    `--scrim: ${t.scrim} !important;`,
    `--card: ${fmt(t.card)} !important;`,
    `--color-card: ${fmt(t.card)} !important;`,
    `--card-foreground: ${fmt(t.foreground)} !important;`,
    `--popover: ${fmt(t.popover)} !important;`,
    `--popover-foreground: ${fmt(t.foreground)} !important;`,
    `--muted: ${t.muted} !important;`,
    `--color-muted: ${t.muted} !important;`,
    `--muted-foreground: ${fmt(t.mutedForeground)} !important;`,
    `--color-muted-foreground: ${fmt(t.mutedForeground)} !important;`,
    `--placeholder: ${fmt(t.placeholder)} !important;`,
    `--color-placeholder: ${fmt(t.placeholder)} !important;`,
    `--foreground: ${fmt(t.foreground)} !important;`,
    `--color-foreground: ${fmt(t.foreground)} !important;`,
    `--border: ${t.border} !important;`,
    `--color-border: ${t.border} !important;`,
    `--card-border: ${t.cardBorder} !important;`,
    `--color-card-border: ${t.cardBorder} !important;`,
    `--input: ${fmt(t.input)} !important;`,
    `--ring: ${fmt(t.ring)} !important;`,
    `--focus-ring-color: ${t.focusRing} !important;`,
    `--focus-ring-offset-color: ${t.focusRingOffset} !important;`,
    `--primary: ${fmt(t.primary)} !important;`,
    `--color-primary: ${fmt(t.primary)} !important;`,
    `--primary-foreground: ${fmt(t.primaryForeground)} !important;`,
    `--color-primary-foreground: ${fmt(t.primaryForeground)} !important;`,
    `--cta: ${fmt(t.cta)} !important;`,
    `--cta-foreground: ${fmt(t.ctaForeground)} !important;`,
    `--secondary: ${t.secondary} !important;`,
    `--color-secondary: ${t.secondary} !important;`,
    `--secondary-foreground: ${fmt(t.secondaryForeground)} !important;`,
    `--color-secondary-foreground: ${fmt(t.secondaryForeground)} !important;`,
    `--accent: ${fmt(t.accent)} !important;`,
    `--accent-foreground: ${fmt(t.accentForeground)} !important;`,
    `--link: ${fmt(t.link)} !important;`,
    `--color-link: ${fmt(t.link)} !important;`,
    `--home-glow: ${t.homeGlow} !important;`,
    `--code-foreground: ${fmt(t.codeFg)} !important;`,
    `--color-code: ${fmt(t.codeFg)} !important;`,
    `--code-background: ${fmt(t.codeBg)} !important;`,
    `--editor-code-block-background: ${fmt(t.editorCodeBg)} !important;`,
    `--editor-line-number-foreground: ${fmt(t.editorLineNumber)} !important;`,
    `--color-editorLineNumber-foreground: ${fmt(t.editorLineNumber)} !important;`,
    `--editor-selection-background: ${t.selection} !important;`,
    `--color-selection-background: ${t.selection} !important;`,
    `--editor-diff-inserted-line-background: ${t.diffInsertLine} !important;`,
    `--color-diffEditor-insertedLineBackground: ${t.diffInsertLine} !important;`,
    `--editor-diff-inserted-text-background: ${t.diffInsertText} !important;`,
    `--color-diffEditor-insertedTextBackground: ${t.diffInsertText} !important;`,
    `--editor-diff-removed-line-background: ${t.diffRemoveLine} !important;`,
    `--color-diffEditor-removedLineBackground: ${t.diffRemoveLine} !important;`,
    `--editor-diff-removed-text-background: ${t.diffRemoveText} !important;`,
    `--color-diffEditor-removedTextBackground: ${t.diffRemoveText} !important;`,
    `--success: ${fmt(t.success)} !important;`,
    `--color-success: ${fmt(t.success)} !important;`,
    `--warning: ${fmt(t.warning)} !important;`,
    `--color-warning: ${fmt(t.warning)} !important;`,
    `--error: ${fmt(t.error)} !important;`,
    `--color-error: ${fmt(t.error)} !important;`,
    `--destructive: ${fmt(t.error)} !important;`,
    `--destructive-foreground: ${fmt(t.primaryForeground)} !important;`,
    `--shadow-sm: ${t.shadowSm} !important;`,
    `--shadow-md: ${t.shadowMd} !important;`,
    `--shadow-lg: ${t.shadowLg} !important;`,
    `--chart-1: ${fmt(t.chart1)} !important;`,
    `--chart-2: ${fmt(t.chart2)} !important;`,
    `--chart-3: ${fmt(t.chart3)} !important;`,
    `--chart-4: ${fmt(t.chart4)} !important;`,
    `--chart-5: ${fmt(t.chart5)} !important;`,
    `--chart-6: ${fmt(t.chart6)} !important;`,
    `--font-sans: ${font.sans} !important;`,
    `--default-font-family: ${font.sans} !important;`,
    `--font-mono: ${font.mono} !important;`,
    `--default-mono-font-family: ${font.mono} !important;`,
    `--editor-font-family: ${font.mono} !important;`,
    `--radius: ${radius.md} !important;`,
    `--agy-font-sans: ${font.sans};`,
    `--agy-font-mono: ${font.mono};`,
    `--agy-radius-sm: ${radius.sm};`,
    `--agy-radius-md: ${radius.md};`,
    `--agy-radius-lg: ${radius.lg};`,
    `--agy-radius-xl: ${radius.xl};`,
    `--agy-shadow: ${t.shadow};`,
  ].join('\n  ');

  const isTransparentCanvas = /^transparent$/i.test(String(t.background || '').trim());
  const transparentTextBgFallback = isTransparentCanvas
    ? `
html[data-agy-suite-theme="${theme.id}"] .text-background,
html[data-agy-suite-theme="${theme.id}"] [data-testid="voice-live-pill"] {
  color: var(--primary-foreground) !important;
}
html[data-agy-suite-theme="${theme.id}"] .fill-background { fill: var(--primary-foreground) !important; }
html[data-agy-suite-theme="${theme.id}"] .stroke-background { stroke: var(--primary-foreground) !important; }`
    : '';

  return `
/* Antigravity Theme Suite — Active Theme: ${theme.id} (${theme.name}) */
:root,
html[data-agy-suite-theme="${theme.id}"],
html[data-agy-suite-theme="${theme.id}"].dark,
html[data-agy-suite-theme="${theme.id}"].light,
html[data-agy-suite-theme="${theme.id}"] body,
html[data-agy-suite-theme="${theme.id}"] body[data-agy-theme],
html[data-agy-suite-theme="${theme.id}"] .theme-standalone,
html[data-agy-suite-theme="${theme.id}"] .dark,
html[data-agy-suite-theme="${theme.id}"] .agy-shell,
html[data-agy-suite-theme="${theme.id}"] .agy-inset-shell,
html[data-agy-suite-theme="${theme.id}"] .agy-sheet,
html[data-agy-suite-theme="${theme.id}"] .surface-opaque,
html[data-agy-suite-theme="${theme.id}"] [data-theme] {
  color-scheme: ${theme.mode} !important;
  ${varDecls}
}
${transparentTextBgFallback}

html[data-agy-suite-theme="${theme.id}"] {
  font-size: ${scalePct}%;
}

html[data-agy-suite-theme="${theme.id}"],
html[data-agy-suite-theme="${theme.id}"] body {
  background-color: ${t.background} !important;
  color: ${t.foreground} !important;
  font-family: var(--agy-font-sans) !important;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  transition: background-color 180ms ease, color 180ms ease;
}

html[data-agy-suite-theme="${theme.id}"] code,
html[data-agy-suite-theme="${theme.id}"] pre,
html[data-agy-suite-theme="${theme.id}"] kbd,
html[data-agy-suite-theme="${theme.id}"] samp,
html[data-agy-suite-theme="${theme.id}"] .font-mono,
html[data-agy-suite-theme="${theme.id}"] .monaco-editor,
html[data-agy-suite-theme="${theme.id}"] .xterm {
  font-family: var(--agy-font-mono) !important;
}

html[data-agy-suite-theme="${theme.id}"] ::selection {
  background: ${t.selection};
  color: inherit;
}

html[data-agy-suite-theme="${theme.id}"] ::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}

html[data-agy-suite-theme="${theme.id}"] ::-webkit-scrollbar-track {
  background: transparent;
}

html[data-agy-suite-theme="${theme.id}"] ::-webkit-scrollbar-thumb {
  background: ${t.scrollThumb};
  border-radius: 999px;
}

html[data-agy-suite-theme="${theme.id}"] ::-webkit-scrollbar-thumb:hover {
  background: ${t.scrollThumbHover};
}

${buildCoreLayoutCss(theme)}
${theme.extraCss || ''}
${buildOpticalPageCss(theme, options.optical || 'immersive')}
`.trim();
}
