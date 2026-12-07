/**
 * Windows 全局「瞬隐秒开」与「点击 × 真隐藏免重载」控制器（零依赖、非侵入、不修改 app.asar）
 *
 * 原理：
 * - 单一隐藏 PowerShell + Win32 GetMessage 消息循环（闲置 0% CPU），同时提供两项能力：
 *   1. 点击 × 真隐藏（closeToHide）：通过超轻量低级鼠标钩子（仅在鼠标左键按下且命中 Antigravity
 *      右上角 × 按钮时介入，其余事件纳秒级放行），将窗口 ShowWindow(SW_HIDE) 藏入后台而不销毁
 *      BrowserWindow；之后点任务栏/桌面/系统托盘图标或按热键均可 0ms 瞬开、保留当前对话与输入框草稿。
 *      （按住 Shift 点击 × 可强制原生关闭；右键系统托盘 → 退出 可彻底退出）
 *   2. 全局瞬隐秒开热键（bossKeyEnabled，默认 Alt+Shift+H）：任意界面一键隐藏/唤起 Antigravity。
 * - 守护进程退出/热更新/卸载时通过 stdin EOF 自动注销热键、卸载鼠标钩子并还原所有已隐藏窗口。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

export const DEFAULT_BOSS_KEY = 'Alt+Shift+H';

const MOD_ALT = 0x0001;
const MOD_CONTROL = 0x0002;
const MOD_SHIFT = 0x0004;
const MOD_WIN = 0x0008;
const MOD_NOREPEAT = 0x4000;

const SPECIAL_VK = {
  SPACE: 0x20,
  ESC: 0x1b,
  ESCAPE: 0x1b,
  TAB: 0x09,
  BACKQUOTE: 0xc0,
  '`': 0xc0,
  '~': 0xc0,
};

/**
 * 解析快捷键字符串（如 "Alt+Shift+H" / "Ctrl+Alt+A" / "Alt+F1"）为 Win32 RegisterHotKey 参数。
 */
export function parseHotkeySpec(spec = DEFAULT_BOSS_KEY) {
  const raw = String(spec || DEFAULT_BOSS_KEY).trim();
  if (!raw) {
    return { ok: false, error: '热键不能为空' };
  }
  const parts = raw.split('+').map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) {
    return { ok: false, error: `热键 "${raw}" 至少需要一个修饰键和一个主键` };
  }

  let mods = 0;
  let vk = 0;
  const modNames = [];
  let keyName = '';

  for (const part of parts) {
    const up = part.toUpperCase();
    if (up === 'CTRL' || up === 'CONTROL') {
      if (!(mods & MOD_CONTROL)) modNames.push('Ctrl');
      mods |= MOD_CONTROL;
    } else if (up === 'ALT' || up === 'OPTION') {
      if (!(mods & MOD_ALT)) modNames.push('Alt');
      mods |= MOD_ALT;
    } else if (up === 'SHIFT') {
      if (!(mods & MOD_SHIFT)) modNames.push('Shift');
      mods |= MOD_SHIFT;
    } else if (up === 'WIN' || up === 'META' || up === 'SUPER') {
      if (!(mods & MOD_WIN)) modNames.push('Win');
      mods |= MOD_WIN;
    } else if (vk === 0) {
      if (/^[A-Z0-9]$/.test(up)) {
        vk = up.charCodeAt(0);
        keyName = up;
      } else if (/^F([1-9]|1[0-2])$/.test(up)) {
        const fn = Number(up.slice(1));
        vk = 0x70 + (fn - 1);
        keyName = up;
      } else if (SPECIAL_VK[up]) {
        vk = SPECIAL_VK[up];
        keyName = up === '`' || up === '~' ? '`' : (up.charAt(0) + up.slice(1).toLowerCase());
      } else {
        return { ok: false, error: `不支持的按键: "${part}"` };
      }
    } else {
      return { ok: false, error: `包含多个主键: "${raw}"` };
    }
  }

  if (mods === 0 || vk === 0) {
    return { ok: false, error: `无效热键格式: "${raw}"` };
  }

  const normalized = [...modNames, keyName].join('+');
  const display = normalized.replace(/\bShift\b/g, '⇧');
  return {
    ok: true,
    mods: mods | MOD_NOREPEAT,
    rawMods: mods,
    vk,
    normalized,
    display,
  };
}

