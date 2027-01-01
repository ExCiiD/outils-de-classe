# Analyse UI/UX — Outils de classe (`index.html`, `cahier.html`, `suivi.html`)

Date : 2027-01-01. Destinataire : l'agent qui fera les changements (il ne pourra pas poser de questions).

Méthode : compétences `web-design-guidelines` (Web Interface Guidelines de Vercel, copie locale) et `interaction-design` chargées et appliquées ; lecture complète des trois pages ; pages ouvertes dans le navigateur intégré sur `http://localhost:8765`, chaque onglet vu en clair et en sombre, à 1280×800 et 1000×700. Des évaluations d'essai ont été ajoutées en mémoire pour remplir le tableau puis retirées : `larissa.suivi.v1`, `larissa.cahier.v1` et `larissa.theme` ont été vérifiés identiques à leur état de départ.

Ce qui a été observé dans le navigateur est marqué **[vu]** ; ce qui est déduit du code seulement est marqué **[code]**. L'impression (aperçu avant impression) n'a pas été testée.

Cadre retenu (décisions `interaction-design`) :
- Utilisatrice : professeure des écoles, CE1, ~25 élèves, non technicienne, saisit vite entre deux tâches, PC portable (souris/pavé tactile + clavier). Pas pour : un administrateur, un usage tablette/téléphone.
- Buts : noter une compétence pour toute la classe en moins d'une minute ; sortir les bilans LSU sans ressaisie ; écrire et imprimer une leçon propre.
- Posture : `suivi.html` onglet Tableau de classe et `cahier.html` = espaces de travail (dense, clavier, retour non modal) ; la carte « Ajouter une évaluation » = geste rapide.
- Modèle mental : « un tableau à double entrée élèves × compétences que je colorie », pas « une liste de lignes d'évaluation ». Le Tableau de classe doit donc devenir l'endroit principal de saisie ; l'onglet Saisie reste le journal détaillé (dates, remarques).
- Erreurs : surtout des ratés (clic sur la mauvaise case). Réponse : annulation, jamais de fenêtre de confirmation pour un geste courant.

---

## 1. Synthèse

1. Le Tableau de classe oblige à cliquer 1 à 4 fois par case (cycle) et ne permet rien à plusieurs : pour 25 élèves et une compétence, c'est 25 à 100 clics. C'est le point bloquant (P0-1).
2. On ne peut pas ajouter une compétence depuis le Tableau de classe : il faut passer par Saisie, créer 25 lignes, puis régler 25 listes déroulantes (P0-2, P0-3).
3. Aucune annulation : un clic de trop écrase un niveau, la croix d'une ligne la supprime aussitôt (P0-4).
4. Plusieurs défauts visibles : le Bilan LSU s'ouvre sur la Période 1 au lieu de la période en cours, cases blanches en mode sombre, texte blanc illisible sur l'orange, seulement 4 lignes visibles en Saisie à 1000×700, feuille du cahier coupée à droite sous ~1150 px.
5. La base est saine (réglure, impression, couleurs + abréviations, enregistrement automatique, textes en français clair) : corrections ciblées, pas de refonte.

Nombre de constats : 4 P0, 11 P1, 9 P2 (24).

---

## 2. Constats

Format : **Où** / **Problème** / **Pourquoi** / **Changement** / **Vérification**.

### P0

#### P0-1 — Tableau de classe : un clic = niveau suivant, une case à la fois
- **Où** : `suivi.html`, `$('#matWrap').onclick` (l. 466-472), `renderClasse()`, texte d'aide l. 180.
- **Problème** : cycle `vide → NA → EC → A → D → vide`. « Acquis » coûte 3 clics, une erreur oblige à refaire le tour. Aucune action sur plusieurs élèves. Chaque clic reconstruit tout le tableau. **[vu]**
- **Pourquoi** : le même geste n'a pas le même résultat selon l'état de la case (mode caché, source de ratés) ; le coût est proportionnel au nombre d'élèves pour un travail répétitif.
- **Changement** : remplacer par la « palette de niveaux » décrite en section 3 (à suivre à la lettre).
- **Vérification** : mettre « Acquis » à 25 élèves sur une compétence = choisir le niveau + 1 clic sur l'en-tête de colonne. Corriger un élève = 1 clic (niveau déjà choisi) ou 1 clic + 1 choix dans le menu. Au clavier : une touche par élève.

#### P0-2 — Impossible d'ajouter une compétence depuis le Tableau de classe
- **Où** : `renderClasse()` : `cols` ne contient que les compétences ayant déjà une évaluation (`ks`).
- **Problème** : pour noter une nouvelle compétence il faut aller dans Saisie, choisir, « Ajouter » pour toute la classe (25 lignes au niveau « — »), revenir. L'état vide du tableau renvoie vers Saisie.
- **Pourquoi** : le parcours le plus fréquent est le plus long ; l'interface suit le stockage (liste de lignes) et non le modèle de l'utilisatrice (tableau).
- **Changement** : dans la barre de l'onglet Classe, ajouter « ＋ Ajouter une compétence » : même couple Domaine + Compétence que dans Saisie (réutiliser `optsComp`, la recherche de P1-6 et le bouton « Nouvelle compétence » / `#dNew`). Le choix ajoute la clé à une liste en mémoire `M.extra` (tableau de clés `d¦s¦c`, non enregistré) ; `cols = CAT.filter(x => ks.has(x.k) || M.extra.includes(x.k))`. Aucune évaluation n'est créée tant qu'aucune case n'est remplie (pas de lignes vides dans `D.evals`). La nouvelle colonne est amenée à l'écran (`scrollIntoView({inline:'center'})`) et mise en évidence 1,5 s. Réécrire l'état vide : « Ajoutez une compétence avec le bouton ci-dessus, choisissez un niveau, puis cliquez sur les cases. »
- **Vérification** : depuis un tableau vide, sans quitter l'onglet : ajouter une compétence, choisir « Acquis », cliquer l'en-tête → 25 évaluations créées dans la période affichée ; recharger la page : la colonne est toujours là (elle a maintenant des évaluations). Une colonne ajoutée puis laissée vide disparaît au rechargement, sans trace dans `D.evals`.

