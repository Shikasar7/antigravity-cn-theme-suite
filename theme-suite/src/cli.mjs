#!/usr/bin/env node
/**
 * Antigravity 2.0 四风格应用内切换美化套件 CLI
 *
 * 用法：
 *   node src/cli.mjs watch              常驻监听并自动注入新窗口（推荐，支持配置热重载）
 *   node src/cli.mjs apply              单次注入当前已打开的所有窗口
 *   node src/cli.mjs switch <themeId>   直接切换主题（midnight / warm-paper / warm-obsidian / frosted-ceramic / native）
 *   node src/cli.mjs lang <on|off>      远程切换中文 UI 汉化开关
 *   node src/cli.mjs restore            一键无损卸载样式、汉化与悬浮窗，还原官方原生状态
 *   node src/cli.mjs inspect            探测当前客户端窗口暴露的全部 CSS 变量（便于进阶精雕）
 *   node src/cli.mjs status             查看 CDP 连接状态与当前主题状态
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { THEMES, THEME_ORDER } from './themes.mjs';
import { buildRuntimeScript } from './runtime-bundle.mjs';
import {
  listPageTargets,
  injectIntoTarget,
  evalOnTarget,
  attachPersistentTarget,
  watchBrowserTargets,
} from './cdp-client.mjs';
import { handleNativeBridgeAction } from './native-bridge.mjs';
import { createBossKeyController, DEFAULT_BOSS_KEY } from './boss-key.mjs';
import {
  checkForUpdates,
  applyHotUpdate,
  healAntigravityShortcuts,
  DEFAULT_UPDATE_REPO,
} from './updater.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'config.json');
const LOCK_PATH = path.join(ROOT_DIR, '.watch.pid');
const LOG_DIR = path.join(ROOT_DIR, 'logs');
const LOG_PATH = path.join(LOG_DIR, 'watch.log');

function appendLog(line) {
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    if (fs.existsSync(LOG_PATH) && fs.statSync(LOG_PATH).size > 262144) {
      fs.writeFileSync(LOG_PATH, '', 'utf8');
    }
    const ts = new Date().toISOString();
    fs.appendFileSync(LOG_PATH, `[${ts}] ${line}\n`, 'utf8');
  } catch (_) {}
}

function logInfo(line) {
  console.log(line);
  appendLog(line);
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err?.code === 'EPERM';
  }
}

function acquireWatchLock(replaceExisting = false) {
  if (fs.existsSync(LOCK_PATH)) {
    const oldPid = Number(fs.readFileSync(LOCK_PATH, 'utf8').trim());
    if (oldPid && oldPid !== process.pid && isPidAlive(oldPid)) {
      if (replaceExisting) {
        try {
          process.kill(oldPid);
          logInfo(`[替换旧守护] 已通知旧守护进程退出 (PID: ${oldPid})`);
        } catch (_) {}
      } else {
        return { acquired: false, existingPid: oldPid };
      }
    }
  }
  fs.writeFileSync(LOCK_PATH, String(process.pid), 'utf8');
  const cleanup = () => {
    try {
      if (fs.existsSync(LOCK_PATH) && Number(fs.readFileSync(LOCK_PATH, 'utf8').trim()) === process.pid) {
        fs.unlinkSync(LOCK_PATH);
      }
    } catch (_) {}
  };
  process.on('exit', cleanup);
  return { acquired: true, cleanup };
}

function loadConfig() {
  const defaults = {
    cdpHost: '127.0.0.1',
    cdpPort: 9222,
    defaultTheme: 'midnight',
    defaultLangZh: true,
    defaultFont: 'sarasa',
    defaultRadius: 'balanced',
    defaultScale: '100',
    dockCorner: 'bottom-right',
    pollIntervalMs: 2500,
    bossKeyEnabled: true,
    closeToHide: true,
    bossKey: DEFAULT_BOSS_KEY,
    autoUpdate: true,
    updateRepo: DEFAULT_UPDATE_REPO,
    updateCheckIntervalHours: 12,
  };
  try {
    return Object.assign(defaults, JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')));
  } catch (_) {
    return defaults;
  }
}

function saveConfigPatch(patch) {
  try {
    const next = Object.assign(loadConfig(), patch || {});
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(next, null, 2), 'utf8');
    return next;
  } catch (_) {
    return loadConfig();
  }
}

function spawnReplacementWatch(port) {
  const cliFile = fileURLToPath(import.meta.url);
  const child = spawn(
    process.execPath,
    [cliFile, 'watch', '--port', String(port || 9222), '--replace'],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    },
  );
  child.unref();
}

function parseCliArgs(argv) {
  const args = argv.slice(2);
  let portOverride = null;
  let replaceExisting = false;
  let checkOnly = false;
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if ((args[i] === '--port' || args[i] === '-p') && args[i + 1]) {
      portOverride = Number(args[++i]);
    } else if (args[i] === '--replace') {
      replaceExisting = true;
    } else if (args[i] === '--check') {
      checkOnly = true;
    } else {
      positional.push(args[i]);
    }
  }
  return {
    cmd: positional[0] || 'help',
    arg: positional[1],
    portOverride,
    replaceExisting,
    checkOnly,
  };
}

function printHelp() {
  console.log(`
Antigravity 美化汉化套件 CLI

常用命令：
  node src/cli.mjs watch                  自动监测并向所有 Antigravity 窗口注入美化汉化运行时（含自动热更新）
  node src/cli.mjs apply                  立即向当前已打开的窗口执行一次注入
  node src/cli.mjs update [--check]       检查或从 GitHub Releases 验签热更新套件
  node src/cli.mjs switch <主题ID>        切换主题（${THEME_ORDER.join(' / ')} / native）
  node src/cli.mjs lang <on|off>          切换轻量中文 UI 汉化
  node src/cli.mjs restore                无损还原官方原生样式并移除悬浮窗
  node src/cli.mjs inspect                导出客户端当前页面全部 CSS 自定义变量
  node src/cli.mjs status                 查看本地 CDP 端口与套件运行状态

可选参数：
  --port <端口>                           覆盖 config.json 中的 cdpPort（默认 9222）

应用内快捷键：
  Alt + Shift + T    打开/收起美化汉化控制面板
  Alt + 1 ~ 8        在八套主题间秒切（黑银丝绸 / 暖纸 / 墨玉 / 霜瓷 / 液态玻璃 / 绯墨 / 国风水墨 / 极简纯白）
  Alt + 0            一键恢复官方默认样式
  Alt + Shift + L    热切换中文 / 英文 UI
  Alt + Shift + E    打开/收起推理强度拖动滑块
  Alt + Shift + Q    打开/收起全息上下文与 5h 配额池
  Alt + Shift + H    全局瞬隐到后台 / 0ms 秒开唤起（保持窗口不销毁、免重新加载）
`);
}

function formatCdpOfflineHint(host, port) {
  return [
    `[未检测到调试端口] 无法连接到 http://${host}:${port}/json/list`,
    '请先通过 scripts\\Start-Antigravity-Theme.ps1 启动 Antigravity（会自动附带 --remote-debugging-port=9222），',
    '或在完全退出 Antigravity 后手动附带 --remote-debugging-port=9222 重新打开。',
  ].join('\n');
}

async function cmdApply(cfg) {
  let targets;
  try {
    targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
  } catch (_) {
    console.error(formatCdpOfflineHint(cfg.cdpHost, cfg.cdpPort));
    process.exitCode = 1;
    return;
  }
  if (targets.length === 0) {
    console.log('[提示] 已连上调试端口，但暂未发现可注入的页面窗口。');
    return;
  }
  const script = buildRuntimeScript(cfg);
  let okCount = 0;
  for (const t of targets) {
    try {
      const res = await injectIntoTarget(t, script);
      okCount++;
      console.log(`[已注入] ${t.title || t.url} -> 主题: ${res?.theme || cfg.defaultTheme} (Token 格式: ${res?.tokenFormat || 'direct'})`);
    } catch (err) {
      console.warn(`[跳过] ${t.title || t.id}: ${err.message}`);
    }
  }
  console.log(`完成：成功注入 ${okCount}/${targets.length} 个窗口。应用内按 Alt+Shift+T 可随时打开四风格切换器。`);
}

async function cmdWatch(cfg, replaceExisting = false) {
  const lock = acquireWatchLock(replaceExisting);
  if (!lock.acquired) {
    logInfo(`[已在运行] 美化守护进程已在后台运行中 (PID: ${lock.existingPid})，无需重复启动。`);
    return;
  }

  // 持久会话表：维持 Runtime.addBinding('__agyNativeBridge') 在线以支持文件右键打开目录与 HTML 内置渲染
  const sessions = new Map();
  const attachingIds = new Set();
  const retryTimers = new Map();
  let browserWatcher = null;
  let browserWatcherConnecting = false;
  let lastOfflineLogged = false;
  let ignoreConfigWatchUntil = 0;
  let currentScript = buildRuntimeScript(cfg);

  logInfo(`[监听中] Antigravity 美化汉化与本地桥接守护进程已启动 (PID: ${process.pid}, CDP: ${cfg.cdpHost}:${cfg.cdpPort})`);
  logInfo(`[提示] 支持八套主题秒切 (Alt+1~8)、中文热切换 (Alt+Shift+L)、瞬隐秒开 (${cfg.bossKey || DEFAULT_BOSS_KEY})、自动热更新 (${cfg.updateRepo || DEFAULT_UPDATE_REPO})。`);

  // 启动时静默巡检快捷方式：若 Antigravity 官方更新覆盖了快捷方式参数则自动补回调试端口
  healAntigravityShortcuts({ cdpPort: cfg.cdpPort }).then((r) => {
    if (r?.healed > 0) {
      logInfo(`[快捷方式自愈] 检测到 Antigravity 更新重置了 ${r.healed} 个快捷方式，已自动补回调试端口参数。`);
    }
  }).catch(() => {});

  const clearRetryTimer = (id) => {
    const t = retryTimers.get(id);
    if (t) {
      clearTimeout(t);
      retryTimers.delete(id);
    }
  };

  const closeAllSessions = () => {
    for (const id of Array.from(retryTimers.keys())) clearRetryTimer(id);
    attachingIds.clear();
    for (const [id, sess] of sessions.entries()) {
      try { sess.close(); } catch (_) {}
      sessions.delete(id);
    }
  };

  const closeBrowserWatcher = () => {
    if (browserWatcher) {
      const w = browserWatcher;
      browserWatcher = null;
      try { w.close(); } catch (_) {}
    }
  };

  const wakeAntigravityWindow = () => {
    const latestCfg = loadConfig();
    const candidates = [
      latestCfg.antigravityExePath,
      process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'Antigravity.exe') : '',
      process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Programs', 'Antigravity', 'Antigravity.exe') : '',
    ].filter(Boolean);
    const exe = candidates.find((p) => {
      try { return fs.existsSync(p); } catch (_) { return false; }
    });
    if (!exe) return;
    try {
      const child = spawn(
        exe,
        [`--remote-debugging-port=${cfg.cdpPort}`, '--remote-allow-origins=*'],
        { detached: true, stdio: 'ignore', windowsHide: false },
      );
      child.unref();
    } catch (_) {}
  };

  const bossKeyCtrl = createBossKeyController({
    enabled: cfg.bossKeyEnabled !== false,
    closeToHide: cfg.closeToHide !== false,
    hotkey: cfg.bossKey || DEFAULT_BOSS_KEY,
    onLog: logInfo,
    onNoWindow: wakeAntigravityWindow,
  });
  bossKeyCtrl.start();

  let reloadingForUpdate = false;
  const triggerHotReloadProcess = (updateRes) => {
    if (reloadingForUpdate) return;
    reloadingForUpdate = true;
    logInfo(`[热更新重载] 已更新至 v${updateRes?.toVersion || '?'}，正在无缝拉起新版守护进程并热注入窗口...`);
    bossKeyCtrl.stop();
    closeBrowserWatcher();
    closeAllSessions();
    spawnReplacementWatch(cfg.cdpPort);
    setTimeout(() => {
      lock.cleanup?.();
      process.exit(0);
    }, 600);
  };

  const bridgeContext = {
    getConfig: () => loadConfig(),
    saveConfigPatch: (patch) => {
      ignoreConfigWatchUntil = Date.now() + 900;
      const updated = saveConfigPatch(patch);
      currentScript = buildRuntimeScript(updated);
      return updated;
    },
    updateBossKey: (opts) => bossKeyCtrl.update(opts),
    hideBossWindow: () => bossKeyCtrl.hide(),
    flashBossWindow: () => bossKeyCtrl.flash(),
    showBossWindow: () => bossKeyCtrl.show(),
    getBossKeyStatus: () => bossKeyCtrl.getStatus(),
    onHotUpdated: triggerHotReloadProcess,
    log: logInfo,
  };

  const attachTarget = async (t, sourceTag = '轮询', attempt = 0) => {
    if (!t || !t.id || sessions.has(t.id) || attachingIds.has(t.id)) return;
    attachingIds.add(t.id);
    clearRetryTimer(t.id);
    try {
      const { session, result } = await attachPersistentTarget(
        t,
        currentScript,
        (payload) => {
          if (payload?.action !== 'read-telemetry') {
            logInfo(`[本地桥接] action=${payload?.action} path=${payload?.path || ''}`);
          }
          return handleNativeBridgeAction(payload, bridgeContext);
        },
        () => {
          sessions.delete(t.id);
          clearRetryTimer(t.id);
        },
      );
      sessions.set(t.id, session);
      const safeLabel = String(t.title || t.url || t.id).replace(/#t=[^&\s]+/gi, '#t=REDACTED');
      logInfo(`[已挂载][${sourceTag}] ${safeLabel} -> 主题: ${result?.theme} | 中文 UI: ${result?.langZh ? '开' : '关'} | 本地桥接: ${result?.bridgeReady ? '就绪' : '未就绪'}`);
    } catch (err) {
      if (attempt < 2) {
        const delayMs = attempt === 0 ? 120 : 350;
        const timer = setTimeout(() => {
          retryTimers.delete(t.id);
          attachTarget(t, sourceTag, attempt + 1);
        }, delayMs);
        timer.unref?.();
        retryTimers.set(t.id, timer);
      } else {
        logInfo(`[注入重试中] ${t.title || t.id}: ${err.message}`);
      }
    } finally {
      attachingIds.delete(t.id);
    }
  };

  const ensureBrowserWatcher = async () => {
    if (browserWatcher || browserWatcherConnecting) return;
    browserWatcherConnecting = true;
    try {
      const watcher = await watchBrowserTargets({
        host: cfg.cdpHost,
        port: cfg.cdpPort,
        onTargetReady: (target) => {
          attachTarget(target, '事件秒挂');
        },
        onTargetDestroyed: (targetId) => {
          clearRetryTimer(targetId);
          attachingIds.delete(targetId);
          const sess = sessions.get(targetId);
          if (sess) {
            try { sess.close(); } catch (_) {}
            sessions.delete(targetId);
          }
        },
        onDisconnect: () => {
          if (browserWatcher === watcher) {
            browserWatcher = null;
          }
        },
      });
      if (watcher) {
        browserWatcher = watcher;
        logInfo('[事件监听] 已启用 CDP 浏览器级 Target.setDiscoverTargets 毫秒级秒挂载。');
      }
    } catch (_) {
      // 降级为轮询，下一周期再尝试建立浏览器级事件连接
    } finally {
      browserWatcherConnecting = false;
    }
  };

  let lastFullSweepAt = 0;
  const tick = async (forceSweep = false) => {
    // 浏览器级 Target.setDiscoverTargets 事件监听已在线且已有挂载会话时，将兜底 HTTP 巡检放宽至 15s 一次，空闲近零功耗
    const nowMs = Date.now();
    if (!forceSweep && browserWatcher && sessions.size > 0 && (nowMs - lastFullSweepAt) < 15_000) {
      return;
    }
    lastFullSweepAt = nowMs;
    let targets;
    try {
      targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
      if (lastOfflineLogged) {
        logInfo('[已恢复] 检测到 Antigravity 调试端口上线。');
        lastOfflineLogged = false;
      }
    } catch (_) {
      if (!lastOfflineLogged) {
        logInfo(`[等待中] 等待 Antigravity 在端口 ${cfg.cdpPort} 上线...`);
        lastOfflineLogged = true;
      }
      closeBrowserWatcher();
      closeAllSessions();
      return;
    }

    ensureBrowserWatcher();

    const activeIds = new Set(targets.map((t) => t.id));
    for (const [knownId, sess] of Array.from(sessions.entries())) {
      if (!activeIds.has(knownId)) {
        clearRetryTimer(knownId);
        try { sess.close(); } catch (_) {}
        sessions.delete(knownId);
      }
    }

    for (const t of targets) {
      if (sessions.has(t.id) || attachingIds.has(t.id)) continue;
      await attachTarget(t, '巡检补挂');
    }
  };

  // 定时自动热更新巡检（默认每 12 小时检查一次 GitHub Releases，校验 SHA256 通过后免重启热重载）
  let autoUpdateRunning = false;
  const runAutoUpdateCheck = async () => {
    if (autoUpdateRunning || reloadingForUpdate) return;
    const latestCfg = loadConfig();
    if (latestCfg.autoUpdate === false) return;
    autoUpdateRunning = true;
    try {
      const check = await checkForUpdates({ updateRepo: latestCfg.updateRepo || DEFAULT_UPDATE_REPO });
      if (!check.ok || !check.hasUpdate) return;
      logInfo(`[发现新版] 检测到 ${check.repo} 新版本 v${check.latestVersion}（本地 v${check.currentVersion}），开始静默下载并校验 SHA256...`);
      const res = await applyHotUpdate({
        updateRepo: latestCfg.updateRepo || DEFAULT_UPDATE_REPO,
        releaseInfo: check,
      });
      if (res.ok && res.updated) {
        triggerHotReloadProcess(res);
      } else if (!res.ok) {
        logInfo(`[热更新跳过] ${res.error}`);
      }
    } catch (err) {
      logInfo(`[热更新检查异常] ${err?.message || err}`);
    } finally {
      autoUpdateRunning = false;
    }
  };

  const updateHours = Math.max(1, Number(cfg.updateCheckIntervalHours) || 12);
  const firstUpdateTimer = setTimeout(runAutoUpdateCheck, 45_000);
  const updateInterval = setInterval(runAutoUpdateCheck, updateHours * 3600 * 1000);

  let configReloadTimer = null;
  try {
    fs.watch(CONFIG_PATH, { persistent: false }, () => {
      if (Date.now() < ignoreConfigWatchUntil) return;
      if (configReloadTimer) clearTimeout(configReloadTimer);
      configReloadTimer = setTimeout(() => {
        configReloadTimer = null;
        const nextCfg = loadConfig();
        currentScript = buildRuntimeScript(nextCfg);
        bossKeyCtrl.update({
          enabled: nextCfg.bossKeyEnabled !== false,
          closeToHide: nextCfg.closeToHide !== false,
          hotkey: nextCfg.bossKey || DEFAULT_BOSS_KEY,
        });
        closeAllSessions();
        logInfo('[热重载] 检测到 config.json 更新，正在立即重新挂载到窗口...');
        tick(true);
      }, 150);
    });
  } catch (_) {}

  await tick(true);
  const interval = setInterval(() => tick(false), Math.max(1000, Number(cfg.pollIntervalMs) || 2500));
  const stopHandler = () => {
    clearTimeout(firstUpdateTimer);
    clearInterval(updateInterval);
    clearInterval(interval);
    if (configReloadTimer) clearTimeout(configReloadTimer);
    bossKeyCtrl.stop();
    closeBrowserWatcher();
    closeAllSessions();
    lock.cleanup?.();
    logInfo('[退出] 已停止守护监听。');
    process.exit(0);
  };
  process.on('SIGINT', stopHandler);
  process.on('SIGTERM', stopHandler);
}

async function cmdUpdate(cfg, checkOnly = false) {
  const repo = cfg.updateRepo || DEFAULT_UPDATE_REPO;
  console.log(`[检查更新] 正在连接 GitHub Releases (${repo})...`);
  const info = await checkForUpdates({ updateRepo: repo });
  if (!info.ok) {
    console.error(`[检查失败] ${info.error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`本地版本: v${info.currentVersion} | 最新版本: v${info.latestVersion}`);
  if (!info.hasUpdate) {
    console.log('当前已是最新版本，无需更新。');
    return;
  }
  if (checkOnly) {
    console.log(`发现新版本 v${info.latestVersion} (${info.releaseUrl})，运行 node src/cli.mjs update 即可热更新。`);
    return;
  }
  console.log(`[下载中] 正在下载 ${info.assetName} 并验证 SHA256...`);
  const res = await applyHotUpdate({ updateRepo: repo, releaseInfo: info });
  if (!res.ok) {
    console.error(`[更新失败] ${res.error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`[更新完成] ${res.fromVersion} -> ${res.toVersion} (SHA256 验证通过)`);
  console.log('[热重载] 正在重启后台守护进程以刷新已打开的 Antigravity 窗口...');
  spawnReplacementWatch(cfg.cdpPort);
}

async function cmdSwitch(cfg, themeId) {
  if (!themeId || (themeId !== 'native' && !THEMES[themeId])) {
    console.error(`无效主题 ID: "${themeId || ''}"。可选值: ${THEME_ORDER.join(', ')}, native`);
    process.exitCode = 1;
    return;
  }
  const targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
  for (const t of targets) {
    const res = await evalOnTarget(
      t,
      `window.__AGY_THEME_SUITE__ ? window.__AGY_THEME_SUITE__.setTheme(${JSON.stringify(themeId)}) : null`,
    );
    if (res) {
      console.log(`[已切换] ${t.title || t.id} -> ${themeId}`);
    } else {
      console.log(`[未注入] ${t.title || t.id} 尚未注入，请先运行 apply 或 watch`);
    }
  }
}

async function cmdLang(cfg, flag) {
  const enable = flag === 'on' || flag === 'true' || flag === 'zh' || flag === '1';
  const disable = flag === 'off' || flag === 'false' || flag === 'en' || flag === '0';
  if (!enable && !disable) {
    console.error('请指定 on 或 off，例如：node src/cli.mjs lang on');
    process.exitCode = 1;
    return;
  }
  const targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
  for (const t of targets) {
    const res = await evalOnTarget(
      t,
      `window.__AGY_THEME_SUITE__ ? window.__AGY_THEME_SUITE__.setLangZh(${enable}) : null`,
    );
    if (res) {
      console.log(`[语言切换] ${t.title || t.id} -> ${enable ? '中文' : '英文'}`);
    }
  }
}

async function cmdRestore(cfg) {
  let targets;
  try {
    targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
  } catch (_) {
    console.error(formatCdpOfflineHint(cfg.cdpHost, cfg.cdpPort));
    process.exitCode = 1;
    return;
  }
  for (const t of targets) {
    const res = await evalOnTarget(
      t,
      `window.__AGY_THEME_SUITE__ ? window.__AGY_THEME_SUITE__.destroy() : { restored: false }`,
    );
    console.log(`[还原] ${t.title || t.id} -> ${res?.restored ? '已彻底恢复官方原生界面' : '原本即为原生状态'}`);
  }
}

async function cmdInspect(cfg) {
  let targets;
  try {
    targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
  } catch (_) {
    console.error(formatCdpOfflineHint(cfg.cdpHost, cfg.cdpPort));
    process.exitCode = 1;
    return;
  }
  const inspectExpr = `(() => {
    const cs = getComputedStyle(document.documentElement);
    const vars = {};
    for (let i = 0; i < cs.length; i++) {
      const p = cs[i];
      if (p.startsWith('--')) {
        const v = cs.getPropertyValue(p).trim();
        if (v) vars[p] = v;
      }
    }
    return {
      title: document.title,
      htmlClass: document.documentElement.className,
      varCount: Object.keys(vars).length,
      vars,
    };
  })()`;
  for (const t of targets) {
    const info = await evalOnTarget(t, inspectExpr);
    console.log(`\n=== 窗口: ${info?.title || t.url} (CSS 变量共 ${info?.varCount || 0} 个) ===`);
    console.log(JSON.stringify(info, null, 2));
  }
}

async function cmdStatus(cfg) {
  let targets;
  try {
    targets = await listPageTargets({ host: cfg.cdpHost, port: cfg.cdpPort });
  } catch (_) {
    console.log(`CDP 未运行 (${cfg.cdpHost}:${cfg.cdpPort})`);
    return;
  }
  console.log(`CDP 在线 (${cfg.cdpHost}:${cfg.cdpPort})，发现 ${targets.length} 个页面目标：`);
  for (const t of targets) {
    try {
      const st = await evalOnTarget(t, 'window.__AGY_THEME_SUITE__ ? window.__AGY_THEME_SUITE__.getState() : null');
      console.log(`  - ${t.title || t.url}: ${st ? JSON.stringify(st) : '未注入'}`);
    } catch (err) {
      console.log(`  - ${t.title || t.url}: [目标响应超时: ${err?.message || err}]`);
    }
  }
}

async function main() {
  const cfg = loadConfig();
  const { cmd, arg, portOverride, replaceExisting, checkOnly } = parseCliArgs(process.argv);
  if (portOverride && Number.isFinite(portOverride)) {
    cfg.cdpPort = portOverride;
  }

  switch (cmd) {
    case 'watch':
      await cmdWatch(cfg, replaceExisting);
      break;
    case 'apply':
      await cmdApply(cfg);
      break;
    case 'update':
      await cmdUpdate(cfg, checkOnly);
      break;
    case 'switch':
      await cmdSwitch(cfg, arg);
      break;
    case 'lang':
      await cmdLang(cfg, arg);
      break;
    case 'restore':
      await cmdRestore(cfg);
      break;
    case 'inspect':
      await cmdInspect(cfg);
      break;
    case 'status':
      await cmdStatus(cfg);
      break;
    default:
      printHelp();
      break;
  }
}

main().catch((err) => {
  console.error('[错误]', err?.message || err);
  process.exitCode = 1;
});
