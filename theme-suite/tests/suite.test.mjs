import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import {
  THEMES,
  THEME_ORDER,
  buildThemeCss,
  buildNativeWidgetsCss,
  hexToHslChannels,
  hexToRgbChannels,
} from '../src/themes.mjs';
import {
  translateUiString,
  isCodeLikeText,
} from '../src/i18n-dict.mjs';
import { buildRuntimeScript } from '../src/runtime-bundle.mjs';
import {
  listPageTargets,
  injectIntoTarget,
  evalOnTarget,
  isInjectablePageTarget,
  watchBrowserTargets,
} from '../src/cdp-client.mjs';
import {
  parseHotkeySpec,
  DEFAULT_BOSS_KEY,
} from '../src/boss-key.mjs';
import {
  normalizeLocalPath,
  normalizeExternalUrl,
  bundleLocalHtmlForPreview,
  openExplorerInForeground,
  handleNativeBridgeAction,
} from '../src/native-bridge.mjs';
import { buildOpticalPageCss, getOpticalShadowCss } from '../src/optical-module.mjs';
import {
  collectTelemetry,
  cleanScratchCache,
  computeAdventureRank,
  computeAdventureBadges,
  inspectContextBreakdown,
  classifyModelPool,
  isQuotaExhaustedError,
  parseQuotaResetDurationMs,
  extractProtobufStepTimestampMs,
  inspectConversationDbQuotaInterrupt,
} from '../src/telemetry-collector.mjs';
import { createRequire } from 'node:module';
import {
  searchTranscripts,
  handlePromptVaultOp,
  containsPotentialSecret,
} from '../src/search-indexer.mjs';
import {
  redactSensitiveText,
  exportSessionMarkdown,
} from '../src/session-exporter.mjs';
import {
  getGitStatusAndDiff,
  handleGitSnapshot,
} from '../src/git-inspector.mjs';
import {
  getSessionTree,
  updateSessionTree,
  readSubsessionFeed,
} from '../src/session-tree.mjs';
import {
  buildSidebarTreePageCss,
} from '../src/optical-module.mjs';
import { spawnSync } from 'node:child_process';
import {
  compareSemver,
  parseChecksumsText,
  checkForUpdates,
  applyHotUpdate,
} from '../src/updater.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __testDir = path.dirname(fileURLToPath(import.meta.url));

