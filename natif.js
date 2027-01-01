// Adaptations pour l'application tablette (Android, via Capacitor). Dans un navigateur ou sur Windows, seul
// enregistrerFichier() sert, et il se contente de télécharger le fichier comme avant.
window.NATIF = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());

// Enregistre un fichier texte : téléchargement sur ordinateur, feuille de partage sur tablette (Drive, courriel, dossier…).
window.enregistrerFichier = async function (nom, texte, type) {
  if (!NATIF) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texte], { type }));
    a.download = nom; a.click(); URL.revokeObjectURL(a.href);
    return;
  }
  const { Filesystem, Share } = Capacitor.Plugins;
  const r = await Filesystem.writeFile({ path: nom, data: texte, directory: 'CACHE', encoding: 'utf8' });
  await Share.share({ title: nom, files: [r.uri] });
};

if (NATIF) {
  // La vue web d'Android ne sait pas imprimer.
  window.print = () => alert('L\'impression n\'est pas disponible sur la tablette. Ouvrez la leçon ou le bilan sur l\'ordinateur pour l\'imprimer.');

  // Mise à jour : la tablette ne s'actualise pas seule, on signale simplement qu'une version plus récente existe.
  const plusRecent = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  addEventListener('DOMContentLoaded', async () => {
    if (!window.VERSION || !/index\.html$|\/$/.test(location.pathname)) return;
    try {
      const r = await (await fetch('https://api.github.com/repos/ExCiiD/outils-de-classe/releases/latest')).json();
      const apk = (r.assets || []).find(a => a.name.endsWith('.apk')), v = (r.tag_name || '').replace(/^v/, '');
      if (!apk || !plusRecent(v, window.VERSION)) return;
      const b = document.createElement('a');
      b.href = apk.browser_download_url; b.target = '_blank'; b.rel = 'noopener';
      b.textContent = `Version ${v} disponible — toucher pour la télécharger, puis ouvrir le fichier pour l'installer`;
      b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;width:auto;padding:12px 16px;border-radius:10px;background:#3a4fb8;color:#fff;text-align:center;font-weight:600;text-decoration:none;z-index:99';
      document.body.appendChild(b);
    } catch (e) { /* hors connexion : on réessaiera au prochain lancement */ }
  });
}
