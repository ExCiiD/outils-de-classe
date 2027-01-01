// Prépare le dossier www/ utilisé par l'application Android : copie des pages et numéro de version.
const fs = require('fs'), path = require('path');
const racine = path.join(__dirname, '..'), www = path.join(racine, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });
for (const f of ['index.html', 'cahier.html', 'suivi.html', 'programmes.js', 'calendrier.js', 'natif.js', 'fonts/marelle.css', 'fonts/OFL-LICENSE.txt'])
  fs.copyFileSync(path.join(racine, f), path.join(www, f));
const { version } = require('../package.json');
fs.writeFileSync(path.join(www, 'version.js'), `window.VERSION=${JSON.stringify(version)};\n`);
console.log('www prêt, version', version);