test('八套主题定义完整（含液态玻璃、绯墨撞色、国风水墨与极简纯白）且支持 direct / hsl / rgb 三种 Token 格式生成', () => {
  assert.deepEqual(THEME_ORDER, ['midnight', 'warm-paper', 'warm-obsidian', 'frosted-ceramic', 'storm-glass', 'crimson-ink', 'ink-wash', 'pure-minimal']);
  assert.equal(hexToRgbChannels('#1E1E2E'), '30 30 46');
  assert.match(hexToHslChannels('#1E1E2E'), /^\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%$/);

  for (const id of THEME_ORDER) {
    assert.ok(THEMES[id], `缺少主题 ${id}`);
    const cssDirect = buildThemeCss(id, { font: 'sarasa', radius: 'balanced', scale: '100', tokenFormat: 'direct' });
    assert.match(cssDirect, new RegExp(`data-agy-suite-theme="${id}"`));
    assert.match(cssDirect, /body\[data-agy-theme\]/);
    assert.match(cssDirect, /--shell-canvas:/);
    assert.match(cssDirect, new RegExp(`--foreground:\\s*${THEMES[id].tokens.foreground}`));

    const cssHsl = buildThemeCss(id, { tokenFormat: 'hsl-channels' });
    assert.match(cssHsl, /--foreground:\s*\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%(\s*!important)?;/);

    const cssRgb = buildThemeCss(id, { tokenFormat: 'rgb-channels' });
    assert.match(cssRgb, /--foreground:\s*\d+\s+\d+\s+\d+(\s*!important)?;/);
  }

  const stormCss = buildThemeCss('storm-glass', { optical: 'off' });
  assert.match(stormCss, /backdrop-filter:\s*blur\(18px\)\s*saturate\(155%\)/);
  assert.match(stormCss, /agyGlassSheen/);
  assert.match(stormCss, /\.surface-composer-card:focus-within/);
  assert.match(stormCss, /\[data-testid="title-menu-bar"\]/);
  assert.match(stormCss, /z-index:\s*90\s*!important/);
  assert.match(stormCss, /position:\s*absolute\s*!important/);
  const stormNoComments = stormCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(stormNoComments, /\.surface-opaque[^{]*\{[^}]*position:\s*relative/);
  assert.match(stormNoComments, /\.bg-sidebar\s+\.bg-sidebar:not\(\.border-menu-border\)/);
  assert.match(stormNoComments, /\.agy-overlay\.bg-card/);
  assert.match(stormNoComments, /rgba\(14,\s*22,\s*32,\s*0\.96\)/);
  assert.doesNotMatch(stormCss, /url\("data:image\/jpeg/);

  const crimsonCss = buildThemeCss('crimson-ink');
  assert.match(crimsonCss, /#E60012/);
  assert.match(crimsonCss, /data:image\/svg\+xml/);
  assert.doesNotMatch(crimsonCss, /points%3D%221186%2C144/, '绯墨主题不应再在窗口右上角外缘绘制会被圆角裁切露出黑块的斜切黑带');
  assert.match(crimsonCss, /5px\s+5px\s+0\s+#E60012/);
  assert.match(crimsonCss, /\.absolute\.left-0\.top-0/);
  assert.match(crimsonCss, /:not\(\.agy-user-bubble\)/);

  const inkWashCss = buildThemeCss('ink-wash', { font: 'ink-serif' });
  assert.match(inkWashCss, /data:image\/svg\+xml/);
  assert.match(inkWashCss, /#B82924/);
  assert.match(inkWashCss, /Noto Serif SC/);
  assert.match(inkWashCss, /text-anchor%3D%22middle%22/);
  assert.doesNotMatch(inkWashCss, /writing-mode%3D%22vertical-rl%22/);
  assert.match(inkWashCss, /:not\(\.surface-composer-card\)/);
  assert.match(inkWashCss, /data-agy-suite-theme="ink-wash"/);

  const pureMinimalCss = buildThemeCss('pure-minimal');
  assert.match(pureMinimalCss, /#FFFFFF/);
  assert.match(pureMinimalCss, /#F1F2F4/);
  assert.match(pureMinimalCss, /#D71921/);
  assert.match(pureMinimalCss, /:not\(\.surface-composer-card\)/);
  assert.match(pureMinimalCss, /text-underline-offset:\s*3px/);
  assert.match(pureMinimalCss, /data-agy-suite-theme="pure-minimal"/);

  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'crimson-ink' });
  assert.match(runtimeSrc, /Antigravity 美化汉化套件/);
  assert.match(runtimeSrc, /Digit6:\s*'crimson-ink'/);
  assert.match(runtimeSrc, /Digit7:\s*'ink-wash'/);
  assert.match(runtimeSrc, /Digit8:\s*'pure-minimal'/);
  assert.match(runtimeSrc, /ink-serif/);
  assert.match(runtimeSrc, /coreLayoutCss/);
  assert.match(runtimeSrc, /\[data-testid=\\"title-menu-bar\\"\]/);
  assert.match(runtimeSrc, /agy-inline-telemetry/);
  assert.match(runtimeSrc, /agy-inline-effort/);
  assert.match(runtimeSrc, /agy-composer-ctx-strip/);
  assert.match(runtimeSrc, /top-quota-pill/);
  assert.match(runtimeSrc, /read-telemetry/);
  assert.match(runtimeSrc, /onEffortTrackPointerDown/);
  assert.match(runtimeSrc, /onEffortTrackPointerMove/);
  assert.match(runtimeSrc, /onEffortTrackPointerUp/);
  assert.match(runtimeSrc, /effortInternalEscape/);
  assert.match(runtimeSrc, /异界远征历/);
  assert.match(runtimeSrc, /冒险日志/);
  assert.match(runtimeSrc, /契约伙伴/);
  assert.doesNotMatch(runtimeSrc, /相当于写下/);
  assert.match(runtimeSrc, /translateTextNode/);
  assert.match(runtimeSrc, /FILTER_REJECT/);
  assert.match(runtimeSrc, /overflowI18nRoots/);
  assert.match(runtimeSrc, /attributeFilter:/);
  assert.match(runtimeSrc, /compactedPending/);
  assert.match(runtimeSrc, /agy-ctx-compacted-badge/);
  assert.match(runtimeSrc, /switchThemeWithTransition/);
  assert.match(runtimeSrc, /startViewTransition/);
  assert.match(runtimeSrc, /syncPromptTimeline/);
  assert.match(runtimeSrc, /triggerQuickCompact/);
  assert.match(runtimeSrc, /findSlashCompactOption/);
  assert.match(runtimeSrc, /agy-code-fold-bottom/);
  assert.match(runtimeSrc, /top-bar-cluster/);
  assert.match(runtimeSrc, /adv-badges-grid/);
  assert.match(runtimeSrc, /agy-hm-detail/);
  assert.match(runtimeSrc, /panel-tabs/);
  assert.match(runtimeSrc, /acc-body-wrap/);
  assert.match(runtimeSrc, /grid-template-rows:\s*0fr/);
  assert.match(runtimeSrc, /UI_ICONS/);
  assert.match(runtimeSrc, /class="chip-ico"/);
  assert.match(runtimeSrc, /toggle-boss-key/);
  assert.match(runtimeSrc, /boss-hide-now/);
  assert.match(runtimeSrc, /syncReadingLayout/);
  assert.match(runtimeSrc, /data-agy-chat-col/);
  assert.match(runtimeSrc, /data-typo-range/);
  assert.match(runtimeSrc, /contentOffset/);
  assert.match(runtimeSrc, /data-custom-font/);
  assert.match(stormCss, /--agy-col-pad-r/);
  assert.match(stormCss, /--agy-wrap-base-pad/);
  assert.match(stormCss, /--agy-para-gap/);
  assert.match(stormCss, /@container input-footer \(max-width:\s*680px\)/);
  assert.match(stormCss, /@container input-footer \(max-width:\s*450px\)/);
  assert.match(stormCss, /@container agy-ctx-strip \(max-width:\s*470px\)/);
  assert.match(runtimeSrc, /agy-ef-prefix/);
  assert.match(runtimeSrc, /agy-tel-sep2/);
  assert.match(runtimeSrc, /agy-ctx-tokens/);
  assert.doesNotMatch(runtimeSrc, /document\.body\.innerText/);
  assert.match(runtimeSrc, /IDLE_SLEEP_MS/);
  assert.match(runtimeSrc, /wakeOpticalBriefly/);
  assert.doesNotMatch(getOpticalShadowCss(), /filter:\s*blur\(72px\)/);
  assert.doesNotMatch(runtimeSrc, /🎨|🧲|🧪|🛠|📂|🧹/);
  assert.match(stormCss, /agy-ctx-compacted-badge/);
  assert.match(stormCss, /agy-ctx-compact-btn/);
  assert.match(stormCss, /view-transition-new\(root\)/);
  assert.match(stormCss, /agy-code-fold-bottom/);
  assert.match(stormCss, /agy-jump-highlight/);
  assert.match(getOpticalShadowCss(), /\.effort-track\.dragging/);
  assert.match(getOpticalShadowCss(), /\.prompt-rail/);
  assert.match(getOpticalShadowCss(), /\.scroll-bottom-btn/);
  assert.match(getOpticalShadowCss(), /\.mode-edge/);
  assert.match(getOpticalShadowCss(), /-webkit-app-region:\s*no-drag/);
  assert.match(getOpticalShadowCss(), /\.adv-badge\.unlocked/);

  assert.equal(buildThemeCss('native'), '');
});

test('中文 UI 翻译准确匹配且严格保护代码、路径、URL 与标识符', () => {
  assert.equal(translateUiString('New Conversation'), '新建对话');
  assert.equal(translateUiString('  Settings  '), '  系统设置  ');
  assert.equal(translateUiString('scheduled tasks'), '定时任务');
  assert.equal(translateUiString('3 files changed'), '已变更 3 个文件');
  assert.equal(translateUiString('12 minutes ago'), '12 分钟前');
  assert.equal(translateUiString('2m ago'), '2 分钟前');
  assert.equal(translateUiString('View'), '视图');
  assert.equal(translateUiString('Window'), '窗口');
  assert.equal(translateUiString('Create Project'), '新建项目');
  assert.equal(translateUiString('Command Palette'), '命令面板');
  assert.equal(translateUiString('Version 2.36.0'), '版本 2.36.0');
  assert.equal(
    translateUiString('Ask anything, @ to mention, / for actions'),
    '输入任意内容，@ 引用上下文，/ 调用指令',
  );
  assert.equal(translateUiString('Worked for 10m'), '已耗时 10 分钟');
  assert.equal(translateUiString('4/4 steps'), '4/4 步骤');
  assert.equal(translateUiString('Load older messages'), '加载更早消息');
  assert.equal(translateUiString('Explored 5 files'), '已查阅 5 个文件');
  assert.equal(translateUiString('Show thinking'), '展开思考过程');
  assert.equal(translateUiString('Compact'), '压缩');
  assert.equal(translateUiString('Plan'), '订阅方案');
  assert.equal(translateUiString('Models & Usage'), '模型与用量');
  assert.equal(translateUiString('56% left'), '剩余 56%');
  assert.equal(translateUiString('Resets in 6d 1h'), '重置倒计时：6 天 1 小时');
  assert.equal(
    translateUiString('You have used some of your 5-hour limit, it will fully refresh in 2 hours, 24 minutes.'),
    '已消耗部分 5 小时额度，将在 2 小时 24 分钟 后完全刷新。',
  );
  assert.equal(
    translateUiString('Attach a screenshot (optional)'),
    '附加截图（可选）',
  );
  assert.equal(translateUiString('Learn more.'), '了解更多。');

  // 严格保护代码类字符串不误翻
  const protectedSamples = [
    'C:\\Users\\DemoUser\\project\\index.ts',
    '/usr/local/bin/node',
    'https://antigravity.google/docs',
    'authMiddleware',
    'snake_case_name',
    'tokens.css',
    'const x = 1;',
  ];
  for (const sample of protectedSamples) {
    assert.equal(isCodeLikeText(sample), true, `应识别为代码/路径: ${sample}`);
    assert.equal(translateUiString(sample), null, `不应翻译: ${sample}`);
  }
});

test('本地桥接：file:/// URI 解析与 HTML 相对脚本自动内联预览', () => {
  const winPath = normalizeLocalPath('file:///c%3A/Demo/AntigravityThemeSuite/preview.html#L10');
  assert.equal(winPath.toLowerCase(), 'c:\\demo\\antigravitythemesuite\\preview.html');

  const previewPath = path.resolve(__testDir, '..', 'preview.html');
  const bundled = bundleLocalHtmlForPreview(previewPath);
  assert.equal(bundled.ok, true);
  assert.equal(bundled.name, 'preview.html');
  assert.match(bundled.html, /data-inlined-from="runtime\.js"/);
  assert.ok(bundled.rawSource.includes('./dist/runtime.js'));
  assert.equal(typeof openExplorerInForeground, 'function');
});

test('光学动效子引擎：三档位 CSS、阴影极光与代码块折叠规则生成正确', () => {
  assert.equal(buildOpticalPageCss(THEMES.midnight, 'off'), '');
  const softCss = buildOpticalPageCss(THEMES.midnight, 'soft');
  const immCss = buildOpticalPageCss(THEMES.midnight, 'immersive');
  assert.match(softCss, /agy-code-fold-btn/);
  assert.match(immCss, /agyPrismBreath/);
  assert.match(getOpticalShadowCss(), /aurora-layer/);
  assert.match(getOpticalShadowCss(), /vial-wave/);
  assert.match(getOpticalShadowCss(), /optical-ripple/);
});

test('生成的浏览器自包含运行时脚本语法合法', () => {
  const script = buildRuntimeScript({
    defaultTheme: 'warm-obsidian',
    defaultLangZh: true,
    defaultFont: 'wenkai',
    defaultRadius: 'soft',
    defaultScale: '105',
  });
  assert.ok(script.length > 5000);
  assert.match(script, /createSilkWavesEngine/);
  assert.match(script, /#version 300 es/);
  assert.match(script, /function isReadingLayoutBound\(/);
  assert.match(script, /\[data-testid="autoscroll-viewport"\] > div\.mx-auto\.w-full/);
  // 用 Function 构造器静态验证 JS 语法无误
  assert.doesNotThrow(() => new Function(script));
});

/**
 * 极简 RFC 6455 Mock CDP 服务端，用于在不触碰真实客户端的前提下端到端验证 CDP 协议通信。
 */
function encodeWsTextFrame(str) {
  const payload = Buffer.from(str, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function decodeWsClientFrames(buf) {
  const messages = [];
  let offset = 0;
  while (offset + 2 <= buf.length) {
    const second = buf[offset + 1];
    const masked = (second & 0x80) !== 0;
    let payloadLen = second & 0x7f;
    let cursor = offset + 2;
    if (payloadLen === 126) {
      if (cursor + 2 > buf.length) break;
      payloadLen = buf.readUInt16BE(cursor);
      cursor += 2;
    } else if (payloadLen === 127) {
      if (cursor + 8 > buf.length) break;
      payloadLen = Number(buf.readBigUInt64BE(cursor));
      cursor += 8;
    }
    const maskLen = masked ? 4 : 0;
    if (cursor + maskLen + payloadLen > buf.length) break;
    const mask = masked ? buf.subarray(cursor, cursor + 4) : null;
    cursor += maskLen;
    const data = Buffer.from(buf.subarray(cursor, cursor + payloadLen));
    if (mask) {
      for (let i = 0; i < data.length; i++) data[i] ^= mask[i % 4];
    }
    const opcode = buf[offset] & 0x0f;
    if (opcode === 0x1) messages.push(data.toString('utf8'));
    offset = cursor + payloadLen;
  }
  return { messages, remaining: buf.subarray(offset) };
}

test('本地全息遥测采集器：真实解析缓存命中、上下文三段光谱、5h 配额池与安全清理 scratch', () => {
  const tmpBrain = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-telemetry-test-'));
  try {
    const convId = 'conv-12345678-test';
    const oldConvId = 'conv-87654321-prevday';
    const logsDir = path.join(tmpBrain, convId, '.system_generated', 'logs');
    const oldLogsDir = path.join(tmpBrain, oldConvId, '.system_generated', 'logs');
    const scratchDir = path.join(tmpBrain, convId, 'scratch');
    fs.mkdirSync(logsDir, { recursive: true });
    fs.mkdirSync(oldLogsDir, { recursive: true });
    fs.mkdirSync(scratchDir, { recursive: true });

    const now = Date.now();
    const t0Old = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(); // 2 天前跨会话记录：仅计入 7d 周池，不计入 5h 池
    const t1 = new Date(now - 60_000).toISOString();
    const t2 = new Date(now - 52_000).toISOString();
    const t3 = new Date(now - 40_000).toISOString();
    fs.writeFileSync(
      path.join(oldLogsDir, 'transcript.jsonl'),
      JSON.stringify({ step_index: 0, type: 'PLANNER_RESPONSE', created_at: t0Old, model: 'claude-4-sonnet', input_tokens: 40000, cache_read_tokens: 100000, output_tokens: 4000, content: '前日记录' }) + '\n',
      'utf8',
    );
    const lines = [
      JSON.stringify({ step_index: 0, type: 'USER_INPUT', created_at: t1, content: '请帮我分析项目架构' }),
      JSON.stringify({ step_index: 1, type: 'PLANNER_RESPONSE', created_at: t2, model: 'gemini-4-neon-xhigh', input_tokens: 18000, cache_read_tokens: 0, output_tokens: 600, content: '开始分析' }),
      JSON.stringify({ step_index: 2, type: 'GENERIC', created_at: t2, content: 'x'.repeat(8000) }),
      JSON.stringify({ step_index: 3, type: 'PLANNER_RESPONSE', created_at: t3, model: 'gemini-4-neon-xhigh', input_tokens: 10000, cache_read_tokens: 90000, output_tokens: 800, content: '分析完成' }),
    ];
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), lines.join('\n'), 'utf8');
    fs.writeFileSync(path.join(scratchDir, 'temp.mjs'), 'console.log(1);', 'utf8');

    const snap = collectTelemetry({ conversationId: convId, brainDir: tmpBrain, nowMs: now });
    assert.equal(snap.ok, true);
    assert.equal(snap.source, 'transcript');
    assert.equal(snap.current.model, 'gemini-4-neon-xhigh');
    assert.equal(snap.current.contextTokens, 100800);
    assert.equal(snap.current.latestCacheHitPct, 90);
    assert.equal(
      snap.current.breakdown.system + snap.current.breakdown.conversation + snap.current.breakdown.tools,
      snap.current.contextTokens,
    );
    const proPool = snap.pools.find((p) => p.id === 'geminiPro');
    const claudePool = snap.pools.find((p) => p.id === 'claude');
    assert.ok(proPool && proPool.calls5h === 2 && proPool.remainingPct < 100 && proPool.calls7d === 2 && proPool.remainingPct7d < 100);
    assert.ok(claudePool && claudePool.calls5h === 0 && claudePool.remainingPct === 100 && claudePool.calls7d === 1 && claudePool.remainingPct7d < 100);
    assert.match(claudePool.resetText7d, /^\d+d/);
    assert.ok(snap.weekly && snap.weekly.calls7d === 3 && snap.weekly.remainingPct < 100);
    assert.match(snap.weekly.resetText, /^\d+d/);
    assert.equal(snap.storage.scratchFiles, 1);
    assert.ok(snap.trajectory.adventure && snap.trajectory.adventure.level >= 1);
    assert.equal(computeAdventureRank(0).rank, 'F');
    assert.equal(computeAdventureRank(5_000_000).rank, 'C');
    assert.equal(computeAdventureRank(120_000_000).rank, 'SSS');
    assert.equal(snap.current.compactedPending, false);
    assert.ok(Array.isArray(snap.trajectory.badges) && snap.trajectory.badges.length === 6);
    assert.ok(snap.trajectory.heatmap.some((d) => d.tokens > 0));
    const testBadges = computeAdventureBadges({
      overallCacheHitPct: 92,
      streakDays: 4,
      totalCompacts: 2,
      lateNightSteps: 6,
      sessions: 12,
      totalNewTokens: 2_000_000,
    });
    assert.equal(testBadges.every((b) => b.unlocked), true);

    // 追加真实 /compact CHECKPOINT 事件：尚未发起下一轮请求前应即时标记已压缩并大幅回落预估上下文
    const t4 = new Date(now - 20_000).toISOString();
    const compactLine = JSON.stringify({
      step_index: 4,
      source: 'SYSTEM',
      type: 'CHECKPOINT',
      status: 'DONE',
      created_at: t4,
      input_tokens: 2100,
      cache_read_tokens: 415100,
      output_tokens: 4200,
      content: '# Resuming from a compaction\nSummary...',
    });
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), [...lines, compactLine].join('\n'), 'utf8');
    const snapCompact = collectTelemetry({ conversationId: convId, brainDir: tmpBrain, nowMs: now });
    assert.equal(snapCompact.current.compactedPending, true);
    assert.equal(snapCompact.current.compactCount, 1);
    assert.equal(snapCompact.current.compactedFromTokens, 417200);
    assert.equal(snapCompact.current.contextTokens, 18000 + 4200);
    assert.equal(
      snapCompact.current.breakdown.system + snapCompact.current.breakdown.conversation + snapCompact.current.breakdown.tools,
      snapCompact.current.contextTokens,
    );

    // 下一轮真实 PLANNER_RESPONSE 到来后，应自动解除 compactedPending 并切回精确值
    const t5 = new Date(now - 5_000).toISOString();
    const afterCompactLine = JSON.stringify({
      step_index: 5,
      type: 'PLANNER_RESPONSE',
      created_at: t5,
      model: 'gemini-4-neon-xhigh',
      input_tokens: 18500,
      cache_read_tokens: 15000,
      output_tokens: 500,
      content: '继续执行',
    });
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), [...lines, compactLine, afterCompactLine].join('\n'), 'utf8');
    const snapAfter = collectTelemetry({ conversationId: convId, brainDir: tmpBrain, nowMs: now });
    assert.equal(snapAfter.current.compactedPending, false);
    assert.equal(snapAfter.current.contextTokens, 34000);

    const cleaned = cleanScratchCache({ brainDir: tmpBrain });
    assert.equal(cleaned.ok, true);
    assert.equal(cleaned.removedFiles, 1);
    assert.equal(fs.existsSync(path.join(logsDir, 'transcript.jsonl')), true, '不得删除真实对话日志');
  } finally {
    fs.rmSync(tmpBrain, { recursive: true, force: true });
  }
});

test('GitHub Releases 热更新引擎：版本比对、SHA256 篡改拦截、文件覆盖与用户配置保留', async () => {
  assert.equal(compareSemver('3.6.0', '3.5.0'), 1);
  assert.equal(compareSemver('v3.6.0', '3.6.0'), 0);
  assert.equal(compareSemver('3.5.9', '3.6.0'), -1);

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-updater-test-'));
  try {
    const suiteDir = path.join(tmpRoot, 'suite');
    const pluginDir = path.join(tmpRoot, 'plugin');
    fs.mkdirSync(path.join(suiteDir, 'src'), { recursive: true });
    fs.mkdirSync(pluginDir, { recursive: true });

    fs.writeFileSync(path.join(suiteDir, 'package.json'), JSON.stringify({ version: '3.5.0' }), 'utf8');
    fs.writeFileSync(path.join(suiteDir, 'src', 'marker.txt'), 'old-code', 'utf8');
    fs.writeFileSync(
      path.join(suiteDir, 'config.json'),
      JSON.stringify({ defaultTheme: 'crimson-ink', cdpPort: 9333 }),
      'utf8',
    );
    fs.writeFileSync(path.join(pluginDir, 'README.md'), 'old-plugin', 'utf8');

    const fakeZipBytes = Buffer.from('FAKE_ZIP_CONTENT_V360');
    const validSha = crypto.createHash('sha256').update(fakeZipBytes).digest('hex').toUpperCase();
    assert.equal(parseChecksumsText(`${validSha}  Antigravity-CN-Theme-Suite-v3.6.0.zip`, 'Antigravity-CN-Theme-Suite-v3.6.0.zip'), validSha);

    const makeMockFetch = (manifestSha) => async (url) => {
      if (String(url).includes('/releases/latest')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            tag_name: 'v3.6.0',
            html_url: 'https://github.com/Shikasar7/antigravity-cn-theme-suite/releases/tag/v3.6.0',
            body: '热更新测试发布',
            assets: [
              { name: 'Antigravity-CN-Theme-Suite-v3.6.0.zip', browser_download_url: 'https://mock/update.zip' },
              { name: 'manifest.json', browser_download_url: 'https://mock/manifest.json' },
            ],
          }),
        };
      }
      if (String(url).includes('manifest.json')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ version: '3.6.0', sha256: manifestSha, assetName: 'Antigravity-CN-Theme-Suite-v3.6.0.zip' }),
        };
      }
      return { ok: true, status: 200, arrayBuffer: async () => fakeZipBytes };
    };

    const mockExtract = async (_zip, destDir) => {
      const pSuite = path.join(destDir, 'Antigravity-CN-Theme-Suite-v3.6.0', 'payload', 'theme-suite');
      const pPlugin = path.join(destDir, 'Antigravity-CN-Theme-Suite-v3.6.0', 'payload', 'plugin', 'zh-cn-experience');
      fs.mkdirSync(path.join(pSuite, 'src'), { recursive: true });
      fs.mkdirSync(pPlugin, { recursive: true });
      fs.writeFileSync(path.join(pSuite, 'package.json'), JSON.stringify({ version: '3.6.0' }), 'utf8');
      fs.writeFileSync(path.join(pSuite, 'src', 'marker.txt'), 'new-code-3.6.0', 'utf8');
      fs.writeFileSync(path.join(pSuite, 'config.json'), JSON.stringify({ defaultTheme: 'midnight', autoUpdate: true }), 'utf8');
      fs.writeFileSync(path.join(pPlugin, 'README.md'), 'new-plugin-3.6.0', 'utf8');
    };

    // 1. 篡改 SHA256 时必须拦截并保持旧文件完好
    const badRes = await applyHotUpdate({
      suiteRoot: suiteDir,
      pluginTargetDir: pluginDir,
      fetchImpl: makeMockFetch('0'.repeat(64)),
      extractZipImpl: mockExtract,
    });
    assert.equal(badRes.ok, false);
    assert.match(badRes.error, /SHA256 校验失败/);
    assert.equal(fs.readFileSync(path.join(suiteDir, 'src', 'marker.txt'), 'utf8'), 'old-code');

    // 2. 合法 SHA256 时成功热更新并保留用户个性化 config.json
    const check = await checkForUpdates({ suiteRoot: suiteDir, fetchImpl: makeMockFetch(validSha) });
    assert.equal(check.ok, true);
    assert.equal(check.hasUpdate, true);
    assert.equal(check.latestVersion, '3.6.0');

    const okRes = await applyHotUpdate({
      suiteRoot: suiteDir,
      pluginTargetDir: pluginDir,
      fetchImpl: makeMockFetch(validSha),
      extractZipImpl: mockExtract,
      releaseInfo: check,
    });
    assert.equal(okRes.ok, true);
    assert.equal(okRes.updated, true);
    assert.equal(okRes.toVersion, '3.6.0');
    assert.equal(okRes.pluginUpdated, true);
    assert.equal(fs.readFileSync(path.join(suiteDir, 'src', 'marker.txt'), 'utf8'), 'new-code-3.6.0');
    assert.equal(fs.readFileSync(path.join(pluginDir, 'README.md'), 'utf8'), 'new-plugin-3.6.0');
    const mergedCfg = JSON.parse(fs.readFileSync(path.join(suiteDir, 'config.json'), 'utf8'));
    assert.equal(mergedCfg.defaultTheme, 'crimson-ink', '必须保留用户自定义主题');
    assert.equal(mergedCfg.cdpPort, 9333, '必须保留用户自定义端口');
    assert.equal(mergedCfg.autoUpdate, true, '必须合并新版默认配置字段');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('CDP 客户端端到端测试：发现目标、注入脚本与执行远程控制表达式', async () => {
  const receivedMethods = [];
  let port = 0;

  const sockets = new Set();
  const server = http.createServer((req, res) => {
    if (req.url === '/json/list') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify([
        {
          id: 'target-app',
          type: 'page',
          title: 'Antigravity Mock Window',
          url: 'file:///app/index.html',
          webSocketDebuggerUrl: `ws://127.0.0.1:${port}/devtools/page/target-app`,
        },
        {
          id: 'target-devtools',
          type: 'page',
          title: 'DevTools',
          url: 'devtools://devtools/bundled/inspector.html',
          webSocketDebuggerUrl: `ws://127.0.0.1:${port}/devtools/page/target-devtools`,
        },
      ]));
      return;
    }
    res.writeHead(404, { Connection: 'close' });
    res.end();
  });

  server.on('upgrade', (req, socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    const key = req.headers['sec-websocket-key'];
    const accept = crypto
      .createHash('sha1')
      .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );

    let carry = Buffer.alloc(0);
    socket.on('data', (chunk) => {
      carry = Buffer.concat([carry, chunk]);
      const parsed = decodeWsClientFrames(carry);
      carry = parsed.remaining;
      for (const raw of parsed.messages) {
        const msg = JSON.parse(raw);
        receivedMethods.push(msg.method);
        let result = {};
        if (msg.method === 'Runtime.evaluate') {
          result = { result: { type: 'object', value: { ok: true, theme: 'warm-paper', tokenFormat: 'direct' } } };
        }
        socket.write(encodeWsTextFrame(JSON.stringify({ id: msg.id, result })));
      }
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = server.address().port;

  try {
    const targets = await listPageTargets({ host: '127.0.0.1', port });
    assert.equal(targets.length, 1);
    assert.equal(targets[0].id, 'target-app');

    const injectRes = await injectIntoTarget(targets[0], buildRuntimeScript());
    assert.equal(injectRes.ok, true);
    assert.equal(injectRes.theme, 'warm-paper');
    assert.ok(receivedMethods.includes('Page.addScriptToEvaluateOnNewDocument'));
    assert.ok(receivedMethods.includes('Runtime.evaluate'));

    const evalRes = await evalOnTarget(targets[0], 'window.__AGY_THEME_SUITE__.getState()');
    assert.equal(evalRes.ok, true);
  } finally {
    for (const s of sockets) s.destroy();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('全局瞬隐热键解析与 CDP 浏览器级 Target.setDiscoverTargets 毫秒级事件推送', async () => {
  const def = parseHotkeySpec(DEFAULT_BOSS_KEY);
  assert.equal(def.ok, true);
  assert.equal(def.normalized, 'Alt+Shift+H');
  assert.equal(def.display, 'Alt+⇧+H');
  assert.equal(def.vk, 'H'.charCodeAt(0));
  assert.equal(def.mods, 0x0001 | 0x0004 | 0x4000);

  const fKey = parseHotkeySpec('Ctrl+Alt+F9');
  assert.equal(fKey.ok, true);
  assert.equal(fKey.vk, 0x70 + 8);
  assert.equal(parseHotkeySpec('H').ok, false);
  assert.equal(parseHotkeySpec('Alt+UnknownKey').ok, false);

  assert.equal(isInjectablePageTarget({ type: 'page', url: 'https://127.0.0.1:52114/c/123' }), true);
  assert.equal(isInjectablePageTarget({ type: 'page', url: 'about:blank' }), false);
  assert.equal(isInjectablePageTarget({ type: 'page', url: 'data:text/html,hi' }), false);
  assert.equal(isInjectablePageTarget({ type: 'page', url: 'https://github.com/test' }), false);
  assert.equal(isInjectablePageTarget({ type: 'iframe', url: 'https://127.0.0.1:52114/' }), false);

  let port = 0;
  const sockets = new Set();
  const readyTargets = [];
  const destroyedIds = [];

  const server = http.createServer((req, res) => {
    if (req.url === '/json/version') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify({
        Browser: 'Chrome/Mock',
        webSocketDebuggerUrl: `ws://127.0.0.1:${port}/devtools/browser/mock-1`,
      }));
      return;
    }
    res.writeHead(404, { Connection: 'close' });
    res.end();
  });

  server.on('upgrade', (req, socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    const key = req.headers['sec-websocket-key'];
    const accept = crypto
      .createHash('sha1')
      .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );

    let carry = Buffer.alloc(0);
    socket.on('data', (chunk) => {
      carry = Buffer.concat([carry, chunk]);
      const parsed = decodeWsClientFrames(carry);
      carry = parsed.remaining;
      for (const raw of parsed.messages) {
        const msg = JSON.parse(raw);
        socket.write(encodeWsTextFrame(JSON.stringify({ id: msg.id, result: {} })));
        if (msg.method === 'Target.setDiscoverTargets') {
          // 模拟新建窗口：先发 about:blank（应忽略），再通过 targetInfoChanged 跳转到本地 Hub（应触发）
          socket.write(encodeWsTextFrame(JSON.stringify({
            method: 'Target.targetCreated',
            params: { targetInfo: { targetId: 'win-new-1', type: 'page', title: '', url: 'about:blank' } },
          })));
          socket.write(encodeWsTextFrame(JSON.stringify({
            method: 'Target.targetInfoChanged',
            params: { targetInfo: { targetId: 'win-new-1', type: 'page', title: 'Antigravity', url: 'https://127.0.0.1:52114/#t=abc' } },
          })));
          socket.write(encodeWsTextFrame(JSON.stringify({
            method: 'Target.targetDestroyed',
            params: { targetId: 'win-new-1' },
          })));
        }
      }
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = server.address().port;

  try {
    const watcher = await watchBrowserTargets({
      host: '127.0.0.1',
      port,
      onTargetReady: (t) => readyTargets.push(t),
      onTargetDestroyed: (id) => destroyedIds.push(id),
    });
    assert.ok(watcher, '应成功建立浏览器级事件监听');
    await new Promise((r) => setTimeout(r, 80));
    watcher.close();

    assert.equal(readyTargets.length, 1);
    assert.equal(readyTargets[0].id, 'win-new-1');
    assert.equal(readyTargets[0].webSocketDebuggerUrl, `ws://127.0.0.1:${port}/devtools/page/win-new-1`);
    assert.deepEqual(destroyedIds, ['win-new-1']);
  } finally {
    for (const s of sockets) s.destroy();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('F3 跨会话增量全文检索与 Prompt 模板/历史库（含密钥拦截与增量更新）', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-search-test-'));
  try {
    const brainDir = path.join(tmpRoot, 'brain');
    const cachePath = path.join(tmpRoot, 'cache', 'search-index.json');
    const vaultPath = path.join(tmpRoot, 'prompt-vault.json');

    const convA = 'conv-alpha-0001';
    const convB = 'conv-beta-0002';
    const logsA = path.join(brainDir, convA, '.system_generated', 'logs');
    const logsB = path.join(brainDir, convB, '.system_generated', 'logs');
    fs.mkdirSync(logsA, { recursive: true });
    fs.mkdirSync(logsB, { recursive: true });

    const now = Date.now();
    const linesA = [
      JSON.stringify({ type: 'SYSTEM_MESSAGE', created_at: new Date(now - 60000).toISOString(), content: 'Active Workspaces:\n- C:\\Projects\\AlphaWorkspace' }),
      JSON.stringify({ type: 'USER_INPUT', created_at: new Date(now - 50000).toISOString(), content: '请帮我排查 ShadowDOM 样式隔离问题' }),
      JSON.stringify({ type: 'GENERIC', created_at: new Date(now - 45000).toISOString(), content: 'RAW_STDOUT_NOISE_ONLY_IN_GENERIC ' + 'z'.repeat(2000) }),
      JSON.stringify({
        type: 'PLANNER_RESPONSE',
        created_at: new Date(now - 40000).toISOString(),
        content: '已经定位到 optical-module.mjs 的层叠规则冲突。',
        tool_calls: [{ name: 'read_file', args: { Path: 'C:\\Projects\\AlphaWorkspace\\optical-module.mjs' } }],
      }),
    ];
    const linesB = [
      JSON.stringify({ type: 'USER_INPUT', created_at: new Date(now - 20000).toISOString(), content: '实现 Git 悬空快照回退保护机制' }),
      JSON.stringify({ type: 'PLANNER_RESPONSE', created_at: new Date(now - 10000).toISOString(), content: '使用 git stash create 生成无污染悬空对象。' }),
    ];
    const fileA = path.join(logsA, 'transcript.jsonl');
    const fileB = path.join(logsB, 'transcript.jsonl');
    fs.writeFileSync(fileA, linesA.join('\n') + '\n', 'utf8');
    fs.writeFileSync(fileB, linesB.join('\n') + '\n', 'utf8');
    const olderDate = new Date(now - 40000);
    const newerDate = new Date(now - 10000);
    fs.utimesSync(fileA, olderDate, olderDate);
    fs.utimesSync(fileB, newerDate, newerDate);

    // 空查询按活跃时间降序返回最近会话
    const recentRes = searchTranscripts({ query: '', limit: 10, brainDir, cachePath });
    assert.equal(recentRes.ok, true);
    assert.equal(recentRes.indexedSessions, 2);
    assert.equal(recentRes.hits.length, 2);
    assert.equal(recentRes.hits[0].convId, convB);

    // 多词 AND 检索 + 高亮偏移校验
    const hitRes = searchTranscripts({ query: 'ShadowDOM 隔离', limit: 10, brainDir, cachePath });
    assert.equal(hitRes.ok, true);
    assert.equal(hitRes.hits.length, 1);
    assert.equal(hitRes.hits[0].convId, convA);
    assert.equal(hitRes.hits[0].workspace, 'AlphaWorkspace');
    assert.ok(hitRes.hits[0].matchEnd > hitRes.hits[0].matchStart);

    // 应跳过 GENERIC 冗长 stdout，不污染索引
    const noiseRes = searchTranscripts({ query: 'RAW_STDOUT_NOISE_ONLY_IN_GENERIC', limit: 10, brainDir, cachePath });
    assert.equal(noiseRes.hits.length, 0);

    // 追加写入新事件后增量更新生效
    const extraLine = JSON.stringify({
      type: 'USER_INPUT',
      created_at: new Date(now - 1000).toISOString(),
      content: '追加一条 INCREMENTAL_MARKER_XYZ 检索验证',
    });
    fs.appendFileSync(path.join(logsA, 'transcript.jsonl'), extraLine + '\n', 'utf8');
    const incRes = searchTranscripts({ query: 'INCREMENTAL_MARKER_XYZ', limit: 10, brainDir, cachePath });
    assert.equal(incRes.hits.length, 1);
    assert.equal(incRes.hits[0].convId, convA);

    // Prompt 库敏感词检测与 CRUD
    assert.equal(containsPotentialSecret('normal refactoring request'), false);
    assert.equal(containsPotentialSecret('token is sk-proj-1234567890abcdef123456'), true);
    assert.equal(containsPotentialSecret('ghp_1234567890abcdef1234567890'), true);
    assert.equal(containsPotentialSecret('AIzaSyA1234567890abcdef123456'), true);
    assert.equal(containsPotentialSecret('Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.test'), true);

    // 长度 < 12 字符忽略
    const shortRec = handlePromptVaultOp({ op: 'record-history', item: { text: '太短了' }, vaultPath });
    assert.equal(shortRec.ok, true);
    assert.equal(shortRec.history.length, 0);

    // 含疑似密钥串拦截
    const secretRec = handlePromptVaultOp({
      op: 'record-history',
      item: { text: '请帮我验证这个密钥 sk-live-1234567890abcdef123456 是否有效' },
      vaultPath,
    });
    assert.equal(secretRec.ok, true);
    assert.equal(secretRec.skippedSecret, true);
    assert.equal(secretRec.history.length, 0);

    // 正常记录与去重计数
    const h1 = handlePromptVaultOp({ op: 'record-history', item: { text: '请对当前模块执行完整的边界条件审查并补充单元测试' }, vaultPath });
    assert.equal(h1.history.length, 1);
    const h2 = handlePromptVaultOp({ op: 'record-history', item: { text: '请对当前模块执行完整的边界条件审查并补充单元测试' }, vaultPath });
    assert.equal(h2.history.length, 1);
    assert.equal(h2.history[0].useCount, 2);

    // 模板新建、置顶切换与删除
    const saved = handlePromptVaultOp({
      op: 'save-template',
      item: { title: '代码审查', text: '日期 {{date}}，请审查以下变更：{{clipboard}}', pinned: false },
      vaultPath,
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.templates.length, 1);
    const tplId = saved.templates[0].id;

    const pinned = handlePromptVaultOp({ op: 'toggle-pin', item: { id: tplId, bucket: 'templates' }, vaultPath });
    assert.equal(pinned.templates[0].pinned, true);

    const deleted = handlePromptVaultOp({ op: 'delete', item: { id: tplId, bucket: 'templates' }, vaultPath });
    assert.equal(deleted.templates.length, 0);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('F4 /context 上下文大户透视：四维归一化合计 100%、Top 5 排序与 CHECKPOINT 压缩基线重置', () => {
  const tmpBrain = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-ctx-breakdown-test-'));
  try {
    const convId = 'conv-ctx-0001';
    const logsDir = path.join(tmpBrain, convId, '.system_generated', 'logs');
    fs.mkdirSync(logsDir, { recursive: true });

    const now = Date.now();
    const lines = [
      JSON.stringify({ type: 'USER_INPUT', created_at: new Date(now - 50000).toISOString(), content: '请读取大文件并分析性能瓶颈' }),
      JSON.stringify({
        type: 'PLANNER_RESPONSE',
        created_at: new Date(now - 45000).toISOString(),
        model: 'gemini-4-neon-xhigh',
        input_tokens: 18000,
        cache_read_tokens: 0,
        output_tokens: 500,
        content: '正在读取核心文件。',
        tool_calls: [{ name: 'read_file', args: { Path: 'C:\\Demo\\big-module.mjs' } }],
      }),
      JSON.stringify({ type: 'GENERIC', created_at: new Date(now - 42000).toISOString(), content: 'line_data\n'.repeat(6000) }),
      JSON.stringify({
        type: 'PLANNER_RESPONSE',
        created_at: new Date(now - 35000).toISOString(),
        model: 'gemini-4-neon-xhigh',
        input_tokens: 12000,
        cache_read_tokens: 140000,
        output_tokens: 1200,
        content: '已经完成性能分析报告。',
      }),
    ];
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), lines.join('\n') + '\n', 'utf8');

    const res = inspectContextBreakdown({ conversationId: convId, brainDir: tmpBrain });
    assert.equal(res.ok, true);
    assert.equal(res.totalTokens, 153200);
    assert.equal(res.categories.length, 4);
    const pctSum = res.categories.reduce((s, c) => s + c.pct, 0);
    assert.equal(pctSum, 100, '四维分类百分比之和必须精确等于 100');
    assert.ok(res.topConsumers.length >= 1 && res.topConsumers.length <= 5);
    assert.equal(res.topConsumers[0].type, 'tools');
    assert.match(res.topConsumers[0].label, /read_file/);
    assert.equal(res.recommendCompact, true, '工具负载占比超过 45% 应建议 /compact');

    // 追加 CHECKPOINT 后再次检验应重置为压缩后基线
    const cpLine = JSON.stringify({
      type: 'CHECKPOINT',
      status: 'DONE',
      created_at: new Date(now - 10000).toISOString(),
      input_tokens: 2000,
      cache_read_tokens: 150000,
      output_tokens: 3000,
      content: '# Compaction Summary',
    });
    fs.appendFileSync(path.join(logsDir, 'transcript.jsonl'), cpLine + '\n', 'utf8');
    const resAfterCp = inspectContextBreakdown({ conversationId: convId, brainDir: tmpBrain });
    assert.equal(resAfterCp.hasCompacted, true);
    assert.equal(resAfterCp.categories.reduce((s, c) => s + c.pct, 0), 100);
    assert.ok(resAfterCp.totalTokens < res.totalTokens);
  } finally {
    fs.rmSync(tmpBrain, { recursive: true, force: true });
  }
});

test('F5 /export 脱敏导出与新会话交接摘要：三模式输出、强制隐私脱敏与落盘保存', () => {
  const fakeHome = path.join(os.tmpdir(), 'DemoPrivateHomeUser');
  const rawSecretSample = [
    `路径1: ${os.homedir()}\\Desktop\\secret.txt`,
    `路径2: ${fakeHome}/project/app.mjs`,
    'GH: ghp_1234567890abcdef1234567890',
    'API: sk-ant-abcdef1234567890abcdef',
    'Google: AIzaSyTest1234567890abcdef1234',
    'Header: Bearer abcdef1234567890.payload.sig',
    'x-antigravity-csrf-token: secret-csrf-val',
  ].join('\n');

  const redacted = redactSensitiveText(rawSecretSample, { extraHomeDir: fakeHome });
  assert.equal(redacted.includes(os.homedir()), false, '不得残留本机真实 homedir');
  assert.equal(redacted.includes(fakeHome), false);
  assert.equal(redacted.includes('ghp_1234567890'), false);
  assert.equal(redacted.includes('sk-ant-abcdef'), false);
  assert.equal(redacted.includes('AIzaSyTest'), false);
  assert.equal(redacted.includes('secret-csrf-val'), false);
  assert.match(redacted, /\[REDACTED_GH_TOKEN\]/);
  assert.match(redacted, /\[REDACTED_API_KEY\]/);
  assert.match(redacted, /\[REDACTED_GOOGLE_KEY\]/);
  assert.match(redacted, /\[REDACTED_TOKEN\]/);
  assert.match(redacted, /\[REDACTED_CSRF_TOKEN\]/);

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-export-test-'));
  try {
    const brainDir = path.join(tmpRoot, 'brain');
    const outDir = path.join(tmpRoot, 'exports');
    const convId = 'conv-export-0001';
    const logsDir = path.join(brainDir, convId, '.system_generated', 'logs');
    fs.mkdirSync(logsDir, { recursive: true });

    const now = Date.now();
    const lines = [
      JSON.stringify({ type: 'SYSTEM_MESSAGE', created_at: new Date(now - 30000).toISOString(), content: `Active Workspaces:\n- ${os.homedir()}\\Work\\DemoRepo` }),
      JSON.stringify({ type: 'USER_INPUT', created_at: new Date(now - 25000).toISOString(), content: `请检查 ${os.homedir()}\\Work\\DemoRepo\\index.mjs 并修复问题，勿泄露 ghp_1234567890abcdef1234567890` }),
      JSON.stringify({
        type: 'PLANNER_RESPONSE',
        created_at: new Date(now - 20000).toISOString(),
        model: 'gemini-4-neon-xhigh',
        input_tokens: 5000,
        cache_read_tokens: 15000,
        output_tokens: 400,
        content: '已完成 index.mjs 的空指针修复。',
        tool_calls: [{ name: 'edit_file', args: { Path: `${os.homedir()}\\Work\\DemoRepo\\index.mjs` } }],
      }),
      JSON.stringify({ type: 'GENERIC', created_at: new Date(now - 18000).toISOString(), content: 'Edited 1 file successfully.' }),
    ];
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), lines.join('\n') + '\n', 'utf8');

    const cleanRes = exportSessionMarkdown({ conversationId: convId, mode: 'clean', redactPaths: true, brainDir });
    assert.equal(cleanRes.ok, true);
    assert.match(cleanRes.markdown, /精简版/);
    assert.equal(cleanRes.markdown.includes(os.homedir()), false);
    assert.equal(cleanRes.markdown.includes('ghp_1234567890'), false);

    const fullRes = exportSessionMarkdown({ conversationId: convId, mode: 'full', redactPaths: true, brainDir });
    assert.equal(fullRes.ok, true);
    assert.match(fullRes.markdown, /<details>/);
    assert.match(fullRes.markdown, /工具步骤/);

    const handoffRes = exportSessionMarkdown({
      conversationId: convId,
      mode: 'handoff',
      redactPaths: true,
      saveToFile: true,
      saveDir: outDir,
      brainDir,
    });
    assert.equal(handoffRes.ok, true);
    assert.match(handoffRes.markdown, /新会话交接摘要/);
    assert.match(handoffRes.markdown, /高频提及 \/ 修改文件/);
    assert.ok(handoffRes.savedPath && fs.existsSync(handoffRes.savedPath));
    assert.equal(handoffRes.markdown.includes(os.homedir()), false);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('F6 Git 改动审查与悬空快照回退：零历史污染、路径穿越拦截与保险快照撤销回退', () => {
  const gitCheck = spawnSync('git', ['--version'], { shell: false, encoding: 'utf8' });
  if (gitCheck.error || gitCheck.status !== 0) {
    return;
  }

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-git-test-'));
  try {
    const repoDir = path.join(tmpRoot, 'repo');
    const snapDir = path.join(tmpRoot, 'snapshots');
    fs.mkdirSync(repoDir, { recursive: true });

    const runG = (args) => spawnSync('git', args, { cwd: repoDir, shell: false, encoding: 'utf8' });
    assert.equal(runG(['init']).status, 0);
    runG(['config', 'user.email', 'demo@example.com']);
    runG(['config', 'user.name', 'DemoUser']);

    const appFile = path.join(repoDir, 'app.js');
    fs.writeFileSync(appFile, 'const v = 1;\nconsole.log(v);\n', 'utf8');
    assert.equal(runG(['add', 'app.js']).status, 0);
    assert.equal(runG(['commit', '-m', 'init']).status, 0);

    // 制造工作区改动与未跟踪文件
    fs.writeFileSync(appFile, 'const v = 2;\nconsole.log(v);\nconsole.log("extra");\n', 'utf8');
    fs.writeFileSync(path.join(repoDir, 'notes.txt'), 'hello\nworld\n', 'utf8');

    const statusDiff = getGitStatusAndDiff({ cwd: repoDir, file: 'app.js' });
    assert.equal(statusDiff.ok, true);
    assert.equal(statusDiff.isRepo, true);
    assert.ok(statusDiff.branch.length > 0);
    const appStat = statusDiff.files.find((f) => f.path === 'app.js');
    assert.ok(appStat && appStat.additions >= 2 && appStat.deletions >= 1);
    assert.match(statusDiff.patch, /\+const v = 2;/);

    // 路径穿越必须拦截
    const traversalDiff = getGitStatusAndDiff({ cwd: repoDir, file: '../outside.txt' });
    assert.equal(traversalDiff.ok, false);

    // 记录创建快照前的 status / log / stash list，验证零污染
    const statusBefore = runG(['status', '--porcelain=v1']).stdout;
    const headBefore = runG(['rev-parse', 'HEAD']).stdout.trim();
    const stashBefore = runG(['stash', 'list']).stdout;

    const created = handleGitSnapshot({ cwd: repoDir, op: 'create', label: '重构前快照', snapshotsDir: snapDir });
    assert.equal(created.ok, true);
    assert.ok(created.snapshot && /^[0-9a-f]{7,40}$/i.test(created.snapshot.sha));
    assert.equal(runG(['status', '--porcelain=v1']).stdout, statusBefore);
    assert.equal(runG(['rev-parse', 'HEAD']).stdout.trim(), headBefore);
    assert.equal(runG(['stash', 'list']).stdout, stashBefore);

    // 再次改坏文件后执行单文件回退，验证精确还原且返回 backupSha
    fs.writeFileSync(appFile, 'const broken = true;\n', 'utf8');
    const badRestore = handleGitSnapshot({
      cwd: repoDir,
      op: 'restore',
      sha: created.snapshot.sha,
      files: ['../escape.js'],
      snapshotsDir: snapDir,
    });
    assert.equal(badRestore.ok, false);

    const restored = handleGitSnapshot({
      cwd: repoDir,
      op: 'restore',
      sha: created.snapshot.sha,
      files: ['app.js'],
      snapshotsDir: snapDir,
    });
    assert.equal(restored.ok, true);
    assert.ok(restored.backupSha);
    assert.match(fs.readFileSync(appFile, 'utf8'), /const v = 2;/);

    // 用自动保险快照撤销本次回退，恢复刚才的修改
    const undone = handleGitSnapshot({
      cwd: repoDir,
      op: 'restore',
      sha: restored.backupSha,
      files: ['app.js'],
      snapshotsDir: snapDir,
    });
    assert.equal(undone.ok, true);
    assert.match(fs.readFileSync(appFile, 'utf8'), /const broken = true;/);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('v4.0 原生桥接 8 个新动作路由与前端运行时静态红线校验', async () => {
  // 1. native-bridge 新动作路由验证
  let flashedCalled = false;
  let shownCalled = false;
  const attRes = await handleNativeBridgeAction(
    { action: 'notify-attention', kind: 'completed', flashTaskbar: true },
    { flashBossWindow: async () => { flashedCalled = true; return { flashed: true, hidden: false }; } },
  );
  assert.equal(attRes.ok, true);
  assert.equal(attRes.flashed, true);
  assert.equal(flashedCalled, true);

  const wakeRes = await handleNativeBridgeAction(
    { action: 'wake-window' },
    { showBossWindow: async () => { shownCalled = true; return { shown: true }; } },
  );
  assert.equal(wakeRes.ok, true);
  assert.equal(wakeRes.shown, true);
  assert.equal(shownCalled, true);

  const tmpNonRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-nonrepo-'));
  try {
    const gitNonRepo = await handleNativeBridgeAction({ action: 'git-status-diff', cwd: tmpNonRepo });
    assert.equal(gitNonRepo.ok, true);
    assert.equal(gitNonRepo.isRepo, false);

    const snapNonRepo = await handleNativeBridgeAction({ action: 'git-snapshot', cwd: tmpNonRepo, op: 'list' });
    assert.equal(snapNonRepo.ok, true);
    assert.equal(snapNonRepo.isRepo, false);
  } finally {
    fs.rmSync(tmpNonRepo, { recursive: true, force: true });
  }

  const badAct = await handleNativeBridgeAction({ action: 'unknown-v4-op' });
  assert.equal(badAct.ok, false);

  // 2. runtime-bundle & optical-module v4.0 语法、功能与红线静态断言
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'midnight' });
  assert.doesNotThrow(() => new Function(runtimeSrc), 'v4.0 运行时脚本必须语法合法');

  // F1/F3 命令面板、键盘微操与 Prompt 自动采集
  assert.match(runtimeSrc, /openCommandPalette/);
  assert.match(runtimeSrc, /PINYIN_INITIALS/);
  assert.match(runtimeSrc, /e\.code === 'KeyK'/);
  assert.match(runtimeSrc, /e\.code === 'BracketLeft'/);
  assert.match(runtimeSrc, /e\.code === 'BracketRight'/);
  assert.match(runtimeSrc, /toggleAllThinkingBlocks/);
  assert.match(runtimeSrc, /copyLastAssistantReply/);
  assert.match(runtimeSrc, /copyLastCodeBlock/);
  assert.match(runtimeSrc, /insertPromptIntoComposer/);
  assert.match(runtimeSrc, /captureComposerPromptHistory/);
  assert.match(runtimeSrc, /search-transcripts/);
  assert.match(runtimeSrc, /prompts-crud/);
  assert.match(runtimeSrc, /getActiveChatViewport/);

  // F2 智能后台提醒与三通道唤醒
  assert.match(runtimeSrc, /attentionEnabled/);
  assert.match(runtimeSrc, /attentionMinSec/);
  assert.match(runtimeSrc, /WAITING_APPROVAL/);
  assert.match(runtimeSrc, /playAttentionChime/);
  assert.match(runtimeSrc, /notify-attention/);
  assert.match(runtimeSrc, /wake-window/);

  // F4 / F5 / F6
  assert.match(runtimeSrc, /inspect-context/);
  assert.match(runtimeSrc, /data-holo-tab="breakdown"/);
  assert.match(runtimeSrc, /Top 5 上下文吞噬源/);
  assert.match(runtimeSrc, /export-session/);
  assert.match(runtimeSrc, /openExportModal/);
  assert.match(runtimeSrc, /git-status-diff/);
  assert.match(runtimeSrc, /git-snapshot/);
  assert.match(runtimeSrc, /openGitDrawer/);
  assert.match(runtimeSrc, /撤销本次回退/);

  // XSS 转义、性能与零 Emoji 红线
  assert.match(runtimeSrc, /function escHtml\(/);
  assert.doesNotMatch(runtimeSrc, /document\.body\.innerText/);
  assert.doesNotMatch(runtimeSrc, /[\u{1F300}-\u{1FAFF}]/u, '运行时 UI 严禁包含任何 Emoji');

  const shadowCss = getOpticalShadowCss();
  assert.doesNotMatch(shadowCss, /[\u{1F300}-\u{1FAFF}]/u, 'Shadow CSS 严禁包含任何 Emoji');
  assert.match(shadowCss, /\.cmdp-modal/);
  assert.match(shadowCss, /\.export-modal/);
  assert.match(shadowCss, /\.git-drawer/);
  // 确保滚动列表子项均未施加 backdrop-filter
  const forbiddenItemBlocks = ['.cmdp-item', '.cmdp-hit-card', '.ctx-top-item', '.git-file-item', '.git-diff-line', '.git-snap-card'];
  for (const cls of forbiddenItemBlocks) {
    const idx = shadowCss.indexOf(cls + ' {');
    assert.ok(idx >= 0, `缺少样式块 ${cls}`);
    const endIdx = shadowCss.indexOf('}', idx);
    const block = shadowCss.slice(idx, endIdx);
    assert.doesNotMatch(block, /backdrop-filter/, `滚动列表子项 ${cls} 严禁施加 backdrop-filter`);
  }
});

test('F7 官方用量被动校准与 7d 瓶颈池口径修复（无跨池分母摊薄 + % left 汉化）', () => {
  const tmpBrain = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-f7-quota-'));
  try {
    const cid = 'conv-f7-bottleneck-001';
    const logDir = path.join(tmpBrain, cid, '.system_generated', 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    const nowIso = new Date().toISOString();
    // weightedTokens = 9M + 0 + 3*1M = 12M (25% of 48M weeklySoftTokenBudget -> 75% left)
    const ev = {
      type: 'PLANNER_RESPONSE',
      created_at: nowIso,
      model: 'gemini-4-neon-high',
      input_tokens: 9_000_000,
      cache_read_tokens: 0,
      output_tokens: 1_000_000,
    };
    fs.writeFileSync(path.join(logDir, 'transcript.jsonl'), JSON.stringify(ev) + '\n', 'utf8');

    const tel = collectTelemetry({ brainDir: tmpBrain, conversationId: cid });
    const gemPool = tel.pools.find((p) => p.id === 'geminiPro');
    assert.ok(gemPool);
    assert.equal(gemPool.remainingPct7d, 75, 'Gemini Pro 7d 应准确反映约 75% 余量');
    assert.equal(tel.weekly.remainingPct, gemPool.remainingPct7d, '底部本周额度(7d)必须严格等于瓶颈池余量，严禁跨池分母摊薄');
    assert.equal(tel.weekly.bottleneckPoolId, 'geminiPro');
  } finally {
    fs.rmSync(tmpBrain, { recursive: true, force: true });
  }

  assert.equal(translateUiString('% left'), '% 剩余');
  assert.equal(translateUiString('83% left'), '剩余 83%');

  const runtimeSrc = buildRuntimeScript();
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /scanOfficialUsagePopover/);
  assert.match(runtimeSrc, /getCalibratedQuotaView/);
  assert.match(runtimeSrc, /parseOfficialQuotaText/);
  assert.match(runtimeSrc, /animate-spin/);
});

test('F8 左侧栏多级父子会话树：自动发现 Subagent、4 级手动嵌套防环、分屏轨迹流与红线校验', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-f8-tree-'));
  const brainDir = path.join(tmpDir, 'brain');
  const treePath = path.join(tmpDir, 'session-tree.json');

  try {
    const writeConv = (cid, lines) => {
      const dir = path.join(brainDir, cid, '.system_generated', 'logs');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'transcript.jsonl'), lines.map((o) => JSON.stringify(o)).join('\n') + '\n', 'utf8');
    };

    const nowIso = new Date().toISOString();
    writeConv('parent-conv-001', [
      { type: 'USER_INPUT', created_at: nowIso, content: '主会话：开发核心模块并派发子会话' },
      {
        type: 'PLANNER_RESPONSE',
        created_at: nowIso,
        model: 'gemini-4-neon-high',
        tool_calls: [{ name: 'invoke_subagent', args: { Role: '"Backend Implementer"', TypeName: '"self"' } }],
      },
      {
        type: 'GENERIC',
        created_at: nowIso,
        content: 'Created the following subagent:\n{\n  "conversationId": "subagent-conv-001"\n}',
      },
      {
        type: 'SYSTEM_MESSAGE',
        created_at: nowIso,
        content: '[Message] sender=subagent-conv-001 content=任务已完成',
      },
    ]);
    writeConv('subagent-conv-001', [
      { type: 'USER_INPUT', created_at: nowIso, content: '请实现后端模块' },
      { type: 'PLANNER_RESPONSE', created_at: nowIso, model: 'gemini-4-neon-high', content: '已完成后端模块实现' },
    ]);
    writeConv('regular-conv-002', [{ type: 'USER_INPUT', created_at: nowIso, content: '二级普通子会话' }]);
    writeConv('regular-conv-003', [{ type: 'USER_INPUT', created_at: nowIso, content: '三级普通孙会话' }]);
    writeConv('regular-conv-004', [{ type: 'USER_INPUT', created_at: nowIso, content: '四级普通曾孙会话' }]);
    writeConv('regular-conv-005', [{ type: 'USER_INPUT', created_at: nowIso, content: '五级超限会话' }]);

    // 1. 自动发现 Subagent 父子关系与已完成状态
    const initial = getSessionTree({ activeConvId: 'parent-conv-001', brainDir, treePath });
    assert.equal(initial.ok, true);
    assert.equal(initial.totalSubagents, 1);
    const subNode = initial.nodes.find((n) => n.convId === 'subagent-conv-001');
    assert.ok(subNode);
    assert.equal(subNode.isSubagent, true);
    assert.equal(subNode.parentId, 'parent-conv-001');
    assert.equal(subNode.role, 'Backend Implementer');
    assert.equal(subNode.status, 'completed');

    // 2. 手动 4 级嵌套 + 防环检测 + 超深拦截 + 别名与折叠持久化
    assert.equal(updateSessionTree({ op: 'set-parent', convId: 'regular-conv-002', parentId: 'parent-conv-001', treePath }).ok, true);
    assert.equal(updateSessionTree({ op: 'set-parent', convId: 'regular-conv-003', parentId: 'regular-conv-002', treePath }).ok, true);
    assert.equal(updateSessionTree({ op: 'set-parent', convId: 'regular-conv-004', parentId: 'regular-conv-003', treePath }).ok, true);

    const cycleRes = updateSessionTree({ op: 'set-parent', convId: 'parent-conv-001', parentId: 'regular-conv-004', treePath });
    assert.equal(cycleRes.ok, false, '必须拦截循环嵌套 A -> B -> C -> D -> A');

    const tooDeep = updateSessionTree({ op: 'set-parent', convId: 'regular-conv-005', parentId: 'regular-conv-004', treePath });
    assert.equal(tooDeep.ok, false, '必须拦截超过 4 级的嵌套');

    const aliasRes = updateSessionTree({ op: 'set-alias', convId: 'regular-conv-002', alias: '设计评审子会话', treePath });
    assert.equal(aliasRes.ok, true);
    const colRes = updateSessionTree({ op: 'toggle-collapse', convId: 'parent-conv-001', treePath });
    assert.equal(colRes.ok, true);
    assert.equal(colRes.collapsed, true);

    const updated = getSessionTree({ brainDir, treePath });
    assert.equal(updated.nodes.find((n) => n.convId === 'regular-conv-002')?.title, '设计评审子会话');
    assert.ok(updated.collapsedIds.includes('parent-conv-001'));

    // 3. 子会话实时分屏轨迹流
    const feed = readSubsessionFeed({ conversationId: 'subagent-conv-001', brainDir });
    assert.equal(feed.ok, true);
    assert.equal(feed.totalTurns, 1);
    assert.ok(feed.turns.some((t) => t.kind === 'assistant' && t.text.includes('已完成后端模块实现')));

    // 4. 原生桥接新动作路由与静态红线
    const bridgeBad = await handleNativeBridgeAction({ action: 'read-subsession-feed', conversationId: '../evil' });
    assert.equal(bridgeBad.ok, false, '非法子会话 ID 应被拦截');

    const runtimeSrc = buildRuntimeScript();
    assert.doesNotThrow(() => new Function(runtimeSrc));
    assert.match(runtimeSrc, /syncSidebarTreeUI/);
    assert.match(runtimeSrc, /openSubsessionFeedDrawer/);
    assert.match(runtimeSrc, /get-session-tree/);
    assert.match(runtimeSrc, /update-session-tree/);
    assert.match(runtimeSrc, /read-subsession-feed/);
    assert.doesNotMatch(runtimeSrc, /[\u{1F300}-\u{1FAFF}]/u, '运行时严禁包含 Emoji');

    const treeCss = buildSidebarTreePageCss(THEMES.midnight);
    assert.match(treeCss, /\.agy-stree-overlay/);
    assert.doesNotMatch(treeCss, /backdrop-filter/, '侧栏会话树行严禁施加 backdrop-filter');
    const shadowCss = getOpticalShadowCss();
    for (const cls of ['.subfeed-item', '.stree-pick-item']) {
      const idx = shadowCss.indexOf(cls + ' {');
      assert.ok(idx >= 0, `缺少样式块 ${cls}`);
      const block = shadowCss.slice(idx, shadowCss.indexOf('}', idx));
      assert.doesNotMatch(block, /backdrop-filter/, `滚动子项 ${cls} 严禁施加 backdrop-filter`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('F8 增强：自动识别新建/承接子会话归入父会话、清洗 <USER_REQUEST> 标签与子智能体默认折叠', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-f8-spawned-'));
  const brainDir = path.join(tmpDir, 'brain');
  const annotationsDir = path.join(tmpDir, 'annotations');
  const treePath = path.join(tmpDir, 'session-tree.json');
  fs.mkdirSync(annotationsDir, { recursive: true });

  try {
    const parentUuid = 'bd644478-33df-42fb-bc0a-cbaad3dada70';
    const childViaApiUuid = '814957b9-94f8-4fb9-8129-4d124aec4d09';
    const childViaHandoffUuid = '925068ca-1111-4fb9-8129-4d124aec9999';
    const subUuid = '5b7e4ae7-aace-4271-ba15-b52ac43788a4';
    const nowIso = new Date().toISOString();

    const writeConv = (cid, lines) => {
      const dir = path.join(brainDir, cid, '.system_generated', 'logs');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'transcript.jsonl'), lines.map((o) => JSON.stringify(o)).join('\n') + '\n', 'utf8');
    };

    // 父会话带有 <USER_REQUEST> 包装标签，同时存在 annotations/<id>.pbtxt 官方标题，并通过 CreateConversation 派生子会话
    fs.writeFileSync(
      path.join(annotationsDir, `${parentUuid}.pbtxt`),
      'title:"父级主题开发会话"  archived:true  pinned:false\n',
      'utf8',
    );
    writeConv(parentUuid, [
      {
        type: 'USER_INPUT',
        created_at: nowIso,
        content: '<USER_REQUEST>\n能帮我做下美化主题吗？\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\n2026-12-05\n</ADDITIONAL_METADATA>',
      },
      {
        type: 'PLANNER_RESPONSE',
        created_at: nowIso,
        model: 'gemini-4-neon-high',
        tool_calls: [{ name: 'run_command', args: { CommandLine: 'curl .../CreateConversation' } }],
      },
      {
        type: 'GENERIC',
        created_at: nowIso,
        content: `Command output:\n{\n  "conversation": {\n    "id": "${childViaApiUuid}"\n  }\n}`,
      },
    ]);

    writeConv(childViaApiUuid, [
      {
        type: 'USER_INPUT',
        created_at: nowIso,
        content: `<USER_REQUEST>\n你正在承接前序会话（${parentUuid}）继续开发 v4.0\n</USER_REQUEST>`,
      },
      {
        type: 'PLANNER_RESPONSE',
        created_at: nowIso,
        model: 'gemini-4-carbon-high',
        tool_calls: [{ name: 'invoke_subagent', args: { Role: '"UI Reviewer"', TypeName: '"self"' } }],
      },
      {
        type: 'GENERIC',
        created_at: nowIso,
        content: `Created the following subagent:\n{\n  "conversationId": "${subUuid}"\n}`,
      },
    ]);

    writeConv(childViaHandoffUuid, [
      {
        type: 'USER_INPUT',
        created_at: nowIso,
        content: `<USER_REQUEST>\n# 新会话交接摘要\n- **原会话 ID**: \`${childViaApiUuid}\`\n继续收尾工作\n</USER_REQUEST>`,
      },
    ]);

    const tree = getSessionTree({ activeConvId: childViaApiUuid, brainDir, treePath });
    assert.equal(tree.ok, true);
    assert.equal(tree.totalChildSessions, 2, '应自动识别 CreateConversation 与 Handoff 派生的两级子会话');
    assert.equal(tree.totalSubagents, 1);
    assert.deepEqual(tree.collapsedIds, [], '父子会话默认应处于展开态（collapsedIds 为空）');
    assert.deepEqual(tree.expandedSubagentIds, [], '子智能体默认应处于折叠态（expandedSubagentIds 为空）');

    const pNode = tree.nodes.find((n) => n.convId === parentUuid);
    const c1Node = tree.nodes.find((n) => n.convId === childViaApiUuid);
    const c2Node = tree.nodes.find((n) => n.convId === childViaHandoffUuid);
    const sNode = tree.nodes.find((n) => n.convId === subUuid);

    assert.equal(pNode.title, '父级主题开发会话', '应优先读取 annotations pbtxt 官方干净标题');
    assert.doesNotMatch(c1Node.title, /<USER_REQUEST>/, '严禁残留 <USER_REQUEST> 原始标签');
    assert.equal(c1Node.parentId, parentUuid);
    assert.equal(c1Node.isChildSession, true);
    assert.equal(c1Node.isSubagent, false);
    assert.equal(c2Node.parentId, childViaApiUuid, 'Handoff 孙会话应自动挂在二级子会话下');
    assert.equal(sNode.parentId, childViaApiUuid);
    assert.equal(sNode.isSubagent, true);

    // 验证子智能体折叠状态独立切换
    const subExp = updateSessionTree({ op: 'toggle-subagents', convId: childViaApiUuid, treePath });
    assert.equal(subExp.ok, true);
    assert.equal(subExp.expandedSubagents, true);
    assert.ok(subExp.expandedSubagentIds.includes(childViaApiUuid));

    // 验证用户也可手动将自动识别的子会话移回顶层
    const detached = updateSessionTree({ op: 'unparent', convId: childViaApiUuid, treePath });
    assert.equal(detached.ok, true);
    const treeAfterDetach = getSessionTree({ brainDir, treePath });
    assert.equal(treeAfterDetach.nodes.find((n) => n.convId === childViaApiUuid)?.parentId, '');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('全面审查修复回归：药水瓶 60fps 周期波浪与裁剪、会话树原生归档/菜单汉化、CDP 注入边界与截断工具负载还原', () => {
  // 1. 原生对话右键/更多菜单完整汉化
  assert.equal(translateUiString('Rename'), '重命名');
  assert.equal(translateUiString('Unpin This Conversation'), '取消置顶此对话');
  assert.equal(translateUiString('Pin This Conversation'), '置顶此对话');
  assert.equal(translateUiString('Pin Entire Project'), '置顶整个项目');
  assert.equal(translateUiString('Mark Unread'), '标为未读');
  assert.equal(translateUiString('Fork'), '分叉对话');
  assert.equal(translateUiString('Split'), '拆分对话');
  assert.equal(translateUiString('Archive'), '归档');
  assert.equal(translateUiString('Delete'), '删除');

  // 2. CDP 目标过滤安全边界：跳过 webview、plugin:// 与用户本地前端调试页
  assert.equal(isInjectablePageTarget({ type: 'webview', url: 'http://localhost:3000/' }), false);
  assert.equal(isInjectablePageTarget({ type: 'page', url: 'plugin://ui-panel/index.html', title: 'Plugin' }), false);
  assert.equal(isInjectablePageTarget({ type: 'page', url: 'http://localhost:5173/', title: 'Vite + React' }), false);
  assert.equal(isInjectablePageTarget({ type: 'page', url: 'https://127.0.0.1:54123/c/conv-001', title: 'Antigravity' }), true);

  // 3. 冒险徽章数据源严格零 Emoji
  const badges = computeAdventureBadges({ overallCacheHitPct: 95, streakDays: 7, totalCompacts: 2, lateNightSteps: 10, sessions: 20, totalNewTokens: 2_000_000 });
  for (const b of badges) {
    assert.doesNotMatch(b.icon, /[\u{1F300}-\u{1FAFF}]/u, `徽章 ${b.id} 数据源严禁包含 Emoji`);
  }

  // 4. 紧凑日志中被截断的 GENERIC 大工具输出应通过相邻 PLANNER_RESPONSE 增量还原真实负载，且提供压缩后 domTurnIndex
  const tmpBrain = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-trunc-ctx-'));
  try {
    const cid = 'conv-trunc-001';
    const logDir = path.join(tmpBrain, cid, '.system_generated', 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    const t0 = Date.now() - 60000;
    const events = [
      { type: 'USER_INPUT', created_at: new Date(t0).toISOString(), content: '压缩前历史提问 1' },
      { type: 'USER_INPUT', created_at: new Date(t0 + 1000).toISOString(), content: '压缩前历史提问 2' },
      { type: 'CHECKPOINT', status: 'DONE', created_at: new Date(t0 + 2000).toISOString(), input_tokens: 2000, cache_read_tokens: 40000, output_tokens: 1500, content: 'Summary' },
      { type: 'USER_INPUT', created_at: new Date(t0 + 3000).toISOString(), content: '<USER_REQUEST>\n读取超大源码文件\n</USER_REQUEST>' },
      {
        type: 'PLANNER_RESPONSE',
        created_at: new Date(t0 + 4000).toISOString(),
        model: 'gemini-4-neon-high',
        input_tokens: 16000,
        cache_read_tokens: 4000,
        output_tokens: 800,
        content: '',
        thinking: 'long internal thinking '.repeat(120),
        tool_calls: [{ name: 'read_file', args: { Path: 'd:\\Repo\\src\\runtime-bundle.mjs' } }],
      },
      {
        type: 'GENERIC',
        created_at: new Date(t0 + 5000).toISOString(),
        content: 'Showing lines 1-800...\n<truncated 42000 bytes>',
        truncated_fields: ['generic.content'],
      },
      {
        type: 'PLANNER_RESPONSE',
        created_at: new Date(t0 + 6000).toISOString(),
        model: 'gemini-4-neon-high',
        input_tokens: 5000,
        cache_read_tokens: 82000,
        output_tokens: 400,
        content: '已完成源码审查。',
      },
    ];
    fs.writeFileSync(path.join(logDir, 'transcript.jsonl'), events.map((e) => JSON.stringify(e)).join('\n') + '\n', 'utf8');
    const bd = inspectContextBreakdown({ conversationId: cid, brainDir: tmpBrain });
    assert.equal(bd.ok, true);
    const toolsCat = bd.categories.find((c) => c.id === 'tools');
    assert.ok(toolsCat && toolsCat.pct >= 60, `截断工具大输出应被准确还原为主导负载，实际 toolsPct=${toolsCat?.pct}`);
    assert.equal(bd.topConsumers[0].type, 'tools');
    assert.equal(bd.topConsumers[0].turnIndex, 3, '完整轮次号应为 #T3');
    assert.equal(bd.topConsumers[0].domTurnIndex, 1, '压缩后可见 DOM 定位轮次应为第 1 条气泡');
    const userConsumer = bd.topConsumers.find((c) => c.type === 'user');
    if (userConsumer) {
      assert.doesNotMatch(userConsumer.summary, /<USER_REQUEST>/);
    }
  } finally {
    fs.rmSync(tmpBrain, { recursive: true, force: true });
  }

  // 5. 药水瓶 60fps 独立波长动画、持久骨架、会话树原生归档/Kebab 桥接与 Git 行号静态校验
  const shadowCss = getOpticalShadowCss();
  assert.match(shadowCss, /@keyframes agyTubeWaveSlide/);
  assert.match(shadowCss, /translate3d\(-34px,\s*0,\s*0\)/);
  assert.match(shadowCss, /\.holo-liquid-group/);
  assert.match(shadowCss, /\.git-diff-ln/);

  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'midnight' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /ensureVialCardDom/);
  assert.match(runtimeSrc, /agyTubeLiquidClip/);
  assert.match(runtimeSrc, /triggerTreeRowNativeArchive/);
  assert.match(runtimeSrc, /triggerTreeRowNativeMenu/);
  assert.match(runtimeSrc, /closeFloatingOverlays/);
  assert.match(runtimeSrc, /scheduleSessionTreeAutoRefresh/);
});

test('会话树实时感知新对话：未落盘 activeConvId 占位、annotations+db 兜底与防幽灵节点', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-stree-fresh-'));
  const brainDir = path.join(tmpDir, 'brain');
  const annotationsDir = path.join(tmpDir, 'annotations');
  const conversationsDir = path.join(tmpDir, 'conversations');
  const treePath = path.join(tmpDir, 'session-tree.json');
  fs.mkdirSync(brainDir, { recursive: true });
  fs.mkdirSync(annotationsDir, { recursive: true });
  fs.mkdirSync(conversationsDir, { recursive: true });

  try {
    const existingId = '11111111-1111-4111-8111-111111111111';
    const annWithDbId = '22222222-2222-4222-8222-222222222222';
    const orphanAnnId = '33333333-3333-4333-8333-333333333333';
    const freshActiveId = '44444444-4444-4444-8444-444444444444';

    const existingLogDir = path.join(brainDir, existingId, '.system_generated', 'logs');
    fs.mkdirSync(existingLogDir, { recursive: true });
    const existingTranscript = path.join(existingLogDir, 'transcript.jsonl');
    const oldTime = new Date(Date.now() - 60000);
    fs.writeFileSync(
      existingTranscript,
      JSON.stringify({ type: 'USER_INPUT', created_at: oldTime.toISOString(), content: '已有历史对话' }) + '\n',
      'utf8',
    );
    fs.utimesSync(existingTranscript, oldTime, oldTime);

    // 刚创建的会话：已有 annotations 和 conversations/*.db，但 transcript.jsonl 尚未生成
    const annPath = path.join(annotationsDir, `${annWithDbId}.pbtxt`);
    const midTime = new Date(Date.now() - 30000);
    fs.writeFileSync(annPath, 'title: "刚新建的会话"\n', 'utf8');
    fs.utimesSync(annPath, midTime, midTime);
    fs.writeFileSync(path.join(conversationsDir, `${annWithDbId}.db`), '', 'utf8');

    // 已删除的残留 annotation（无 brain 目录也无 .db），严禁作为幽灵节点出现
    fs.writeFileSync(path.join(annotationsDir, `${orphanAnnId}.pbtxt`), 'title: "已删除残留"\n', 'utf8');

    const tree = getSessionTree({ activeConvId: freshActiveId, brainDir, treePath });
    assert.equal(tree.ok, true);

    const activeNode = tree.nodes.find((n) => n.convId === freshActiveId);
    assert.ok(activeNode, '当前刚打开尚未落盘的 activeConvId 应立即出现在会话树中');
    assert.equal(activeNode.title, '新对话');
    assert.equal(activeNode.isActive, true);
    assert.equal(tree.nodes[0].convId, freshActiveId, '最新活跃新对话应排在会话树最上方');

    const annDbNode = tree.nodes.find((n) => n.convId === annWithDbId);
    assert.ok(annDbNode, '有 annotation 与本地 db 的新对话应被发现');
    assert.equal(annDbNode.title, '刚新建的会话');

    const orphanNode = tree.nodes.find((n) => n.convId === orphanAnnId);
    assert.equal(orphanNode, undefined, '仅有残留 pbtxt 的已删除会话不应变成幽灵节点');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('v4.0.1 深度体检修复：侧边栏无溢出 Flex 规则、会话树防重绘缓存、搜索同步官方标题与 Prompt 历史过滤', () => {
  // 1. CSS 与前端防重绘缓存检查
  const treeCss = buildSidebarTreePageCss(THEMES.midnight);
  assert.match(treeCss, /\[data-agy-stree-host="1"\]/);
  assert.match(treeCss, /flex-direction:\s*column/);
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'midnight' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /streeLastBarHtml/);
  assert.match(runtimeSrc, /streeLastOverlayHtml/);

  // 2. 搜索结果优先同步官方 annotations/*.pbtxt 标题且支持按重命名标题检索
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-search-ann-'));
  const brainDir = path.join(tmpDir, 'brain');
  const annotationsDir = path.join(tmpDir, 'annotations');
  const cachePath = path.join(tmpDir, 'search-index.json');
  const vaultPath = path.join(tmpDir, 'prompt-vault.json');
  fs.mkdirSync(annotationsDir, { recursive: true });
  try {
    const cid = '55555555-5555-4555-8555-555555555555';
    const logDir = path.join(brainDir, cid, '.system_generated', 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    fs.writeFileSync(
      path.join(logDir, 'transcript.jsonl'),
      JSON.stringify({ type: 'USER_INPUT', created_at: new Date().toISOString(), content: 'raw first prompt text without renamed keyword' }) + '\n',
      'utf8',
    );
    fs.writeFileSync(
      path.join(annotationsDir, `${cid}.pbtxt`),
      'title: "官方重命名标题-缓存优化"\n',
      'utf8',
    );

    const searchByRenamed = searchTranscripts({ query: '官方重命名标题', brainDir, cachePath });
    assert.equal(searchByRenamed.ok, true);
    assert.equal(searchByRenamed.hits.length, 1);
    assert.equal(searchByRenamed.hits[0].title, '官方重命名标题-缓存优化');

    // 3. Prompt 自动历史跳过斜杠指令与 > 4000 字超长日志，正常保留常规 Prompt
    const slashRes = handlePromptVaultOp({ op: 'record-history', item: { text: '/compact 请帮我压缩上下文' }, vaultPath });
    assert.equal(slashRes.history.length, 0, '斜杠指令不应污染 Prompt 历史');
    const hugeRes = handlePromptVaultOp({ op: 'record-history', item: { text: 'A'.repeat(4500) }, vaultPath });
    assert.equal(hugeRes.history.length, 0, '超长粘贴日志不应写入 Prompt 历史');
    const normalRes = handlePromptVaultOp({ op: 'record-history', item: { text: '请帮我审查这个模块的边界条件与内存回收逻辑' }, vaultPath });
    assert.equal(normalRes.history.length, 1, '正常长度 Prompt 应被记录');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('顶栏 HUD 三模式防遮挡对齐与全按钮独立开关回归检查', () => {
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'storm-glass' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /"hudPlacement":"topbar"/);
  assert.match(runtimeSrc, /function syncTopBarLayout\(/);
  assert.match(runtimeSrc, /function scheduleTopBarLayoutSync\(/);
  assert.match(runtimeSrc, /function getEffectiveHudPlacement\(/);
  assert.match(runtimeSrc, /function placeClusterBelowTopbar\(/);
  assert.match(runtimeSrc, /function ensureTopBarPaneObserver\(/);
  assert.match(runtimeSrc, /topbar-overflow-below/);
  assert.match(runtimeSrc, /data-hud-placement/);
  assert.match(runtimeSrc, /toggle-top-cmd/);
  assert.match(runtimeSrc, /toggle-top-git/);
  assert.match(runtimeSrc, /toggle-top-quota/);
  assert.match(runtimeSrc, /toggle-composer-widgets/);
  assert.match(runtimeSrc, /setButtonVisibility\(/);
  assert.match(runtimeSrc, /\.top-bar-cluster\.in-dock/);
  assert.match(runtimeSrc, /\.top-bar-cluster\.is-below-topbar/);
  assert.match(runtimeSrc, /\.top-bar-cluster\.is-tight/);
  assert.match(runtimeSrc, /pane-titlebar-toolbar/);
  assert.match(runtimeSrc, /window-control-close/);
  assert.match(runtimeSrc, /\.top-bar-cluster\.is-compact\s+\.top-quota-muted/);
  assert.match(runtimeSrc, /\.top-bar-cluster\s*\{[\s\S]*?top:\s*13px;[\s\S]*?right:\s*206px;/);
  assert.match(runtimeSrc, /\.dock-wrap\.mode-topbar\s*\{[\s\S]*?top:\s*48px\s*!important;/);
});

test('外部链接右键菜单与本地桥接 open-url 白名单校验', async () => {
  // 1. 严格协议白名单校验（允许 http/https，拦截非白名单协议与控制字符）
  assert.equal(normalizeExternalUrl('https://github.com/larpcity/larp'), 'https://github.com/larpcity/larp');
  assert.equal(normalizeExternalUrl('http://localhost:3000/test?a=1&b=2#top'), 'http://localhost:3000/test?a=1&b=2#top');
  assert.equal(normalizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(normalizeExternalUrl('file:///C:/Windows/System32/calc.exe'), null);
  assert.equal(normalizeExternalUrl('cmd://foo'), null);
  assert.equal(normalizeExternalUrl('https://example.com/\nwhoami'), null);
  assert.equal(normalizeExternalUrl(''), null);

  // 2. open-url 桥接动作（mock spawn 防止测试弹出真实浏览器）
  const calls = [];
  const mockSpawn = (cmd, args, opts) => {
    calls.push({ cmd, args, opts });
    return { unref() {} };
  };
  const okRes = await handleNativeBridgeAction(
    { action: 'open-url', url: 'https://github.com/larpcity/larp?tab=readme&v=1' },
    { spawnImpl: mockSpawn },
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.url, 'https://github.com/larpcity/larp?tab=readme&v=1');
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].args, ['https://github.com/larpcity/larp?tab=readme&v=1']);

  const badRes = await handleNativeBridgeAction(
    { action: 'open-url', url: 'javascript:alert(1)' },
    { spawnImpl: mockSpawn },
  );
  assert.equal(badRes.ok, false);
  assert.equal(calls.length, 1);

  // 3. 运行时脚本包含外部链接识别与右键“在默认浏览器中打开”菜单项
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'storm-glass' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /function findExternalLinkInfo\(/);
  assert.match(runtimeSrc, /在默认浏览器中打开/);
  assert.match(runtimeSrc, /复制链接地址/);
  assert.match(runtimeSrc, /callNativeBridge\('open-url'/);
});

test('Antigravity 2.40+ 兼容性与额度弹窗作用域修复回归检查', () => {
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'storm-glass' });
  assert.doesNotThrow(() => new Function(runtimeSrc));

  // 1. renderVial 中 calQuota / weeklyInfo 必须在 if (showQuotaBtn) 之外声明，防止展开详情弹窗抛出 ReferenceError
  const renderVialIdx = runtimeSrc.indexOf('function renderVial()');
  const ifQuotaIdx = runtimeSrc.indexOf('if (showQuotaBtn) {', renderVialIdx);
  const calQuotaIdx = runtimeSrc.indexOf('const calQuota = (showQuotaBtn || vialCardOpen)', renderVialIdx);
  assert.ok(renderVialIdx > 0 && ifQuotaIdx > renderVialIdx, '应定位到 renderVial 与 showQuotaBtn 分支');
  assert.ok(calQuotaIdx > renderVialIdx && calQuotaIdx < ifQuotaIdx, 'calQuota 必须在 if (showQuotaBtn) 之前计算');

  // 2. 透明画布玻璃主题（storm-glass / midnight）必须为 .text-background 与 voice-live-pill 提供反色兜底
  const stormCss = buildThemeCss('storm-glass');
  const midnightCss = buildThemeCss('midnight');
  const inkCss = buildThemeCss('ink-wash');
  assert.match(stormCss, /\[data-testid="voice-live-pill"\][\s\S]*?color:\s*var\(--primary-foreground\)\s*!important;/);
  assert.match(midnightCss, /\.text-background[\s\S]*?color:\s*var\(--primary-foreground\)\s*!important;/);
  assert.doesNotMatch(inkCss, /\[data-testid="voice-live-pill"\]/);
  assert.match(runtimeSrc, /voice-live-pill/);

  // 3. 官方用量扫描兼容 Base UI .agy-overlay 与 Refreshing... 状态守卫
  assert.match(runtimeSrc, /\[role="dialog"\],\s*\[role="menu"\],\s*\.agy-overlay/);
  assert.match(runtimeSrc, /matchedEl\.querySelector\('\[role="status"\]'\)/);

  // 4. Antigravity 2.40+ 新增英文 UI 文案汉化覆盖
  assert.equal(translateUiString('Start Voice mode'), '开启语音模式');
  assert.equal(translateUiString('Refreshing...'), '刷新中...');
  assert.equal(translateUiString('Customize Sidebar'), '自定义侧边栏');
  assert.equal(translateUiString('Not started'), '未开始');
  assert.equal(translateUiString('Updated 0:12'), '更新于 0:12');
  assert.equal(translateUiString('Updated 12月10日, 22:15'), '更新于 12月10日, 22:15');
  assert.equal(translateUiString('More options for Google Flow'), '更多「Google Flow」选项');

  // 5. 新版全系模型配额池归类
  assert.equal(classifyModelPool('gemini-4-neon-high'), 'geminiPro');
  assert.equal(classifyModelPool('gemini-4-carbon-medium'), 'geminiPro');
  assert.equal(classifyModelPool('gemini-4-hydrogen-medium'), 'geminiFlash');
  assert.equal(classifyModelPool('claude-opus-5-5'), 'claude');
  assert.equal(classifyModelPool('gpt-5-codex'), 'claude');
});

test('F9 额度耗尽检测、重置倒计时解析与自动续跑运行时回归检查', () => {
  // 1. 配额耗尽报错识别（真实 429 / RESOURCE_EXHAUSTED 命中；普通 EOF 与非耗尽预警不误判）
  assert.equal(
    isQuotaExhaustedError('transport error (ResourceExhausted, HTTP 429): You have exhausted your capacity on this model. Your quota will reset after 4h59m5s.'),
    true,
  );
  assert.equal(isQuotaExhaustedError('Model quota limit exceeded. Resets in 2h 15m'), true);
  assert.equal(isQuotaExhaustedError('Your AI credits balance is too low to continue.'), true);
  assert.equal(isQuotaExhaustedError('INSUFFICIENT_G1_CREDITS_BALANCE'), true);
  assert.equal(isQuotaExhaustedError('Resource has been exhausted (e.g. check quota).'), true);
  assert.equal(isQuotaExhaustedError('Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 36m6s.'), true);
  assert.equal(isQuotaExhaustedError('You have reached your 5-hour limit'), true);
  assert.equal(isQuotaExhaustedError('Too many requests, please wait 30s'), true);
  assert.equal(isQuotaExhaustedError('额度已用尽，重置倒计时：1 小时 30 分钟'), true);
  assert.equal(isQuotaExhaustedError('积分不足，无法继续'), true);
  assert.equal(isQuotaExhaustedError('API error (attempt 1): stream reading error: unexpected EOF'), false);
  assert.equal(isQuotaExhaustedError('Approaching your 5h limit (80% used)'), false);
  assert.equal(isQuotaExhaustedError('You have used some of your weekly limit, it will fully refresh in 3d'), false);
  assert.equal(isQuotaExhaustedError('Manage your model quota and credits.'), false);
  assert.equal(isQuotaExhaustedError('Normal assistant response text'), false);

  // 2. 重置倒计时解析（Go 风格紧凑时长、英文、中文、边界防误抓；严禁把 "5h limit" 误解析为 5 小时）
  assert.equal(
    parseQuotaResetDurationMs('You have exhausted your capacity on this model. Your quota will reset after 4h59m5s.'),
    ((4 * 3600) + (59 * 60) + 5) * 1000,
  );
  assert.equal(
    parseQuotaResetDurationMs('Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 36m6s.'),
    ((36 * 60) + 6) * 1000,
  );
  assert.equal(parseQuotaResetDurationMs('Your AI credits balance is too low to continue.'), 0);
  assert.equal(parseQuotaResetDurationMs('Your quota will reset after 3s.'), 3000);
  assert.equal(parseQuotaResetDurationMs('Resets in 2h 15m'), ((2 * 3600) + (15 * 60)) * 1000);
  assert.equal(parseQuotaResetDurationMs('重置倒计时：1 小时 20 分钟'), ((1 * 3600) + (20 * 60)) * 1000);
  assert.equal(parseQuotaResetDurationMs('Resets in <1m'), 60000);
  assert.equal(parseQuotaResetDurationMs('4h59m5s'), ((4 * 3600) + (59 * 60) + 5) * 1000);
  assert.equal(parseQuotaResetDurationMs('You have reached your 5h limit'), 0);
  assert.equal(parseQuotaResetDurationMs('You have reached your 7d weekly limit'), 0);
  assert.equal(parseQuotaResetDurationMs('HTTP 429 without duration'), 0);

  // 3. 本地 transcript.jsonl 尾部配额中断追踪与恢复清零（且不因已处理的 GENERIC 工具错误误报）
  const tmpBrain = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-quota-resume-test-'));
  try {
    const convId = 'conv-quota-resume-01';
    const logsDir = path.join(tmpBrain, convId, '.system_generated', 'logs');
    fs.mkdirSync(logsDir, { recursive: true });
    const tPath = path.join(logsDir, 'transcript.jsonl');
    const now = Date.now();

    const step1 = [
      JSON.stringify({ type: 'USER_INPUT', created_at: new Date(now - 60000).toISOString(), content: '继续重构核心模块' }),
      JSON.stringify({
        type: 'PLANNER_RESPONSE',
        status: 'DONE',
        created_at: new Date(now - 45000).toISOString(),
        model: 'gemini-4-neon-high',
        input_tokens: 12000,
        cache_read_tokens: 80000,
        output_tokens: 400,
      }),
      JSON.stringify({
        step_index: 12,
        source: 'SYSTEM',
        type: 'ERROR_MESSAGE',
        status: 'DONE',
        created_at: new Date(now - 10000).toISOString(),
        error: 'transport error (ResourceExhausted, HTTP 429): You have exhausted your capacity on this model. Your quota will reset after 1h20m5s.',
      }),
    ];
    fs.writeFileSync(tPath, step1.join('\n') + '\n', 'utf8');

    const snap1 = collectTelemetry({ conversationId: convId, brainDir: tmpBrain, nowMs: now });
    assert.equal(snap1.ok, true);
    assert.ok(snap1.current && snap1.current.quotaInterrupt, '尾部配额中断应被准确捕获');
    assert.equal(snap1.current.quotaInterrupt.pool, 'geminiPro');
    assert.equal(snap1.current.quotaInterrupt.resetMs, ((1 * 3600) + (20 * 60) + 5) * 1000);
    assert.ok(snap1.current.quotaInterrupt.resetAtMs > now);
    const gemPool = snap1.pools.find((p) => p.id === 'geminiPro');
    assert.ok(gemPool && gemPool.resetAtMs > now, '模型池应暴露 resetAtMs 精确时间戳');

    // 追加一条成功的 PLANNER_RESPONSE（模拟恢复续跑后继续执行）→ quotaInterrupt 应自动清零
    const resumedLine = JSON.stringify({
      type: 'PLANNER_RESPONSE',
      status: 'DONE',
      created_at: new Date(now + 2000).toISOString(),
      model: 'gemini-4-neon-high',
      input_tokens: 13000,
      cache_read_tokens: 85000,
      output_tokens: 600,
    });
    fs.appendFileSync(tPath, resumedLine + '\n', 'utf8');
    const snap2 = collectTelemetry({ conversationId: convId, brainDir: tmpBrain, nowMs: now + 3000 });
    assert.equal(snap2.current.quotaInterrupt, null, '后续规划轮次恢复成功后应自动清零 quotaInterrupt');
  } finally {
    fs.rmSync(tmpBrain, { recursive: true, force: true });
  }

  // 3b. Antigravity 2.40.0 会话数据库（conversations/<id>.db step_type=17）纯只读检测 + 后台多会话捕获 + Protobuf 时间戳解码
  const sampleMetaBuf = Buffer.from('0a0c08d58efcd80610f4ab90da01', 'hex');
  assert.equal(extractProtobufStepTimestampMs(sampleMetaBuf, '', 0), 1797195605000, 'Protobuf varint 时间戳应精确解码到秒');
  assert.equal(
    extractProtobufStepTimestampMs(null, '{"Date":["Sun, 13 Dec 2026 21:00:01 GMT"]}', 0),
    Date.parse('Sun, 13 Dec 2026 21:00:01 GMT'),
    '无 Protobuf 元数据时应能从 HTTP Date 头回退解析时间',
  );

  let DatabaseSyncCtor = null;
  try {
    const req = createRequire(import.meta.url);
    DatabaseSyncCtor = req('node:sqlite')?.DatabaseSync || null;
  } catch (_) {}
  if (DatabaseSyncCtor) {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-convdb-quota-test-'));
    try {
      const brainDir = path.join(tmpRoot, 'brain');
      const convsDir = path.join(tmpRoot, 'conversations');
      fs.mkdirSync(brainDir, { recursive: true });
      fs.mkdirSync(convsDir, { recursive: true });

      const now = 1797196500000; // 比 sampleMetaBuf (1797195605000) 晚 ~15 分钟
      const createDb = (cid, rows) => {
        const dbPath = path.join(convsDir, `${cid}.db`);
        const db = new DatabaseSyncCtor(dbPath);
        db.exec('CREATE TABLE steps (idx INTEGER PRIMARY KEY, step_type INTEGER, status INTEGER, metadata BLOB, error_details BLOB, step_payload BLOB)');
        const ins = db.prepare('INSERT INTO steps (idx, step_type, status, metadata, error_details, step_payload) VALUES (?, ?, ?, ?, ?, ?)');
        for (const r of rows) {
          ins.run(r.idx, r.step_type, r.status ?? 3, r.metadata ?? null, r.error_details ?? null, r.step_payload ?? null);
        }
        db.close();
        return dbPath;
      };

      // 会话 A（前台）：尾部 step_type=17，Your AI credits balance is too low (无倒计时，真实 Antigravity 2.40.0 格式)
      const convA = 'conv-active-credits-01';
      fs.mkdirSync(path.join(brainDir, convA, '.system_generated', 'logs'), { recursive: true });
      fs.writeFileSync(
        path.join(brainDir, convA, '.system_generated', 'logs', 'transcript.jsonl'),
        JSON.stringify({ type: 'PLANNER_RESPONSE', status: 'DONE', created_at: new Date(now - 60000).toISOString(), model: 'gemini-4-neon-high', input_tokens: 1000, cache_read_tokens: 9000, output_tokens: 120 }) + '\n',
        'utf8',
      );
      const dbA = createDb(convA, [
        { idx: 1, step_type: 15, step_payload: Buffer.from('normal step', 'utf8') },
        {
          idx: 2,
          step_type: 17,
          metadata: sampleMetaBuf,
          step_payload: Buffer.from('/Your AI credits balance is too low to continue.\0NRESOURCE_EXHAUSTED (code 429): Resource has been exhausted (e.g. check quota).\0"reason":"INSUFFICIENT_G1_CREDITS_BALANCE"', 'utf8'),
        },
      ]);

      // 会话 B（后台）：尾部 step_type=17，Individual quota reached + Resets in 36m6s
      const convB = 'conv-bg-quota-02';
      createDb(convB, [
        {
          idx: 10,
          step_type: 17,
          metadata: sampleMetaBuf,
          step_payload: Buffer.from('Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 36m6s.\0RESOURCE_EXHAUSTED (code 429)', 'utf8'),
        },
      ]);

      // 会话 C（已恢复非尾部错误）+ 会话 D（尾部为普通网络 EOF 错误）：均不得误报
      const convC = 'conv-recovered-03';
      createDb(convC, [
        { idx: 5, step_type: 17, metadata: sampleMetaBuf, step_payload: Buffer.from('Your AI credits balance is too low to continue.', 'utf8') },
        { idx: 6, step_type: 15, metadata: sampleMetaBuf, step_payload: Buffer.from('recovered assistant reply', 'utf8') },
      ]);
      const convD = 'conv-network-eof-04';
      createDb(convD, [
        { idx: 8, step_type: 17, metadata: sampleMetaBuf, step_payload: Buffer.from('API error (attempt 1): stream reading error: unexpected EOF', 'utf8') },
      ]);

      const directA = inspectConversationDbQuotaInterrupt(dbA, convA, 'gemini-4-neon-high', now);
      assert.ok(directA, '应能直接从 conversations/<id>.db 识别尾部配额中断');
      assert.equal(directA.source, 'conv-db');
      assert.equal(directA.stepIdx, 2);
      assert.equal(directA.ts, 1797195605000);
      assert.equal(directA.isCreditsLow, true);
      assert.equal(directA.hasExplicitReset, false);

      const snapDb = collectTelemetry({ conversationId: convA, brainDir, conversationsDir: convsDir, nowMs: now });
      assert.equal(snapDb.ok, true);
      assert.ok(snapDb.current && snapDb.current.quotaInterrupt, '当前会话应合并 conv-db 的尾部配额中断');
      assert.equal(snapDb.current.quotaInterrupt.source, 'conv-db');
      assert.equal(snapDb.quotaInterrupts.length, 2, '跨会话 quotaInterrupts 应精准捕获前台 + 后台两个中断会话，且排除已恢复和 EOF 会话');
      const ids = snapDb.quotaInterrupts.map((q) => q.convId).sort();
      assert.deepEqual(ids, [convA, convB].sort());
      const bgItem = snapDb.quotaInterrupts.find((q) => q.convId === convB);
      assert.equal(bgItem.resetMs, ((36 * 60) + 6) * 1000);
      assert.equal(bgItem.hasExplicitReset, true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  }

  // 4. 运行时产物语法有效且完整包含自动续跑核心状态机、UI 横幅、配额卡与设置入口
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'storm-glass' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /function armQuotaAutoResume\(/);
  assert.match(runtimeSrc, /function executeQuotaAutoResume\(/);
  assert.match(runtimeSrc, /function detectDomQuotaBanner\(/);
  assert.match(runtimeSrc, /function findNativeRetryButton\(/);
  assert.match(runtimeSrc, /function submitComposerPrompt\(/);
  assert.match(runtimeSrc, /function renderAutoResumeBanner\(/);
  assert.match(runtimeSrc, /额度耗尽自动续跑/);
  assert.match(runtimeSrc, /data-ar-prompt="1"/);
  assert.match(runtimeSrc, /getAutoResumeState\(/);

  // 5. 深度审查回归保护：跨会话队列、后台中断入队、会话内提示卡片与定点取消、防 RESUMING 卡死、长周期 6h 探测、防短回复误重试、aria-label 标题提取、防 "5h limit" 误解析
  assert.match(runtimeSrc, /telemetry && Array\.isArray\(telemetry\.quotaInterrupts\)/);
  assert.match(runtimeSrc, /function isConvAlreadyQueued\(/);
  assert.match(runtimeSrc, /function readConversationTitleById\(/);
  assert.match(runtimeSrc, /function renderAutoResumeInlineNotice\(/);
  assert.match(runtimeSrc, /function cancelQuotaAutoResumeForConv\(/);
  assert.match(runtimeSrc, /function snoozeQuotaAutoResumeForConv\(/);
  assert.match(runtimeSrc, /function triggerQuotaAutoResumeForConv\(/);
  assert.match(runtimeSrc, /ar-inline-notice/);
  assert.match(runtimeSrc, /取消自动续跑/);
  assert.match(runtimeSrc, /el\.closest\('\[data-agy-injected\]'\)/);
  assert.match(runtimeSrc, /const inlineShown = renderAutoResumeInlineNotice\(\)/);
  assert.match(runtimeSrc, /sideLink\.getAttribute\('aria-label'\)/);
  assert.match(runtimeSrc, /t\.status === 'RESUMING'/);
  assert.match(runtimeSrc, /quotaProbeCount/);
  assert.match(runtimeSrc, /waitedTotalMs < 6 \* 3600000/);
  assert.match(runtimeSrc, /AUTO_RESUME_QUOTA_ACTION_BTN_RE/);
  assert.match(runtimeSrc, /const newStepOk = Boolean\(/);
  assert.match(runtimeSrc, /autoResumeVerifyRunDurationMs >= 1500/);
  assert.match(runtimeSrc, /typeof navigateToConversation === 'function'/);
  assert.match(runtimeSrc, /AUTO_RESUME_PURE_DUR_RE\.test\(text\)/);
  assert.match(runtimeSrc, /streeNativeTitles && streeNativeTitles\.has\(cid\)/);
});

test('Antigravity 2.41+ 适配：新增汉化词条与正则、官方额度刷新按钮联动与嵌套 .dark 变量加固', () => {
  // 1. Antigravity 2.41.0 / 2.41.1 新增精确词条
  const exactCases = [
    ['Refresh plan and quota', '刷新计划与额度'],
    ['Refresh quota and credits data', '刷新额度与积分数据'],
    ['Manage your model quota and credits.', '管理你的模型配额与 AI 积分。'],
    ['Model Quota', '模型额度'],
    ['Model Credits', '模型积分'],
    ['Enable AI credit overages', '启用 AI 积分超额抵扣'],
    ['See Activity', '查看明细'],
    ['Get More AI Credits', '获取更多 AI 积分'],
    ['Search Settings', '搜索设置'],
    ['Environment', '运行环境'],
    ['Show All', '显示全部'],
    ['Browsing data', '浏览数据'],
    ['Manage', '管理'],
    ['Enter a URL (e.g. http://localhost:8080)', '输入网址（例如 http://localhost:8080）'],
    ['Typeahead menu', '候选菜单'],
    ['Zoom', '缩放'],
    ['New', '新'],
    ['Cancel (Ctrl+D)', '中断生成 (Ctrl+D)'],
  ];
  for (const [en, zh] of exactCases) {
    assert.equal(translateUiString(en), zh, `精确词条 "${en}" 应译为 "${zh}"`);
  }

  // 2. 动态正则词条（不误伤文件名、URL 与代码）
  assert.equal(translateUiString('Available AI credits: 0'), '可用 AI 积分：0');
  assert.equal(translateUiString('Available AI credits: 1,250'), '可用 AI 积分：1,250');
  assert.equal(translateUiString('Cancel (Cmd+D)'), '中断生成 (Cmd+D)');
  assert.equal(translateUiString('Project: Antigravity Plugins'), '项目：Antigravity Plugins');
  assert.equal(translateUiString('Plugin: google-flow'), '插件：google-flow');
  assert.equal(translateUiString('Close FEATURE-SPEC-v4.0.md'), '关闭 FEATURE-SPEC-v4.0.md');
  assert.equal(translateUiString('2 lines added, 0 lines removed'), '新增 2 行，删除 0 行');
  assert.equal(translateUiString('Send feedback as demo@example.com'), '以 demo@example.com 身份提交反馈');
  assert.equal(translateUiString('Remove shortcut Ctrl+J for Toggle Terminal'), '移除「Toggle Terminal」的快捷键 Ctrl+J');
  assert.equal(translateUiString('Add shortcut for Toggle Terminal'), '为「Toggle Terminal」添加快捷键');
  assert.equal(translateUiString('Shortcut Ctrl+` for Toggle Terminal'), null, '含反引号的代码风格串应被 isCodeLikeText 保护');
  assert.equal(translateUiString('Shortcut Ctrl+Shift+5 for Split Terminal'), '「Split Terminal」快捷键：Ctrl+Shift+5');
  assert.equal(translateUiString('https://example.com/Close/foo'), null);
  assert.equal(translateUiString('runtime-bundle.mjs'), null);

  // 3. 主题 CSS 覆盖嵌套 .dark 与 .theme-standalone 容器
  const lightCss = buildThemeCss('warm-paper');
  assert.match(lightCss, /html\[data-agy-suite-theme="warm-paper"\] \.theme-standalone,/);
  assert.match(lightCss, /html\[data-agy-suite-theme="warm-paper"\] \.dark,/);

  // 4. 运行时产物语法与 2.41+ 官方刷新联动及慢网轮询回归校验
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'midnight' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /model-selector-header-refresh/);
  assert.match(runtimeSrc, /hasHeaderRefreshSpin/);
  assert.match(runtimeSrc, /tries < 8 && !officialQuotaRetryTimer/);
  assert.match(runtimeSrc, /data-holo-act="refresh-official-usage"/);
  assert.match(runtimeSrc, /refreshOfficialUsage:/);
  assert.match(runtimeSrc, /Available AI credits:/);
  assert.match(runtimeSrc, /lines\?\\s\+added/);
  assert.match(runtimeSrc, /sel \+ ' \.theme-standalone, ' \+ sel \+ ' \.dark, '/);

  // 5. Antigravity 2.41.3 补全词条、文件树保护与 openNativeUsageView 防误关轮询回归
  const exact2413Cases = [
    ['Global Permissions', '全局权限'],
    ['Permission preset', '权限预设'],
    ['Tool permissions', '工具权限'],
    ['Tool Permissions', '工具权限'],
    ['Network access rules', '网络访问规则'],
    ['File access rules', '文件访问规则'],
    ['Terminal commands', '终端命令'],
    ['MCP tools', 'MCP 工具'],
    ['Mcp Tools', 'MCP 工具'],
    ['Plugin permissions', '插件权限'],
    ['Hide name and email', '隐藏姓名与邮箱'],
    ['Upgrade to AI Ultra', '升级至 AI Ultra'],
    ['Seasonal touches', '节日装饰细节'],
    ['Small holiday details through Jan 1', '在 1 月 1 日前展示细微节日装点'],
    ['Voice volume', '语音音量'],
    ['Drag to select a region to comment', '拖动框选区域以添加批注'],
    ['Pull Requests', '拉取请求'],
    ['Side Questions', '侧边追问'],
    ['Modified Files', '已修改文件'],
    ['Group By', '分组方式'],
    ['Sort By', '排序方式'],
    ['Manual Order', '手动排序'],
    ['Archived Only', '仅看已归档'],
    ['Show in Sidebar', '在侧边栏显示'],
  ];
  for (const [en, zh] of exact2413Cases) {
    assert.equal(translateUiString(en), zh, `2.41.3 精确词条 "${en}" 应译为 "${zh}"`);
  }
  assert.equal(translateUiString('12 excluded'), '已排除 12 项');
  assert.equal(translateUiString('Select model, current: Gemini 4 Neon High'), '选择模型（当前：Gemini 4 Neon High）');
  assert.equal(
    translateUiString('Select model, current: Gemini 4 Neon High. Applies to /btw and messages sent after this turn'),
    '选择模型（当前：Gemini 4 Neon High；将应用于 /btw 与本轮后的消息）',
  );
  assert.equal(translateUiString('Agent permissions preset selector, current: Turbo'), '智能体权限预设（当前：Turbo）');
  assert.equal(
    translateUiString('Agent permissions preset: Turbo, Permissions cannot be changed while the agent is running'),
    '智能体权限预设：Turbo（智能体运行期间无法更改）',
  );

  // 文件树、路径面包屑与项目名称均应被保护，避免短词误翻真实目录名
  assert.match(runtimeSrc, /\[data-testid="tab-file-tree-sidebar"\]/);
  assert.match(runtimeSrc, /\[data-testid="breadcrumb-segment"\]/);
  assert.match(runtimeSrc, /\[data-testid="project-header-name"\]/);

  // openNativeUsageView 需具备菜单已展开复用 + 短轮询等待渲染
  assert.match(runtimeSrc, /const findVisibleUsage = \(\) =>/);
  assert.match(runtimeSrc, /if \(!usageItem && !refreshBtn\)/);
  assert.match(runtimeSrc, /for \(let i = 0; i < 10; i\+\+\)/);
});

test('Antigravity 2.42–2.43.1 适配：原生中文配额校准、Gemini Helium 池归类、原生 /theme 壁纸解耦与主题预设 WCAG 校验', () => {
  // 1. Gemini Helium / Argon / Orchestrator 模型池归类与官方中文「点数 / 限额」错误识别
  assert.equal(classifyModelPool('gemini-helium-high'), 'geminiFlash');
  assert.equal(classifyModelPool('gemini-4-helium-xhigh'), 'geminiFlash');
  assert.equal(classifyModelPool('gemini-4-hydrogen-tiered-high'), 'geminiFlash');
  assert.equal(classifyModelPool('gemini-4-carbon-high'), 'geminiPro');
  assert.equal(classifyModelPool('gemini-4-argon-high'), 'geminiPro');
  assert.equal(classifyModelPool('gemini-pro-orchestrator'), 'geminiPro');
  assert.equal(classifyModelPool('claude-opus-5-5'), 'claude');

  assert.equal(isQuotaExhaustedError('您的 AI 点数余额过低，无法继续。'), true);
  assert.equal(isQuotaExhaustedError('已达到 5 小时限额，请稍后再试。'), true);
  assert.equal(isQuotaExhaustedError('配额已用完，超出速率限制'), true);
  assert.equal(isQuotaExhaustedError('您已使用 80% 的每周限额'), false, '80% 预警文案不得误判为配额耗尽');
  assert.equal(
    parseQuotaResetDurationMs('您已使用部分 5 小时限额，该限额将在 4 小时 51 分钟后完全刷新。'),
    ((4 * 3600) + (51 * 60)) * 1000,
  );

  // 2. 2.42.0 – 2.43.1 新增词条与官方中文残余混合文案翻译
  const exact243Cases = [
    ['Refreshing…', '正在刷新…'],
    ['Language', '语言'],
    ['System Default', '系统默认设置'],
    ['Default (Mendel)', '默认引擎 (Mendel)'],
    ['Manage your plan, model quota, and AI credits.', '管理你的订阅方案、模型配额与 AI 积分。'],
    ['Configure model selection, orchestrator routing, and API keys.', '配置模型选择、编排器路由与 API 密钥。'],
    ['API Keys', 'API 密钥'],
    ['Using your Gemini API key', '当前使用个人 Gemini API 密钥'],
    ['Manage API Key', '管理 API 密钥'],
    ['Add to Chat', '添加到对话'],
    ['Needs review', '待审查'],
    ['Show tool arguments', '展开工具参数'],
    ['Hide tool arguments', '收起工具参数'],
    ['Raw', '源码'],
    ['Word Wrap', '自动换行'],
    ['Restricted Mode', '受限模式'],
    ['Workspace Trust', '工作区信任'],
    ['Trust Workspace', '信任此工作区'],
    ['Load external image', '加载外部图片'],
  ];
  for (const [en, zh] of exact243Cases) {
    assert.equal(translateUiString(en), zh, `2.43 词条 "${en}" 应译为 "${zh}"`);
  }
  assert.equal(translateUiString('4 turns'), '4 轮对话');
  assert.equal(translateUiString('Worked for 1h 25m'), '已耗时 1 小时 25 分钟');
  assert.equal(
    translateUiString('Updating and releasing Antigravity theme，4 turns'),
    'Updating and releasing Antigravity theme，4 轮对话',
  );
  assert.equal(translateUiString('更新并发布主题，12 turns'), '更新并发布主题，12 轮对话');

  // 3. 原生默认模式效率组件解耦 CSS 校验（零覆盖 :root 主题变量与壁纸）
  assert.equal(buildThemeCss('native'), '');
  const nativeWidgetsCss = buildNativeWidgetsCss();
  assert.match(nativeWidgetsCss, /\.agy-inline-effort/);
  assert.match(nativeWidgetsCss, /\.agy-inline-telemetry/);
  assert.match(nativeWidgetsCss, /\.agy-composer-ctx-strip/);
  assert.match(nativeWidgetsCss, /\.agy-stree-overlay/);
  assert.match(nativeWidgetsCss, /pre\[data-agy-fold-bound="1"\]/);
  assert.doesNotMatch(nativeWidgetsCss, /--home-glow:/, '原生组件样式不得覆盖官方 /theme 壁纸与辉光变量');

  // 4. 在最小化 DOM 沙盒中实测运行时的 parseOfficialQuotaText（覆盖三种真实 2.43.1 DOM 文本格式）
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'midnight' });
  assert.doesNotThrow(() => new Function(runtimeSrc));
  assert.match(runtimeSrc, /\[data-testid="model-quota-panel"\]/);
  assert.match(runtimeSrc, /\[data-testid="models-quota-section"\]/);
  assert.match(runtimeSrc, /hasOwnStatusRegion/);
  assert.match(runtimeSrc, /justTriggeredRefresh/);
  assert.match(runtimeSrc, /backfilledBase/);
  assert.match(runtimeSrc, /正在刷新/);
  assert.match(runtimeSrc, /app-logo-menu-suite-update/);
  assert.match(runtimeSrc, /worked-for/);
  assert.match(runtimeSrc, /model-selector-effort-group/);
  assert.match(runtimeSrc, /info\.isOrchestrator/);
  assert.match(runtimeSrc, /nativeThemeObserver/);

  // 提取运行时内的 parseDurationTextToMs / parseQuotaSectionBlock / parseOfficialQuotaText 实测行为
  const fnStart = runtimeSrc.indexOf('function parseDurationTextToMs(');
  const fnEnd = runtimeSrc.indexOf('function scanOfficialUsagePopover(', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart, '应能定位配额解析函数体');
  const parserFactory = new Function(`${runtimeSrc.slice(fnStart, fnEnd)}\nreturn { parseDurationTextToMs, parseOfficialQuotaText };`);
  const { parseDurationTextToMs: parseDur, parseOfficialQuotaText: parseQuota } = parserFactory();

  assert.equal(parseDur('45 秒'), 45000);
  assert.equal(parseDur('2m 30s'), 150000);

  // 格式 A：2.43.1 模型菜单「查看用量」（langZh=true）
  const fmtA = parseQuota('用量Gemini 模型额度每周额度剩余 97%重置倒计时：6 天 23 小时5 小时额度剩余 89%重置倒计时：4 小时 55 分钟Claude 与 GPT 模型额度每周额度剩余 100%5 小时额度剩余 100%');
  assert.ok(fmtA && fmtA.gemini && fmtA.claude);
  assert.equal(fmtA.gemini.weekly.pct, 97);
  assert.equal(fmtA.gemini.fiveH.pct, 89);
  assert.equal(fmtA.gemini.fiveH.resetMs, ((4 * 3600) + (55 * 60)) * 1000);
  assert.equal(fmtA.claude.fiveH.pct, 100);

  // 格式 B：2.43.1 模型菜单「查看用量」（langZh=false，官方原生中英混排）
  const fmtB = parseQuota('用量正在刷新…Gemini ModelsWeekly limit剩余 95%Resets in 6d 23h5h limit剩余 80%Resets in 4h 49mClaude and GPT modelsWeekly limit剩余 100%5h limit剩余 100%');
  assert.ok(fmtB && fmtB.gemini && fmtB.claude);
  assert.equal(fmtB.gemini.weekly.pct, 95);
  assert.equal(fmtB.gemini.fiveH.pct, 80);
  assert.equal(fmtB.gemini.fiveH.resetMs, ((4 * 3600) + (49 * 60)) * 1000);
  assert.equal(fmtB.claude.weekly.pct, 100);

  // 格式 C：2.43.1 新拆分的「设置 > 用量」页面（官方原生中文完整句式）
  const fmtC = parseQuota('方案您的方案：Google AI ProGemini 模型每周剩余限额您已使用部分每周限额，该限额将在 6 天 23 小时后完全刷新。95%5 小时剩余限额您已使用部分 5 小时限额，该限额将在 4 小时 51 分钟后完全刷新。80%Claude 和 GPT 模型每周剩余限额100%5 小时剩余限额100%');
  assert.ok(fmtC && fmtC.gemini && fmtC.claude);
  assert.equal(fmtC.gemini.weekly.pct, 95);
  assert.equal(fmtC.gemini.weekly.resetMs, ((6 * 86400) + (23 * 3600)) * 1000);
  assert.equal(fmtC.gemini.fiveH.pct, 80);
  assert.equal(fmtC.gemini.fiveH.resetMs, ((4 * 3600) + (51 * 60)) * 1000);
  assert.equal(fmtC.claude.fiveH.pct, 100);

  // 5. 仓库 plugin/zh-cn-experience 内置 2.43.0 官方规范 /theme 预设与壁纸资产完整性及 WCAG AA 对比度校验
  const pluginDir = path.resolve(__testDir, '..', '..', 'plugin', 'zh-cn-experience');
  const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, 'plugin.json'), 'utf8'));
  const allowedPluginKeys = new Set(['name', 'description', 'logo', 'suggestedPrompts', 'displayName', 'version', 'author', 'homepage', 'repository', 'disabled']);
  for (const k of Object.keys(manifest)) {
    assert.ok(allowedPluginKeys.has(k), `plugin.json 不应包含未知顶层字段: ${k}`);
  }

  const themesDir = path.join(pluginDir, 'themes');
  const themeFiles = fs.readdirSync(themesDir).filter((f) => f.endsWith('.json')).sort();
  assert.ok(themeFiles.length >= 4, '应至少内置 4 套官方规范原生主题预设');

  const reservedLabels = new Set([
    'Default', 'Catppuccin', 'Everforest', 'Gruvbox Material',
    'Default Light', 'Legacy Light', 'One Light', 'Solarized Light',
    'Default Dark', 'Legacy Dark', 'Dracula', 'Monokai', 'Nord', 'One Dark Pro', 'Solarized Dark', 'Tokyo Night', 'Vesper',
  ]);
  const relLum = (hex) => {
    const h = hex.replace('#', '');
    const rgb = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const contrast = (a, b) => {
    const l1 = relLum(a);
    const l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const seenIds = new Set();
  for (const tf of themeFiles) {
    const full = path.join(themesDir, tf);
    const raw = fs.readFileSync(full, 'utf8');
    assert.ok(Buffer.byteLength(raw, 'utf8') <= 64 * 1024, `${tf} 必须 <= 64 KiB`);
    const t = JSON.parse(raw);
    assert.ok(t.id && !seenIds.has(t.id), `${tf} id 必须唯一`);
    seenIds.add(t.id);
    assert.ok(t.label && !reservedLabels.has(t.label), `${tf} label 不得占用官方保留名称`);
    assert.ok(t.mode === 'light' || t.mode === 'dark');

    // 核心 seeds 必须为不透明 6 位 #rrggbb（官方规范会丢弃 #rrggbbaa 核心种子）
    for (const coreKey of ['background', 'foreground', 'primary', 'primaryForeground', 'codeForeground']) {
      assert.match(t.seeds[coreKey], /^#[0-9a-fA-F]{6}$/, `${tf} seeds.${coreKey} 必须为不透明 #rrggbb`);
    }
    // WCAG AA 对比度阈值（正文与主按钮 >= 4.5:1，代码/状态色/注释 >= 3.0:1）
    assert.ok(contrast(t.seeds.foreground, t.seeds.background) >= 4.5, `${tf} foreground/background 对比度需 >= 4.5`);
    assert.ok(contrast(t.seeds.foreground, t.seeds.card) >= 4.5, `${tf} foreground/card 对比度需 >= 4.5`);
    assert.ok(contrast(t.seeds.primaryForeground, t.seeds.primary) >= 4.5, `${tf} primaryForeground/primary 对比度需 >= 4.5`);
    for (const accentKey of ['codeForeground', 'link', 'success', 'warning', 'error']) {
      assert.ok(contrast(t.seeds[accentKey], t.seeds.background) >= 3.0, `${tf} ${accentKey}/background 对比度需 >= 3.0`);
      assert.ok(contrast(t.seeds[accentKey], t.seeds.card) >= 3.0, `${tf} ${accentKey}/card 对比度需 >= 3.0`);
    }
    if (t.syntax && t.syntax.comment) {
      assert.ok(contrast(t.syntax.comment, t.seeds.background) >= 3.0, `${tf} syntax.comment/background 对比度需 >= 3.0`);
    }

    if (t.wallpapers) {
      for (const surface of Object.keys(t.wallpapers)) {
        assert.ok(['home', 'chat', 'chatColumn'].includes(surface), `${tf} 未知壁纸表面 ${surface}`);
        const wp = t.wallpapers[surface];
        assert.ok(wp.src && !path.isAbsolute(wp.src) && !/^https?:/i.test(wp.src));
        const wpPath = path.join(pluginDir, wp.src);
        assert.ok(fs.existsSync(wpPath), `${tf} 壁纸文件不存在: ${wp.src}`);
        const svgRaw = fs.readFileSync(wpPath, 'utf8');
        assert.ok(Buffer.byteLength(svgRaw, 'utf8') <= 512 * 1024, `${wp.src} 必须 <= 512 KiB`);
        assert.match(svgRaw.trim(), /^<svg\s+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
        const svgWithoutNs = svgRaw.replace(/xmlns(?::\w+)?="http:\/\/www\.w3\.org\/[^"]+"/g, '');
        assert.doesNotMatch(svgWithoutNs, /<!DOCTYPE|<script|https?:\/\//i, `${wp.src} 不得含 DTD、脚本或外部子资源`);
      }
    }
  }
});

test('F9 自动续跑 Lexical 2.43+ 发送修复：防续跑提示词误判草稿 12s 死循环、立即继续强制发送与配额锁定清理', async () => {
  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'midnight' });
  assert.doesNotThrow(() => new Function(runtimeSrc));

  // 提取真实运行时中的 Lexical 读写与 submitComposerPrompt 函数进行行为级沙盒实测
  const startA = runtimeSrc.indexOf('function getLexicalEditor(');
  const endA = runtimeSrc.indexOf('async function resolvePromptTemplateVars(', startA);
  const startB = runtimeSrc.indexOf('let lastAutoResumeInsertedPrompt = ');
  const endB = runtimeSrc.indexOf('function notifyAutoResumeEvent(', startB);
  assert.ok(startA > 0 && endA > startA && startB > 0 && endB > startB, '应能提取 Lexical 与 submitComposerPrompt 实现');

  // 构造高拟真 Antigravity 2.43.1 Lexical + [data-testid="send-button"] 沙盒
  const createSandbox = ({ initialLexText = '', initialDomText = '', quotaLocked = false, unlockOnRefresh = false } = {}) => {
    let lexText = initialLexText;
    let running = false;
    let locked = quotaLocked;
    let sendClicks = 0;
    let refreshClicks = 0;

    const cmdSelectAll = { type: 'SELECT_ALL_COMMAND' };
    const cmdInsert = { type: 'CONTROLLED_TEXT_INSERTION_COMMAND' };
    const cmdRemove = { type: 'REMOVE_TEXT_COMMAND' };
    const commands = new Map([
      [cmdSelectAll, new Set()],
      [cmdInsert, new Set()],
      [cmdRemove, new Set()],
    ]);

    const sendBtn = {
      disabled: locked || lexText.trim().length === 0,
      hasAttribute: () => false,
      closest: () => null,
      getAttribute(k) {
        if (k === 'data-testid') return 'send-button';
        if (k === 'data-tooltip-id') return 'input-send-button-send-tooltip';
        return null;
      },
      click() {
        if (this.disabled) return;
        sendClicks += 1;
        lexText = '';
        ed.textContent = '';
        running = true;
        syncSendBtn();
      },
      dispatchEvent() {},
    };

    const syncSendBtn = () => {
      sendBtn.disabled = locked || lexText.trim().length === 0;
    };

    const ed = {
      tagName: 'DIV',
      textContent: initialDomText || initialLexText,
      getClientRects: () => [{ width: 600, height: 40 }],
      focus() {},
      dispatchEvent() {},
      closest(sel) {
        if (sel === '.surface-composer-card') return card;
        return null;
      },
      __lexicalEditor: {
        _commands: commands,
        focus(cb) { if (typeof cb === 'function') cb(); },
        getEditorState() {
          return {
            toJSON: () => ({
              root: {
                type: 'root',
                children: lexText
                  ? [{ type: 'paragraph', children: [{ type: 'text', text: lexText }] }]
                  : [{ type: 'paragraph', children: [] }],
              },
            }),
          };
        },
        dispatchCommand(cmd, payload) {
          if (cmd === cmdSelectAll) return true;
          if (cmd === cmdInsert && typeof payload === 'string') {
            lexText = payload;
            ed.textContent = payload;
            syncSendBtn();
            return true;
          }
          if (cmd === cmdRemove) {
            lexText = '';
            ed.textContent = '';
            syncSendBtn();
            return true;
          }
          return false;
        },
      },
    };

    const card = {
      querySelector(sel) {
        if (sel.includes('send-button-pending')) return null;
        return null;
      },
      querySelectorAll(sel) {
        if (sel.includes('button')) return [sendBtn];
        return [];
      },
    };

    const refreshBtn = {
      disabled: false,
      closest: () => null,
      getClientRects: () => [{ width: 24, height: 24 }],
      getBoundingClientRect: () => ({ width: 24, height: 24 }),
      click() {
        refreshClicks += 1;
        if (unlockOnRefresh) {
          locked = false;
          syncSendBtn();
        }
      },
    };

    const trigBtn = {
      click() {},
    };

    const fakeDoc = {
      documentElement: { classList: { add() {}, remove() {} } },
      body: { dispatchEvent() {} },
      getElementById(id) {
        if (id === 'input-send-button-send-tooltip' && locked) {
          return { textContent: '已达到 5 小时限额，请稍后再试。' };
        }
        return null;
      },
      querySelector(sel) {
        if (sel === '[data-testid="model-selector-trigger"]') return trigBtn;
        if (sel === '[data-testid="model-selector-header-refresh"]') return refreshBtn;
        if (sel === '[data-testid="model-selector-panel"]') return null;
        if (sel === '.surface-composer-card') return card;
        return null;
      },
      querySelectorAll() {
        return [];
      },
    };

    const factory = new Function(
      'deps',
      `
      const HOST_ID = 'agy-theme-suite-host';
      const PAYLOAD = { defaults: { quotaResumePrompt: '继续执行刚才因额度不足中断的任务' } };
      const state = { quotaResumePrompt: '继续执行刚才因额度不足中断的任务' };
      let officialQuotaForceRefreshAt = 0;
      let effortInternalEscape = false;
      const document = deps.document;
      const getComputedStyle = () => ({ display: 'flex', visibility: 'visible' });
      const getActiveChatPane = () => null;
      const getComposerInputEl = () => deps.ed;
      const isAgentRunningNow = () => deps.isRunning();
      const isQuotaErrorText = (s) => /限额|credits|quota/i.test(String(s || ''));
      ${runtimeSrc.slice(startA, endA)}
      ${runtimeSrc.slice(startB, endB)}
      return { submitComposerPrompt, readComposerDraftText };
      `,
    );

    const api = factory({
      document: fakeDoc,
      ed,
      isRunning: () => running,
    });

    return {
      api,
      getLexText: () => lexText,
      getDomText: () => ed.textContent,
      isRunning: () => running,
      getSendClicks: () => sendClicks,
      getRefreshClicks: () => refreshClicks,
    };
  };

  // 场景 1：空白 Lexical 输入框 -> 通过 CONTROLLED_TEXT_INSERTION_COMMAND 写入并点击 send-button 成功发送
  const s1 = createSandbox();
  const r1 = await s1.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: false });
  assert.equal(r1.ok, true);
  assert.equal(r1.method, 'composer-btn');
  assert.equal(s1.getSendClicks(), 1);
  assert.equal(s1.isRunning(), true);
  assert.equal(s1.getLexText(), '');

  // 场景 2（用户实测复现场景）：输入框已残留「继续执行刚才因额度不足中断的任务」，点击「立即继续」或定时触发均绝不误判为草稿进入 12s 倒计时！
  const s2 = createSandbox({ initialLexText: '继续执行刚才因额度不足中断的任务' });
  const r2 = await s2.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: true });
  assert.equal(r2.ok, true, '残留续跑提示词时点击立即继续必须直接发送，不得进入 12s 草稿倒计时');
  assert.equal(Boolean(r2.deferred), false);
  assert.equal(s2.getSendClicks(), 1);
  assert.equal(s2.getLexText(), '');

  const s2Auto = createSandbox({ initialLexText: '继续执行刚才因额度不足中断的任务' });
  const r2Auto = await s2Auto.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: false });
  assert.equal(r2Auto.ok, true, '残留续跑提示词时自动定时重试也必须直接发送，不得卡在草稿提示');
  assert.equal(s2Auto.getSendClicks(), 1);

  // 场景 3：输入框有用户自己写的其它草稿 -> 自动定时安全延后；但用户主动点「立即继续」则直接发送用户当前文本
  const s3Auto = createSandbox({ initialLexText: '顺便帮我查一下另一个接口' });
  const r3Auto = await s3Auto.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: false });
  assert.equal(r3Auto.ok, false);
  assert.equal(r3Auto.deferred, true);
  assert.equal(s3Auto.getLexText(), '顺便帮我查一下另一个接口', '后台定时不得覆盖或误发用户草稿');

  const s3Manual = createSandbox({ initialLexText: '继续执行刚才因额度不足中断的任务，顺便跑测试' });
  const r3Manual = await s3Manual.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: true });
  assert.equal(r3Manual.ok, true, '手动点立即继续应立即提交输入框内修改后的文本');
  assert.equal(s3Manual.getSendClicks(), 1);

  // 场景 4：长时间挂机后前端 hasQuotaOrCredits 缓存未刷新导致 send-button 禁用 -> 自动触发静默配额刷新解锁并发送
  const s4 = createSandbox({ quotaLocked: true, unlockOnRefresh: true });
  const r4 = await s4.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: false });
  assert.equal(r4.ok, true);
  assert.equal(s4.getRefreshClicks(), 1, '发现 send-button 禁用时应自动触发原生配额刷新');
  assert.equal(s4.getSendClicks(), 1);

  // 场景 5：服务端额度确实尚未恢复（刷新后 send-button 仍禁用）-> 绝不伪造 ok:true，且自动清空我们写入的续跑词避免污染输入框！
  const s5 = createSandbox({ quotaLocked: true, unlockOnRefresh: false });
  const r5 = await s5.api.submitComposerPrompt('继续执行刚才因额度不足中断的任务', { manualTrigger: true });
  assert.equal(r5.ok, false);
  assert.equal(r5.quotaStillBlocked, true);
  assert.equal(s5.getSendClicks(), 0);
  assert.equal(s5.getLexText(), '', '配额仍锁定时必须清空自动填入的续跑提示词，避免遗留在输入框内');
});
