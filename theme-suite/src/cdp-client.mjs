/**
 * 零依赖 Chrome DevTools Protocol (CDP) 客户端（基于 Node >= 22 原生 WebSocket 与 fetch）
 *
 * 仅连接用户显式以 --remote-debugging-port 启动的本地调试端口，
 * 不修改任何 Electron 安装包或 app.asar 文件。
 */

function assertNodeWebSocket() {
  if (typeof WebSocket !== 'function') {
    throw new Error('当前 Node.js 版本缺少原生 WebSocket，请使用 Node.js >= 22。');
  }
}

/**
 * 判断目标是否为可注入的 Antigravity 客户端主窗口目标：
 * 自动跳过 DevTools、扩展、iframe、内置浏览器 webview、data: 启动页，以及本地开发服务器网页（如 http://localhost:3000）。
 */
export function isInjectablePageTarget(t) {
  if (!t) return false;
  if (t.type !== 'page') return false;
  const pageUrl = String(t.url || '');
  if (!pageUrl || pageUrl === 'about:blank') return false;
  if (
    pageUrl.startsWith('devtools://') ||
    pageUrl.startsWith('chrome-extension://') ||
    pageUrl.startsWith('plugin://') ||
    pageUrl.startsWith('data:')
  ) {
    return false;
  }
  // 跳过所有非本机回环的外部网站
  if (/^https?:\/\/(?!localhost\b|127\.0\.0\.1\b|\[::1\])/i.test(pageUrl)) return false;

  // 对本机 http(s)://127.0.0.1 或 localhost 目标，区分 Antigravity 客户端窗口与用户本地前端调试页：
  // 真实客户端窗口使用 https://127.0.0.1:<port>/c/... 或标题包含 Antigravity
  if (/^http:\/\//i.test(pageUrl)) {
    const title = String(t.title || '');
    let pathname = '';
    try { pathname = new URL(pageUrl).pathname || ''; } catch (_) {}
    const looksLikeAgyWorkbench =
      /Antigravity/i.test(title) ||
      /^\/(?:c\/|settings\b|workbench\b)/i.test(pathname);
    if (!looksLikeAgyWorkbench) return false;
  }
  return true;
}

/**
 * 获取浏览器级 CDP WebSocket 地址（/json/version），用于订阅 Target.setDiscoverTargets 毫秒级事件。
 */
