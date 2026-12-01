import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import {
  THEMES,
  THEME_ORDER,
  buildThemeCss,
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
  bundleLocalHtmlForPreview,
  openExplorerInForeground,
} from '../src/native-bridge.mjs';
import { buildOpticalPageCss, getOpticalShadowCss } from '../src/optical-module.mjs';
import { collectTelemetry, cleanScratchCache, computeAdventureRank, computeAdventureBadges } from '../src/telemetry-collector.mjs';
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

test('六套主题定义完整（含苹果液态玻璃与绯墨撞色）且支持 direct / hsl / rgb 三种 Token 格式生成', () => {
  assert.deepEqual(THEME_ORDER, ['midnight', 'warm-paper', 'warm-obsidian', 'frosted-ceramic', 'storm-glass', 'crimson-ink']);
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
  assert.match(crimsonCss, /5px\s+5px\s+0\s+#E60012/);
  assert.match(crimsonCss, /\.absolute\.left-0\.top-0/);
  assert.match(crimsonCss, /:not\(\.agy-user-bubble\)/);

  const runtimeSrc = buildRuntimeScript({ defaultTheme: 'crimson-ink' });
  assert.match(runtimeSrc, /Antigravity 美化汉化套件/);
  assert.match(runtimeSrc, /Digit6:\s*'crimson-ink'/);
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
