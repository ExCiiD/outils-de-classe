# Outils de classe

Deux outils pour l'école élémentaire, utilisables sans connexion :

- **Cahier de leçons** : écriture cursive (police Marelle) sur lignes Seyès, rangement par matière et sous-catégorie, 4 couleurs, soulignement, surlignage, encadrés, images (glisser-déposer, avec ou sans fond blanc), pinceau à main levée, outils de maths (signes, fractions, opérations posées), marge du haut, vue simple ou double page, impression A4.
- **Suivi des compétences** : niveau de chaque élève par compétence du programme, tableau de classe, bilan périodique prêt à recopier dans le LSU.

Toutes les données (leçons, élèves, évaluations) restent sur l'ordinateur. Rien n'est envoyé sur internet.

## Installer sur Windows

1. Ouvrir la page [Releases](https://github.com/ExCiiD/outils-de-classe/releases/latest).
2. Télécharger `Outils-de-classe-Installation-x.y.z.exe` et le lancer.
3. Windows peut afficher « Windows a protégé votre ordinateur » car l'installateur n'est pas signé : cliquer sur **Informations complémentaires** puis **Exécuter quand même**.

L'application vérifie à chaque démarrage s'il existe une nouvelle version, la télécharge et propose de redémarrer. Les données sont conservées.

## Installer sur une tablette Android

1. Sur la tablette, ouvrir la page [Releases](https://github.com/ExCiiD/outils-de-classe/releases/latest) et télécharger `Outils-de-classe-x.y.z.apk`.
2. Ouvrir le fichier téléchargé. Android demande d'autoriser l'installation depuis le navigateur (« sources inconnues ») : accepter pour cette fois.
3. Quand une version plus récente existe, l'application l'annonce sur sa page d'accueil ; on télécharge le nouvel APK et on l'installe par-dessus l'ancien, les données sont conservées.

Sur tablette, l'impression n'est pas disponible et les copies de sauvegarde passent par la feuille de partage d'Android. Les données de la tablette et celles de l'ordinateur ne sont pas synchronisées.

L'APK est signé avec une clé gardée hors du dépôt (dossier local `.signature/` et secrets GitHub `ANDROID_KEYSTORE`, `ANDROID_KEY_PASSWORD`). Sans cette clé, une nouvelle version ne peut pas s'installer par-dessus l'ancienne.

## Utiliser sans installer

Ouvrir `index.html` dans Chrome ou Edge. Les données sont alors celles du navigateur, distinctes de celles de l'application installée (les boutons de copie de sauvegarde permettent de passer de l'un à l'autre).

## Publier une nouvelle version

```
npm version patch
git push --follow-tags
```

L'étiquette `vX.Y.Z` déclenche la fabrication de l'installateur Windows et de l'APK Android sur GitHub (`.github/workflows/release.yml`) et leur publication. Les applications installées se mettent à jour au démarrage suivant.

## Développement

```
npm install
npm start        # lance l'application
npm run dist     # fabrique l'installateur dans dist/
```

- `programmes.js` : compétences par niveau (CP à CM2), avec les références des Bulletins officiels et les limites connues. À revoir à chaque rentrée.
- `calendrier.js` : vacances scolaires embarquées (académie de La Réunion), mises à jour depuis data.education.gouv.fr dans les réglages.
- `fonts/` : police Marelle, © Ministère de l'Éducation nationale et ses auteurs, licence SIL Open Font License 1.1 (`fonts/OFL-LICENSE.txt`).
