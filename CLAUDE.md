# CLAUDE.md — Guide du projet pour Claude

> À lire en premier à chaque nouvelle session. Ce fichier explique **tout** le projet :
> le but, les décisions déjà prises avec l'utilisateur, l'architecture, les données,
> les pièges connus et la procédure pour modifier puis publier.

---

## 1. Le projet en bref

- **Quoi** : un site de révision du **Tome 1 de Médine** (دروس اللغة العربية لغير الناطقين بها, Dr V. Abdur Rahim) — vocabulaire + grammaire, leçon par leçon, français ⇄ arabe.
- **Pour qui** : les élèves des cours d'arabe de **La Source asbl** (Science en pratique, 225 Chaussée de Jette, 1080 Bruxelles — https://www.science-pratique.be/fr). Débutants, souvent sur **téléphone**. L'asbl a donné son accord pour l'usage de son logo et de son nom.
- **Propriétaire** : Aïman (compte GitHub `Aiman1080`), dépôt **`medine-revision/LaSource`** (organisation `medine-revision`, nom neutre choisi exprès pour ne pas afficher son nom).
- **En ligne** : https://medine-revision.github.io/LaSource/ (GitHub Pages, branche `main`, racine `/`).
- **Langue** : toute l'interface et la documentation sont **en français**. L'utilisateur écrit de façon informelle ; répondre en français, simplement.

## 2. Règles et préférences de l'utilisateur (à respecter)

1. **Simple avant tout** : public ciblé, pas technique. Pas d'écran surchargé, messages courts.
2. **Ne jamais montrer de contenu au-delà de la leçon choisie** dans les questions (filtre `S.from`…`S.to`). L'onglet **Cours**, lui, montre **toujours les 23 leçons**.
3. **Tirage 100 % aléatoire** + **aucune question semblable aux 40 dernières** (voir §6).
4. **Choix multiple = 6 réponses**, avec des pièges proches (voyelle finale, ال, mots qui se ressemblent).
5. **Trois niveaux seulement** : Facile (6 choix), Moyen (glisser-déposer), Difficile (écrire). **« Mélangé » a été supprimé** à la demande de l'utilisateur (« pas logique ») ; un ancien réglage `mix` devient `easy`. Dans les autres listes (Que réviser…), l'option « tout » reste **en premier**.
5 bis. **Le site sert à apprendre l'arabe** : plus le niveau monte, plus il y a d'arabe.
   - **Facile** : choix multiple, français et arabe, sens de traduction au choix.
   - **Moyen** : réponses toujours en arabe (« Sens de traduction » caché, FR→AR), consignes en arabe (`askAr`) avec le français en petit (`askFr`), et une fois sur deux une **phrase à trous** (lettres du mot manquant à remettre). Grammaire générée : question en arabe (`qa`) + français en petit (`sub`).
   - **Difficile = 100 % arabe** : consignes, questions et explications en arabe, réponse écrite. Mots / phrases → **phrase à trous** (`cloze`, indice qui décrit le mot en arabe, voir §5) ; sinon pluriel/duel/féminin à écrire ; formes `f` → « اُكْتُبِ الْجَمْعَ » ; grammaire → seulement les questions générées (qui ont `qa`). `hardOK(it)` filtre le pool ; les questions de grammaire écrites à la main (prompt en français) ne sortent pas en Difficile.
   - **Explications** (« Pourquoi ? » et petite explication après une bonne réponse) : Moyen = **arabe d'abord, français en petit dessous** ; **Difficile = arabe SEULEMENT** (`arOnly(q)` dans cours.js : pas de français sous les explications, ni dans le badge des voyelles, ni sur les boutons OK → تَحَقَّقْ, Suivant → السُّؤالُ التّالِي, J'avais juste → كانَ جَوابِي صَحِيحًا, Arrêter → تَوَقَّفْ, en-tête « السُّؤالُ ١ / ١٠ · الدَّرْسُ ٣ », étiquette « قَواعِدُ · صَعْبٌ », cases du clavier). L'écran de résultat de fin de série reste en français. Questions générées → `exa` ; questions écrites à la main → `topicAr(it)` (règle arabe choisie par mots-clés, `TOPIC_AR`) ; formes → `FORM_AR` ; phrase à trous → phrase complète + traduction.