#### P0-3 — Saisie : niveau réglé ligne par ligne par liste déroulante
- **Où** : `renderGrid()` (`select.niv` par ligne), `$('#qAdd').onclick`.
- **Problème** : après « Ajouter » pour toute la classe, chaque ligne demande 2 clics (ouvrir la liste, choisir), soit 50 clics ; pas de sélection multiple ; la croix supprime une ligne à la fois. **[vu]**
- **Pourquoi** : 4 valeurs fixes = boutons visibles, pas une liste ; action répétée sans raccourci.
- **Changement** : voir section 3.7 (boutons de niveau par ligne + cases à cocher + barre « Appliquer à la sélection »).
- **Vérification** : une ligne = 1 clic ; 25 lignes filtrées = cocher l'en-tête + 1 clic sur un niveau.

#### P0-4 — Aucune annulation des saisies
- **Où** : `suivi.html` : clic sur le tableau de classe, changement dans `#grid`, bouton `.del` (suppression immédiate, l. 432), positionnement LSU.
- **Problème** : une valeur écrasée ou une ligne supprimée par erreur est perdue sans trace.
- **Pourquoi** : une action destructrice doit être annulable ou confirmée ; confirmer un geste courant ne protège pas (validé par réflexe), donc annulation.
- **Changement** : une pile d'annulation en mémoire (`UNDO`, 30 opérations max, vidée au rechargement). Une opération = liste de `{type:'maj', id, avant:{n}}`, `{type:'cree', id}`, `{type:'suppr', eval, index}`. Fonction `annuler()` qui rejoue à l'envers puis `save()` et rafraîchit l'onglet courant. Déclencheurs : `Ctrl+Z` quand le focus n'est pas dans un `input`, `textarea`, `select` ou un élément modifiable ; bouton « Annuler » dans un message en bas de page (`#toast`, `role="status"`, `aria-live="polite"`, visible 8 s, un seul à la fois) affiché après toute action groupée ou suppression, par exemple « Acquis appliqué à 25 élèves (6 remplacés) · Annuler », « Ligne supprimée · Annuler ». Ne pas ajouter de `confirm()`.
- **Vérification** : remplir une colonne puis `Ctrl+Z` → état exactement identique à avant (comparer `JSON.stringify(D.evals)`). Supprimer une ligne puis « Annuler » → elle revient à la même place. `Ctrl+Z` dans une zone de texte garde son comportement normal.

### P1