const BOSS_KEY_PS = [
  "$regHotkey = ($env:AGY_BOSS_HOTKEY_ON -eq '1')",
  "$closeToHide = ($env:AGY_BOSS_CLOSE_HIDE -eq '1')",
  "$mods = [uint32]($(if ($env:AGY_BOSS_MODS) { $env:AGY_BOSS_MODS } else { '0' }))",
  "$vk = [uint32]($(if ($env:AGY_BOSS_VK) { $env:AGY_BOSS_VK } else { '0' }))",
  "Add-Type -TypeDefinition @'",
  'using System;',
  'using System.Text;',
  'using System.Threading;',
  'using System.Diagnostics;',
  'using System.Collections.Generic;',
  'using System.Runtime.InteropServices;',
  'public static class AgyBossKey {',
  '  [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X; public int Y; }',
  '  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }',
  '  [StructLayout(LayoutKind.Sequential)] public struct MSG {',
  '    public IntPtr hwnd; public uint message; public UIntPtr wParam; public IntPtr lParam; public uint time; public POINT pt;',
  '  }',
  '  [StructLayout(LayoutKind.Sequential)] public struct MSLLHOOKSTRUCT {',
  '    public POINT pt; public uint mouseData; public uint flags; public uint time; public UIntPtr dwExtraInfo;',
  '  }',
  '  [StructLayout(LayoutKind.Sequential)] public struct FLASHWINFO {',
  '    public uint cbSize; public IntPtr hwnd; public uint dwFlags; public uint uCount; public uint dwTimeout;',
  '  }',
  '  public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);',
  '  public delegate IntPtr LowLevelMouseProc(int nCode, IntPtr wParam, IntPtr lParam);',
  '  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr dpiContext);',
  '  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();',
  '  [DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr hWnd);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern bool UnregisterHotKey(IntPtr hWnd, int id);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr SetWindowsHookEx(int idHook, LowLevelMouseProc lpfn, IntPtr hMod, uint dwThreadId);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern bool UnhookWindowsHookEx(IntPtr hhk);',
  '  [DllImport("user32.dll")] public static extern IntPtr CallNextHookEx(IntPtr hhk, int nCode, IntPtr wParam, IntPtr lParam);',
  '  [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr GetModuleHandle(string lpModuleName);',
  '  [DllImport("user32.dll")] public static extern int GetMessage(out MSG lpMsg, IntPtr hWnd, uint min, uint max);',
  '  [DllImport("user32.dll")] public static extern bool PeekMessage(out MSG lpMsg, IntPtr hWnd, uint min, uint max, uint remove);',
  '  [DllImport("user32.dll")] public static extern bool PostThreadMessage(uint idThread, uint Msg, UIntPtr wParam, IntPtr lParam);',
  '  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();',
  '  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc lpEnumFunc, IntPtr lParam);',
  '  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);',
  '  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr hWnd, uint uCmd);',
  '  [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr hWnd, uint gaFlags);',
  '  [DllImport("user32.dll")] public static extern IntPtr WindowFromPoint(POINT pt);',
  '  [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr hWnd, int nIndex);',
  '  [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);',
  '  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder sb, int max);',
  '  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);',
  '  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr hWnd, out RECT lpRect);',
  '  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr hWnd, ref POINT lpPoint);',
  '  [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int vKey);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, UIntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out UIntPtr lpdwResult);',
  '  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);',
  '  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();',
  '  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);',
  '  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);',
  '  [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr hWnd, bool fAltTab);',
  '  [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);',
  '  [DllImport("user32.dll", SetLastError = true)] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);',
  '  [DllImport("user32.dll")] public static extern bool FlashWindowEx(ref FLASHWINFO pwfi);',
  '',
  '  private const int WH_MOUSE_LL = 14;',
  '  private const uint WM_QUIT = 0x0012;',
  '  private const uint WM_NCHITTEST = 0x0084;',
  '  private const uint WM_LBUTTONDOWN = 0x0201;',
  '  private const uint WM_LBUTTONUP = 0x0202;',
  '  private const uint WM_HOTKEY = 0x0312;',
  '  private const uint WM_CMD_TOGGLE = 0x0401;',
  '  private const uint WM_CMD_HIDE = 0x0402;',
  '  private const uint WM_CMD_SHOW = 0x0403;',
  '  private const uint WM_CMD_HIDE_HWND = 0x0404;',
  '  private const uint WM_CMD_FLASH = 0x0405;',
  '  private const uint FLASHW_TRAY = 0x00000002;',
  '  private const uint FLASHW_TIMERNOFG = 0x0000000C;',
  '  private const int SW_HIDE = 0;',
  '  private const int SW_SHOW = 5;',
  '  private const int SW_RESTORE = 9;',
  '  private const uint GW_OWNER = 4;',
  '  private const uint GA_ROOT = 2;',
  '  private const int GWL_STYLE = -16;',
  '  private const int GWL_EXSTYLE = -20;',
  '  private const int WS_CAPTION = 0x00C00000;',
  '  private const int WS_SYSMENU = 0x00080000;',
  '  private const int WS_THICKFRAME = 0x00040000;',
  '  private const int WS_EX_TOOLWINDOW = 0x00000080;',
  '  private const int VK_SHIFT = 0x10;',
  '  private const uint SMTO_ABORTIFHUNG = 0x0002;',
  '',
  '  private static readonly List<IntPtr> HiddenHwnds = new List<IntPtr>();',
  '  private static uint MainTid = 0;',
  '  private static IntPtr MouseHook = IntPtr.Zero;',
  '  private static LowLevelMouseProc MouseProcRef = null;',
  '  private static int SwallowUpUntil = 0;',
  '  private static IntPtr CachedRootHwnd = IntPtr.Zero;',
  '  private static bool CachedRootIsAgy = false;',
  '  private static int CachedRootTick = 0;',
  '',
  '  private static void Emit(string line) {',
  '    Console.Out.WriteLine(line);',
  '    Console.Out.Flush();',
  '  }',
  '',
  '  private static bool IsAntigravityMainWindow(IntPtr h, bool requireVisible) {',
  '    if (h == IntPtr.Zero || !IsWindow(h)) return false;',
  '    if (requireVisible && !IsWindowVisible(h)) return false;',
  '    if (GetWindow(h, GW_OWNER) != IntPtr.Zero) return false;',
  '    int ex = GetWindowLong(h, GWL_EXSTYLE);',
  '    if ((ex & WS_EX_TOOLWINDOW) != 0) return false;',
  '    int style = GetWindowLong(h, GWL_STYLE);',
  '    if ((style & (WS_CAPTION | WS_THICKFRAME | WS_SYSMENU)) == 0) return false;',
  '    if (GetWindowTextLength(h) <= 0) return false;',
  '    var cls = new StringBuilder(64);',
  '    GetClassName(h, cls, 64);',
  '    if (cls.ToString() != "Chrome_WidgetWin_1") return false;',
  '    uint pid = 0; GetWindowThreadProcessId(h, out pid);',
  '    if (pid == 0) return false;',
  '    try {',
  '      using (var p = Process.GetProcessById((int)pid)) {',
  '        if (!string.Equals(p.ProcessName, "Antigravity", StringComparison.OrdinalIgnoreCase)) return false;',
  '      }',
  '    } catch { return false; }',
  '    RECT rc;',
  '    if (GetWindowRect(h, out rc)) {',
  '      if ((rc.Right - rc.Left) < 200 || (rc.Bottom - rc.Top) < 150) return false;',
  '    }',
  '    return true;',
  '  }',
  '',
  '  private static bool IsAntigravityCached(IntPtr root) {',
  '    int now = Environment.TickCount;',
  '    if (root == CachedRootHwnd && unchecked(now - CachedRootTick) < 1500) {',
  '      return CachedRootIsAgy;',
  '    }',
  '    bool ok = IsAntigravityMainWindow(root, true);',
  '    CachedRootHwnd = root;',
  '    CachedRootIsAgy = ok;',
  '    CachedRootTick = now;',
  '    return ok;',
  '  }',
  '',
  '  private static bool IsCloseButtonHit(IntPtr hWnd, POINT pt) {',
  '    RECT cli;',
  '    if (!GetClientRect(hWnd, out cli)) return false;',
  '    POINT tl = new POINT { X = 0, Y = 0 };',
  '    POINT br = new POINT { X = cli.Right, Y = cli.Bottom };',
  '    if (!ClientToScreen(hWnd, ref tl) || !ClientToScreen(hWnd, ref br)) return false;',
  '    uint dpi = 96;',
  '    try { dpi = GetDpiForWindow(hWnd); } catch {}',
  '    if (dpi < 96) dpi = 96;',
  '    double scale = dpi / 96.0;',
  '    int coarseW = (int)Math.Ceiling(52.0 * scale);',
  '    int coarseH = (int)Math.Ceiling(36.0 * scale);',
  '    if (pt.X < br.X - coarseW || pt.X > br.X + 4 || pt.Y < tl.Y - 4 || pt.Y > tl.Y + coarseH) return false;',
  '    IntPtr lParam = (IntPtr)(((pt.Y & 0xFFFF) << 16) | (pt.X & 0xFFFF));',
  '    UIntPtr hitRes = UIntPtr.Zero;',
  '    if (SendMessageTimeout(hWnd, WM_NCHITTEST, UIntPtr.Zero, lParam, SMTO_ABORTIFHUNG, 30, out hitRes) != IntPtr.Zero) {',
  '      int hit = unchecked((int)(long)hitRes.ToUInt64());',
  '      if (hit == 20) return true;',
  '      if (hit == 8 || hit == 9) return false;',
  '    }',
  '    int closeW = (int)Math.Round(46.0 * scale);',
  '    int closeH = (int)Math.Round(31.0 * scale);',
  '    return pt.X >= br.X - closeW && pt.X <= br.X && pt.Y >= tl.Y && pt.Y <= tl.Y + closeH;',
  '  }',
  '',
  '  private static IntPtr MouseHookCallback(int nCode, IntPtr wParam, IntPtr lParam) {',
  '    if (nCode >= 0) {',
  '      uint msg = (uint)wParam;',
  '      if (msg == WM_LBUTTONUP) {',
  '        if (SwallowUpUntil != 0) {',
  '          int now = Environment.TickCount;',
  '          bool swallow = unchecked(SwallowUpUntil - now) > 0;',
  '          SwallowUpUntil = 0;',
  '          if (swallow) return (IntPtr)1;',
  '        }',
  '        return CallNextHookEx(MouseHook, nCode, wParam, lParam);',
  '      }',
  '      if (msg == WM_LBUTTONDOWN) {',
  '        if ((GetAsyncKeyState(VK_SHIFT) & 0x8000) == 0) {',
  '          var info = (MSLLHOOKSTRUCT)Marshal.PtrToStructure(lParam, typeof(MSLLHOOKSTRUCT));',
  '          IntPtr under = WindowFromPoint(info.pt);',
  '          if (under != IntPtr.Zero) {',
  '            IntPtr root = GetAncestor(under, GA_ROOT);',
  '            if (root != IntPtr.Zero && IsAntigravityCached(root) && IsCloseButtonHit(root, info.pt)) {',
  '              SwallowUpUntil = unchecked(Environment.TickCount + 900);',
  '              PostThreadMessage(MainTid, WM_CMD_HIDE_HWND, UIntPtr.Zero, root);',
  '              return (IntPtr)1;',
  '            }',
  '          }',
  '        }',
  '      }',
  '    }',
  '    return CallNextHookEx(MouseHook, nCode, wParam, lParam);',
  '  }',
  '',
  '  private static List<IntPtr> FindVisibleMainWindows() {',
  '    var pids = new HashSet<uint>();',
  '    try {',
  '      foreach (var p in Process.GetProcessesByName("Antigravity")) pids.Add((uint)p.Id);',
  '    } catch {}',
  '    var result = new List<IntPtr>();',
  '    if (pids.Count == 0) return result;',
  '    EnumWindows((h, l) => {',
  '      uint pid = 0; GetWindowThreadProcessId(h, out pid);',
  '      if (!pids.Contains(pid)) return true;',
  '      if (!IsWindowVisible(h)) return true;',
  '      if (GetWindow(h, GW_OWNER) != IntPtr.Zero) return true;',
  '      int ex = GetWindowLong(h, GWL_EXSTYLE);',
  '      if ((ex & WS_EX_TOOLWINDOW) != 0) return true;',
  '      int style = GetWindowLong(h, GWL_STYLE);',
  '      if ((style & (WS_CAPTION | WS_THICKFRAME | WS_SYSMENU)) == 0) return true;',
  '      if (GetWindowTextLength(h) <= 0) return true;',
  '      var cls = new StringBuilder(64);',
  '      GetClassName(h, cls, 64);',
  '      if (cls.ToString() != "Chrome_WidgetWin_1") return true;',
  '      RECT rc;',
  '      if (!IsIconic(h) && GetWindowRect(h, out rc)) {',
  '        if ((rc.Right - rc.Left) < 200 || (rc.Bottom - rc.Top) < 150) return true;',
  '      }',
  '      result.Add(h);',
  '      return true;',
  '    }, IntPtr.Zero);',
  '    return result;',
  '  }',
  '',
  '  private static void Activate(IntPtr hWnd) {',
  '    if (hWnd == IntPtr.Zero || !IsWindow(hWnd)) return;',
  '    if (IsIconic(hWnd)) ShowWindow(hWnd, SW_RESTORE); else ShowWindow(hWnd, SW_SHOW);',
  '    for (int attempt = 0; attempt < 4; attempt++) {',
  '      IntPtr fg = GetForegroundWindow();',
  '      if (fg == hWnd) break;',
  '      uint fgPid = 0, tPid = 0;',
  '      uint fgTid = fg != IntPtr.Zero ? GetWindowThreadProcessId(fg, out fgPid) : 0;',
  '      uint tgtTid = GetWindowThreadProcessId(hWnd, out tPid);',
  '      uint curTid = GetCurrentThreadId();',
  '      bool a1 = false, a2 = false;',
  '      try {',
  '        if (fgTid != 0 && fgTid != curTid) a1 = AttachThreadInput(curTid, fgTid, true);',
  '        if (fgTid != 0 && tgtTid != 0 && tgtTid != fgTid) a2 = AttachThreadInput(tgtTid, fgTid, true);',
  '        keybd_event(0x12, 0x38, 0x0001, UIntPtr.Zero);',
  '        SetWindowPos(hWnd, new IntPtr(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0040);',
  '        SetWindowPos(hWnd, new IntPtr(-2), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0040);',
  '        BringWindowToTop(hWnd);',
  '        SetForegroundWindow(hWnd);',
  '        SwitchToThisWindow(hWnd, true);',
  '        keybd_event(0x12, 0x38, 0x0001 | 0x0002, UIntPtr.Zero);',
  '      } finally {',
  '        if (a2) AttachThreadInput(tgtTid, fgTid, false);',
  '        if (a1) AttachThreadInput(curTid, fgTid, false);',
  '      }',
  '      if (GetForegroundWindow() == hWnd) break;',
  '      Thread.Sleep(55);',
  '    }',
  '  }',
  '',
  '  private static void PruneHidden() {',
  '    for (int i = HiddenHwnds.Count - 1; i >= 0; i--) {',
  '      IntPtr h = HiddenHwnds[i];',
  '      if (!IsWindow(h) || IsWindowVisible(h)) HiddenHwnds.RemoveAt(i);',
  '    }',
  '  }',
  '',
  '  private static int RestoreHidden(bool activate) {',
  '    PruneHidden();',
  '    int n = HiddenHwnds.Count;',
  '    IntPtr primary = IntPtr.Zero;',
  '    foreach (var h in HiddenHwnds) {',
  '      ShowWindow(h, IsIconic(h) ? SW_RESTORE : SW_SHOW);',
  '      primary = h;',
  '    }',
  '    HiddenHwnds.Clear();',
  '    if (activate && primary != IntPtr.Zero) Activate(primary);',
  '    return n;',
  '  }',
  '',
  '  private static void DoHideSingle(IntPtr h) {',
  '    if (h == IntPtr.Zero || !IsWindow(h)) return;',
  '    ShowWindow(h, SW_HIDE);',
  '    if (!HiddenHwnds.Contains(h)) HiddenHwnds.Add(h);',
  '    CachedRootHwnd = IntPtr.Zero;',
  '    Emit("EVENT:close-hidden hwnd=" + h);',
  '  }',
  '',
  '  private static void DoHide() {',
  '    var vis = FindVisibleMainWindows();',
  '    if (vis.Count == 0) { Emit("EVENT:no-window"); return; }',
  '    foreach (var h in vis) {',
  '      ShowWindow(h, SW_HIDE);',
  '      if (!HiddenHwnds.Contains(h)) HiddenHwnds.Add(h);',
  '    }',
  '    Emit("EVENT:hidden count=" + vis.Count);',
  '  }',
  '',
  '  private static void DoShow() {',
  '    int restored = RestoreHidden(true);',
  '    if (restored > 0) { Emit("EVENT:shown count=" + restored); return; }',
  '    var vis = FindVisibleMainWindows();',
  '    if (vis.Count > 0) {',
  '      Activate(vis[0]);',
  '      Emit("EVENT:focused count=1");',
  '      return;',
  '    }',
  '    Emit("EVENT:no-window");',
  '  }',
  '',
  '  private static void FlashAllTargets() {',
  '    var vis = FindVisibleMainWindows();',
  '    IntPtr fg = GetForegroundWindow();',
  '    int count = 0;',
  '    uint cbSize = (uint)Marshal.SizeOf(typeof(FLASHWINFO));',
  '    foreach (var h in vis) {',
  '      if (h == fg && !IsIconic(h)) continue;',
  '      var fw = new FLASHWINFO {',
  '        cbSize = cbSize,',
  '        hwnd = h,',
  '        dwFlags = FLASHW_TRAY | FLASHW_TIMERNOFG,',
  '        uCount = 5,',
  '        dwTimeout = 0',
  '      };',
  '      try {',
  '        FlashWindowEx(ref fw);',
  '        count++;',
  '      } catch {}',
  '    }',
  '    Emit("EVENT:FLASHED:" + count);',
  '  }',
  '',
  '  private static void DoToggle() {',
  '    PruneHidden();',
  '    if (HiddenHwnds.Count > 0) {',
  '      int restored = RestoreHidden(true);',
  '      Emit("EVENT:shown count=" + restored);',
  '      return;',
  '    }',
  '    var vis = FindVisibleMainWindows();',
  '    if (vis.Count == 0) {',
  '      Emit("EVENT:no-window");',
  '      return;',
  '    }',
  '    IntPtr fg = GetForegroundWindow();',
  '    bool focusedHere = false;',
  '    foreach (var h in vis) {',
  '      if (h == fg && !IsIconic(h)) { focusedHere = true; break; }',
  '    }',
  '    if (focusedHere) {',
  '      foreach (var h in vis) {',
  '        ShowWindow(h, SW_HIDE);',
  '        if (!HiddenHwnds.Contains(h)) HiddenHwnds.Add(h);',
  '      }',
  '      Emit("EVENT:hidden count=" + vis.Count);',
  '    } else {',
  '      Activate(vis[0]);',
  '      Emit("EVENT:focused count=1");',
  '    }',
  '  }',
  '',
  '  public static int Run(bool regHotkey, uint mods, uint vk, bool closeToHide) {',
  '    try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { try { SetProcessDPIAware(); } catch {} }',
  '    MSG initMsg; PeekMessage(out initMsg, IntPtr.Zero, 0, 0, 0);',
  '    MainTid = GetCurrentThreadId();',
  '    bool hotkeyOk = false;',
  '    if (regHotkey) {',
  '      hotkeyOk = RegisterHotKey(IntPtr.Zero, 1, mods, vk);',
  '      if (!hotkeyOk) {',
  '        Emit("WARN:hotkey-conflict code=" + Marshal.GetLastWin32Error());',
  '      }',
  '    }',
  '    bool hookOk = false;',
  '    if (closeToHide) {',
  '      MouseProcRef = MouseHookCallback;',
  '      IntPtr hMod = IntPtr.Zero;',
  '      try { using (var cur = Process.GetCurrentProcess()) { hMod = GetModuleHandle(cur.MainModule.ModuleName); } } catch {}',
  '      MouseHook = SetWindowsHookEx(WH_MOUSE_LL, MouseProcRef, hMod, 0);',
  '      hookOk = (MouseHook != IntPtr.Zero);',
  '      if (!hookOk) {',
  '        Emit("WARN:mouse-hook-failed code=" + Marshal.GetLastWin32Error());',
  '      }',
  '    }',
  '    if (!hotkeyOk && !hookOk) {',
  '      Emit("ERR:nothing-active");',
  '      return 2;',
  '    }',
  '    Emit(string.Format("READY:hotkey={0}:closeHide={1}", hotkeyOk ? 1 : 0, hookOk ? 1 : 0));',
  '    var reader = new Thread(() => {',
  '      try {',
  '        string line;',
  '        while ((line = Console.In.ReadLine()) != null) {',
  '          string cmd = line.Trim().ToUpperInvariant();',
  '          if (cmd == "TOGGLE") PostThreadMessage(MainTid, WM_CMD_TOGGLE, UIntPtr.Zero, IntPtr.Zero);',
  '          else if (cmd == "HIDE") PostThreadMessage(MainTid, WM_CMD_HIDE, UIntPtr.Zero, IntPtr.Zero);',
  '          else if (cmd == "SHOW") PostThreadMessage(MainTid, WM_CMD_SHOW, UIntPtr.Zero, IntPtr.Zero);',
  '          else if (cmd == "FLASH") PostThreadMessage(MainTid, WM_CMD_FLASH, UIntPtr.Zero, IntPtr.Zero);',
  '          else if (cmd == "QUIT") break;',
  '        }',
  '      } catch {}',
  '      PostThreadMessage(MainTid, WM_QUIT, UIntPtr.Zero, IntPtr.Zero);',
  '    });',
  '    reader.IsBackground = true;',
  '    reader.Start();',
  '    MSG msg;',
  '    while (GetMessage(out msg, IntPtr.Zero, 0, 0) > 0) {',
  '      if (msg.message == WM_HOTKEY || msg.message == WM_CMD_TOGGLE) DoToggle();',
  '      else if (msg.message == WM_CMD_HIDE) DoHide();',
  '      else if (msg.message == WM_CMD_SHOW) DoShow();',
  '      else if (msg.message == WM_CMD_HIDE_HWND) DoHideSingle(msg.lParam);',
  '      else if (msg.message == WM_CMD_FLASH) FlashAllTargets();',
  '    }',
  '    if (MouseHook != IntPtr.Zero) { UnhookWindowsHookEx(MouseHook); MouseHook = IntPtr.Zero; }',
  '    if (hotkeyOk) UnregisterHotKey(IntPtr.Zero, 1);',
  '    int restoredOnExit = RestoreHidden(false);',
  '    Emit("EXIT:restored=" + restoredOnExit);',
  '    return 0;',
  '  }',
  '}',
  "'@",
  "$code = [AgyBossKey]::Run($regHotkey, $mods, $vk, $closeToHide)",
  "exit $code",
].join('\n');