6. **Harakāt toujours visibles** dans le Cours, les résumés, les explications et les options de grammaire. La case « Afficher les voyelles » ne concerne **que** les questions de mots/phrases du quiz.
7. **Lisibilité de l'arabe** : police Noto Naskh Arabic, jamais sous 23 px dans les réponses, interligne ≈ 1.9–2 (sinon les voyelles sont coupées).
8. **Aucun texte ne doit déborder** d'un bouton : `fitOpts()` réduit la taille puis passe à la ligne.
9. **Design** : couleurs de La Source (bleu nuit `#17223a`, bleu `#4fa6ee`), dégradés doux. **Pas de motifs/symboles** (étoiles, vagues : refusés par l'utilisateur). Mode jour **bien contrasté** + mode nuit.
10. **Pages = VERSION FRANÇAISE** du livre (celle utilisée par La Source ; table des matières envoyée par l'utilisateur). Tout vient de `js/data/toc.js` : `BOOK` (pages 1 à 171) et `TOC[n] = [début, fin, [[point du sommaire, page]…]]`, appliqué à `D` (`L.p`, `L.pe`, `L.toc`). Le Cours affiche « Dans le livre » (sommaire de la leçon avec pages). Les titres `t`/`s` suivent la table des matières française. Les anciennes pages enregistrées (version arabe) sont effacées une fois (`S.ed='fr'`).
11. **« Jusqu'où as-tu étudié ? »** : bouton **Par leçon / Page précise** (`S.pick`). Par leçon = deux boutons De/Jusqu'à (numéro + **titre court** `s`) qui ouvrent une **liste en fenêtre** avec les 23 leçons, leurs titres et leurs pages (`pickLesson`). Page précise = boutons −/+ et flèches **sans recharger**, application seulement via **Valider** (ou Entrée) ; la page est convertie en leçon (granularité = la leçon, voir §9).
12. **Prénom facultatif et discret** : on révise directement sans rien taper (profil invité `GP`). Un petit lien en bas de l'accueil « Plusieurs personnes sur cet appareil ? Ajouter mon prénom » sert seulement aux appareils partagés. Ne pas le remettre en avant.
13. **« Que réviser ? »** en deux temps : `S.what` = Vocabulaire + grammaire / Vocabulaire / Grammaire ; si le vocabulaire est inclus, sous-choix `S.vsub` = Mots et phrases / Mots / Phrases. `syncMode()` en déduit `S.mode` (`mix`, `mix-words`, `mix-phrases`, `vocab`, `words`, `phrases`, `grammar`). « Sens de traduction » est caché en Grammaire seule.
14. **Facile = 6 choix dont « Aucune de ces réponses »** (toujours en dernier, constante `NONE`). Environ 1 fois sur 15 (`rnd(15)===0`), la bonne réponse est retirée et « Aucune » est juste ; la correction affiche alors la vraie réponse (`q.real`). S'applique aux QCM du niveau Facile (`addNone` dans build.js).
15 bis. **Voyelles : toujours dire si elles sont obligatoires** (`harBadge(q)` dans session.js) sous chaque question à écrire en arabe : « الْحَرَكاتُ غَيْرُ مَطْلُوبَةٍ · Voyelles pas obligatoires » ou, si `q.strict`, « الْحَرَكَةُ فِي آخِرِ الْكَلِمَةِ مَطْلُوبَةٌ · Voyelle de fin obligatoire sur le 2e mot… » (position seulement, jamais les lettres de la réponse). Si les lettres sont justes mais la voyelle de fin fausse, la correction le dit (arabe + français).
15. **La grammaire suit aussi le niveau** (`gramQ`) : Facile = 6 choix (+ Aucune) ; Moyen = tuiles de mots (plusieurs mots) ou tuiles « lettre + voyelle » (un mot), avec les mauvaises variantes comme pièges ; Difficile = écrire, et si une mauvaise réponse ne diffère que par les voyelles, il faut écrire les voyelles de fin (`gStrictPos`/`gCheck`, l'article ال compte). Réponse en français (rare) = choix multiple. Harakāt toujours visibles (`keepHar`, aussi dans les tuiles).
16. **Onglet « Mes erreurs »** (remplace l'ancien Historique ; `errorsView` dans `js/ui/errors.js`) : chaque faute est gardée sur l'appareil (`m1err:<profil>`, max 300) avec question, réponse donnée, bonne réponse et explication (`whyHTML`) ; réussie plus tard → retirée ; bouton « Réviser mes erreurs ».
16 bis. **Accueil bilingue** : chaque titre de réglage = français + arabe (`lbl(fr, ar)`), chaque bouton = arabe en grand + français en petit (`bi(ar, fr)`, classe de seg `bis`), onglets avec l'arabe en petit (index.html), carte Salam avec « السَّلامُ عَلَيْكُمْ » et « مِنَ الدَّرْسِ … إِلَى الدَّرْسِ … », bouton « اِبْدَأْ · Commencer ». ⚠ Ne pas utiliser la classe `.bar` (= barre de progression) : le texte arabe des boutons utilise `.bia`.
16 ter. **Cours bilingue** : chaque leçon affiche le titre **français à gauche** (`L.tf`, sans arabe, `TITLE_FR`) et le titre **arabe à droite** (`L.ta`, `TITLE_AR`), dans `js/data/toc.js` ; les infos (pages, mots, règles) dessous. Rubriques aussi bilingues : Dans le livre / فِي الْكِتابِ, Résumé / الْخُلاصَةُ, Grammaire / الْقَواعِدُ, Vocabulaire / الْمُفْرَداتُ, Phrases / أَمْثِلَةٌ. `L.t` (titre mixte) reste utilisé ailleurs.
16 quater. **Onglet « Cartes » (flash cards)** (`js/ui/cards.js`) : on choisit les leçons (mêmes `S.from`/`S.to`, via `pickLesson` qui appelle `render()`), le **côté visible** (`S.fcSide` = `ar` / `fr`) et le **type** (`S.fcWhat` = `all` / `p` phrases à traduire / `g` règles : exemple arabe → retrouver la règle ; **les mots ont été retirés** à la demande de l'utilisateur, ancien `w` → `all`). **Vraie carte** : on la fait glisser du doigt (swipe sur téléphone : `touch-action:none` sur `.fc`, un petit coup rapide suffit) et elle suit (rotation 3D en direct, reflet de lumière `--shine`), au lâcher elle finit de se retourner (> 60°) ou revient ; un simple toucher la retourne dans le sens de l'endroit touché (gauche/droite → axe Y, haut/bas → axe X ; clavier : espace, flèches) ; petit soulèvement (`.lift`). Perspective sur `.fc` (sinon pas de 3D). **Niveaux des cartes** (`S.fcLvl`) : Facile = phrases courtes (≤ 5 mots) + exemples des règles, **avec** voyelles ; Moyen = **sans voyelles** côté arabe pour les phrases (voyelles au dos, `full`) — **les cartes de règles gardent toujours leurs voyelles** (sinon une règle sur le tanwīn ou les terminaisons est impossible à voir) : toutes les phrases + règles (les cartes de questions de grammaire générées, kind `q`, ont été **retirées** : « ça sert à rien ») ; Difficile = sans voyelles + **contenu compliqué** : phrases longues (≥ 6 mots), **mots difficiles** (kind `w`, `wordScore` ≥ 2 : longueur, hamza, shadda, leçon ≥ 13 ; dégradé violet `.fc-kw`), pluriels brisés / duels / féminins à trouver (kind `f`). Mots et formes seulement avec « Tout ». Couleurs en **dégradés vifs, texte blanc** : devant bleu La Source pour les phrases (`.fc-kp`), bleu-turquoise pour les règles (`.fc-kg`), dos **vert émeraude** ; halo de lumière (`.fc-face::before`) et étiquette en pastille. Animations coupées si `prefers-reduced-motion`. « ✓ Je savais » → carte suivante ; « ↺ À revoir » → la carte revient à la fin du paquet. **Gestes** (demande de l'utilisateur) : glisser **haut / bas** = retourner la carte (axe X, autant de fois qu'on veut) ; glisser **gauche / droite** = retourner tant que la réponse n'a pas été vue (`FC.seen`), puis, une fois la carte retournée au moins une fois : **droite = je savais, gauche = à revoir** (la carte suit le doigt, étiquettes `.fc-mark` « ✓ Je savais » / « ↺ À revoir », s'envole au-delà de 90 px ou d'un coup rapide, sinon revient). Clavier : ←/→ jugent après avoir vu la réponse. `toAxis()` change d'axe sans faire bouger la carte. Le texte sous la carte (`FC_H0` puis `FC_H1`) explique les gestes. **Consigne claire sur chaque carte** (`FC_ASK`/`fcAsk`, arabe + français même en Difficile) : règle → « ما الْقاعِدَةُ فِي هٰذا الْمِثالِ ؟ · Quelle règle… », grammaire générée → « اُكْتُبْهُ صَحِيحًا… · Mets ces mots ensemble… », phrases/mots → traduis ; au dos d'une règle « La règle · الْقاعِدَةُ ». **Dos des cartes de règles : explication en arabe d'abord** (`RULE_AR` dans arabic.js, clé « leçon-n° de règle », 79 règles), puis titre et explication en français. Rien n'est noté dans « Mes erreurs ». L'onglet « Mes erreurs » s'appelle « Erreurs » dans la barre (place).
16 quinquies. **Son désactivé partout** (« ça ne fonctionne pas très bien ») : `AUDIO=false` dans `theme-audio.js` → `sayBtn()` renvoie '', les clics `data-say` sont ignorés, classe `noaudio` sur body cache `.say` et `.sayhint`. Remettre `AUDIO=true` pour le réactiver.
16 sexies. **PWA (appli installable, marche sans internet)** : `manifest.webmanifest` (nom « Médine 1 », couleurs La Source, icônes `icons/` : **logo de l'appli** = goutte (la source) bleue au-dessus d'un livre ouvert blanc, arc bleu La Source, fond bleu nuit en dégradé ; source vectorielle `icons/icon.svg` (aussi utilisée comme favicon) ; PNG rendus avec Chrome) + `sw.js` (service worker). Page = réseau d'abord puis copie ; CSS/JS (`?v=`) = copie d'abord ; polices Google gardées dans `m1-fonts`. `bump_version.py` met aussi à jour `V` dans `sw.js` → nouveau cache, ancien effacé, la page se recharge toute seule (pas pendant une série). Enregistré dans `main.js` seulement en https/localhost et hors claude.ai. **Fenêtre « Installer l'application »** (`installHelp()` dans main.js) : ouverte toute seule à la **1re visite** (une seule fois, clé `m1inst`, pas pendant une série, pas si déjà installée), étapes selon l'appareil (`DEV` = ios / android / pc, les autres dans « Autre appareil ? »), bouton « Installer maintenant » si le navigateur le permet (`INST_EV` = `beforeinstallprompt`). **Bouton permanent** en bas de page « 📲 Télécharger l'application » (`#inst`) qui rouvre la fenêtre ; caché si l'appli est déjà ouverte en mode installé et dans claude.ai. `build_single.py` retire manifest/icône (pas de PWA dans la version un seul fichier). **Tout nouveau fichier JS doit être ajouté à la liste `JS` de `sw.js`.**
17. Toujours **pousser sur `main`** après une modification demandée (l'utilisateur veut voir la dernière version en ligne directement).

## 3. Arborescence

```
index.html              Structure de la page + ordre de chargement des scripts (avec ?v=VERSION)
css/style.css           Tout le style (variables de couleurs light-dark en haut)
js/data/lessons.js      CONTENU : const D = [ …23 leçons… ]      → voir docs/CONTENU.md
js/data/toc.js          CONTENU : pages et sommaire de la version française (BOOK, TOC)
js/data/summaries.js    CONTENU : const SUM = { 1:"…|…", … }      (résumés du Cours)
js/data/grammar_bank.js CONTENU : BANQUE FIXE de 1000 questions de grammaire relues une par une (GBANK)
js/data/clues.js        CONTENU : indices des phrases à trous (CLUE : [français, arabe] par mot)
js/data/arabic.js       CONTENU : textes arabes (consignes AR_ASK, KIND_AR, messages, règles TOPIC_AR + topicAr)
js/core/utils.js        $, LS (localStorage sûr), nAr/nFr (normalisation), rnd/shuf/pick, lev/sim, esc, isArOnly, openPanel (fenêtres)
js/core/items.js        D → ITEMS (liste plate de toutes les questions), KIND
js/core/generators.js   Générateur de questions de grammaire (GENS, genQ) + catégories de noms
js/core/state.js        Réglages S, profils (GP invité / ME prénom), « Mes erreurs » (logMistake), base claude.ai (DB)
js/ui/theme-audio.js    Mode nuit, synthèse vocale (speak), boutons « Écouter »
js/ui/home.js           Onglets (TABS, tab, trainOn), accueil (carte Salam, Jusqu'où, Que réviser, Difficulté…), liste des leçons
js/quiz/build.js        Construction d'une question (QCM/tuiles/écriture), pièges, check()
js/quiz/keyboard.js     Clavier arabe à l'écran + clavier PC → arabe
js/quiz/dnd.js          Glisser-déposer des tuiles
js/quiz/session.js      Tirage (draw), affichage (show), correction (done), résultat (finish), fitOpts
js/ui/cours.js          Onglet Cours (« Dans le livre », résumé, grammaire, vocabulaire), « Revoir la leçon », « Pourquoi ? »
js/ui/errors.js         Onglet « Mes erreurs » (errorsView)
js/ui/cards.js          Onglet « Cartes » (flash cards : fcDeck, cardsView, fcShow, fcEnd)
js/main.js              APP_VERSION + démarrage + enregistrement PWA / bouton « Installer »
sw.js                   Service worker (hors ligne) — liste des fichiers gardés, version V
manifest.webmanifest    Description de l'appli installable (nom, icônes, couleurs)
icons/                  Icônes de l'appli (192, 512, maskable, apple 180)
tools/check_data.mjs    Vérifie le contenu (format, doublons, résumés manquants)
tools/smoke_test.py     Test navigateur complet (3 niveaux, 160 questions, pas d'erreur)
tools/check_generator.py Vérifie ≈ 27 600 questions de grammaire générées (orthographe, pièges, français, absurdités)
tools/bump_version.py   Met à jour ?v= et APP_VERSION (à lancer avant chaque push)
tools/build_single.py   Assemble tout en un seul fichier dist/medine-revision.html
docs/CONTENU.md         Format exact des données + comment ajouter/corriger du contenu
```

## 4. Architecture JavaScript (important)

- **Pas de framework, pas de build, pas de modules ES.** Des **scripts classiques** chargés **dans l'ordre** de `index.html`. Les `const`/`let`/`function` de premier niveau sont **partagés entre fichiers** (portée globale du document).
- **Ordre obligatoire** : data (lessons → toc → summaries → arabic → clues → grammar_bank) → utils → items → generators → state → theme-audio → home → build → keyboard → dnd → session → cours → errors → cards → main. Un fichier peut **appeler** une fonction d'un fichier chargé après lui **uniquement à l'exécution** (clic, etc.), jamais au chargement.
- **Noms interdits pour des fonctions globales** : `history`, `home`, `open`, `close`, `print`, `stop`, `find`, `name`, `status`… (collision avec `window`). C'est pour ça que les vues s'appellent `homeView()`, `errorsView()` et `cours()`.
- **Onglets** : `TABS = {train, cards, cours, err}` (home.js) ↔ boutons `#tab-train`, `#tab-cards`, `#tab-cours`, `#tab-err` (ordre voulu par l'utilisateur : Erreurs **en dernier**) dans index.html. `tab(v)` change d'onglet et redessine ; `trainOn(liste)` lance une série sur une liste précise (ex. « Réviser mes erreurs »). Pour ajouter un onglet : un bouton `#tab-x` + une entrée dans `TABS`.
- **Fenêtres** (liste des leçons, Revoir la leçon) : toujours via `openPanel(entête, contenu, onClick)` (utils.js) — fermeture ✕ / Échap / clic à côté déjà gérée.
- **Rendu** : chaque vue reconstruit `#app.innerHTML` (template strings). Toujours passer les textes par `esc()` ; l'arabe affiché passe par `showAr()` (respecte la case voyelles) **sauf** dans le Cours/explications/grammaire (texte brut avec harakāt).
- `fmtPrompt(texte)` entoure automatiquement les morceaux arabes d'un `<span class="ar">` (bon sens d'écriture + bonne police) dans un texte français.

### Variables globales principales
| Nom | Fichier | Rôle |
|---|---|---|
| `D`, `SUM`, `BOOK`, `TOC` | data | contenu brut ; `TOC` complète `D` (`p`, `pe`, `toc`) |
| `ITEMS` | items.js | toutes les questions : `{id,type,L,…}` — type `w` mot, `p` phrase, `f` forme, `g` grammaire |
| `S` | state.js | réglages : `pick` (`lesson`/`page`), `from,to`, `what,vsub` → `mode` (via `syncMode`), `dir,diff,count,har,kb,pckb`, `fcSide,fcWhat,fcLvl` (cartes), `page` (page choisie à l'accueil), `cpage` (dernière page cherchée dans le Cours), `ed` (`'fr'` = pages de la version française) |
| `ME` / `GP` / `CUR()` | state.js | profil avec prénom (`null` si aucun) / profil invité / profil utilisé (`ME||GP`) |
| `DB` | state.js | base claude.ai (`null` sur GitHub Pages) |
| `Q, qi, score, errs, streak` | session.js | série en cours |
| `view`, `TABS` | home.js | onglet actif : `train` / `cards` / `err` / `cours` |
| `FC` | cards.js | paquet de cartes en cours `{deck,i,known,again,flipped,axis,angle}` (`null` = écran de réglages) |

### Cycle d'une série
`homeView()` → clic **Commencer** → `start(pool())` → `draw()` (tirage) → `build(item)` pour chaque question → `show()` → réponse → `done(q,res,user)` (feedback + « Pourquoi ? » si erreur) → `next()` → `finish()` (anneau de score, « À revoir », « Refaire mes erreurs »). À chaque réponse, `logMistake()` ajoute la faute à « Mes erreurs » ou l'en retire si elle est réussie.
- **Après une bonne réponse** : passage automatique à la question suivante après **3 s** (`AUTO`/`stopAuto` dans session.js, compte à rebours dans le bouton « Suivant », bouton « Rester ici » / اِنْتَظِرْ pour annuler). Après une **mauvaise** réponse : pas de minuteur (temps de lire la correction). Le minuteur s'arrête si on quitte l'écran.
- **Fin de série** : « Nouvelle série » relance **directement** une série avec les mêmes réglages (`start(pool())`) ; « Changer les réglages » revient à l'accueil.

## 5. Les types de questions

| Item | Facile | Moyen | Difficile |
|---|---|---|---|
| Mot `w` | QCM 6 (sens au hasard ou choisi) | 1 fois sur 2 phrase à trous (lettres), sinon FR→AR lettres | phrase à trous à écrire (sinon pluriel/féminin à écrire) |
| Phrase `p` | QCM 6 | 1 fois sur 2 phrase à trous (lettres), sinon FR→AR tuiles de mots | phrase à trous à écrire |
| Forme `f` (pluriel/duel/féminin) | QCM 6 | lettres (consigne arabe) | écrire (consigne arabe) |
| Grammaire `g` | QCM 6 (+ « Aucune ») | tuiles de mots / lettres+voyelles (question arabe si générée) | écrire, question en arabe, **générées seulement** (voyelles de fin si elles font la différence) |

- **Phrases à trous** (`build.js`) : `BANK` = phrases des leçons + exemples des règles (jamais d'une leçon après `S.to`). `cloze(it)` choisit une phrase contenant le mot (de préférence une seule fois ; si répété, toutes les occurrences sont cachées), garde « الـ » devant le trou, indice `q.hint`. `PARTICLES` = petits mots jamais mis en trou. Vérification : `check` avec `q.cloze` (sans voyelles, ال facultatif). **Indices qui DÉCRIVENT le mot caché** (demande de l'utilisateur : « pas la première lettre, un truc qui explique le mot, comme là où on dort ») : `CLUE` dans `js/data/clues.js` = `{mot du vocabulaire : [indice FR, indice AR]}` (214 mots) ; Moyen = `q.hintFr` (« Indice : On dort dessus »), Difficile = `q.hintAr` (« تَلْمِيحٌ : نَنامُ عَلَيْهِ »). **Un mot sans indice n'est jamais mis en trou** (`clueOf`) ; les homographes (رَجُلٌ / رِجْلٌ, يَوْمٌ / اليَوْمَ) n'ont pas d'indice. L'indice ne doit jamais contenir le mot caché. Pour un nouveau mot : ajouter sa ligne dans clues.js.

- **Pièges des mots (Facile)** : `wordGroup(it)` range chaque mot dans une famille (`gram` petits mots, `num`, `col`, `adj`, `verb`, `geo` noms propres/pays, `expr`, `misc`, `n-<catégorie>` noms) ; `distract()` prend d'abord des pièges de la **même famille** (`sameFamily`), puis des mots qui se ressemblent (un mot avec tanwīn n'est jamais `gram` : إِمامٌ ≠ أَمامَ).
- **Pièges** : `distract()` (mots/phrases ressemblants, jamais de traduction qui se chevauche ni d'homographe), `fakeForms()` (faux pluriels/duels), `mutations()` (change la voyelle finale, ajoute/enlève ال), `fillOpts()` complète toujours à 5 mauvaises réponses.
- **Vérification écrite** (`check`) : normalisation sans voyelles ; ال optionnel ; français sans accents/articles, alternatives séparées par `/` ; homographes acceptés si voyelles masquées ; « presque » (0.5) = compté faux mais bouton « J'avais juste ».
- **Grammaire générée** : tirée de la **banque fixe de 1000 questions relues** (`GBANK`, voir §9 v41), ~2 × le nombre de QCM fixes à chaque série. Le générateur (`generators.js`, `genLive`) ne sert plus qu'à fabriquer la banque. Chaque générateur a un `min` (leçon minimale). Les catégories `CAT` + `ADJOK` empêchent les phrases absurdes (« rapide » seulement pour véhicule/animal, etc.). Pour ajouter un mot à une catégorie, l'écrire **exactement** comme dans `lessons.js` (avec harakāt et tanwīn).

## 6. Aléatoire et anti-répétition (`session.js`)
- `rnd()` utilise `crypto.getRandomValues` ; `shuf()` = Fisher-Yates.
- `simKey(item)` = « ressemblance » : même mot (dans les deux sens), mot + son pluriel/duel/féminin, homographes, même phrase, même QCM.
- `draw()` prend d'abord des questions **dont la clé n'est pas dans les 40 dernières** ; s'il n'y en a pas assez (peu de leçons), il reprend les plus anciennes.
- `markSeen()` (appelé dans `show()`) mémorise les 40 dernières clés dans `localStorage['m1recent:<profil>']`.

## 7. Stockage
| Clé localStorage | Contenu |
|---|---|
| `m1set` | réglages `S` |
| `m1theme` | `light` / `dark` / absent (= système) |
| `m1me` | dernier prénom utilisé |
| `m1p:<clé>` | profil `{name,key,stats,hist}` — `stats`/`hist` sont encore enregistrés (et envoyés à la base claude.ai) mais **plus affichés** depuis « Mes erreurs » ; gardés pour un futur suivi professeur |
| `m1p:guest` | profil invité (par défaut) `{name:'',key:'guest',stats,hist}` — `m1stats` = ancienne clé reprise au démarrage |
| `m1recent:<clé>` | 40 dernières questions (`guest` pour invité) |
| `m1err:<clé>` | « Mes erreurs » : `[{k,t,id,it?,L,type,ask,prompt,pAr,ans,oAr,keepHar,user}]` (copiées de `guest` à la 1re connexion avec prénom) |

- Sur **claude.ai** (artefact), `claude.use('db')` donne une base partagée : document `profiles/<clé>`. Sur **GitHub Pages**, `DB = null` → tout reste sur l'appareil (c'est normal, le message l'indique).
- `stats[id] = {r,w}` (bonnes/mauvaises par question fixe, pas les générées) et `hist` (séries) : non affichés aujourd'hui.
- « Mes erreurs » (`m1err:<clé>`) reste **uniquement sur l'appareil** (pas dans la base claude.ai).

## 8. Procédure de modification → mise en ligne

1. Modifier les fichiers concernés (contenu : `js/data/*.js` ; style : `css/style.css` ; logique : `js/**`).
2. `node tools/check_data.mjs` (si le contenu a changé).
3. `python3 tools/smoke_test.py` (doit afficher « Tout est OK ✔ »). Chrome : `CHROME=/usr/bin/google-chrome`.
3 bis. Si `generators.js` (ou le vocabulaire) a changé : `python3 tools/check_generator.py` (≈ 27 600 questions générées, doit afficher « Générateur OK ✔ » : orthographe arabe impossible, réponse parmi les pièges, doublons, français mal formé, combinaisons absurdes connues). Ajouter une règle dans `ABS` du script à chaque absurdité signalée par l'utilisateur.
4. Si l'apparence change : faire une capture (Playwright) en **390 px** de large, en **jour et nuit**, et la regarder.
5. `python3 tools/bump_version.py` (sinon les téléphones gardent l'ancienne version en cache).
6. `git add -A && git commit -m "…"` puis `git push origin main` → GitHub Pages se met à jour en 1–2 min.
7. Optionnel : `python3 tools/build_single.py` → `dist/medine-revision.html` (version un seul fichier, ex. pour l'artefact claude.ai `4dd6abd2-6a0b-4933-a9e0-578cc89c3662`). `dist/` n'est pas versionné.
8. Dire à l'utilisateur ce qui a changé, en français simple, et de recharger (Ctrl+F5 / fermer-rouvrir l'onglet). Le numéro de version est visible en bas de page.

## 9. Pièges connus / historique des décisions
- Le dépôt a été **transféré** de `Aiman1080/LaSource` vers `medine-revision/LaSource` : l'app GitHub de Claude doit avoir accès à l'organisation `medine-revision`.
- Les polices viennent de Google Fonts ; si elles ne chargent pas, repli lisible (Scheherazade New, Segoe UI, Arial) — **ne pas** revenir à Amiri (voyelles trop petites).
- Les animations utilisent `#app>*{animation:up}` (spécificité d'ID) : pour une autre animation sur un enfant direct de `#app`, préfixer par `#app` (ex. `#app .qcard.win`).
- `fitOpts()` s'exécute via `requestAnimationFrame` après `show()` et au redimensionnement.
- Le contenu (traductions, règles, résumés) a été rédigé par Claude à partir du livre (PDF scanné, arabe seul) : **à faire relire par l'équipe pédagogique**. Toute correction de l'utilisateur prime.
- **Pourquoi par leçon et pas par page** : dans le livre, le vocabulaire et la grammaire d'une leçon sont présentés au début de la leçon ; les pages suivantes sont surtout des exercices. Le contenu du site est donc rangé par leçon ; une page choisie = « jusqu'à la leçon qui contient cette page ».
- **Jamais d'arabe dans une traduction française** (sinon un choix peut montrer la réponse) : ذاكَ = « cela/celui-là (forme courte) ».
- Mots identiques sans voyelles (من، رجل، امام، انت) : gérés (pas utilisés comme pièges entre eux ; les deux traductions acceptées si voyelles masquées).
- Questions générées : elles doivent avoir du **sens** (l'utilisateur a signalé « vers le sac »). Règles en place : `PREPS` (في = lieu/véhicule/contenant, عَلَى = surface, مِنْ = lieu, إِلَى = lieu/personne), `idafaOk` (`PARTS` : partie → tout, ex. porte → mosquée ; sinon objet/animal → personne), catégories `nature`, `cont`, `surf`, `skip`, `FAMILY` (pas de « deux mères »). Toute nouvelle catégorie de mot doit être rangée dans `CAT`. Vérifier un échantillon (`__gen`) après chaque changement.

- **Mots des deux genres** : سِكِّينٌ (et سُوقٌ) peuvent être masculins ou féminins → jamais de piège qui ne diffère que par le genre pour ces mots.
- **Banque fixe de 1000 questions de grammaire (v41)** — demande de l'utilisateur : « 4500 c'est trop, plus de chance de faire des fautes, fais juste 1000 et check les 1000 ». `genQ(n)` tire maintenant dans `GBANK` (`js/data/grammar_bank.js`, format `[leçon, type, q, ok, [mauvaises], ex, qa, exa]`), filtrée par `S.from`…`S.to` ; `genLive(n)` = l'ancien générateur, gardé seulement pour fabriquer/tester. Chaque question a pour leçon la **première leçon où tout est connu** (vocabulaire + règle : ذٰلِكَ L2, هٰذِهِ L6, تِلْكَ L7, ـنا/ـكُمْ/ـهُمْ L14, ـكُنَّ/ـهُنَّ L15…). Répartition équilibrée par leçon (≈ 50, le thème nouveau de la leçon en priorité). Les 1000 ont été lues une par une ; 55 rejetées et remplacées (« le petit ministre », « Ceci est une mère », « la fenêtre est lourde », « le mouchoir du mari », « Ce sont des pères »…). Règles ajoutées au générateur en conséquence : كَبِيرٌ/صَغِيرٌ pour une personne seulement enfant (وَلَدٌ، طِفْلٌ، بِنْتٌ) ; `NOHEAVY` (fenêtre, cuillère, rue, tableau, revue, tasse, poche jamais lourd/léger) ; pas de démonstratif sur la famille (sauf بِنْتٌ) ; pas هٰؤُلاءِ + pères/mères/oncles/maris ; زَوْجٌ jamais possesseur ni « vers le mari » ; « femmes médecins » (`plN`) ; riyals, rak'as. **Pour modifier une question : éditer sa ligne dans grammar_bank.js, puis `tools/check_generator.py`** (vérifie aussi la banque : 1000 questions, pièges, orthographe, français).
- **Générateur sécurisé (v40)** : vélo = عَلَى (catégorie `surf`), jamais « في الدَّرّاجَةِ » ; `SOFT` (mouchoir, chemise, livre, cahier, revue, poche) jamais « cassé » ; poche jamais lourde/légère ; pays jamais nouveau/ancien ; `ODD_COUNT` (bouche, nez, père, mère, mari) exclus du duel, de كَمْ et des nombres ; كَمِ devant hamzat al-waṣl (كَمِ ابْنًا) ; pièges des possessifs : plus de forme impossible « كِتابٌكَ », ال écrit correctement (الرِّجْلُهُ) ; pluriels irréguliers FR (`PL_IRR` : œil → yeux). Outil `tools/check_generator.py`.
- **Audit complet (v39)** : explications arabes (`TOPIC_AR`) remises dans le bon ordre — règles précises d'abord (يا ≠ diptote, مِنْ/مَنْ, مِنْ+ال, هُوَ/هِيَ, هٰذا + défini, في + lieu + indéfini, عَمّ/خال, salam, ـتُ/ـتِ, قَبْلَ/بَعْدَ, pluriel non-humain + verbe, couleurs, diptote avec ال) ; correction : une réponse qui est un **autre vrai mot** (`knownAr`/`otherWord` : مَسْجِدٌ pour مَساجِدُ) = fausse, jamais « presque » ; L3 piège جالِسٌ الوَلَدُ (phrase acceptable) remplacé ; مُسْتَشْفًى, فَتًى ; générateur : « trois stylos » au lieu de « 3 × stylo », pas de démonstratif sur un nom abstrait. Test exhaustif : chaque question × 3 niveaux × voyelles oui/non (≈ 9 500 constructions) sans erreur.
- **Questions générées en bon français (v38)** : plus de « le/la », « un(e) », « beau(e) », « mon / ma ». `frNP(n,défini,adj)` (article + nom + adjectif accordé, adjectifs grand/petit/nouveau/beau **avant** le nom, bel/nouvel devant voyelle), `deN` (du / de la / de l'), `possFr` (mon/ma/son/sa + « (à lui) »), `adjAg` / `ADJ_FR` (féminin, pluriel), genre français dans `FR_F` (ajouter tout nouveau nom féminin français !), `FR_PL` (toilettes). Logique : pas d'adjectif sur la famille (`KIN` : « un petit mari »), « nouveau » seulement pour un rôle (`ROLES`), long/court seulement pour `LONGOK`, possessif sur une personne seulement si `SUF_HUM` (pas « son pèlerin »), زَوْجٌ seulement « mon / ton (f) / son (à elle) » mari, pas de « leur pied », pas d'iḍāfa enfant → boutique/voiture (`KIDS`/`ADULT_ONLY`), bus/avion jamais possédés (`NOT_OWNED`), jamais « du passager ». `stem` gère voyelle + shadda (كَراسِيُّ). Contenu : L12 « Ma mère est partie », L18 « règles (à tracer) », L21 « leur religion est la même », règle L21 « لِـ / لَهُ / لَها = avoir » avec un exemple لَها.
- **Relecture « comme un prof » (v30)** : orthographe harmonisée avec le livre : **عَلَى، إِلَى، مَتَى، مُوسَى، مُسْتَشْفَى، نَصارَى…** (fatha + ى, plus de ىٰ). Ajouts : règle « prénoms féminins sans tanwīn » (L4), nisba ـِيٌّ et أَيُّ (L14), أَمْ (L21, mot + phrases + règle + QCM) ; corrections : exemple أَبُوكَ/أَبِي (L10), pièges ambigus (L1 « un lieu », L10 أَخِيكِ, L14 وَعَلَيْكُمْ سَلامٌ, L4 : l'exemple أَيْنَ مُحَمَّدٌ؟ retiré de la règle « prénoms féminins sans tanwīn » → أَيْنَ فاطِمَةُ؟), diptotes أَفْعِلاءُ/فُعَلاءُ (≠ أَبْناءٌ، آباءٌ) en L22 ; générateur : قِدْرٌ féminin, français « du/de la », pluriels (« deux bureaux », « Combien d'examens ? »), pas de possessif sur montagne/mer/fleuve.

## 10. Idées possibles (non faites)
- **Ne pas** mettre le PDF du livre dans le dépôt public (droits d'auteur). À la place : `BOOK_URL` (en haut de `js/ui/cours.js`) = lien vers le PDF hébergé par La Source avec accès réservé (ex. Google Drive partagé aux élèves). Si rempli, chaque leçon du Cours affiche « Ouvrir le livre (pages X–Y) » (`#page=` = page imprimée + `BOOK_OFFSET`, à régler selon le PDF de la version française ; pas d'ancre pour Google Drive).
- Tome 2 : même format de données (voir docs/CONTENU.md §7).
- Suivi de classe pour le professeur (nécessiterait une base de données en ligne, ex. Supabase/Firebase).

## 11. Index des fonctions (où trouver quoi)

| Fichier | Contient |
|---|---|
| `core/utils.js` | `$` (querySelector), `app` (#app), `LS.get/set` (localStorage protégé par try/catch), `HAR` (regex harakāt), `stripH`, `nAr` (arabe normalisé : sans voyelles, أإآ→ا, ة→ه, ى→ي, sans ponctuation), `nFr` (français normalisé : minuscules, sans accents ni articles), `esc` (échappement HTML), `rnd`/`shuf`/`pick` (hasard crypto), `lev`/`sim` (similarité 0–1), `isArOnly(txt)`, `openPanel(entête,contenu,onClick)` → `{sh,close}` |
| `core/items.js` | `ITEMS` (id `w5-3` = leçon 5, ligne 3 ; préfixes `w` `p` `f` `g`), `KIND` (pl/du/fe → libellé) |
| `core/generators.js` | morphologie : `stem` (retire tanwīn/voyelle finale), `tStem` (ة→ت), `nom`/`gen`/`genI`/`accI`, `def`/`defN`/`defG` (ajout de ال avec lettres solaires) ; listes `FEM`, `ADJ` [masc, fém, fr, leçon], `COL`, `NOTN` (exclus), `OWN`, `CAT`/`CATS`/`catOf`/`isOpen`, `ADJOK`/`adjFits`/`pairNA`, `ADJBASE`, `NUM_M`/`NUM_F`, `PRON`, `VERB`, `SUF`/`withSuf`, `nouns()`, `mk(q,ok,bad,ex,L,code,{q,ex})` (valide une question générée ; le dernier objet = question et explication **en arabe** → `qa`, `exa`), `SUF_PRON`, `GENS` (liste des générateurs `{min,f(N)}`), `genQ(n)` |
| `core/state.js` | `S`, `syncMode()`, `save()`, `DB`, `dbState`, `ME`, `GP`, `CUR()`, `keyOf(nom)`, `STATS()`, `persist()` (local + DB), `login(nom)`, `logout()`, `KNOWN`/`loadNames()` (prénoms connus), `errLS()`/`MISTAKES()`/`errKey(it)`/`logMistake(q,saisie,juste)` (« Mes erreurs ») |
| `ui/theme-audio.js` | `theme`, `applyTheme()`, `showAr()`, `speak()`, `sayBtn()`, `loadVoices()` (ajoute/retire la classe `noar` sur body) |
| `ui/home.js` | `view`, `TABS`, `selectTab(v)`, `tab(v)`, `render()`, `trainOn(liste)`, `inRange(item)`, `HAS_W/HAS_P/HAS_G`, `withGram()`, `pool()` (items filtrés par leçons + « Que réviser ? »), `lbl(fr,ar,classe)`, `bi(ar,fr)` (libellés bilingues), `lessonBtn(id,n)`, `pickLesson('from'|'to')` (fenêtre liste des leçons), `seg(clé,options,classe)` (boutons de choix), `profileCard()` (lien discret / « Profil : … · changer »), `wireProfile()`, `heroCard()` (carte Salam), `homeView()` |
| `ui/errors.js` | `errorsView()` (onglet « Mes erreurs » : cartes question / ta réponse / bonne réponse / « Voir l'explication », boutons « Réviser mes erreurs » et « Effacer la liste ») |
| `ui/cards.js` | `FC`, `fcDeck()` (cartes phrases / règles pour S.from…S.to, côté `S.fcSide`), `FC_KIND`, `cardsView()` (réglages), `fcFace(carte,dos)`, `fcShow()` (carte + retournement selon l'endroit touché), `fcEnd()` |
| `data/arabic.js` | `AR_ASK` (consignes [arabe, français]), `KIND_AR`, `AR_OK`/`AR_BAD`/`AR_NEAR`/`AR_ANS`/`AR_WHY`/`AR_FULL`, `arDigits(n)`, `TOPIC_AR` + `topicAr(it)` |
| `quiz/build.js` | `LVL`, `PARTICLES`, `bank()`/`BANK`, `clozeOf`, `cloze(it)`, `hasCloze`, `formOf(it)`, `hardOK(it)`, `arabicVocabQ(it,niveau)`, `dirPick`, `frSet`, `distract(it,champ,n)`, `fakeForms(it)`, `letterToks(ans)`, `SWAP`/`PART`/`mutations(ok)`, `fillOpts(ok,bad,n,pool)`, `levelFor()` (= `S.diff` ; chaque question porte `q.lvl`), `NONE`/`addNone(q)`, `gramQ`/`gStrictPos`/`gCheck`/`gNorm`/`clusters`, `build(it)` (= `buildQ` + « Aucune ») → objet question `{it,kind,ask,prompt,pAr,ans,target,oAr,opts,toks,six,keepHar,lv,ex}`, `check(q,saisie)` → 1 / 0.5 / 0 |
| `quiz/keyboard.js` | `KB_ROWS`, `KB_EXTRA`, `HARK`, `CODE`/`SCODE` (code physique → lettre arabe, Maj = voyelles), `isTouch`, `insert`, `backspace`, `kbHTML()`, `wireKb(inp,submit)` |
| `quiz/dnd.js` | `dnd(q)` → `{get(),clear()}` (pointer events, tap = ajouter/retirer) |
| `quiz/session.js` | `Q`,`qi`,`score`,`errs`,`answered`,`nAns`,`streak`, `RECENT_N`, `recKey`, `simKey`, `draw(pool,n)`, `markSeen(it)`, `start(P,liste?)`, `rec(it,ok)`, `fitOpts()`, `show()`, `fmtPrompt(txt)`, `done(q,res,saisie)`, `next()`, `finish()` |
| `data/toc.js` | `BOOK {min,max,ed}`, `TITLE_AR`/`TITLE_FR` (→ `L.ta`/`L.tf`), `TOC` (pages FR + sommaire par leçon), `pageEnd(L)` (= `L.pe`), `lessonOfPage(p)` (leçon qui contient la page) |
| `ui/cours.js` | `CH` (chevron SVG), `BOOK_URL`/`BOOK_OFFSET`/`bookLink(L)` (bouton livre caché tant que vide), `lessonBody(L,grammaireOuverte)` (« Dans le livre » + résumé + grammaire + vocabulaire + phrases), `cours()` (encadré « Aller à une page du livre » : −/+/Voir → ouvre la leçon qui contient la page, « Dans le livre » et grammaire dépliés), `openSheet(n)`, `gloss()`/`GLOSS`, `SUFX`, `glossWord(mot)` (mot à mot), `arMode(q)`, `ruleAr(it)`, `exHTML(q)` (petite explication après une bonne réponse), `FORM_AR`, `whyHTML(q)` (arabe d'abord en Moyen/Difficile) |
| `main.js` | `APP_VERSION`, démarrage (connexion DB, profil mémorisé `m1me`) |

## 12. Recettes (comment faire…)

**Corriger / ajouter du vocabulaire** → `js/data/lessons.js` (format dans docs/CONTENU.md). Si c'est un nom, l'ajouter à la bonne catégorie de `CAT` (generators.js) pour que les phrases générées restent logiques.

**Ajouter un générateur de grammaire** → dans `GENS` (generators.js) : `{min:LEÇON, f(N){ … return mk(question, bonne, [mauvaises…], explication, leçon, 'code', {q:'question en arabe', ex:'explication en arabe'}) }}` — **toujours** donner la version arabe, sinon la question n'apparaît pas en Difficile. Retourner `null` si impossible. ≥ 3 mauvaises réponses (complétées à 5 par `fillOpts`). Tester avec un `window.__gen=(to,n)=>{S.to=to;S.from=1;return genQ(n)}` temporaire dans une copie de test.

**Corriger une page du livre** → `js/data/toc.js` (`TOC[n] = [début, fin, sommaire]`). Rien d'autre à changer.

**Ajouter un onglet** → bouton `<button role="tab" id="tab-x">` dans index.html, vue `xView()` dans un fichier `js/ui/x.js` (ajouté à index.html avant main.js **et à la liste `JS` de sw.js**), entrée `x:()=>xView()` dans `TABS` (home.js).

**Ajouter une fenêtre** → `openPanel(entête, contenu, (e,close)=>{…})` (utils.js).

**Ajouter un réglage** → valeur par défaut dans `S` (state.js), bouton via `seg('cle',[[valeur,'Libellé'],…])` dans `homeView()`, le clic est déjà géré (`.seg` → `S[k]=…; syncMode(); save(); homeView()`).

**Ajouter un type de question** → `build()` (définir `kind`), rendu dans `show()`, correction dans `done()`/`check()`, libellé de niveau dans `show()` (`lvl`) et ligne du tableau §5.

**Changer les couleurs** → variables `light-dark(clair, sombre)` en haut de `css/style.css` (`--bg --card --ink --mut --tile --tile2 --sand --accent --ok --bad --line --head`). Vérifier le contraste en mode jour.

**Mettre à jour la version claude.ai** → `python3 tools/build_single.py` puis publier `dist/medine-revision.html` comme `index.html` de l'artefact `4dd6abd2-6a0b-4933-a9e0-578cc89c3662` (la capacité `db` y est déclarée).

## 13. Conventions de code
- JS compact (style du projet), sans dépendance. Pas de `alert/confirm/prompt`.
- Toute donnée affichée → `esc()`. L'arabe dans du texte français → `fmtPrompt()`.
- Textes de l'interface en **français**, courts, sans jargon. Termes arabes de grammaire en translittération simple (iḍāfa, tanwīn, harakāt).
- Toujours prévoir le **téléphone** (390 px) : cibles ≥ 44 px, pas de débordement horizontal.
- Respecter `prefers-reduced-motion` pour toute nouvelle animation.
- Commits en français, message clair, avec les lignes d'attribution demandées par la session.

## 14. Notes d'environnement (sandbox Claude)
- Chrome : `/usr/bin/google-chrome` ; Playwright Python installé. Google Fonts est **bloqué** dans le sandbox → les captures utilisent une police de repli (normal).
- Pas d'installation de paquets (réseau limité). `curl` vers github.io ne marche pas : on ne peut pas vérifier le site en ligne, seulement en local (`file://…/index.html`).
- Git : `git -c push.negotiate=true push origin main`. Le remote doit être `https://github.com/medine-revision/LaSource`. Si refus 403 : l'app Claude n'a pas accès à l'organisation → demander à l'utilisateur.
- Ne pas enchaîner `smoke_test.py | grep … && git push` : le `grep` masque l'échec du test. Lancer le test seul, lire « Tout est OK ✔ », puis pousser.
- Dans les tests, une série se termine sur `.rescard` (anneau de score) — pas `.score`.

## 15. Glossaire
- **harakāt** : voyelles brèves (ـَ ـُ ـِ), sukūn (ـْ), shadda (ـّ). **tanwīn** : ـٌ ـٍ ـً (indéfini).
- **iḍāfa** : annexion « le X de Y ». **muḍāf / muḍāf ilayhi** : 1er / 2e nom.
- **diptote** (mamnūʿ min aṣ-ṣarf) : pas de tanwīn, génitif en ـَ.
- **pluriel brisé** : pluriel irrégulier (كِتابٌ → كُتُبٌ).
- **lettres solaires** : ت ث د ذ ر ز س ش ص ض ط ظ ل ن (ال assimilé, shadda).

## 16. Journal des versions (résumé)
| Étape | Contenu |
|---|---|
| v1 | Site de base : 23 leçons, quiz, cours, mode nuit |
| v2 | 3 niveaux, clavier arabe, profils par prénom, grammaire générée |
| v3 | Cours structuré (résumé → grammaire → vocabulaire), « Écouter » masqué sans voix arabe |
| v4 | Identité La Source asbl, logo, explications « Pourquoi ? », animations |
| v5 | Contraste mode jour, QCM 6 choix plus durs, générateur logique, dégradés |
| v6 | Page du livre (−/+/Valider), texte qui ne déborde plus, note version arabe |
| v7 | Harakāt lisibles (Noto Naskh, ≥ 23 px), toujours visibles dans le cours |
| v8 | Tirage 100 % aléatoire + anti-répétition sur 40 questions |
| v9 | Projet découpé en fichiers + documentation + outils de test |
| v10 | Questions générées avec du sens (prépositions, iḍāfa, nature, famille, libellés FR) |
| v11 | Prénom facultatif et discret (lien en bas), historique invité par défaut |
| v12 | Cours : « Aller à une page du livre » + pages de début–fin de chaque leçon |
| v13 | Accueil : bouton Par leçon / Page précise |
| v14 | Titres courts des leçons sous les menus, « Mélangé » en premier |
| v15 | Choix de leçon par liste avec tous les titres visibles avant de choisir |
| v16 | « Que réviser ? » : Vocabulaire / Grammaire / les deux, puis Mots / Phrases ; Facile : « Aucune de ces réponses » (piège ≈ 1/15) |
| v17 | Grammaire en Moyen (tuiles) et Difficile (écrire, voyelles de fin) ; onglet « Mes erreurs » avec explications |
| v18 | Pages et titres de la **version française** (table des matières), sommaire « Dans le livre » dans le Cours |
| v19 | Refactorisation : `openPanel` (fenêtres), `TABS`/`trainOn` (onglets), `pageEnd`/`lessonOfPage` dans toc.js, onglet erreurs dans `js/ui/errors.js`, code mort retiré (`MODE`, `DIFF`) ; README et docs à jour |
| v20 | « Mélangé » supprimé ; Moyen plus arabe (consignes arabes, phrases à trous) ; **Difficile 100 % arabe** ; explications arabe d'abord + français dessous |
| v21 | Accueil bilingue arabe + français (titres, boutons, onglets, carte Salam, Commencer) |
| v22 | Nombre de questions : 10 / 20 / 40 / Tout (80 retiré, ancien réglage → 40) |
| v23 | Cours : titres de leçon français à gauche / arabe à droite, rubriques bilingues |
| v24 | Onglet **Cartes** (flash cards) : mots, phrases à traduire, règles à reconnaître ; arabe ou français d'abord ; la carte se retourne dans le sens touché |
| v25 | Cartes : vraie rotation au doigt (glisser), dos vert plus joli, mots retirés ; son « Écouter » désactivé partout |
| v26 | Cartes plus stylées : dégradés vifs (bleu phrases, turquoise règles, émeraude réponse), texte blanc, halo |
| v27 | Cartes : 3 niveaux (Facile / Moyen / Difficile : sans voyelles, pluriels brisés, grammaire en arabe) |
| v28 | Cartes : Moyen sans voyelles ; Difficile = mots difficiles, phrases longues, formes à trouver |
| v29 | Onglets : S'entraîner · Cartes · Cours · Erreurs (Erreurs en dernier) | ; Page précise : message clair (« Pour l'instant : jusqu'à la leçon N… Tu peux choisir n'importe quelle page de 1 à 171 ») au lieu de « Rien après la leçon 6 »
| v30 | Relecture complète du contenu (voir §9) : orthographe عَلَى/إِلَى, règles ajoutées (tanwīn des prénoms, nisba, أَيُّ, أَمْ), pièges et générateur corrigés |
| v31 | Grammaire écrite : badge clair « voyelles obligatoires / pas obligatoires » + message « lettres justes, voyelle fausse » |
| v32 | Facile plus dur : pièges de la même famille de mots (pays avec pays, adjectifs avec adjectifs, personnes avec personnes…) |
| v33 | Cartes : consigne claire sur chaque carte (trouve la règle / mets ensemble correctement / traduis), « Je savais / À revoir » expliqué ; pluriel français corrigé (« deux jeunes filles ») |
| v34 | Cartes : questions de grammaire générées retirées ; swipe sur téléphone (dans tous les sens, petit coup rapide) |
| v35 | **PWA** : appli installable (icône La Source sur l'écran d'accueil), marche sans internet, mises à jour automatiques ; bouton « Installer l'appli » / aide iPhone en bas de page |
| v36 | Fenêtre d'explication à la 1re visite (comment installer, selon iPhone / Android / PC), bouton « Télécharger l'application » en bas de page, nouveau logo de l'appli (goutte + livre) |
| v37 | Cartes de règles : exemples toujours avec voyelles ; L4 « prénoms féminins » : exemple مُحَمَّدٌ (masculin) remplacé par فاطِمَةُ |
| v38 | Relecture logique de toutes les questions : questions générées en vrai français (genres, accords, possessifs), combinaisons absurdes retirées (« leur mari », « son pèlerin », « un petit mari », « le bus du médecin »…), exemples de règles corrigés |
| v39 | Audit complet : explications arabes corrigées (Yasser n'est pas diptote…), correction automatique plus juste (autre mot = faux), piège à double réponse retiré, petites corrections d'orthographe et de traduction |
| v40 | Générateur de grammaire sécurisé : plus de « dans le vélo », « mouchoirs cassés », « deux bouches », « dix maris » ; كَمِ + hamzat al-waṣl ; pièges écrits correctement ; nouvel outil de vérification automatique (27 600 questions) |
| v41 | Grammaire générée remplacée par une **banque fixe de 1000 questions relues une par une** (55 corrigées), réparties sur toutes les leçons |
| v42 | 2e relecture complète des 1962 questions (feuille « Toutes les questions à vérifier » cochée) : 10 questions de la banque remplacées (« la jeune fille est grande/petite », « mon avion », « les bureaux sont légers », « poche ancienne/nouvelle/bon marché », « cahier lourd ») et 4 pièges corrigés (مُدَرِّسٌةٌ, كِبارٌ / جُدُدٌ / ثَمانُ qui pouvaient être justes) ; règles ajoutées au générateur |
| v43 | 3e relecture complète (A à Z) : سِكِّينٌ (couteau) est masculin **ou** féminin → 4 pièges au féminin retirés (ils pouvaient être justes) |
| v44 | Cartes : explication des règles aussi en arabe (79 règles) ; phrases à trous : indice pour savoir quel mot mettre (Moyen = sens en français, Difficile = 1re / dernière lettre et nombre de lettres en arabe) |
| v45 | Phrases à trous : plus d'indice « 1re lettre » ; à la place un indice qui **décrit** le mot (« On dort dessus », « نَنامُ عَلَيْهِ ») pour 214 mots — français en Moyen, arabe en Difficile |
| v46 | Difficile 100 % arabe aussi pour les explications, boutons et en-têtes ; Cartes : après avoir vu la réponse, glisser à droite = je savais, à gauche = à revoir ; haut / bas = retourner la carte (à l'infini) ; gestes expliqués sous la carte |
| v47 | Bonne réponse → question suivante après 3 s (annulable avec « Rester ici ») ; « Nouvelle série » relance directement ; ذاكَ traduit sans arabe (le choix « cela (= ذٰلِكَ) » donnait la réponse) |

Ajouter une ligne ici à chaque évolution importante.