export async function getBrowserWebSocketUrl({ host = '127.0.0.1', port = 9222, timeoutMs = 3000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`http://${host}:${port}/json/version`, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.webSocketDebuggerUrl === 'string' && data.webSocketDebuggerUrl
      ? data.webSocketDebuggerUrl
      : null;
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 获取本地 CDP 端口上所有可注入的页面目标（自动过滤 DevTools 窗口与扩展后台页）。
 */
export async function listPageTargets({ host = '127.0.0.1', port = 9222, timeoutMs = 3000 } = {}) {
  const endpoints = [`http://${host}:${port}/json/list`, `http://${host}:${port}/json`];
  let lastErr = null;
  for (const url of endpoints) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        lastErr = new Error(`CDP HTTP ${res.status}`);
        continue;
      }
      const list = await res.json();
      if (!Array.isArray(list)) return [];
      return list.filter((t) => Boolean(t?.webSocketDebuggerUrl) && isInjectablePageTarget(t));
    } catch (err) {
      lastErr = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr || new Error(`无法连接 CDP ${host}:${port}`);
}

export class CdpSession {
  constructor(wsUrl) {
    assertNodeWebSocket();
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.eventHandlers = new Set();
    this.closeHandlers = new Set();
  }

  onEvent(fn) {
    this.eventHandlers.add(fn);
    return () => this.eventHandlers.delete(fn);
  }

  onClose(fn) {
    this.closeHandlers.add(fn);
    return () => this.closeHandlers.delete(fn);
  }

  connect(timeoutMs = 5000) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      let settled = false;

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          try { ws.close(); } catch (_) {}
          reject(new Error(`连接 CDP WebSocket 超时: ${this.wsUrl}`));
        }
      }, timeoutMs);

      ws.addEventListener('open', () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(this);
        }
      });

      ws.addEventListener('error', (err) => {
        const error = new Error(`CDP WebSocket 连接失败: ${err?.message || this.wsUrl}`);
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(error);
        }
        this._rejectAll(error);
      });

      ws.addEventListener('close', () => {
        this._rejectAll(new Error('CDP 连接已关闭'));
        for (const fn of this.closeHandlers) {
          try { fn(); } catch (_) {}
        }
      });

      ws.addEventListener('message', (event) => {
        let msg;
        try {
          msg = JSON.parse(String(event.data));
        } catch (_) {
          return;
        }
        if (msg.id && this.pending.has(msg.id)) {
          const entry = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          clearTimeout(entry.timer);
          if (msg.error) {
            entry.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          } else {
            entry.resolve(msg.result);
          }
        } else if (msg.method) {
          for (const fn of this.eventHandlers) {
            try { fn(msg.method, msg.params); } catch (_) {}
          }
        }
      });
    });
  }

  send(method, params = {}, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('CDP WebSocket 尚未就绪'));
        return;
      }
      const id = this.nextId++;
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP 调用超时: ${method}`));
        }
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this._rejectAll(new Error('会话主动关闭'));
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
  }

  _rejectAll(err) {
    for (const [id, entry] of this.pending.entries()) {
      clearTimeout(entry.timer);
      entry.reject(err);
      this.pending.delete(id);
    }
  }
}

/**
 * 向单个目标页面执行运行时注入，同时注册到新文档钩子确保刷新后保持生效。
 */
export async function injectIntoTarget(target, scriptSource) {
  const session = new CdpSession(target.webSocketDebuggerUrl);
  await session.connect();
  try {
    try {
      await session.send('Page.enable');
      await session.send('Page.addScriptToEvaluateOnNewDocument', { source: scriptSource });
    } catch (_) {
      // 某些 webview 目标可能不支持 Page.addScriptToEvaluateOnNewDocument，降级直接 Runtime.evaluate
    }
    const evalRes = await session.send('Runtime.evaluate', {
      expression: scriptSource,
      returnByValue: true,
      awaitPromise: false,
    });
    if (evalRes?.exceptionDetails) {
      throw new Error(evalRes.exceptionDetails.text || '注入脚本执行异常');
    }
    return evalRes?.result?.value ?? null;
  } finally {
    session.close();
  }
}

/**
 * 在目标页面中执行任意一段控制表达式（如切换主题、还原、探测变量）。
 */
export async function evalOnTarget(target, expression) {
  const session = new CdpSession(target.webSocketDebuggerUrl);
  await session.connect();
  try {
    const evalRes = await session.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (evalRes?.exceptionDetails) {
      throw new Error(evalRes.exceptionDetails.text || '表达式执行异常');
    }
    return evalRes?.result?.value ?? null;
  } finally {
    session.close();
  }
}

/**
 * 与目标页面建立持久 CDP 连接：
 * - 注册 Runtime.addBinding('__agyNativeBridge') 供页面安全触发本地操作（打开目录 / 读取 HTML 渲染）
 * - 注入脚本并注册新文档钩子（刷新不丢失）
 * - 自动回传桥接执行结果给页面 Promise
 */
export async function attachPersistentTarget(target, scriptSource, onBridgeCall, onDisconnect) {
  const session = new CdpSession(target.webSocketDebuggerUrl);
  await session.connect();

  if (typeof onDisconnect === 'function') {
    session.onClose(onDisconnect);
  }

  await session.send('Runtime.enable');
  await session.send('Runtime.addBinding', { name: '__agyNativeBridge' });

  session.onEvent(async (method, params) => {
    if (method !== 'Runtime.bindingCalled' || params?.name !== '__agyNativeBridge') return;
    let payload = null;
    try {
      payload = JSON.parse(String(params.payload || '{}'));
    } catch (_) {
      return;
    }
    const reqId = payload?.reqId;
    let result;
    try {
      if (payload?.action === 'sync-color-scheme') {
        const mode = payload.mode;
        const features = (mode === 'dark' || mode === 'light')
          ? [{ name: 'prefers-color-scheme', value: mode }]
          : [];
        await session.send('Emulation.setEmulatedMedia', { features });
        result = { ok: true, mode: mode || 'auto' };
      } else {
        result = await onBridgeCall(payload);
      }
    } catch (err) {
      result = { ok: false, error: err?.message || String(err) };
    }
    if (reqId) {
      try {
        await session.send('Runtime.evaluate', {
          expression: `window.__AGY_BRIDGE_RESOLVE__ && window.__AGY_BRIDGE_RESOLVE__(${JSON.stringify(reqId)}, ${JSON.stringify(result)})`,
          returnByValue: false,
        });
      } catch (_) {}
    }
  });

  try {
    await session.send('Page.enable');
    await session.send('Page.addScriptToEvaluateOnNewDocument', { source: scriptSource });
  } catch (_) {}

  const evalRes = await session.send('Runtime.evaluate', {
    expression: scriptSource,
    returnByValue: true,
    awaitPromise: false,
  });
  if (evalRes?.exceptionDetails) {
    session.close();
    throw new Error(evalRes.exceptionDetails.text || '注入脚本执行异常');
  }
  return {
    session,
    result: evalRes?.result?.value ?? null,
  };
}

/**
 * 订阅浏览器级 CDP Target 事件（Target.setDiscoverTargets），在 Antigravity 新建窗口或从托盘重建窗口的
 * 毫秒级瞬间触发 onTargetReady，彻底消除 2.5s 轮询延迟。
 */
export async function watchBrowserTargets({
  host = '127.0.0.1',
  port = 9222,
  timeoutMs = 5000,
  onTargetReady,
  onTargetDestroyed,
  onDisconnect,
} = {}) {
  const browserWsUrl = await getBrowserWebSocketUrl({ host, port, timeoutMs });
  if (!browserWsUrl) return null;

  const session = new CdpSession(browserWsUrl);
  await session.connect(timeoutMs);

  if (typeof onDisconnect === 'function') {
    session.onClose(onDisconnect);
  }

  const dispatchInfo = (info) => {
    if (!info || !info.targetId) return;
    if (!isInjectablePageTarget(info)) return;
    if (typeof onTargetReady === 'function') {
      onTargetReady({
        id: info.targetId,
        type: info.type,
        title: info.title || '',
        url: info.url || '',
        webSocketDebuggerUrl: `ws://${host}:${port}/devtools/page/${info.targetId}`,
      });
    }
  };

  session.onEvent((method, params) => {
    if (method === 'Target.targetCreated' || method === 'Target.targetInfoChanged') {
      dispatchInfo(params?.targetInfo);
    } else if (method === 'Target.targetDestroyed') {
      if (params?.targetId && typeof onTargetDestroyed === 'function') {
        onTargetDestroyed(params.targetId);
      }
    }
  });

  await session.send('Target.setDiscoverTargets', { discover: true });
  return {
    session,
    close() {
      session.close();
    },
  };
}
