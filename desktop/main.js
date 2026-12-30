// Fardanik desktop: a window onto https://app.fardanik.ir (camera/mic allowed, other sites open in browser)
const { app, BrowserWindow, shell, session } = require('electron');
const path = require('path');
const APP = 'https://app.fardanik.ir/';
if (!app.requestSingleInstanceLock()) app.quit();
let win;
function create() {
  win = new BrowserWindow({ width: 1280, height: 820, minWidth: 380, minHeight: 600, backgroundColor: '#F7F5EE', title: 'فردانیک',
    icon: path.join(__dirname, 'build/icon-512.png'), autoHideMenuBar: true, webPreferences: { contextIsolation: true, sandbox: true } });
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['media', 'notifications', 'fullscreen', 'clipboard-sanitized-write'].includes(perm) && wc.getURL().startsWith(APP)));
  win.webContents.setWindowOpenHandler(({ url }) => { if (!url.startsWith(APP)) { shell.openExternal(url); return { action: 'deny' }; } return { action: 'allow' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(APP) && !url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain) win.loadFile(path.join(__dirname, 'offline.html')); });
  win.loadURL(APP);
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(create);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
