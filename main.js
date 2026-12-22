const { app, BrowserWindow, Tray, Menu, shell, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let statePath = null;

/* ---------- حفظ مقاس وموضع النافذة ---------- */
function readState() {
  try { return JSON.parse(fs.readFileSync(statePath, 'utf8')) || {}; } catch (_) { return {}; }
}
function writeState(next) {
  try { fs.writeFileSync(statePath, JSON.stringify(next, null, 2)); } catch (_) {}
}
function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const b = mainWindow.getNormalBounds ? mainWindow.getNormalBounds() : mainWindow.getBounds();
  if (!b || b.width < 200 || b.height < 200) return;
  const s = readState();
  s.window = b;
  writeState(s);
}
function debounce(fn, ms) {
  let t = null;
  return function () {
    clearTimeout(t);
    t = setTimeout(fn, ms);
  };
}

function createWindow() {
  const saved = readState().window || {};
  mainWindow = new BrowserWindow({
    width: saved.width || 1180,
    height: saved.height || 800,
    x: saved.x,
    y: saved.y,
    minWidth: 880,
    minHeight: 600,
    show: false,
    title: 'لحن',
    backgroundColor: '#12101a',
    icon: path.join(__dirname, 'icon-512.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false,
      spellcheck: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.setMenuBarVisibility(false);

  mainWindow.once('ready-to-show', () => mainWindow.show());
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) mainWindow.show();
  }, 4000);

  // أي لينك برة التطبيق يتفتح في المتصفح، مش جوه النافذة
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file:')) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on('resize', debounce(saveWindowState, 500));
  mainWindow.on('move', debounce(saveWindowState, 500));

  mainWindow.on('close', (event) => {
    saveWindowState();
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

/* ---------- أزرار الوسائط في الكيبورد ---------- */
function registerMediaKeys() {
  const send = (js) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.executeJavaScript(js, true).catch(() => {});
    }
  };
  const keys = [
    ['MediaPlayPause', "document.getElementById('play') && document.getElementById('play').click()"],
    ['MediaNextTrack', "document.getElementById('next') && document.getElementById('next').click()"],
    ['MediaPreviousTrack', "document.getElementById('prev') && document.getElementById('prev').click()"]
  ];
  keys.forEach(([accel, js]) => {
    try { globalShortcut.register(accel, () => send(js)); } catch (_) {}
  });
}

function createTray() {
  tray = new Tray(path.join(__dirname, 'icon-512.png'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'فتح لحن', click: () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } } },
    { type: 'separator' },
    { label: 'خروج نهائي', click: () => { isQuitting = true; app.quit(); } }
  ]);
  tray.setToolTip('Lahn');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    statePath = path.join(app.getPath('userData'), 'window-state.json');
    if (process.platform === 'win32') app.setAppUserModelId('app.lahn.music');
    createWindow();
    createTray();
    registerMediaKeys();
  });

  app.on('before-quit', () => { isQuitting = true; });
  app.on('will-quit', () => { globalShortcut.unregisterAll(); });
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    else if (mainWindow) mainWindow.show();
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
