# La Source asbl — Révision Médine Tome 1

Site gratuit de révision du **Tome 1 de Médine** (vocabulaire + grammaire, français ⇄ arabe) pour les élèves de **La Source asbl** — Science en pratique.

👉 **https://medine-revision.github.io/LaSource/**

## Ce que fait le site
- **Jusqu'où as-tu étudié ?** : par leçon (liste des 23 leçons avec titres et pages) ou par page précise du livre (**version française**, pages 1 à 171). Rien d'après n'apparaît dans les questions.
- **Que réviser ?** : vocabulaire + grammaire, vocabulaire seul (mots et/ou phrases) ou grammaire seule.
- **3 niveaux** : Facile (6 choix dont parfois « Aucune de ces réponses »), Moyen (glisser-déposer, réponses et consignes en arabe, phrases à trous), Difficile (**100 % arabe** : consignes, questions et explications ; on écrit la réponse). La grammaire suit aussi le niveau.
- Tirage **100 % aléatoire**, sans question semblable aux 40 dernières.
- Après chaque erreur : explication (mot à mot, règle, lien vers la leçon).
- **Cartes** (flash cards) : phrases à traduire ou règles de grammaire à reconnaître, arabe ou français d'abord ; on retourne la carte en la faisant glisser du doigt (ou d'un toucher).
- **Mes erreurs** : toutes les fautes gardées sur l'appareil avec leur explication, et un bouton pour les réviser.
- **Cours** : pour chaque leçon, le sommaire du livre avec les pages, un résumé, la grammaire, le vocabulaire et des phrases.
- **Appli installable (PWA)** : « Installer l'appli » (Android / PC) ou, sur iPhone, Partager → Sur l'écran d'accueil. Après une première ouverture avec internet, **tout marche hors ligne** ; les mises à jour arrivent toutes seules.
- Clavier arabe à l'écran (téléphone) et clavier du PC converti en arabe ; mode nuit ; aucun compte nécessaire (prénom facultatif pour les appareils partagés).

## Structure
```
index.html          page principale (ordre de chargement des scripts)
css/style.css       apparence (couleurs jour/nuit en haut du fichier)
js/data/            CONTENU : leçons, pages du livre (version française), résumés
js/core/            outils, liste des questions, générateur de grammaire, réglages et profils
js/quiz/            construction des questions, clavier arabe, glisser-déposer, déroulement d'une série
js/ui/              thème et voix, accueil, cours, « Mes erreurs »
js/main.js          démarrage (+ PWA)
sw.js               service worker : garde le site sur le téléphone (hors ligne)
manifest.webmanifest, icons/   appli installable (nom, icônes)
tools/              vérification du contenu, test complet dans le navigateur, version, fichier unique
docs/CONTENU.md     comment corriger ou ajouter du contenu
CLAUDE.md           documentation technique complète (architecture, règles, procédures)
```

## Corriger le contenu
Voir **docs/CONTENU.md**. Une traduction = une ligne `arabe|français` dans `js/data/lessons.js` ; une page du livre = un nombre dans `js/data/toc.js`.
Le contenu a été préparé à partir du livre : **à faire relire par l'équipe pédagogique**.

## Vérifier et publier
```
node tools/check_data.mjs                       # contenu
CHROME=/usr/bin/google-chrome python3 tools/smoke_test.py   # test complet (doit afficher « Tout est OK ✔ »)
python3 tools/bump_version.py                   # nouvelle version (évite l'ancienne en cache sur les téléphones)
git push origin main                            # le site se met à jour en 1–2 minutes (GitHub Pages)
```

Contenu basé sur *Durūs al-lugha al-ʿarabiyya* du Dr V. Abdur Rahim.