#### P1-1 — Le Bilan LSU et le Tableau de classe ne s'ouvrent pas sur la période en cours
- **Où** : `const B={el:'',per:0}` (l. 475), `const M={per:'',dom:''}` (l. 441).
- **Problème** : le 01/01/2027 la Saisie propose « Période 2 » (calculée par le calendrier) mais le Bilan LSU s'ouvre sur « Période 1 » et affiche « Aucune évaluation saisie ». **[vu]** Le Tableau s'ouvre sur « Toute l'année » : une case remplie modifie alors la dernière évaluation de l'année, même d'une autre période.
- **Pourquoi** : le logiciel connaît déjà la réponse (`D.ui.periode`) ; état vide trompeur.
- **Changement** : après le calcul de `D.ui.periode`, initialiser `B.per = D.ui.periode` et `M.per = String(D.ui.periode)`. « Toute l'année » reste disponible. Dans ce mode, une case sans évaluation crée l'évaluation dans `D.ui.periode` (déjà le cas) : l'écrire dans la ligne d'aide (« Toute l'année : les nouvelles notes vont dans la Période 2 »).
- **Vérification** : ouvrir Bilan LSU et Tableau de classe : la période affichée est celle de la Saisie.

#### P1-2 — Couleurs écrites en dur, fausses en mode sombre
- **Où** : `renderClasse()` `style="background:${...e?'#eee':''}"` ; `bilanHTML()` pastille `#ccc` ; `renderCal()` `color:#b3261e` ; `.del:hover`, `.liste button:hover` `#c0262d`.
- **Problème** : en sombre, les cases « évaluée sans niveau » sont des blocs presque blancs dans un tableau sombre. **[vu]** En clair, `#eee` se distingue à peine d'une case sans évaluation (`blanc`), différence qui ne sert à rien pour l'utilisatrice.
- **Changement** : ajouter `--vide` (clair `#efece4`, sombre `#2d3039`) et `--danger` (clair `#b3261e`, sombre `#ff8a80`) dans `:root` et `body.sombre`, et les utiliser. Dans le tableau, une case sans niveau (avec ou sans ligne d'évaluation) a le même aspect : fond `var(--carte)`, un point médian `·` en `var(--doux)`.
- **Vérification** : en sombre, plus aucune zone claire dans le tableau ni dans le bilan ; message d'erreur du calendrier lisible sur fond sombre.

#### P1-3 — Texte blanc illisible sur certaines couleurs de niveau
- **Où** : `.pastille`, `.mat td`, `.grid td select.niv`, `.lsu th.pos`, `.lsu td.pos` : `color:#fff` fixe ; couleurs modifiables dans Réglages (`#nivs`).
- **Problème** : blanc sur l'orange `#f29900` ≈ 2,2:1 (minimum 4,5:1) ; sur le vert `#1e8e3e` ≈ 4,2:1 ; une couleur claire choisie par l'utilisatrice (jaune) rend le texte invisible. **[vu pour l'orange]**
- **Changement** : ne pas changer les couleurs enregistrées. Ajouter `encre(coul)` : luminance relative WCAG de la couleur, renvoie `#1c1c1c` si le contraste avec le noir est supérieur à celui avec le blanc, sinon `#fff`. L'appliquer partout où un texte est posé sur `n.coul` (`legende()`, cases du tableau, boutons de niveau, en-têtes et croix du LSU, y compris à l'impression).
- **Vérification** : « EC » sur orange est en foncé ; mettre un niveau en jaune `#ffeb3b` dans Réglages : abréviation lisible partout ; contraste ≥ 4,5:1 pour les 4 couleurs par défaut.

#### P1-4 — En-têtes du tableau de classe : tronqués, trop hauts, deux rangées collées au même endroit
- **Où** : `.mat thead th{height:190px; top:0}`, `.mat thead th.dom{top:0}`, `.mat thead th div{white-space:nowrap}` ; `.wrap{max-height:calc(100vh - 300px)}`.
- **Problème** : chaque compétence est coupée vers 25 caractères (« Maintenir une attention active p… ») : plusieurs colonnes deviennent indistinguables ; le texte complet n'existe qu'en info-bulle `title`. **[vu]** Les deux rangées d'en-tête sont collantes à `top:0` : au défilement vertical la seconde recouvre la rangée des domaines. **[code]** Avec un en-tête de 210 px dans une zone de 400 px (fenêtre de 700 px), environ 6 élèves sur 25 sont visibles.
- **Changement** :
  1. Texte vertical sur 2 lignes : `white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden`, hauteur d'en-tête 150 px, colonnes de 32 px.
  2. Rangée des domaines à hauteur fixe 24 px ; seconde rangée `top:24px`.
  3. Une ligne d'information fixe entre la barre d'outils et le tableau (`#matInfo`, une ligne, `min-height:20px`, coupée par `text-overflow:ellipsis`) affichant au survol ou au focus d'une case ou d'un en-tête : « Élève — Sous-domaine : compétence complète — niveau ». Garder `title`.
  4. Surligner la colonne et la ligne survolées ou focalisées (classe sur l'en-tête de colonne et sur le nom de l'élève, fond `var(--survol)` à créer).
  5. Hauteur : `main` devient une colonne flex, la section active `display:flex; flex-direction:column; min-height:0; height:100%`, `.wrap{flex:1; min-height:0; max-height:none}` (voir P1-5).
- **Vérification** : à 1280×720, au moins 14 élèves visibles sans défilement ; en défilant, domaines et compétences restent visibles sans se recouvrir ; la compétence complète se lit sans attendre d'info-bulle.

#### P1-5 — Saisie à 1000×700 : 4 lignes visibles, deux barres de défilement, colonne « supprimer » hors écran
- **Où** : `main{overflow:auto}` + `.wrap{max-height:calc(100vh - 300px)}` ; largeurs minimales de `renderGrid()` (150 + 320 + 150 + 160 px…) ; carte `#saisie .card` sur deux rangées.
- **Problème** : l'en-tête, la carte d'ajout et les filtres prennent ~400 px ; la grille n'a que 4 lignes, avec son défilement propre en plus de celui de la page ; la croix de suppression est hors de l'écran. **[vu]**
- **Changement** : même mise en page flex que P1-4 (la grille prend toute la hauteur restante, la page ne défile plus dans cet onglet). Supprimer la colonne des numéros ; compétence en `min-width:220px` ; la colonne Niveau devient 4 boutons (~128 px, section 3.7) ; colonne Remarque en `min-width:110px`. Carte d'ajout sur une rangée à 1280 px : « ＋ Nouvelle compétence » devient un bouton-lien sous la liste Compétence.
- **Vérification** : à 1000×700 au moins 7 lignes visibles, une seule barre verticale, croix visible sans défilement horizontal à 1280 px.

#### P1-6 — Trouver une compétence parmi 179 dans une liste déroulante native
- **Où** : `#qComp`, `optsComp()`, liste créée au clic dans la grille (`data-f="comp"`), futur sélecteur du Tableau de classe (P0-2).
- **Problème** : 179 entrées en CE1 **[vu : `CAT.length`]**, longues, dans un `select` natif : lecture en défilant, pas de recherche par mot.
- **Changement** : ajouter au-dessus de `#qComp` un champ `input type="search"` (`aria-label="Chercher une compétence"`, placeholder « Chercher : verbe, addition… ») qui filtre les options : `optsComp(dom, sel, filtre)` garde les compétences dont `c` ou `s` contient tous les mots tapés, sans tenir compte des accents ni de la casse (`normalize('NFD')`). Si le filtre est non vide, ignorer le filtre Domaine. Entrée dans le champ = sélectionner la première option. Garder le `select` (pas de composant maison). Même champ pour le sélecteur du Tableau de classe.
- **Vérification** : taper « verbe » réduit la liste aux compétences qui contiennent ce mot ; vider le champ rétablit la liste ; « ecriture » trouve « Écriture ».

#### P1-7 — Focus clavier invisible ou supprimé
- **Où** : `cahier.html` `#title:hover,#title:focus{outline:none}` ; `index.html` `a:focus-visible{outline:none}` ; `.tb`, `.btn`, `nav button`, `#th`, `.row` : aucun style de focus propre (anneau du navigateur peu visible en sombre) ; `.page{outline:none}` (acceptable, le curseur texte suffit).
- **Pourquoi** : ne jamais retirer le contour sans le remplacer ; utiliser `:focus-visible`.
- **Changement** : dans les trois pages : `:focus-visible{outline:2px solid var(--accent);outline-offset:2px}` (dans `index.html`, couleur `#3a4fb8` en clair et `#94a3ff` en sombre) ; retirer les `outline:none` cités sauf `.page`. Pour les contrôles dans les cellules, garder `outline-offset:-2px`.
- **Vérification** : parcourir chaque page à la touche Tab, en clair et en sombre : l'élément actif est toujours repérable.

#### P1-8 — Cahier : arborescence non utilisable au clavier, actions visibles seulement au survol
- **Où** : `renderTree()` : `.row` sont des `div` cliquables ; `.row .ic{visibility:hidden}` ; `.tw` (flèche) 12 px en 10 px.
- **Problème** : créer une leçon passe par un « ＋ » invisible tant qu'on ne survole pas la ligne ; le seul indice est « Aucune leçon — cliquez sur ＋ ». **[vu]** Les lignes ne sont pas focalisables ; `:focus-within` ne peut jamais s'activer puisque les boutons cachés par `visibility` ne reçoivent pas le focus. **[code]**
- **Pourquoi** : toute action doit avoir un indice visible avant interaction ; `<button>` pour les actions.
- **Changement** : le nom (`.nm` + flèche) devient un `<button class="nm">` pleine largeur (`aria-expanded` pour matière et sous-catégorie, `aria-current="true"` pour la leçon ouverte). Remplacer `visibility:hidden` par `opacity:0` + `.row:hover .ic,.row:focus-within .ic{opacity:1}`. Le « ＋ » des sous-catégories (action principale) reste toujours visible à `opacity:.55`. `aria-label` sur chaque icône (« Nouvelle leçon dans Grammaire », « Renommer Grammaire », « Supprimer Grammaire »). Remplacer « Aucune leçon — cliquez sur ＋ » par un bouton `＋ Nouvelle leçon` qui déclenche la même action. Ne pas toucher à la forme de `S`.
- **Vérification** : créer, ouvrir, renommer, supprimer une leçon uniquement au clavier ; à la souris sans survol, on voit où créer une leçon.

#### P1-9 — Cahier : pas de recherche de leçon
- **Où** : `#side`, `renderTree()`.
- **Problème** : après quelques mois (5 matières, ~20 sous-catégories, des dizaines de leçons), retrouver une leçon oblige à déplier et lire. La leçon ouverte n'est pas amenée à l'écran dans l'arbre.
- **Changement** : champ `input type="search"` en haut de `#tree` (`aria-label="Chercher une leçon"`, placeholder « Chercher une leçon… »). Filtre non vide : `renderTree(filtre)` n'affiche que les leçons dont le titre ou le texte (`l.html` sans balises) contient les mots, sans accents ni casse, avec leurs matière et sous-catégorie affichées dépliées sans modifier `open` dans les données ; « Aucune leçon trouvée » sinon. Échap vide le champ. Après `ouvrir()`, `scrollIntoView({block:'nearest'})` sur `.row.les.on`.
- **Vérification** : taper « verbe » affiche « Français › Grammaire › Le verbes » seulement ; vider rétablit l'arbre tel qu'il était (mêmes dossiers ouverts).

#### P1-10 — Cahier : « Annuler » (Ctrl+Z) peu fiable après souligner, surligner, encadrer
- **Où** : `habiller()`, `sortir()`, `encadrer()`, `changerPage()` (ajout de page) modifient le DOM directement, hors de `document.execCommand`.
- **Problème** : ces modifications ne sont pas dans l'historique du navigateur ; `Ctrl+Z` après un surlignage peut ne rien faire ou annuler autre chose. Aucun bouton Annuler. **[code, non testé pour ne pas modifier la leçon existante]**
- **Changement** : historique maison par leçon, en mémoire : `HIST={id, pile:[], pos}` de copies de `page.innerHTML` (50 max). Empiler avant chaque action de barre d'outils et, pour la frappe, au plus une fois par seconde (`beforeinput`). Intercepter `Ctrl+Z` / `Ctrl+Y` / `Ctrl+Maj+Z` sur `page` (`preventDefault`) : restaurer la copie, appeler `change()`, placer le curseur en fin de texte. Deux boutons `↶` `↷` en tête de `#bar` (`aria-label="Annuler"`, `"Rétablir"`, `disabled` quand vide). Vider la pile au changement de leçon. Ne rien changer à `cur.html` ni à la forme de `S`.
- **Vérification** : surligner un mot, `Ctrl+Z` → le surlignage disparaît, le texte est intact et toujours aligné sur les lignes ; `Ctrl+Y` le remet ; taper une phrase puis `Ctrl+Z` la retire en un ou deux coups.

#### P1-11 — Cahier : feuille coupée à droite sous ~1150 px, barre d'outils sur 3 rangées
- **Où** : `body{grid-template-columns:290px 1fr}`, `.stage{width:210mm}` (794 px), `#scroll{padding:22px}`, `#bar` (117 px de haut à 1280 px).
- **Problème** : à 1000 px de large, la zone fait 695 px pour une feuille de 794 px : défilement horizontal, bord droit du texte hors écran. **[vu, mesuré]** La barre prend 117 px à cause de réglages rarement changés (Police, Réglure, Marge, Imprimer les lignes).
- **Changement** :
  1. Colonne de gauche repliable : bouton `☰` (`aria-label="Afficher ou masquer la liste des leçons"`, `aria-expanded`) au début de `#top` ; classe `body.replie{grid-template-columns:0 1fr}` + `#side{overflow:hidden}` (et `visibility:hidden` quand repliée, pour la sortir de l'ordre de tabulation). État mémorisé dans une clé séparée `larissa.cahier.replie` ; repliée par défaut si `innerWidth < 1150` et rien de mémorisé.
  2. Regrouper Police, Réglure, Marge, Imprimer les lignes dans un bouton « Mise en page ▾ » ouvrant un petit panneau (`<details>` ou `popover`) ; la barre tient alors sur 1 rangée à 1280 px, 2 à 1000 px.
  3. **Ne pas** réduire la feuille par `zoom` ou `transform:scale` : `reglure()` mesure la ligne de base en pixels avec une sonde posée dans `body`, et `pages()` / `suivre()` mesurent des rectangles ; une mise à l'échelle fausserait l'alignement sur la réglure.
- **Vérification** : à 1000 px, colonne repliée : feuille entière visible sans défilement horizontal ; texte toujours posé sur les lignes fortes ; aperçu avant impression inchangé (A4, 1 page pour la leçon actuelle).

### P2

#### P2-1 — Bilan LSU : cases de positionnement non accessibles au clavier, avancement invisible
- **Où** : `bilanHTML()` : `td.pos` avec clic ; `#lEl`, `#lPrev`, `#lNext` (`title` seul).
- **Problème** : `td` cliquable (ni focus ni touche) ; « proposé » contre « fixé » ne se voit qu'aux hachures ; rien n'indique quels élèves ont déjà leur appréciation.
- **Changement** : dans chaque `td.pos`, un `<button>` plein (`aria-pressed`, `aria-label="Français, Langage oral : objectifs atteints (proposé)"` ou `(fixé par vous)`). Sous le tableau, en mode édition seulement, une légende d'une ligne : « ▨ proposé par le calcul · ■ fixé par vous ». Dans `#lEl`, préfixer `✓ ` les élèves dont `D.lsu[el|per].gen` est rempli, et afficher « 7 / 25 appréciations générales » près des flèches. `aria-label` sur ◀ ▶. Raccourcis `Alt+←` / `Alt+→` pour changer d'élève.
- **Vérification** : fixer un positionnement avec Tab + Espace ; le compteur augmente quand on écrit une appréciation générale ; l'impression ne contient ni boutons ni légende.

#### P2-2 — Onglets : pas d'état pour les lecteurs d'écran, onglet perdu au rechargement
- **Où** : `#nav`, `onglet()`.
- **Changement** : `aria-current="page"` sur le bouton actif (plus simple et suffisant ici que le motif `tablist`). Écrire l'onglet dans l'adresse (`history.replaceState(null,'','#classe')`) et le relire au chargement (`location.hash`), sinon règle actuelle. Sur `index.html` et l'en-tête de `suivi.html`, rien d'autre.
- **Vérification** : recharger sur « Tableau de classe » y reste ; `suivi.html#lsu` ouvre le bilan.

#### P2-3 — Cahier, mode sombre : pastille et cadre noirs invisibles
- **Où** : `.sw` (couleur `--noir` #1c1c1c sur fond `#23252d`), `.fr i` noir. **[vu]**
- **Changement** : `body.sombre .sw{box-shadow:0 0 0 1px var(--bord3)}` et `body.sombre .fr i,body.sombre .su{filter:none}` + pour le noir seulement, un liseré clair : `body.sombre .tb[style*="--noir"] i{outline:1px solid var(--bord3)}` ; la pastille noire garde sa couleur (elle représente l'encre imprimée) mais reçoit un anneau `var(--bord3)`.
- **Vérification** : en sombre, les 4 pastilles et les 4 cadres se distinguent.

#### P2-4 — Cahier : boutons d'outils sans nom accessible ni état actif
- **Où** : `bouton()` (seulement `title`), pastilles sans texte, `⇤` `↔` `✕`, `#pNext` (« ＋ » sans libellé), `.sw.on` défini en CSS mais jamais posé.
- **Changement** : `b.setAttribute('aria-label', nom)` dans `bouton()` et sur les boutons statiques ; glyphes décoratifs inchangés. Sur `selectionchange` (au plus une fois par 100 ms), poser `.on` + `aria-pressed` sur la pastille dont la couleur correspond à `document.queryCommandValue('foreColor')` et sur Titre / Sous-titre / Texte selon le bloc courant. `#pNext` en dernière page : libellé visible « ＋ page ».
- **Vérification** : curseur dans un titre rouge → « Titre » et la pastille rouge sont marqués ; chaque bouton a un nom dans l'arbre d'accessibilité.

#### P2-5 — Libellés gris trop pâles et trop petits ; champs sans libellé
- **Où** : `--doux:#7a7585` sur `--ui:#f4f1ea` ≈ 4,0:1 ; `.ligne label` 11 px en capitales ; `.grp>span` 11 px ; `#cPerType` sans `label` ; boutons `✕` (`.del`, `.liste button`) avec `title` seul ; `#dNew` : `<dialog>` sans `aria-labelledby`.
- **Changement** : `--doux:#625d6e` en clair (≈ 5,8:1 ; le sombre `#a19eb0` est correct) dans `suivi.html` et `cahier.html`, `index.html` `small{color:#6d6878}` ; libellés à 12 px ; `aria-label="Découpage de l'année"` sur `#cPerType` ; `aria-label` sur les `✕` (« Supprimer la ligne de Léa DUPONT », « Retirer Léa DUPONT ») ; `aria-labelledby` sur `#dNew` ; `autocomplete="off"` sur les champs texte de Réglages et de `#dNew`.
- **Vérification** : contraste des libellés ≥ 4,5:1 sur `--ui` et `--carte` ; chaque contrôle a un nom.

#### P2-6 — Mouvement et thème : réglages système incomplets
- **Où** : `suivi.html` `tr.neuf td{animation:flash 1.6s}` ; `index.html` `a{transition:transform .15s,box-shadow .15s}` et absence de `color-scheme` ; `scrollIntoView` sans option.
- **Changement** : `@media (prefers-reduced-motion:reduce){tr.neuf td{animation:none;background:var(--survol)} a{transition:none}}` ; `index.html` : `body.sombre{color-scheme:dark}`. La page tournée du cahier respecte déjà ce réglage : ne pas y toucher.
- **Vérification** : avec « réduire les animations » activé dans Windows : ni éclair jaune ni carte qui se soulève, et les pages du cahier changent sans animation.

#### P2-7 — Messages par `alert()` et champ non signalé
- **Où** : `$('#qAdd').onclick` (`alert('Choisissez d'abord une compétence…')`, `alert('Ajoutez d'abord vos élèves…')`), import de sauvegarde.
- **Changement** : message en ligne sous le champ concerné (`<span class="err" role="alert">`, couleur `var(--danger)`), focus sur le champ, effacé au prochain changement. Garder `confirm()` pour retirer un élève et remplacer les données (rare et irréversible : c'est le bon usage), en nommant l'objet comme aujourd'hui.
- **Vérification** : « Ajouter » sans compétence : pas de fenêtre, message sous la liste Compétence, focus dessus.

#### P2-8 — Cahier : le titre de la leçon et le titre écrit sur la feuille vivent séparément
- **Où** : `#title` (`cur.title`) et le premier `<h1>` de `page` (copié une seule fois par `nouvelle()`). **[vu : « Le verbes » dans la liste, « Le verbe » sur la feuille]**
- **Changement** : ne pas les lier (le titre de rangement peut légitimement différer). Ajouter `title="Nom de la leçon dans la liste de gauche (n'apparaît pas à l'impression)"` et un placeholder « Nom de la leçon… » sur `#title`.
- **Vérification** : l'info-bulle s'affiche ; rien ne change sur la feuille quand on modifie le nom.

#### P2-9 — Sauvegarde : aucun rappel alors que tout est dans le navigateur
- **Où** : `#sExp` (`suivi.html`), `#exp` (`cahier.html`), phrase d'`index.html`.
- **Changement** : à chaque export, écrire la date dans une clé séparée (`larissa.suivi.sauvegarde`, `larissa.cahier.sauvegarde`, format `AAAA-MM-JJ`) sans toucher aux clés de données. Afficher à côté du bouton « Dernière copie : 12/12/2026 » ou « Aucune copie de sauvegarde pour l'instant » ; si plus de 14 jours et des données présentes, le même texte en `var(--danger)`. Pas de fenêtre, pas de blocage.
- **Vérification** : après un export, la date du jour s'affiche et persiste au rechargement ; `larissa.suivi.v1` et `larissa.cahier.v1` gardent exactement la même forme.

---

## 3. Conception détaillée de la saisie multiple (P0-1, P0-3, P0-4)

### 3.1 Solutions comparées

Mesure : noter une compétence pour 25 élèves dont 19 « Acquis », 4 « En cours », 2 « Non acquis », rangés par ordre alphabétique (les exceptions ne se suivent pas).

| Solution | Gestes pour ce cas | Un élève seul | Plusieurs à la fois | Risques |
|---|---|---|---|---|
| Actuel : clic = niveau suivant | ~67 clics | 1 à 4 clics | non | tour complet en cas d'erreur, rien d'annulable |
| A. Menu des 4 niveaux au clic sur la case | 50 clics | 2 clics | non | lent pour la classe entière |
| B. Sélection façon tableur (clic, Maj+clic, Ctrl+clic) puis touche 1-4 | ~12 | 2 gestes | oui | Ctrl+clic peu connu d'une non-technicienne ; une sélection invisible hors écran peut être écrasée |
| C. Cases à cocher par élève + « Appliquer » | ~12 | 2 gestes | oui, une seule compétence à la fois | ajoute une colonne et un état de sélection à vider |
| D. Palette « pinceau » : on choisit un niveau, on clique ou on glisse ; en-tête = toute la classe | **9** (1 niveau + 1 en-tête + 2 niveaux + 6 cases, moins avec les touches) | **1 clic** si le niveau est déjà choisi | oui (en-tête, glisser) | c'est un mode : un clic distrait écrit une valeur |

### 3.2 Recommandation

**Solution D, la palette de niveaux**, avec deux compléments qui couvrent ses faiblesses :
- sans niveau choisi, un clic sur une case ouvre le menu des 4 niveaux (solution A) : le geste individuel marche toujours, même si on ne regarde pas la palette, et un clic distrait n'écrit rien ;
- tout est annulable (`Ctrl+Z` et bouton « Annuler »), ce qui rend le mode sans danger.

Pourquoi pas B : elle répond à « sélectionner plusieurs élèves » mais demande Ctrl+clic pour des élèves non voisins, et deux gestes pour un seul élève. D donne « je prends le feutre vert et je coche les élèves », geste déjà connu sur papier.

### 3.3 Éléments d'interface (onglet Tableau de classe)

Barre au-dessus du tableau, dans cet ordre : Période, Domaine, « ＋ Ajouter une compétence » (P0-2), puis la **palette** qui remplace la légende `#leg2` :

```
Niveau à appliquer :  [1 NA Non acquis] [2 EC En cours d'acquisition] [3 A Acquis] [4 D Dépassé] [0 ⌫ Effacer]     ↶ Annuler
```

- `div#pal` avec `role="group"` et `aria-label="Niveau à appliquer"` ; 5 `<button aria-pressed>` d'au moins 32 px de haut : pastille colorée (couleur `n.coul`, texte `encre(n.coul)`), nom du niveau, et le chiffre de raccourci dans un petit `<kbd>`. À moins de 1100 px de large, n'afficher que pastille + chiffre (nom dans `title` et `aria-label`).
- Bouton actif : `aria-pressed="true"`, anneau `box-shadow:0 0 0 2px var(--carte),0 0 0 4px var(--encre)`. Recliquer le bouton actif le désactive.
- La palette sert aussi de légende (supprimer `#leg2` ; garder `#leg1` en Saisie).
- Ligne d'aide dynamique (remplace la phrase de la l. 180) :
  - aucun niveau : « Cliquez sur une case pour choisir son niveau, ou choisissez d'abord un niveau (touches 1 à 4) pour remplir plusieurs cases. »
  - niveau choisi : « **Acquis** : cliquez ou glissez sur les cases. Cliquez sur le titre d'une compétence pour toute la classe. Échap pour arrêter. »
- `#matInfo` (P1-4) et `#toast` (P0-4).

État en mémoire, non enregistré : `let PIN=null` (`null`, `0..3`, ou `'x'` pour Effacer). Remis à `null` quand on quitte l'onglet.

### 3.4 Structure du tableau

- Chaque case : `<td><button class="cel" data-el data-k tabindex="-1" aria-label="Léa DUPONT, Reconnaître le verbe : Acquis">A</button></td>` ; `aria-label` se termine par « non évalué » si vide. Une seule case a `tabindex="0"` (focus tournant).
- En-tête de compétence : `<th><button class="col" data-k aria-label="Toute la classe : <compétence>"><div>…</div></button></th>`.
- Mise à jour sur place : `peindre(td, n)` change le fond, le texte, l'`aria-label` de la case, sans appeler `renderClasse()` (plus de saut de défilement ; supprimer la restauration `scrollLeft/scrollTop`). `renderClasse()` ne sert qu'au changement de période, de domaine ou de colonnes, et après une annulation.
- Écriture des données, inchangée dans sa forme : `fixer(el, k, n)` → `e = dernier(el, k, M.per)` ; si `e` existe, `e.n = n` (avec `n = null` pour Effacer : la ligne est gardée, jamais supprimée) ; sinon, et si `n !== null`, créer `{id, el, d, s, c, n, p: M.per===''?D.ui.periode:+M.per, date: auj(), note:''}`. `fixer` renvoie l'entrée d'annulation (`maj` avec l'ancien `n`, ou `cree`), ou rien si la valeur ne change pas. Ne pas changer `date` d'une évaluation existante.

### 3.5 Interactions exactes

Souris :
1. **Clic sur un bouton de la palette** : choisit ce niveau (`PIN`), curseur `crosshair` sur le tableau (`table.mat.pin`), ligne d'aide mise à jour.
2. **Niveau choisi, clic sur une case** : applique le niveau. Une opération d'annulation. Pas de message (le changement se voit dans la case).
3. **Niveau choisi, glisser** : `pointerdown` sur une case démarre un trait (`setPointerCapture` inutile : écouter `pointerover` sur le tableau tant que le bouton est enfoncé, `pointerup` / `pointercancel` sur `window` pour finir). Chaque case survolée reçoit le niveau une seule fois. Tout le trait = une seule opération d'annulation. `user-select:none` et `touch-action:none` sur les cases pendant le trait. Si plus d'une case est touchée : message « Acquis appliqué à 7 cases · Annuler ».
4. **Niveau choisi, clic sur le titre d'une compétence** : applique le niveau à tous les élèves affichés pour cette colonne. Une opération. Message : « Acquis appliqué à 25 élèves (6 niveaux remplacés) · Annuler » ; omettre la parenthèse si 0.
5. **Aucun niveau choisi, clic sur une case** : ouvre un petit menu ancré sous la case (`#celMenu`, `role="menu"`, 5 entrées identiques à la palette, `role="menuitemradio"`, celle du niveau actuel cochée). Choisir applique et ferme. Fermeture : Échap, clic ailleurs, défilement du tableau. Le focus revient sur la case. Le menu se place au-dessus si la place manque en bas, et reste dans la fenêtre.
6. **Aucun niveau choisi, clic sur un titre de compétence** : n'écrit rien ; la ligne d'aide clignote une fois (classe `attire` 600 ms, sans animation si `prefers-reduced-motion`) avec « Choisissez d'abord un niveau ci-dessus ».
7. Le clic sur le nom d'un élève ne fait rien (remplir toute une ligne avec un seul niveau n'a pas de sens pédagogique et serait un piège).
8. Survol d'une case avec niveau choisi : contour de 2 px de la couleur du niveau ; sans niveau choisi : contour `var(--accent)` comme aujourd'hui.

Clavier :
- `1` `2` `3` `4` :
  - focus sur une case : applique ce niveau à la case **et descend à l'élève suivant** (même colonne). Toute une colonne se saisit ainsi en 25 touches, sans souris. En bas de colonne, le focus reste.
  - focus ailleurs que dans un champ (`input`, `textarea`, `select`, contenu modifiable) ou qu'une case : choisit le niveau dans la palette (même effet que le clic).
- `0`, `Suppr`, `Retour arrière` sur une case : efface le niveau (et descend pour `0`) ; hors case, `0` choisit « Effacer ».
- Flèches : déplacent le focus d'une case ; `Début` / `Fin` : première / dernière compétence de la ligne ; `Tab` sort du tableau.
- `Entrée` ou `Espace` sur une case : applique le niveau choisi, sinon ouvre le menu (flèches haut/bas, `1`-`4`, `0`, Entrée, Échap).
- `Entrée` ou `Espace` sur un titre de compétence : comme le clic (points 4 et 6).
- `Échap` : ferme le menu s'il est ouvert, sinon désélectionne le niveau.
- `Ctrl+Z` : annule la dernière opération (P0-4). Le bouton « ↶ Annuler » de la barre fait de même et est `disabled` quand la pile est vide.
- Ces raccourcis ne sont actifs que lorsque l'onglet Tableau de classe est affiché. La case focalisée est amenée à l'écran avec `scrollIntoView({block:'nearest',inline:'nearest'})`, en tenant compte des en-têtes collants (`scroll-margin-top:180px; scroll-margin-left:160px` sur `.cel`).

Retour visuel : la case change de couleur aussitôt ; `#matInfo` montre élève, compétence et nouveau niveau ; `#toast` annonce les actions groupées (lu par les lecteurs d'écran grâce à `aria-live="polite"`) ; l'enregistrement reste automatique (`save()` une fois par opération, pas par case).

### 3.6 Critères de vérification de la palette

1. Tableau vide → ajouter une compétence, touche `3`, clic sur le titre : 25 cases vertes, message avec « Annuler ».
2. Touche `2` puis 4 clics : 4 cases orange ; `Ctrl+Z` quatre fois les remet vertes une par une ; un cinquième `Ctrl+Z` vide toute la colonne.
3. `Échap`, clic sur une case : le menu s'ouvre ; `1` : la case passe en « NA », le menu se ferme, le focus est sur la case.
4. Focus sur la première case d'une colonne, taper `3 3 2 3 1` : cinq élèves notés, focus sur le sixième.
5. Glisser sur 6 cases d'une colonne : 6 cases changées, un seul `Ctrl+Z` les rétablit.
6. Période « Période 2 » affichée, élève noté seulement en Période 1 sur cette compétence : la case est vide ; la remplir crée une nouvelle évaluation en Période 2 et ne modifie pas celle de la Période 1.
7. Après rechargement, les niveaux sont conservés ; chaque élément de `D.evals` a exactement les clés `id, el, d, s, c, n, p, date, note`.
8. En sombre et en clair, l'abréviation est lisible dans chaque case (P1-3) ; aucune case blanche en sombre (P1-2).
9. Taper `3` dans le champ Remarque de l'onglet Saisie, ou dans un champ de recherche, écrit « 3 » et ne déclenche rien d'autre.

### 3.7 Onglet Saisie : même problème, même vocabulaire

1. **Niveau en un clic par ligne** : remplacer `select.niv` par `<div class="nivs" role="radiogroup" aria-label="Niveau de Léa DUPONT">` contenant 4 `<button role="radio" aria-checked data-n="0..3">` (abréviation, 30×28 px ; le bouton actif a le fond `n.coul` et le texte `encre(n.coul)`, les autres un fond transparent et un bord `var(--bord)`). Recliquer le bouton actif remet le niveau à vide. Focus dans le groupe : touches `1`-`4` et `0`, flèches gauche/droite. Mettre à jour la ligne sur place, sans `renderGrid()`.
2. **Sélection multiple** : première colonne = case à cocher par ligne (`aria-label="Sélectionner la ligne de Léa DUPONT"`) ; dans l'en-tête, une case « tout cocher » qui agit sur les lignes **affichées par les filtres** (état `indeterminate` si partiel). Maj+clic coche la plage entre deux cases. La sélection (ensemble d'`id` en mémoire) est vidée à tout changement de filtre.
3. **Barre d'action groupée** : dès qu'une ligne est cochée, la ligne des filtres affiche à la place de la légende : « 25 lignes sélectionnées — Appliquer : [NA] [EC] [A] [D] [Effacer] · [Supprimer] · [Tout décocher] ». Chaque action = une opération d'annulation + message (« Acquis appliqué à 25 lignes · Annuler », « 25 lignes supprimées · Annuler »). Pas de `confirm()`.
4. **Après « Ajouter » pour toute la classe** : au lieu de vider tous les filtres, filtrer sur la compétence ajoutée (`F.dom = x.d`, `F.per = p`, plus un filtre de compétence en mémoire affiché comme une étiquette supprimable « Compétence : … ✕ »), cocher les nouvelles lignes, et afficher le message « 25 lignes ajoutées · Voir dans le tableau de classe · Annuler ». « Voir dans le tableau de classe » ouvre l'onglet Classe sur la même période et le même domaine, colonne mise en évidence.
5. Dans la carte d'ajout, renommer le libellé « Niveau » en « Niveau (pour tous, facultatif) » quand « Toute la classe » est choisi : la possibilité de donner d'emblée le même niveau à tous existe déjà (`n` est appliqué à chaque ligne) mais ne se devine pas.
6. Suppression d'une ligne par `✕` : immédiate comme aujourd'hui, avec message « Ligne supprimée · Annuler ».

Vérification Saisie : ajouter une compétence pour la classe sans niveau → 25 lignes affichées seules et cochées → clic « A » dans la barre : 25 « Acquis » → clic « EC » sur 3 lignes : 3 clics. Total : moins de 10 gestes.

---

## 4. Accessibilité et clavier

Contrastes mesurés ou calculés (AA : 4,5:1 pour le texte courant, 3:1 pour les éléments graphiques et le gros texte) :

| Élément | Clair | Sombre | Action |
|---|---|---|---|
| Texte `--encre` sur `--ui` / `--carte` | ≈ 13:1 | ≈ 13:1 | rien |
| Texte secondaire `--doux` | ≈ 4,0:1 sur `--ui`, ≈ 4,5:1 sur blanc, à 11 px | ≈ 6,5:1 | P2-5 |
| Liens et onglet actif `--accent` | ≈ 7:1 | ≈ 7:1 | rien |
| Bouton principal (blanc sur `#3a4fb8` ; `#15161b` sur `#94a3ff`) | ≈ 7:1 | ≈ 8:1 | rien |
| Blanc sur niveau rouge `#d93025` / bleu `#1a73e8` | ≈ 4,8 / 4,5:1 | idem | P1-3 |
| Blanc sur niveau vert `#1e8e3e` | ≈ 4,2:1 | idem | P1-3 |
| Blanc sur niveau orange `#f29900` | ≈ 2,2:1 | idem | P1-3 |
| Cases sans niveau `#eee` | se confond avec le blanc | bloc clair dans un tableau sombre | P1-2 |
| Bandeau `#alerte` | correct | correct | rien |
| Pastille et cadre noirs du cahier | correct | invisibles | P2-3 |
| Feuille du cahier en sombre (`filter:invert`) | — | lisible, couleurs d'encre modifiées à l'écran seulement | ne pas changer |

Le niveau n'est jamais porté par la couleur seule (abréviation dans chaque case, croix dans le LSU) : à conserver dans toutes les nouvelles pièces (palette, boutons de ligne, menu).

Focus et clavier :
- Focus visible partout : P1-7.
- Éléments cliquables qui ne sont pas des boutons : cases du tableau de classe (`td`, section 3.4), cases de positionnement LSU (P2-1), lignes de l'arborescence du cahier (P1-8).
- Ordre de tabulation : correct dans les trois pages (ordre du document). Le tableau de classe doit être un seul arrêt de tabulation (focus tournant, section 3.4), sinon 500 arrêts.
- Fenêtres : `#dNew` est un `<dialog>` natif (piège du focus, Échap : correct) ; `#dlg` du cahier est un `div` : ajouter `role="dialog"`, `aria-modal="true"`, `aria-labelledby` vers son `h3`, et rendre le focus à l'élément d'origine à la fermeture.
- Messages : `#toast` et `#fCount` en `aria-live="polite"` ; « Copié ✓ » du bouton `#lCopy` est déjà lisible.

Libellés : P2-4 et P2-5. Boutons à un seul glyphe à nommer : `☾`/`☀` (fait), `✕`, `◀`, `▶`, `＋`, `✎`, `⧉`, `⇤`, `↔`, pastilles.

Cibles de clic : cases du tableau 30×28 px, pastilles du cahier 26×26 px, `.del` 30×32 px : au-dessus du minimum de 24 px, suffisant à la souris. Icônes de l'arborescence (~20×18 px) : les porter à 24×24 px (P1-8). Croix des listes de Réglages : 24×28 px au minimum.

`prefers-reduced-motion` : respecté pour la page tournée (`calme.matches` dans `aller()`). Manque pour `tr.neuf` et la carte d'accueil (P2-6). Toute nouvelle animation (mise en évidence d'une colonne, clignotement de l'aide, message) doit avoir une variante sans mouvement.

Thème : `color-scheme:dark` présent sur `body.sombre` dans `suivi.html` et `cahier.html`, absent d'`index.html` (P2-6). Les `select` natifs héritent correctement du thème. **[vu]**

---

## 5. Ce qu'il ne faut PAS changer

- **Données** : clés `larissa.cahier.v1`, `larissa.suivi.v1`, `larissa.theme` et la forme des objets (`D.evals[]` = `{id, el, d, s, c, n, p, date, note}`, `D.lsu['el|per']` = `{pos, appr, gen}`, `S.subjects[].subs[].lessons[]` = `{id, title, font, il, marge, html}`). Tout nouvel état va en mémoire ou dans une clé séparée.
- **Réglure et alignement** : `reglure()`, `pages()`, `suivre()`, les variables `--il --L --fs --base --mx --pad --nl --np`, le fond `--ruling`, `.win`, `.page`. Pas de `zoom` ni de `transform` d'échelle sur la feuille ; pas de marge, bordure ou hauteur de ligne ajoutées dans `.page`.
- **Impression** : les blocs `@media print` des deux pages, `@page`, `#print`, `.sign`, `imprimer()`, l'option « Imprimer les lignes ». Tout nouvel élément d'écran (palette, message, recherche, bouton de repli, boutons dans les cases LSU) doit être absent de l'impression : vérifier l'aperçu du bilan (A4 paysage) et d'une leçon (A4 portrait).
- **Page tournée et pagination** du cahier (`aller()`, `changerPage()`, `#pager`, touches Page précédente / suivante), y compris le respect de `prefers-reduced-motion`.
- **Collage en texte brut** dans le cahier (`paste`) : protège l'alignement.
- **Enregistrement automatique** (différé + `beforeunload`) et sauvegarde / ouverture de fichier.
- **Période déduite de la date** (`periodeDe`, `bornes`) et le calendrier embarqué.
- **Bilan LSU** : remplissage automatique, positionnement proposé hachuré puis fixé au clic, « recliquer pour revenir au calcul », copie en texte, navigation ◀ ▶.
- **Abréviation + couleur** pour chaque niveau, et 4 niveaux fixes calés sur le LSU.
- **Textes** : français simple, verbes d'action, états vides qui disent quoi faire. Garder ce ton pour les nouveaux libellés (pas de jargon : « niveau à appliquer », pas « mode pinceau »).
- **Confirmations existantes** pour retirer un élève, supprimer une matière ou une sous-catégorie, remplacer les données par une sauvegarde : rares et irréversibles, c'est leur place.
- **Structure générale** : 4 onglets du suivi, arborescence à gauche du cahier, accueil à deux cartes, aucun framework, un fichier par page.

---

## 6. Ordre de réalisation conseillé

1. `suivi.html` : P0-4 (pile d'annulation + message), P1-3 (`encre()`), P1-2 (`--vide`, `--danger`) : briques utilisées par la suite.
2. P0-1 + P0-2 + P1-4 + P1-1 (Tableau de classe complet), puis vérifications 3.6.
3. P0-3 + P1-5 + P1-6 (Saisie).
4. `cahier.html` : P1-7, P1-8, P1-9, P1-11, puis P1-10 (le plus délicat : vérifier l'alignement après chaque annulation).
5. P2 dans l'ordre.

Après chaque étape : recharger, contrôler la forme des données enregistrées, passer en clair et en sombre, ouvrir l'aperçu avant impression du bilan et d'une leçon.
