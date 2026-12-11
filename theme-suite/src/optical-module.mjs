/**
 * 光学动效与增强体验子引擎（灵感源自 obsidian-prism，纯原生 CSS/SVG/DOM 零依赖实现）
 *
 * 包含：
 * 1. 页面层光学样式（阻尼弹簧动效编排、棱镜折射聚焦光晕、镜面高光卡片、长代码块优雅折叠）
 * 2. Shadow DOM 层光学引擎源码片段：
 *    - 地平线动态极光层 + 指针微光视差（闲置 1.5s 或隐藏页签自动 0fps 休眠）
 *    - 无侵入点击光学水波涟漪（GPU 硬件加速 transform/opacity）
 *    - 硼硅玻璃上下文液位试管（双层 SVG 液体波动 + 点击展开对话遥测详情卡）
 *    - 超长代码块智能一键折叠（保留原生代码与复制，卸载 100% 还原）
 *    - 划词 / 思考段落一键双语对照翻译浮条
 */

export const OPTICAL_LEVELS = [
  { id: 'off', label: '关闭' },
  { id: 'soft', label: '柔光' },
  { id: 'immersive', label: '沉浸' },
];

/**
 * 为指定主题与光学档位生成页面侧光学 CSS（注入到 <style id="agy-theme-suite-style">）。
 */