/**
 * 创建全局「瞬隐秒开」与「点击 × 真隐藏免重载」控制器。
 */
export function createBossKeyController({
  enabled = true,
  closeToHide = true,
  hotkey = DEFAULT_BOSS_KEY,
  onLog = null,
  onNoWindow = null,
} = {}) {
  const state = {
    supported: process.platform === 'win32',
    enabled: Boolean(enabled),
    closeToHide: Boolean(closeToHide),
    hotkey: String(hotkey || DEFAULT_BOSS_KEY),
    active: false,
    hotkeyActive: false,
    closeToHideActive: false,
    lastError: '',
  };

  let child = null;
  let stopping = false;
  let lastHidden = false;

  const log = (msg) => {
    if (typeof onLog === 'function') {
      try { onLog(msg); } catch (_) {}
    }
  };

  const stop = () => {
    stopping = true;
    lastHidden = false;
    state.active = false;
    state.hotkeyActive = false;
    state.closeToHideActive = false;
    const proc = child;
    child = null;
    if (proc) {
      try {
        if (proc.stdin && !proc.stdin.destroyed) {
          proc.stdin.write('QUIT\n');
          proc.stdin.end();
        }
      } catch (_) {}
      setTimeout(() => {
        try {
          if (!proc.killed) proc.kill();
        } catch (_) {}
      }, 600).unref();
    }
  };

  const start = () => {
    stop();
    stopping = false;
    state.lastError = '';
    if (!state.supported || (!state.enabled && !state.closeToHide)) {
      return { ok: true, active: false };
    }

    let parsed = { ok: true, mods: 0, vk: 0, normalized: state.hotkey };
    if (state.enabled) {
      parsed = parseHotkeySpec(state.hotkey);
      if (!parsed.ok) {
        state.lastError = parsed.error;
        log(`[瞬隐服务] 热键配置无效: ${parsed.error}`);
        if (!state.closeToHide) return { ok: false, error: parsed.error };
      } else {
        state.hotkey = parsed.normalized;
      }
    }

    const wantHotkey = state.enabled && parsed.ok;
    const wantCloseHide = state.closeToHide;

    try {
      const helperDir = path.join(os.tmpdir(), 'antigravity-theme-suite');
      fs.mkdirSync(helperDir, { recursive: true });
      const helperPs1 = path.join(helperDir, 'boss-key-helper.ps1');
      fs.writeFileSync(helperPs1, BOSS_KEY_PS, 'utf8');
      const proc = spawn(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', helperPs1],
        {
          detached: false,
          stdio: ['pipe', 'pipe', 'pipe'],
          windowsHide: true,
          env: Object.assign({}, process.env, {
            AGY_BOSS_HOTKEY_ON: wantHotkey ? '1' : '0',
            AGY_BOSS_CLOSE_HIDE: wantCloseHide ? '1' : '0',
            AGY_BOSS_MODS: String(parsed.mods || 0),
            AGY_BOSS_VK: String(parsed.vk || 0),
          }),
        },
      );
      child = proc;

      let buf = '';
      proc.stdout?.on('data', (chunk) => {
        buf += chunk.toString('utf8');
        let idx;
        while ((idx = buf.indexOf('\n')) !== -1) {
          const line = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 1);
          if (!line) continue;
          if (line.startsWith('READY')) {
            state.active = true;
            state.hotkeyActive = line.includes('hotkey=1');
            state.closeToHideActive = line.includes('closeHide=1');
            const tags = [];
            if (state.closeToHideActive) tags.push('点击 × 真隐藏免重载（按住 Shift+× 可原生关闭）');
            if (state.hotkeyActive) tags.push(`全局热键 ${state.hotkey}`);
            log(`[瞬隐服务] 已就绪：${tags.join(' + ')}`);
          } else if (line.startsWith('WARN:')) {
            state.lastError = line;
            log(`[瞬隐服务] 提示: ${line}`);
          } else if (line.startsWith('ERR:')) {
            state.active = false;
            state.lastError = line;
            log(`[瞬隐服务] 启动失败: ${line}`);
          } else if (line.startsWith('EVENT:no-window')) {
            log('[瞬隐服务] 未检测到存活主窗口，尝试唤醒客户端...');
            if (typeof onNoWindow === 'function') {
              try { onNoWindow(); } catch (_) {}
            }
          } else if (line.startsWith('EVENT:')) {
            if (line.startsWith('EVENT:hidden') || line.startsWith('EVENT:close-hidden')) {
              lastHidden = true;
            } else if (line.startsWith('EVENT:shown') || line.startsWith('EVENT:focused')) {
              lastHidden = false;
            }
            log(`[瞬隐服务] ${line}`);
          }
        }
      });

      proc.stderr?.on('data', (chunk) => {
        const errTxt = chunk.toString('utf8').trim();
        if (errTxt) {
          state.lastError = errTxt.slice(0, 240);
          log(`[瞬隐服务] stderr: ${state.lastError}`);
        }
      });

      proc.on('close', (code) => {
        if (child === proc) {
          child = null;
          lastHidden = false;
          state.active = false;
          state.hotkeyActive = false;
          state.closeToHideActive = false;
          if (!stopping && code !== 0 && code !== 2) {
            log(`[瞬隐服务] 辅助进程退出 (code=${code})，3 秒后自动恢复...`);
            setTimeout(() => {
              if (!stopping && (state.enabled || state.closeToHide) && !child) start();
            }, 3000).unref();
          }
        }
      });

      return { ok: true, hotkey: state.hotkey, enabled: state.enabled, closeToHide: state.closeToHide };
    } catch (err) {
      state.lastError = err?.message || String(err);
      log(`[瞬隐服务] 启动异常: ${state.lastError}`);
      return { ok: false, error: state.lastError };
    }
  };

  const sendCmd = (cmd) => {
    if (!child || !child.stdin || child.stdin.destroyed) {
      return { ok: false, error: '瞬隐服务未运行' };
    }
    try {
      child.stdin.write(`${cmd}\n`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || String(err) };
    }
  };

  const update = ({ enabled: nextEnabled, closeToHide: nextCloseHide, hotkey: nextHotkey } = {}) => {
    const prevEnabled = state.enabled;
    const prevCloseHide = state.closeToHide;
    const prevHotkey = state.hotkey;
    if (typeof nextEnabled === 'boolean') state.enabled = nextEnabled;
    if (typeof nextCloseHide === 'boolean') state.closeToHide = nextCloseHide;
    if (typeof nextHotkey === 'string' && nextHotkey.trim()) {
      const p = parseHotkeySpec(nextHotkey);
      if (!p.ok) return { ok: false, error: p.error };
      state.hotkey = p.normalized;
    }
    const changed = state.enabled !== prevEnabled || state.closeToHide !== prevCloseHide || state.hotkey !== prevHotkey;
    if (changed || ((state.enabled || state.closeToHide) && !child)) {
      if (state.enabled || state.closeToHide) return start();
      stop();
      log('[瞬隐服务] 已关闭点击 × 瞬隐与全局热键。');
    }
    return { ok: true, enabled: state.enabled, closeToHide: state.closeToHide, hotkey: state.hotkey };
  };

  const flash = () => {
    const res = sendCmd('FLASH');
    if (!res.ok) {
      return { ok: false, flashed: false, hidden: lastHidden, error: res.error || '瞬隐服务未运行' };
    }
    return { ok: true, flashed: true, hidden: lastHidden };
  };

  const show = () => {
    const res = sendCmd('SHOW');
    if (!res.ok) {
      return { ok: false, shown: false, error: res.error || '瞬隐服务未运行' };
    }
    lastHidden = false;
    return { ok: true, shown: true };
  };

  return {
    start,
    stop,
    update,
    toggle: () => sendCmd('TOGGLE'),
    hide: () => sendCmd('HIDE'),
    show,
    flash,
    getStatus: () => ({ ...state, hidden: lastHidden }),
  };
}
