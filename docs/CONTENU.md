# Format du contenu (js/data/)

Tout le contenu pédagogique est dans **trois fichiers** :

- `js/data/lessons.js` → `const D = [ … ]` : une entrée par leçon (vocabulaire, phrases, formes, grammaire, QCM).
- `js/data/toc.js` → `const BOOK`, `const TOC = { … }` : pages et sommaire de chaque leçon dans le livre (**version française**).
- `js/data/summaries.js` → `const SUM = { … }` : le résumé de chaque leçon (onglet Cours).

Après toute modification : `node tools/check_data.mjs`.

---

## 1. Une leçon

```js
{n:5, p:27, t:"L'annexion (iḍāfa)",
 w:`…`,   // vocabulaire
 ph:`…`,  // phrases
 f:`…`,   // formes (pluriel, duel, féminin) — facultatif
 g:[ … ], // règles de grammaire (onglet Cours + explications)
 q:[ … ]} // questions de grammaire écrites à la main (QCM)
```

| Champ | Signification |
|---|---|
| `n` | numéro de la leçon (1, 2, 3… sans trou) |
| `p` | page de **début** de la leçon (version **française**) — la valeur réelle vient de `js/data/toc.js` (`TOC` : début, fin, sommaire) |
| `t` | titre complet (onglet Cours, peut contenir de l'arabe) |
| `s` | titre **court** pour l'accueil (menus, carte Salam) : surtout en français, un seul mot arabe au plus |

## 2. Vocabulaire `w` et phrases `ph`

Une ligne = un élément, **arabe** puis `|` puis **français**.

```
كِتابٌ|livre
قَلَمٌ|stylo/crayon/plume
```

- Écrire l'arabe **avec toutes les harakāt** (et le tanwīn pour les noms indéfinis).
- Plusieurs traductions acceptées → séparées par `/`. La **première** est la traduction principale.
- Une précision entre parenthèses est affichée mais ignorée à la correction : `grand (de taille)`.
- Les phrases suivent le même format : `هٰذا كِتابٌ.|C'est un livre.`

## 3. Formes `f`

`singulier|forme|traduction|type` avec type = `pl` (pluriel), `du` (duel), `fe` (féminin).

```
كِتابٌ|كُتُبٌ|livre|pl
سَيّارَةٌ|سَيّارَتانِ|voiture|du
أَحْمَرُ|حَمْراءُ|rouge|fe
```

## 4. Grammaire

### Règles `g` (affichées dans le Cours)
```js
["Titre de la règle", "Explication (HTML simple autorisé : <b>, <table class=cj>…)", [["exemple arabe", "traduction"], …]]
```

### Questions `q` (QCM)
```js
["Question en français", "BONNE réponse", "faux 1", "faux 2", "faux 3", "Explication affichée après la réponse"]
```
- Le site complète automatiquement jusqu'à **6 choix** (pièges générés).
- Les 4 options écrites doivent être **différentes**.
- Si une forme au féminin/pluriel pourrait aussi être juste, préciser dans la question (ex. « (des hommes) »).

## 5. Résumés `SUM`

```js
5:"Phrase d'introduction.|Point à retenir 1|Point à retenir 2|Point 3",
```
Séparateur `|`. L'arabe est détecté automatiquement et affiché avec ses voyelles.

## 5 bis. Pages du livre `TOC` (js/data/toc.js)

```js
const BOOK={min:1,max:171,ed:'version française'};   // pages possibles dans « Page précise » et le Cours
const TOC={
 13:[97,116,[["Le démonstratif (هٰؤُلاءِ)",98],["Le pluriel irrégulier (brisé)",99], …]],
 …
};
```
- `TOC[n] = [page de début, page de fin, [[point du sommaire, page], …]]` — recopié de la table des matières de la **version française** (celle de La Source).
- Au chargement, ces valeurs remplacent `p` dans `lessons.js` et ajoutent `pe` (fin) et `toc` (sommaire) à chaque leçon.
- Le sommaire s'affiche dans le Cours (« Dans le livre ») ; les pages servent aussi à « Page précise » (une page → la leçon qui la contient).
- Pour corriger une page : changer le nombre ici, rien d'autre.

## 6. Ajouter un mot / corriger une traduction
1. Trouver la leçon dans `lessons.js` (chercher le mot).
2. Modifier la ligne. Garder le format `arabe|français`.
3. Si c'est un **nom** utilisé par le générateur de grammaire, vérifier sa catégorie dans `js/core/generators.js` (`CAT`) — sinon il est traité comme un objet.
4. `node tools/check_data.mjs`, puis la procédure de publication (CLAUDE.md §8).

## 7. Ajouter le Tome 2 (piste)
Le plus simple : copier le projet, remplacer `D` et `SUM` par le contenu du Tome 2 (même format), adapter les listes du générateur (`ADJ`, `CAT`, `PRON`, `VERB`, `SUF`, nombres) et le titre dans `index.html`.