export function buildOpticalPageCss(theme, opticalLevel = 'immersive') {
  if (!theme || opticalLevel === 'off') return '';
  const t = theme.tokens;
  const sel = `html[data-agy-suite-theme="${theme.id}"]`;
  const isImmersive = opticalLevel === 'immersive';
  const rimAlpha = isImmersive ? '0.52' : '0.30';
  const glowSpread = isImmersive ? '22px' : '12px';

  return `
/* === Optical Prism Motion & Refraction Layer (${opticalLevel}) === */
@keyframes agyPrismBreath {
  0% { box-shadow: inset 0 1px 0 ${t.glassHighlight}, 0 0 0 1px ${t.prismRim}, 0 2px 10px ${t.auroraA}; }
  55% { box-shadow: inset 0 1px 0 ${t.glassHighlight}, 0 0 0 1px ${t.primary}, 0 6px calc(${glowSpread} + 4px) ${t.auroraB}; }
  100% { box-shadow: inset 0 1px 0 ${t.glassHighlight}, 0 0 0 1px ${t.prismRim}, 0 4px ${glowSpread} ${t.auroraA}; }
}

@keyframes agySpringPop {
  0% { opacity: 0; transform: translateY(5px) scale(0.985); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

/* 阻尼弹簧微交互：按钮、导航项、气泡与弹出层 */
${sel} button,
${sel} a,
${sel} [role="tab"],
${sel} [role="menuitem"] {
  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
              color 160ms ease,
              border-color 180ms ease,
              box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),
              transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

${sel} button:active:not(:disabled) {
  transform: scale(0.985);
}

${sel} [role="menu"],
${sel} [role="dialog"],
${sel} [role="listbox"] {
  animation: agySpringPop 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* 棱镜镜面高光卡片与圆角气泡 */
${sel} .agy-user-bubble {
  border-radius: 18px !important;
  border: 1px solid ${t.glassBorder} !important;
  box-shadow: inset 0 1px 0 ${t.glassHighlight}, ${t.shadowSm} !important;
}

/* 圆角输入框棱镜折射聚焦光效（单次 520ms 聚焦流光，避免无限 box-shadow 重绘导致 GPU/CPU 高占用） */
${sel} .surface-composer-card:focus-within {
  border-color: ${t.prismRim} !important;
  box-shadow: inset 0 1px 0 ${t.glassHighlight}, 0 0 0 1px ${t.prismRim}, 0 4px ${glowSpread} ${t.auroraA} !important;
  ${isImmersive ? 'animation: agyPrismBreath 520ms cubic-bezier(0.22, 1, 0.36, 1) 1;' : ''}
}

/* 代码块镜面质感与折叠态过渡 */
${sel} pre {
  position: relative;
  border-radius: var(--agy-radius-md, 11px);
  box-shadow: inset 0 1px 0 ${t.glassHighlight};
  transition: max-height 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

${sel} pre[data-agy-folded="true"] {
  max-height: 240px !important;
  overflow: hidden !important;
}

${sel} pre[data-agy-folded="true"]::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 68px;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, ${t.codeBg} 88%);
}

.agy-code-fold-btn {
  position: sticky;
  float: right;
  top: 8px;
  right: 8px;
  z-index: 6;
  margin: 6px 6px -30px 0;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid ${t.glassBorder};
  background: ${t.glass};
  color: ${t.foreground};
  backdrop-filter: blur(10px);
  font-size: 11px;
  font-family: var(--agy-font-sans);
  cursor: pointer;
  opacity: 0.88;
  box-shadow: ${t.shadowSm};
  transition: opacity 150ms ease, border-color 150ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
}

.agy-code-fold-btn:hover {
  opacity: 1;
  border-color: ${t.primary};
  transform: translateY(-1px);
}

@media (prefers-reduced-motion: reduce) {
  ${sel} *, ${sel} *::before, ${sel} *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;
}

/**
 * 为左侧栏多级父子会话树生成页面侧样式（独立于光学动效档位，optical=off 同样生效，严格零列表项 backdrop-filter）。
 */
export function buildSidebarTreePageCss(theme) {
  if (!theme) return '';
  const t = theme.tokens;
  return `
/* F8 左侧栏多级父子会话树（零碰撞覆层，严格不改动原生虚拟列表 translateY） */
[data-agy-stree-host="1"] {
  display: flex !important;
  flex-direction: column !important;
  min-height: 0 !important;
}
[data-agy-stree-host="1"] > [data-testid="conversation-list-sidebar"] {
  flex: 1 1 0% !important;
  min-height: 0 !important;
  height: auto !important;
}
.agy-stree-bar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 8px 6px;
  margin: 0 2px;
  border-bottom: 1px solid ${t.border};
  font-family: var(--agy-font-sans);
  font-size: 11px;
  color: ${t.mutedForeground};
  user-select: none;
}
.agy-stree-seg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 8px;
  background: ${t.muted};
  border: 1px solid ${t.border};
}
.agy-stree-seg-btn {
  border: none;
  background: transparent;
  color: ${t.mutedForeground};
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: background 130ms ease, color 130ms ease;
}
.agy-stree-seg-btn:hover { color: ${t.foreground}; }
.agy-stree-seg-btn.active {
  background: ${t.primary};
  color: ${t.primaryForeground};
}
.agy-stree-bar-tools {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.agy-stree-mini-btn {
  border: 1px solid ${t.border};
  background: transparent;
  color: ${t.mutedForeground};
  border-radius: 6px;
  height: 20px;
  padding: 0 6px;
  font-size: 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  transition: border-color 120ms ease, color 120ms ease;
}
.agy-stree-mini-btn:hover {
  border-color: ${t.primary};
  color: ${t.foreground};
}
.agy-stree-mini-btn.active {
  border-color: ${t.primary};
  background: ${t.accent};
  color: ${t.primary};
  font-weight: 600;
}
.agy-stree-native-pill {
  position: relative;
  z-index: 5;
  pointer-events: auto;
  flex-shrink: 0;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  border: 1px solid ${t.border};
  background: ${t.sidebar};
  color: ${t.primary};
  font-size: 10px;
  font-weight: 650;
  font-family: ui-monospace, Consolas, monospace;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  transition: border-color 120ms ease, background 120ms ease;
}
.agy-stree-native-pill.is-session-pill {
  border-color: ${t.primary};
}
.agy-stree-native-pill:hover {
  border-color: ${t.primary};
  background: ${t.accent};
}
.agy-stree-overlay {
  position: absolute;
  left: 0;
  right: 0;
  top: var(--agy-stree-bar-h, 36px);
  bottom: 0;
  z-index: 25;
  background: ${t.sidebar};
  overflow-y: auto;
  overflow-x: hidden;
  padding: 6px 8px 18px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-family: var(--agy-font-sans);
  scrollbar-width: thin;
}
.agy-stree-overlay::-webkit-scrollbar { width: 5px; }
.agy-stree-overlay::-webkit-scrollbar-thumb { background: ${t.border}; border-radius: 999px; }
.agy-stree-sec {
  padding: 6px 6px 3px;
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.04em;
  color: ${t.mutedForeground};
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.agy-stree-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 4px 6px;
  border-radius: 8px;
  border: 1px solid transparent;
  color: ${t.foreground};
  font-size: 12px;
  cursor: pointer;
  user-select: none;
  transition: background 110ms ease, border-color 110ms ease;
}
.agy-stree-row:hover {
  background: ${t.accent};
}
.agy-stree-row.active {
  background: ${t.accent};
  border-color: ${t.primary};
}
.agy-stree-row.is-child::before {
  content: '';
  position: absolute;
  left: calc(var(--stree-depth, 1) * 14px - 7px);
  top: 2px;
  bottom: 2px;
  width: 1px;
  background: ${t.border};
  pointer-events: none;
}
.agy-stree-chev {
  width: 16px;
  height: 16px;
  border: none;
  background: transparent;
  color: ${t.mutedForeground};
  padding: 0;
  border-radius: 4px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 130ms ease, color 120ms ease;
}
.agy-stree-chev:hover { color: ${t.foreground}; background: ${t.muted}; }
.agy-stree-chev.collapsed { transform: rotate(-90deg); }
.agy-stree-chev-spacer {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.agy-stree-dot {
  width: 6px;
  height: 6px;
  border-radius: 99px;
  flex-shrink: 0;
}
.agy-stree-dot.running {
  background: #38BDF8;
  box-shadow: 0 0 6px rgba(56, 189, 248, 0.8);
}
.agy-stree-dot.completed {
  background: #34D399;
}
.agy-stree-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 1.35;
}
.agy-stree-row.is-subagent .agy-stree-title {
  font-size: 11.5px;
  color: ${t.mutedForeground};
}
.agy-stree-row.is-subagent:hover .agy-stree-title,
.agy-stree-row.is-subagent.active .agy-stree-title {
  color: ${t.foreground};
}
.agy-stree-row.is-archived-node .agy-stree-title {
  opacity: 0.68;
}
.agy-stree-arch-tag {
  font-size: 9px;
  padding: 0 4px;
  border-radius: 4px;
  border: 1px solid ${t.border};
  color: ${t.mutedForeground};
  background: ${t.muted};
  flex-shrink: 0;
  line-height: 1.4;
}
.agy-stree-row:hover .agy-stree-arch-tag {
  display: none;
}
.agy-stree-cnt {
  font-size: 9.5px;
  font-family: ui-monospace, Consolas, monospace;
  color: ${t.mutedForeground};
  padding: 0 4px;
  border-radius: 4px;
  background: ${t.muted};
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.agy-stree-cnt.has-session-kids {
  color: ${t.primary};
  border: 1px solid ${t.border};
}
.agy-stree-time {
  font-size: 10px;
  color: ${t.mutedForeground};
  opacity: 0.68;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
.agy-stree-row:hover .agy-stree-time {
  display: none;
}
.agy-stree-child-glyph {
  color: ${t.primary};
  font-size: 11px;
  font-weight: 650;
  line-height: 1;
  opacity: 0.88;
}
.agy-stree-subgroup {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 24px;
  padding: 2px 6px;
  border-radius: 6px;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  color: ${t.mutedForeground};
  font-size: 11px;
  cursor: pointer;
  user-select: none;
  transition: background 110ms ease, color 110ms ease;
}
.agy-stree-subgroup:hover {
  background: ${t.accent};
  color: ${t.foreground};
}
.agy-stree-subgroup::before {
  content: '';
  position: absolute;
  left: calc(var(--stree-depth, 1) * 14px - 7px);
  top: 2px;
  bottom: 2px;
  width: 1px;
  background: ${t.border};
  pointer-events: none;
}
.agy-stree-acts {
  display: none;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.agy-stree-row:hover .agy-stree-acts {
  display: inline-flex;
}
.agy-stree-act-btn {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: ${t.mutedForeground};
  border-radius: 5px;
  padding: 0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.agy-stree-act-btn:hover {
  background: ${t.muted};
  color: ${t.foreground};
}
.agy-stree-empty {
  padding: 20px 10px;
  text-align: center;
  font-size: 11.5px;
  color: ${t.mutedForeground};
}
`;
}

/**
 * 返回注入到 Shadow DOM 样式表内的光学动效 + 液位试管 + 划词翻译 UI 样式。
 */
export function getOpticalShadowCss() {
  return `
    /* 1. 地平线光学极光层 + 指针视差聚光（pointer-events:none，绝不阻挡任何点击） */
    .aurora-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
      opacity: 0;
      transition: opacity 380ms ease;
    }
    .aurora-layer.soft { opacity: 0.58; }
    .aurora-layer.immersive { opacity: 1; }
    .aurora-layer.sleeping .aurora-blob { animation-play-state: paused; }

    .aurora-blob {
      position: absolute;
      border-radius: 999px;
      pointer-events: none;
    }
    .aurora-top-left {
      width: 56vw;
      height: 36vh;
      top: -18vh;
      left: 2vw;
      background: radial-gradient(ellipse at center, var(--d-aurora-a) 0%, color-mix(in srgb, var(--d-aurora-a) 35%, transparent) 42%, transparent 72%);
      animation: agyAuroraDriftA 22s ease-in-out infinite alternate;
    }
    .aurora-top-right {
      width: 50vw;
      height: 34vh;
      top: -16vh;
      right: 0;
      background: radial-gradient(ellipse at center, var(--d-aurora-b) 0%, color-mix(in srgb, var(--d-aurora-b) 35%, transparent) 42%, transparent 72%);
      animation: agyAuroraDriftB 26s ease-in-out infinite alternate;
    }
    .aurora-horizon {
      width: 68vw;
      height: 30vh;
      bottom: -16vh;
      left: 16vw;
      background: radial-gradient(ellipse at center, var(--d-aurora-c) 0%, color-mix(in srgb, var(--d-aurora-c) 35%, transparent) 42%, transparent 72%);
      animation: agyAuroraDriftA 30s ease-in-out infinite alternate-reverse;
    }
    .cursor-glow {
      position: fixed;
      width: 340px;
      height: 340px;
      margin-left: -170px;
      margin-top: -170px;
      border-radius: 999px;
      background: radial-gradient(circle, var(--d-spotlight) 0%, transparent 68%);
      pointer-events: none;
      opacity: 0;
      transition: opacity 420ms ease;
      will-change: transform, opacity;
    }
    .cursor-glow.active { opacity: 1; }

    @keyframes agyAuroraDriftA {
      0% { transform: translate3d(0, 0, 0) scale(1); }
      100% { transform: translate3d(3.5vw, 1.5vh, 0) scale(1.08); }
    }
    @keyframes agyAuroraDriftB {
      0% { transform: translate3d(0, 0, 0) scale(1); }
      100% { transform: translate3d(-3vw, 2vh, 0) scale(1.06); }
    }

    /* 2. 点击光学水波涟漪 */
    .ripple-stage {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 2147483635;
    }
    .optical-ripple {
      position: fixed;
      width: 14px;
      height: 14px;
      margin-left: -7px;
      margin-top: -7px;
      border-radius: 999px;
      border: 1.5px solid var(--d-ripple);
      background: radial-gradient(circle, var(--d-ripple) 0%, transparent 66%);
      pointer-events: none;
      animation: agyRippleExpand 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes agyRippleExpand {
      0% { transform: scale(0.4); opacity: 0.78; }
      100% { transform: scale(5.6); opacity: 0; }
    }

    /* 3. 悬浮胶囊行（主题胶囊 + 硼硅玻璃上下文液位试管） */
    .dock-bar {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .vial-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 34px;
      padding: 0 10px 0 7px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-pill-bg);
      color: var(--d-fg);
      backdrop-filter: blur(14px);
      box-shadow: var(--d-shadow);
      cursor: pointer;
      font-size: 11px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      opacity: 0.90;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms ease, opacity 150ms ease;
    }
    .vial-btn:hover { opacity: 1; transform: translateY(-1px); border-color: var(--d-accent); }
    .vial-btn.hidden { display: none; }
    .vial-glass {
      position: relative;
      width: 16px;
      height: 22px;
      border-radius: 5px 5px 8px 8px;
      border: 1.2px solid rgba(255, 255, 255, 0.28);
      background: rgba(128, 128, 128, 0.14);
      overflow: hidden;
      box-shadow: inset 1px 0 2px rgba(255, 255, 255, 0.25);
    }
    .vial-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .vial-mini-level {
      transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
      will-change: transform;
    }
    .holo-liquid-group {
      transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1);
      will-change: transform;
    }
    .vial-wave {
      animation: agyWaveSlide 2.8s linear infinite;
      will-change: transform;
    }
    .vial-wave-back {
      animation: agyWaveSlide 4.2s linear infinite reverse;
      opacity: 0.58;
      will-change: transform;
    }
    .holo-tube .vial-wave,
    .holo-tube .vial-wave-crest {
      animation: agyTubeWaveSlide 3.4s linear infinite;
      will-change: transform;
    }
    .holo-tube .vial-wave-back {
      animation: agyTubeWaveSlide 5.1s linear infinite reverse;
      opacity: 0.56;
      will-change: transform;
    }
    .vial-btn.sleeping .vial-wave,
    .vial-btn.sleeping .vial-wave-back {
      animation-play-state: paused;
    }
    @keyframes agyWaveSlide {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-16px, 0, 0); }
    }
    @keyframes agyTubeWaveSlide {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-34px, 0, 0); }
    }

    /* 上下文全息遥测 + 5h 模型配额池 + 活跃轨迹 双栏玻璃详卡（参考 obsidian-prism 硼硅玻璃视觉） */
    .vial-card {
      width: min(448px, calc(100vw - 28px));
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(155%);
      -webkit-backdrop-filter: blur(26px) saturate(155%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), var(--d-shadow);
      padding: 13px 14px;
      display: none;
      flex-direction: column;
      gap: 10px;
      font-variant-numeric: tabular-nums;
      animation: popIn 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .vial-card.open { display: flex; }

    .holo-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--d-border);
    }
    .holo-tabs {
      display: inline-flex;
      gap: 3px;
      padding: 2px;
      border-radius: 9px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .holo-tab {
      border: none;
      background: transparent;
      color: var(--d-muted);
      font-size: 11px;
      font-weight: 550;
      padding: 4px 9px;
      border-radius: 7px;
      cursor: pointer;
      transition: all 140ms ease;
    }
    .holo-tab:hover { color: var(--d-fg); }
    .holo-tab.active {
      background: var(--d-accent);
      color: var(--d-accent-fg);
      font-weight: 650;
    }

    .holo-body {
      display: grid;
      grid-template-columns: 88px minmax(0, 1fr);
      gap: 12px;
      align-items: stretch;
    }
    .holo-vial-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 6px;
      border-radius: 12px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .holo-vial-head {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 10px;
      color: var(--d-muted);
    }
    .holo-vial-head strong {
      font-size: 11.5px;
      color: var(--d-fg);
    }
    .holo-tube-wrap {
      position: relative;
      display: flex;
      align-items: center;
      gap: 4px;
      height: 152px;
    }
    .holo-tube {
      position: relative;
      width: 34px;
      height: 148px;
      border-radius: 14px 14px 18px 18px;
      border: 1.5px solid var(--d-tube-border, rgba(255, 255, 255, 0.24));
      background: linear-gradient(90deg, rgba(255,255,255,0.12) 0%, rgba(128,128,128,0.06) 45%, rgba(0,0,0,0.10) 100%);
      overflow: hidden;
      box-shadow: inset 2px 0 6px rgba(255, 255, 255, 0.22), inset -2px 0 6px rgba(0, 0, 0, 0.14);
    }
    .holo-tube::after {
      content: '';
      position: absolute;
      top: 8px;
      left: 5px;
      width: 4px;
      bottom: 12px;
      border-radius: 99px;
      background: linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0.06));
      pointer-events: none;
    }
    .holo-ticks {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 118px;
      font-size: 9px;
      color: var(--d-muted);
      font-family: ui-monospace, Consolas, monospace;
      opacity: 0.8;
    }
    .holo-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 9.5px;
      font-weight: 650;
      letter-spacing: 0.08em;
      color: var(--d-muted);
      text-transform: uppercase;
    }
    .holo-status-dot {
      width: 6px;
      height: 6px;
      border-radius: 99px;
      background: #7EE8B8;
      box-shadow: 0 0 8px rgba(126, 232, 184, 0.7);
    }
    .holo-status-dot.idle {
      background: var(--d-muted);
      box-shadow: none;
      opacity: 0.6;
    }

    .holo-main-col {
      display: flex;
      flex-direction: column;
      gap: 9px;
      min-width: 0;
    }
    .holo-box {
      padding: 8px 10px;
      border-radius: 11px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .holo-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11px;
    }
    .holo-badge-verified {
      padding: 1px 6px;
      border-radius: 5px;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: var(--d-verified-fg, #6EE7B7);
      background: var(--d-verified-bg, rgba(16, 185, 129, 0.14));
      border: 1px solid var(--d-verified-border, rgba(52, 211, 153, 0.36));
    }
    .holo-model-line {
      font-size: 11.5px;
      font-weight: 650;
      color: var(--d-fg);
      font-family: ui-monospace, Consolas, monospace;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .holo-kv-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 10.5px;
      color: var(--d-muted);
      font-family: ui-monospace, Consolas, monospace;
    }
    .holo-kv-strip strong {
      color: var(--d-fg);
      font-weight: 650;
    }

    /* 三段上下文光谱条 */
    .spectrum-bar {
      height: 6px;
      border-radius: 999px;
      background: var(--d-hover);
      overflow: hidden;
      display: flex;
      gap: 1.5px;
    }
    .spectrum-seg {
      height: 100%;
      transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 10.5px;
    }
    .breakdown-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .breakdown-l {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--d-muted);
    }
    .breakdown-dot {
      width: 6px;
      height: 6px;
      border-radius: 2px;
      flex-shrink: 0;
    }
    .breakdown-v {
      font-family: ui-monospace, Consolas, monospace;
      font-weight: 600;
      color: var(--d-fg);
    }

    /* 5h / 7d 模型配额池进度条与分段切换 */
    .pool-seg {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px;
      border-radius: 999px;
      background: var(--d-hover);
      border: 1px solid var(--d-border);
    }
    .pool-seg-btn {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--d-muted);
      font-size: 10px;
      font-weight: 600;
      line-height: 1;
      padding: 3px 7px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 140ms ease, color 140ms ease;
    }
    .pool-seg-btn:hover { color: var(--d-fg); }
    .pool-seg-btn.active {
      background: var(--d-surface);
      color: var(--d-fg);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    }
    .pool-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .pool-item {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .pool-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11px;
    }
    .pool-name {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-weight: 600;
      color: var(--d-fg);
    }
    .pool-meta {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 10.5px;
      font-family: ui-monospace, Consolas, monospace;
    }
    .pool-reset { color: var(--d-muted); }
    .pool-track {
      height: 5px;
      border-radius: 999px;
      background: var(--d-hover);
      overflow: hidden;
    }
    .pool-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1);
      box-shadow: 0 0 10px currentColor;
    }
    .pool-weekly-foot {
      margin-top: 2px;
      padding: 6px 8px 5px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: rgba(255, 255, 255, 0.025);
      display: flex;
      flex-direction: column;
      gap: 4px;
      cursor: pointer;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .pool-weekly-foot:hover {
      background: var(--d-hover);
      border-color: rgba(157, 123, 247, 0.35);
    }
    .pool-weekly-hint {
      font-size: 9.5px;
      font-weight: 500;
      color: var(--d-muted);
      margin-left: 2px;
    }
    .pool-track-thin {
      height: 4px;
    }
    .pool-weekly-summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 10.5px;
      color: var(--d-muted);
    }
    .pool-weekly-summary strong {
      color: var(--d-fg);
      font-family: ui-monospace, Consolas, monospace;
    }

    /* 28 天异界远征历与冒险者阶位卡 */
    .heatmap-grid {
      display: grid;
      grid-template-columns: repeat(14, 1fr);
      gap: 4px;
      padding: 6px 0;
    }
    .hm-cell {
      aspect-ratio: 1;
      border-radius: 4px;
      background: var(--d-hover);
      border: 1px solid rgba(255, 255, 255, 0.04);
      cursor: pointer;
      transition: transform 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
    }
    .hm-cell:hover { transform: scale(1.20); border-color: var(--d-accent); }
    .hm-cell.selected {
      transform: scale(1.15);
      border-color: var(--d-fg);
      box-shadow: 0 0 0 1.5px var(--d-accent);
    }
    .hm-cell.l1 { background: rgba(139, 92, 246, 0.28); }
    .hm-cell.l2 { background: rgba(139, 92, 246, 0.50); }
    .hm-cell.l3 { background: rgba(167, 139, 250, 0.74); }
    .hm-cell.l4 { background: #C4B5FD; box-shadow: 0 0 8px rgba(196, 181, 253, 0.55); }
    .hm-day-detail {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 4px 8px;
      border-radius: 8px;
      background: rgba(128, 128, 128, 0.08);
      border: 1px solid var(--d-border);
      font-size: 10.5px;
      color: var(--d-muted);
      font-variant-numeric: tabular-nums;
      margin-bottom: 2px;
    }
    .hm-day-detail strong {
      color: var(--d-fg);
      font-weight: 650;
    }
    .adv-badges-wrap {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding-top: 5px;
      border-top: 1px dashed var(--d-border);
    }
    .adv-badges-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      color: var(--d-muted);
    }
    .adv-badges-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 5px;
    }
    .adv-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 4px 5px;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: rgba(128, 128, 128, 0.06);
      font-size: 10px;
      font-weight: 600;
      color: var(--d-fg);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: transform 140ms ease, border-color 140ms ease;
    }
    .adv-badge.unlocked {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
    }
    .adv-badge.unlocked:hover { transform: translateY(-1px); }
    .adv-badge.locked {
      opacity: 0.42;
      filter: grayscale(0.75);
      color: var(--d-muted);
    }
    .adv-hero-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: 2px;
    }
    .milestone-hero {
      font-size: 15.5px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: var(--d-fg);
      display: inline-flex;
      align-items: baseline;
      gap: 6px;
    }
    .adv-lv {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 13px;
      font-weight: 700;
      color: var(--d-accent);
    }
    .adv-rank-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 7px;
      border-radius: 999px;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      border: 1px solid currentColor;
      background: rgba(255, 255, 255, 0.04);
      flex-shrink: 0;
    }
    .adv-exp-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 4px 0 2px;
    }
    .adv-exp-track {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      background: var(--d-hover);
      overflow: hidden;
    }
    .adv-exp-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1);
      box-shadow: 0 0 8px currentColor;
    }
    .adv-exp-text {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      color: var(--d-muted);
      white-space: nowrap;
    }
    .milestone-sub {
      font-size: 11px;
      color: var(--d-muted);
      line-height: 1.5;
    }

    .holo-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding-top: 7px;
      border-top: 1px solid var(--d-border);
      font-size: 10.5px;
      color: var(--d-muted);
    }
    .holo-foot-actions {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .mini-act-btn {
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-fg);
      border-radius: 7px;
      padding: 3px 7px;
      font-size: 10.5px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      transition: all 130ms ease;
    }
    .mini-act-btn:hover {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
    }

    /* 顶栏右上角常驻胶囊组（命令 / Git / 5h 额度 / 可选顶栏主题切换，动态对齐原生顶栏图标中线并避让右侧按钮） */
    .top-bar-cluster,
    .top-bar-cluster * {
      -webkit-app-region: no-drag;
      app-region: no-drag;
    }
    .top-bar-cluster {
      position: fixed;
      top: 13px;
      right: 206px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      pointer-events: auto;
      z-index: 2147483642;
      white-space: nowrap;
    }
    .top-bar-cluster.is-compact .top-quota-muted {
      display: none;
    }
    .top-bar-cluster.is-tight {
      gap: 4px;
    }
    .top-bar-cluster.is-tight .top-quota-bar {
      display: none;
    }
    .top-bar-cluster.is-tight .top-quick-pill,
    .top-bar-cluster.is-tight .top-quota-pill,
    .top-bar-cluster.is-tight .top-theme-pill {
      padding: 0 7px;
      gap: 4px;
    }
    .top-bar-cluster.is-below-topbar .top-quick-pill,
    .top-bar-cluster.is-below-topbar .top-quota-pill,
    .top-bar-cluster.is-below-topbar .top-theme-pill {
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
    }
    .top-bar-cluster.in-dock {
      position: static !important;
      top: auto !important;
      right: auto !important;
      z-index: auto;
      flex-wrap: nowrap;
      gap: 5px;
      margin-bottom: -3px;
    }
    .top-bar-cluster.in-dock .top-quick-pill,
    .top-bar-cluster.in-dock .top-quota-pill,
    .top-bar-cluster.in-dock .top-theme-pill {
      height: 26px;
      padding: 0 9px;
      box-shadow: var(--d-shadow);
    }
    .top-quota-pill,
    .top-theme-pill {
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-pill-bg);
      color: var(--d-fg);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
      pointer-events: auto;
      -webkit-app-region: no-drag;
      app-region: no-drag;
      cursor: pointer;
      opacity: 0.92;
      transition: opacity 150ms ease, border-color 150ms ease, transform 150ms ease;
    }
    .top-quota-pill:hover,
    .top-theme-pill:hover {
      opacity: 1;
      border-color: var(--d-accent);
      transform: translateY(-0.5px);
    }
    .top-quota-pill.hidden,
    .top-theme-pill.hidden { display: none; }
    .top-theme-pill .dots { gap: 2px; }
    .top-theme-pill .dot { width: 6px; height: 6px; }

    /* 悬浮胶囊停靠模式：贴边半隐（mode-edge，含边缘防抖热区与收起态穿透）与顶栏收纳（mode-topbar） */
    .dock-wrap.mode-edge {
      right: 0 !important;
      padding-right: 18px;
      pointer-events: none;
    }
    .dock-wrap.bottom-left.mode-edge {
      right: auto !important;
      left: 0 !important;
      padding-right: 0;
      padding-left: 18px;
    }
    .dock-wrap.mode-edge.edge-open,
    .dock-wrap.mode-edge.is-open {
      pointer-events: auto;
    }
    .dock-wrap.mode-edge .dock-bar {
      pointer-events: auto;
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease;
      transform: translateX(calc(100% - 28px));
      opacity: 0.42;
    }
    .dock-wrap.mode-edge .top-bar-cluster.in-dock {
      pointer-events: none;
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
      transform: translateX(calc(100% + 24px));
      opacity: 0;
    }
    .dock-wrap.bottom-left.mode-edge .dock-bar {
      transform: translateX(calc(-100% + 28px));
    }
    .dock-wrap.bottom-left.mode-edge .top-bar-cluster.in-dock {
      transform: translateX(calc(-100% - 24px));
    }
    .dock-wrap.mode-edge.edge-open .dock-bar,
    .dock-wrap.mode-edge.is-open .dock-bar,
    .dock-wrap.mode-edge:focus-within .dock-bar,
    .dock-wrap.mode-edge.edge-open .top-bar-cluster.in-dock,
    .dock-wrap.mode-edge.is-open .top-bar-cluster.in-dock,
    .dock-wrap.mode-edge:focus-within .top-bar-cluster.in-dock {
      transform: translateX(0);
      opacity: 1;
      pointer-events: auto;
    }
    .dock-wrap.mode-topbar {
      right: 18px !important;
      top: 48px !important;
      bottom: auto !important;
      left: auto !important;
      align-items: flex-end !important;
      flex-direction: column !important;
      -webkit-app-region: no-drag;
      app-region: no-drag;
    }
    .dock-wrap.mode-topbar .dock-bar {
      display: none;
    }

    /* 长对话右侧迷你节点刻度轨（Prompt Timeline）+ 回到底部微胶囊 */
    .prompt-rail {
      position: fixed;
      right: 22px;
      top: 50%;
      transform: translateY(-50%);
      display: none;
      flex-direction: column;
      align-items: flex-end;
      gap: 5px;
      padding: 8px 4px 8px 10px;
      max-height: 54vh;
      overflow-y: auto;
      scrollbar-width: none;
      pointer-events: auto;
      z-index: 2147483638;
      opacity: 0.34;
      transition: opacity 200ms ease, right 180ms ease;
    }
    .prompt-rail::-webkit-scrollbar { display: none; }
    .prompt-rail.visible { display: flex; }
    .prompt-rail:hover,
    .prompt-rail:focus-within { opacity: 1; }
    .prompt-tick {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      width: 24px;
      height: 10px;
      padding: 0;
      border: none;
      background: transparent;
      cursor: pointer;
    }
    .prompt-tick-bar {
      display: block;
      width: 10px;
      height: 3px;
      border-radius: 999px;
      background: var(--d-muted);
      transition: width 160ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease, box-shadow 160ms ease, height 160ms ease;
    }
    .prompt-tick:hover .prompt-tick-bar,
    .prompt-tick.active .prompt-tick-bar {
      width: 20px;
      height: 4px;
      background: var(--d-accent);
      box-shadow: 0 0 8px var(--d-accent);
    }
    .prompt-tip {
      position: fixed;
      right: 54px;
      max-width: 260px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow: var(--d-shadow);
      font-size: 11.5px;
      line-height: 1.4;
      pointer-events: none;
      opacity: 0;
      visibility: hidden;
      transform: translateX(6px);
      transition: opacity 140ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1), visibility 140ms ease;
      z-index: 2147483643;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .prompt-tip.show {
      opacity: 1;
      visibility: visible;
      transform: translateX(0);
    }
    .prompt-tip-idx {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 700;
      color: var(--d-accent);
      margin-right: 6px;
    }
    .scroll-bottom-btn {
      position: fixed;
      right: 22px;
      bottom: 70px;
      height: 28px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      box-shadow: var(--d-shadow);
      font-size: 11px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      pointer-events: none;
      opacity: 0;
      visibility: hidden;
      transform: translateY(8px);
      transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 140ms ease, visibility 180ms ease;
      z-index: 2147483639;
    }
    .scroll-bottom-btn.show {
      opacity: 0.94;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0);
    }
    .scroll-bottom-btn:hover {
      opacity: 1;
      border-color: var(--d-accent);
      transform: translateY(-1px);
    }
    .top-quota-bar {
      width: 34px;
      height: 4px;
      border-radius: 99px;
      background: var(--d-hover);
      overflow: hidden;
    }
    .top-quota-bar-fill {
      height: 100%;
      border-radius: 99px;
      background: linear-gradient(90deg, #60A5FA, #A78BFA);
      transition: width 280ms ease;
    }
    .top-quota-muted {
      color: var(--d-muted);
      font-weight: 500;
    }

    /* 光学推理强度设置浮卡（复刻 obsidian-prism 粒子极光 / 液态水银推理等级滑条） */
    .effort-card {
      position: fixed;
      width: min(336px, calc(100vw - 28px));
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(160%);
      -webkit-backdrop-filter: blur(26px) saturate(160%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 18px 46px rgba(0, 0, 0, 0.44);
      padding: 13px 14px;
      display: none;
      flex-direction: column;
      gap: 11px;
      pointer-events: auto;
      z-index: 2147483645;
      animation: popIn 170ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .effort-card.open { display: flex; }
    .effort-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .effort-model {
      font-size: 13px;
      font-weight: 700;
      color: var(--d-fg);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .effort-desc {
      font-size: 11px;
      color: var(--d-muted);
      margin-top: 2px;
    }
    .effort-pill-badge {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 650;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-fg);
      white-space: nowrap;
    }
    .effort-slider-box {
      padding: 10px 11px;
      border-radius: 12px;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .effort-slider-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
    }
    .effort-level-name {
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    @keyframes agySparkDrift {
      0% { background-position: 0% 50%, 0 0, 12px 6px; }
      100% { background-position: 200% 50%, 60px 0, -48px 0; }
    }
    .effort-track {
      position: relative;
      height: 24px;
      border-radius: 999px;
      background: var(--d-track-bg, rgba(128, 128, 128, 0.16));
      border: 1px solid var(--d-tube-border, rgba(255, 255, 255, 0.14));
      overflow: hidden;
      cursor: grab;
      touch-action: none;
      box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.22);
      user-select: none;
    }
    .effort-track.dragging {
      cursor: grabbing;
    }
    .effort-fill {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      border-radius: 999px;
      transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1), background 240ms ease, box-shadow 240ms ease;
      pointer-events: none;
    }
    .effort-track.dragging .effort-fill {
      transition: background 150ms ease, box-shadow 150ms ease;
    }
    /* Extra High：高能极光紫星尘粒子条 */
    .effort-track[data-level="extra-high"] .effort-fill {
      background-image:
        radial-gradient(circle at 18% 35%, rgba(255,255,255,0.92) 1.3px, transparent 2px),
        radial-gradient(circle at 52% 68%, rgba(255,255,255,0.85) 1.1px, transparent 1.8px),
        radial-gradient(circle at 78% 32%, rgba(255,255,255,0.90) 1.4px, transparent 2px),
        linear-gradient(90deg, #3B28CC 0%, #7C3AED 45%, #A855F7 82%, #E879F9 100%);
      background-size: 64px 24px, 54px 24px, 72px 24px, 200% 100%;
      animation: agySparkDrift 5.5s linear infinite;
      box-shadow: 0 0 20px rgba(168, 85, 247, 0.65);
    }
    /* High：深海电离青蓝流光条 */
    .effort-track[data-level="high"] .effort-fill {
      background-image:
        radial-gradient(circle at 26% 42%, rgba(255,255,255,0.88) 1.2px, transparent 1.8px),
        radial-gradient(circle at 68% 62%, rgba(255,255,255,0.80) 1.1px, transparent 1.8px),
        linear-gradient(90deg, #1D4ED8 0%, #0EA5E9 55%, #67E8F9 100%);
      background-size: 68px 24px, 56px 24px, 200% 100%;
      animation: agySparkDrift 7s linear infinite;
      box-shadow: 0 0 18px rgba(56, 189, 248, 0.55);
    }
    /* Medium：柔和星雾靛银 */
    .effort-track[data-level="medium"] .effort-fill {
      background: linear-gradient(90deg, #475569 0%, #64748B 50%, #CBD5E1 100%);
      box-shadow: 0 0 12px rgba(148, 163, 184, 0.35);
    }
    /* Low：液态水银金属拉丝玻璃（致敬截图右下角效果） */
    .effort-track[data-level="low"] .effort-fill {
      background: linear-gradient(105deg, #3F4652 0%, #E2E8F0 35%, #717B8A 58%, #FFFFFF 82%, #4B5563 100%);
      background-size: 200% 100%;
      animation: agySparkDrift 8s linear infinite;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.7), 0 0 12px rgba(226,232,240,0.35);
    }
    .effort-knob {
      position: absolute;
      top: 2px;
      width: 20px;
      height: 20px;
      margin-left: -22px;
      border-radius: 999px;
      background: #FFFFFF;
      box-shadow: 0 0 14px rgba(255, 255, 255, 0.92), 0 2px 6px rgba(0, 0, 0, 0.35);
      transition: left 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 140ms ease, box-shadow 140ms ease;
      pointer-events: none;
    }
    .effort-track.dragging .effort-knob {
      transition: transform 120ms ease, box-shadow 120ms ease;
      transform: scale(1.12);
      box-shadow: 0 0 18px rgba(255, 255, 255, 1), 0 2px 10px rgba(0, 0, 0, 0.45);
    }
    .effort-stops {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 5px;
    }
    .effort-stop-btn {
      border: 1px solid var(--d-border);
      background: transparent;
      color: var(--d-muted);
      font-size: 11px;
      font-weight: 550;
      padding: 5px 4px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 140ms ease;
    }
    .effort-stop-btn:hover { color: var(--d-fg); border-color: var(--d-accent); }
    .effort-stop-btn.active {
      background: var(--d-accent-soft);
      border-color: var(--d-accent);
      color: var(--d-fg);
      font-weight: 700;
    }

    @keyframes agyBubbleRise {
      0% { transform: translate3d(0, 0, 0) scale(0.75); opacity: 0; }
      15% { opacity: 0.72; }
      52% { transform: translate3d(-1.3px, -52px, 0) scale(0.95); opacity: 0.62; }
      88% { opacity: 0.45; }
      100% { transform: translate3d(1.2px, -108px, 0) scale(1.08); opacity: 0; }
    }
    .vial-bubble {
      animation: agyBubbleRise 4.0s ease-in-out infinite;
      will-change: transform, opacity;
    }
    .vial-bubble-b {
      animation: agyBubbleRise 5.4s ease-in-out 1.5s infinite;
      will-change: transform, opacity;
    }
    .vial-bubble-c {
      animation: agyBubbleRise 4.7s ease-in-out 2.9s infinite;
      will-change: transform, opacity;
    }

    /* 4. 划词 / 思考块双语对照翻译浮条 */
    .sel-trans-pill {
      position: fixed;
      pointer-events: auto;
      display: none;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--d-accent);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(16px);
      box-shadow: var(--d-shadow);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      z-index: 2147483646;
      animation: popIn 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .sel-trans-pill.open { display: inline-flex; }
    .sel-trans-pill:hover { background: var(--d-accent); color: var(--d-accent-fg); }

    .trans-popover {
      position: fixed;
      pointer-events: auto;
      width: min(440px, calc(100vw - 32px));
      max-height: 52vh;
      overflow: auto;
      border-radius: 14px;
      border: 1px solid var(--d-accent);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(20px);
      box-shadow: var(--d-shadow);
      padding: 12px 14px;
      display: none;
      flex-direction: column;
      gap: 8px;
      z-index: 2147483646;
      animation: popIn 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .trans-popover.open { display: flex; }
    .trans-src {
      font-size: 11.5px;
      color: var(--d-muted);
      line-height: 1.5;
      padding-bottom: 7px;
      border-bottom: 1px solid var(--d-border);
      white-space: pre-wrap;
    }
    .trans-zh {
      font-size: 13px;
      color: var(--d-fg);
      line-height: 1.65;
      white-space: pre-wrap;
    }

    /* 5. v4.0 顶栏快捷入口（命令面板 Alt+K / Git 审查） */
    .top-quick-pill {
      height: 24px;
      padding: 0 9px;
      border-radius: 999px;
      border: 1px solid var(--d-border);
      background: var(--d-pill-bg);
      color: var(--d-fg);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1;
      white-space: nowrap;
      flex-shrink: 0;
      pointer-events: auto;
      -webkit-app-region: no-drag;
      app-region: no-drag;
      cursor: pointer;
      opacity: 0.90;
      transition: opacity 150ms ease, border-color 150ms ease, transform 150ms ease;
    }
    .top-quick-pill:hover {
      opacity: 1;
      border-color: var(--d-accent);
      transform: translateY(-0.5px);
    }
    .top-quick-pill.hidden { display: none; }

    /* 6. F1/F3 全能命令面板（Alt+K · 指令 / 跨会话检索 / Prompt 模板库） */
    .cmdp-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.36);
      pointer-events: auto;
      display: none;
      align-items: flex-start;
      justify-content: center;
      padding: min(13vh, 96px) 14px 18px;
      z-index: 2147483646;
    }
    .cmdp-backdrop.open { display: flex; }
    .cmdp-modal {
      width: min(560px, 92vw);
      max-height: min(74vh, 580px);
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(155%);
      -webkit-backdrop-filter: blur(26px) saturate(155%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 22px 60px rgba(0, 0, 0, 0.44);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .cmdp-modes {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 8px 12px 6px;
      border-bottom: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .cmdp-mode-tabs {
      display: inline-flex;
      gap: 4px;
    }
    .cmdp-mode-tab {
      border: 1px solid transparent;
      background: transparent;
      color: var(--d-muted);
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 7px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: background 130ms ease, color 130ms ease, border-color 130ms ease;
    }
    .cmdp-mode-tab:hover { color: var(--d-fg); background: var(--d-hover); }
    .cmdp-mode-tab.active {
      background: var(--d-accent-soft);
      border-color: var(--d-accent);
      color: var(--d-fg);
    }
    .cmdp-input-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 13px;
      border-bottom: 1px solid var(--d-border);
    }
    .cmdp-input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: var(--d-fg);
      font-size: 13.5px;
      font-family: inherit;
    }
    .cmdp-input::placeholder { color: var(--d-muted); opacity: 0.78; }
    .cmdp-list {
      flex: 1;
      min-height: 120px;
      overflow-y: auto;
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      scrollbar-width: thin;
    }
    .cmdp-list::-webkit-scrollbar { width: 5px; }
    .cmdp-list::-webkit-scrollbar-thumb { background: var(--d-border); border-radius: 999px; }
    .cmdp-sec-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 8px 3px;
      font-size: 10.5px;
      font-weight: 650;
      color: var(--d-muted);
      letter-spacing: 0.03em;
    }
    .cmdp-item {
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      color: var(--d-fg);
      border-radius: 10px;
      padding: 7px 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      text-align: left;
      transition: background 110ms ease, border-color 110ms ease;
    }
    .cmdp-item:hover,
    .cmdp-item.active {
      background: var(--d-accent-soft);
      border-color: var(--d-accent);
    }
    .cmdp-item-l {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
      flex: 1;
    }
    .cmdp-item-ico {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--d-card-bg);
      border: 1px solid var(--d-border);
      color: var(--d-accent);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .cmdp-item-txt {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      flex: 1;
    }
    .cmdp-item-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--d-fg);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cmdp-item-sub {
      font-size: 11px;
      color: var(--d-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cmdp-hit-card {
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      cursor: pointer;
      transition: border-color 110ms ease, background 110ms ease;
    }
    .cmdp-hit-card:hover,
    .cmdp-hit-card.active {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
    }
    .cmdp-hit-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
    }
    .cmdp-hit-meta {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 10px;
      color: var(--d-muted);
      flex-shrink: 0;
    }
    .cmdp-hit-snip {
      font-size: 11.5px;
      line-height: 1.5;
      color: var(--d-muted);
      word-break: break-word;
    }
    .cmdp-mark {
      background: rgba(250, 204, 21, 0.28);
      color: var(--d-fg);
      border-radius: 3px;
      padding: 0 2px;
      font-weight: 650;
    }
    .cmdp-hit-detail {
      margin-top: 4px;
      padding-top: 6px;
      border-top: 1px dashed var(--d-border);
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 11px;
      color: var(--d-fg);
    }
    .cmdp-prompt-form {
      padding: 9px 10px;
      margin: 4px 2px 6px;
      border-radius: 10px;
      border: 1px solid var(--d-accent);
      background: var(--d-card-bg);
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .cmdp-textarea {
      width: 100%;
      min-height: 74px;
      resize: vertical;
      border-radius: 8px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      padding: 7px 9px;
      font-size: 12px;
      line-height: 1.5;
      font-family: inherit;
      outline: none;
    }
    .cmdp-textarea:focus { border-color: var(--d-accent); }
    .cmdp-empty {
      padding: 26px 14px;
      text-align: center;
      font-size: 12px;
      color: var(--d-muted);
    }
    .cmdp-input:focus,
    .cmdp-input:focus-visible,
    .cmdp-textarea:focus,
    .cmdp-textarea:focus-visible {
      outline: none;
    }
    .cmdp-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 12px;
      border-top: 1px solid var(--d-border);
      background: var(--d-card-bg);
      font-size: 10.5px;
      color: var(--d-muted);
    }

    /* 7. F4 /context 占用透视排行榜与压缩建议条 */
    .ctx-top-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      max-height: 236px;
      overflow-y: auto;
      scrollbar-width: thin;
    }
    .ctx-top-item {
      width: 100%;
      border: 1px solid var(--d-border);
      background: rgba(128, 128, 128, 0.05);
      color: var(--d-fg);
      border-radius: 8px;
      padding: 5px 7px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 7px;
      cursor: pointer;
      text-align: left;
      transition: border-color 120ms ease, background 120ms ease;
    }
    .ctx-top-item:hover {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
    }
    .ctx-top-l {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      flex: 1;
    }
    .ctx-turn-tag {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 5px;
      background: var(--d-hover);
      color: var(--d-accent);
      flex-shrink: 0;
    }
    .ctx-top-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }
    .ctx-top-label {
      font-size: 11px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ctx-top-sum {
      font-size: 10px;
      color: var(--d-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ctx-top-r {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      flex-shrink: 0;
    }
    .ctx-compact-banner {
      padding: 7px 9px;
      border-radius: 9px;
      border: 1px solid rgba(245, 158, 11, 0.48);
      background: rgba(245, 158, 11, 0.12);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 10.5px;
      line-height: 1.45;
      color: var(--d-fg);
    }

    /* 8. F5 /export 脱敏导出弹窗 */
    .export-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.40);
      pointer-events: auto;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 2147483646;
    }
    .export-backdrop.open { display: flex; }
    .export-modal {
      width: min(620px, 92vw);
      max-height: min(82vh, 660px);
      border-radius: 16px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(155%);
      -webkit-backdrop-filter: blur(26px) saturate(155%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 22px 60px rgba(0, 0, 0, 0.45);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 170ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .export-head,
    .export-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 14px;
      border-bottom: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .export-foot {
      border-bottom: none;
      border-top: 1px solid var(--d-border);
    }
    .export-controls {
      padding: 10px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      border-bottom: 1px solid var(--d-border);
    }
    .export-preview {
      flex: 1;
      min-height: 180px;
      margin: 0;
      padding: 12px 14px;
      overflow: auto;
      background: rgba(128, 128, 128, 0.05);
      color: var(--d-fg);
      font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
      font-size: 11.5px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
      scrollbar-width: thin;
    }

    /* 9. F6 Git 改动审查与悬空快照右侧抽屉 */
    .git-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.32);
      pointer-events: auto;
      display: none;
      justify-content: flex-end;
      z-index: 2147483645;
    }
    .git-backdrop.open { display: flex; }
    .git-drawer {
      width: min(520px, 92vw);
      height: 100vh;
      border-left: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(155%);
      -webkit-backdrop-filter: blur(26px) saturate(155%);
      box-shadow: -14px 0 46px rgba(0, 0, 0, 0.38);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .git-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 11px 14px;
      border-bottom: 1px solid var(--d-border);
      background: var(--d-card-bg);
    }
    .git-cwd-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border-bottom: 1px solid var(--d-border);
    }
    .git-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding: 10px 14px;
      gap: 9px;
    }
    .git-file-list {
      max-height: 36%;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 4px;
      scrollbar-width: thin;
    }
    .git-file-item {
      width: 100%;
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      color: var(--d-fg);
      border-radius: 8px;
      padding: 6px 9px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      text-align: left;
      font-size: 11.5px;
      transition: border-color 110ms ease, background 110ms ease;
    }
    .git-file-item:hover,
    .git-file-item.active {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
    }
    .git-st-badge {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 5px;
      background: var(--d-hover);
      color: var(--d-accent);
      flex-shrink: 0;
    }
    .git-stat-add { color: #34D399; font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 600; }
    .git-stat-del { color: #F87171; font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 600; }
    .git-diff-box {
      flex: 1;
      min-height: 120px;
      overflow: auto;
      border-radius: 10px;
      border: 1px solid var(--d-border);
      background: rgba(128, 128, 128, 0.06);
      font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
      font-size: 11px;
      line-height: 1.5;
      padding: 6px 0;
      scrollbar-width: thin;
    }
    .git-diff-line {
      display: flex;
      align-items: baseline;
      min-width: max-content;
      width: 100%;
      padding: 0 10px 0 0;
      white-space: pre;
    }
    .git-diff-ln {
      display: inline-block;
      width: 34px;
      padding: 0 5px;
      text-align: right;
      color: var(--d-muted);
      opacity: 0.62;
      user-select: none;
      flex-shrink: 0;
      font-size: 10px;
    }
    .git-diff-ln-r {
      border-right: 1px solid var(--d-border);
      margin-right: 8px;
    }
    .git-diff-code {
      white-space: pre;
    }
    .git-diff-line.add { background: rgba(16, 185, 129, 0.16); color: #34D399; }
    .git-diff-line.del { background: rgba(239, 68, 68, 0.16); color: #F87171; }
    .git-diff-line.hunk { background: rgba(56, 189, 248, 0.14); color: #38BDF8; font-weight: 600; }
    .git-diff-line.meta { color: var(--d-muted); }
    .git-snap-list {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      scrollbar-width: thin;
    }
    .git-snap-card {
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .git-undo-banner {
      padding: 8px 10px;
      border-radius: 10px;
      border: 1px solid rgba(52, 211, 153, 0.45);
      background: rgba(16, 185, 129, 0.12);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11px;
    }
    .quick-act-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }

    /* 10. F8 子会话分屏实时追踪抽屉与父节点选择器（仅顶层抽屉使用 backdrop-filter，滚动子项零 backdrop-filter） */
    .subfeed-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.30);
      pointer-events: auto;
      display: none;
      justify-content: flex-end;
      z-index: 2147483645;
    }
    .subfeed-backdrop.open { display: flex; }
    .subfeed-drawer {
      width: min(540px, 92vw);
      height: 100vh;
      border-left: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(155%);
      -webkit-backdrop-filter: blur(26px) saturate(155%);
      box-shadow: -14px 0 46px rgba(0, 0, 0, 0.38);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .subfeed-list {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      scrollbar-width: thin;
    }
    .subfeed-item {
      border: 1px solid var(--d-border);
      background: var(--d-card-bg);
      border-radius: 10px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .subfeed-item.kind-user {
      border-color: var(--d-accent);
      background: var(--d-accent-soft);
    }
    .subfeed-item.kind-tool {
      border-style: dashed;
    }
    .subfeed-item-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 10.5px;
      font-weight: 650;
      color: var(--d-muted);
    }
    .subfeed-item-body {
      font-size: 12px;
      line-height: 1.55;
      color: var(--d-fg);
      white-space: pre-wrap;
      word-break: break-word;
    }
    .subfeed-item.kind-tool .subfeed-item-body {
      font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
      font-size: 11px;
      color: var(--d-muted);
    }
    .stree-pick-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.38);
      pointer-events: auto;
      display: none;
      align-items: flex-start;
      justify-content: center;
      padding: min(14vh, 100px) 14px 18px;
      z-index: 2147483647;
    }
    .stree-pick-backdrop.open { display: flex; }
    .stree-pick-modal {
      width: min(460px, 92vw);
      max-height: min(68vh, 520px);
      border-radius: 15px;
      border: 1px solid var(--d-border);
      background: var(--d-panel-bg);
      color: var(--d-fg);
      backdrop-filter: blur(26px) saturate(155%);
      -webkit-backdrop-filter: blur(26px) saturate(155%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 22px 56px rgba(0, 0, 0, 0.45);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: popIn 150ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .stree-pick-list {
      flex: 1;
      min-height: 100px;
      overflow-y: auto;
      padding: 6px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      scrollbar-width: thin;
    }
    .stree-pick-item {
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      color: var(--d-fg);
      border-radius: 8px;
      padding: 7px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      text-align: left;
      font-size: 12px;
      transition: background 110ms ease, border-color 110ms ease;
    }
    .stree-pick-item:hover {
      background: var(--d-accent-soft);
      border-color: var(--d-accent);
    }
  `;
}
