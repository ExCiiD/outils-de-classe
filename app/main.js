// Fenêtre de l'application Windows : elle affiche les mêmes pages que la version navigateur
// et se met à jour toute seule depuis les publications du dépôt GitHub.
const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;

function creerFenetre() {
  win = new BrowserWindow({
    width: 1500, height: 950, minWidth: 900, minHeight: 600,
    backgroundColor: '#f4f1ea', autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: true },
  });
  win.webContents.session.setSpellCheckerLanguages(['fr']);
  // les liens vers internet (textes officiels…) s'ouvrent dans le navigateur, pas dans l'application
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, '..', 'index.html'));
}

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Affichage', submenu: [
      { label: 'Accueil', accelerator: 'Alt+Home', click: () => win.loadFile(path.join(__dirname, '..', 'index.html')) },
      { type: 'separator' },
      { label: 'Agrandir', role: 'zoomIn', accelerator: 'CmdOrCtrl+=' },
      { label: 'Réduire', role: 'zoomOut' },
      { label: 'Taille normale', role: 'resetZoom' },
      { type: 'separator' },
      { label: 'Plein écran', role: 'togglefullscreen' },
    ] },
    { label: 'Aide', submenu: [
      { label: `Version ${app.getVersion()}`, enabled: false },
      { label: 'Chercher une mise à jour', click: () => chercherMiseAJour(true) },
    ] },
  ]));
}

/* ---------- mise à jour automatique ---------- */
let demandeManuelle = false;
function chercherMiseAJour(manuelle) {
  if (!app.isPackaged) return; // rien à faire quand on lance le projet en développement
  demandeManuelle = !!manuelle;
  autoUpdater.checkForUpdates().catch(() => {});
}
autoUpdater.on('update-not-available', () => {
  if (demandeManuelle) dialog.showMessageBox(win, { type: 'info', title: 'Mise à jour', message: 'L\'application est à jour.' });
  demandeManuelle = false;
});
autoUpdater.on('error', () => {
  if (demandeManuelle) dialog.showMessageBox(win, { type: 'warning', title: 'Mise à jour', message: 'Impossible de vérifier les mises à jour.', detail: 'Vérifiez la connexion à internet puis réessayez.' });
  demandeManuelle = false;
});
autoUpdater.on('update-downloaded', async (info) => {
  const r = await dialog.showMessageBox(win, {
    type: 'info', title: 'Mise à jour', buttons: ['Redémarrer maintenant', 'Plus tard'], defaultId: 0, cancelId: 1,
    message: `La version ${info.version} est prête.`,
    detail: 'Elle s\'installe au redémarrage de l\'application. Vos leçons et vos évaluations sont conservées.',
  });
  if (r.response === 0) autoUpdater.quitAndInstall();
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    menu(); creerFenetre(); chercherMiseAJour(false);
    if (process.env.OUTILS_ESSAI) { // essai automatique : vérifie que les pages se chargent, puis quitte
      win.webContents.once('did-finish-load', async () => {
        const titre = await win.webContents.executeJavaScript('localStorage.setItem("essai","1");document.title+" | stockage:"+localStorage.getItem("essai")');
        console.log('ESSAI', titre); app.quit();
      });
    }
  });
  app.on('window-all-closed', () => app.quit());
}
