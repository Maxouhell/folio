# Folio Boy

Portfolio de Maxime Flahou, lead tech frontend Angular, dans une console 8-bits grise dessinée en CSS.

## Développement

Node 24.15+ (24 LTS recommandé), npm.

```sh
npm ci
npm start
npm run lint
npm test
npm run build:pages
npx playwright install chromium
npm run test:e2e
```

## Architecture

Angular 22, standalone et zoneless, TypeScript strict. Shell de console, accueil et page de dossier/détail chargés paresseusement. Router avec `withComponentInputBinding()` et routes hash pour permettre les liens profonds et le rafraîchissement sur GitHub Pages sans serveur de réécriture. URLs : `/#/experiences/hug`. Un `rxResource` charge le JSON de la rubrique via HttpClient et valide la structure à la frontière. États chargement, erreur avec réessai, vide et introuvable.

Données modifiables dans `public/configs/{profil,competences,experiences,formations,contact}.json`. Les IDs sont des slugs stables ; une entrée contient `id`, `label`, `subtitle`, puis éventuellement `paragraphs`, `items`, `href` (HTTPS). Aucun niveau de compétence inventé. Pour une future API, remplacer le flux HTTP dans `Folder` en conservant le contrat.

## Navigation et accessibilité

Liens et boutons HTML natifs. Tab / Maj+Tab et Entrée ; Espace active les boutons. Dans l’écran, haut/bas sélectionnent un lien, droite ouvre, gauche/Échap reviennent au dossier parent. A/B ont les mêmes actions. Aucun raccourci global, aucun piège clavier, aucun rôle application. Un déplacement de sélection met le focus sur le lien. Le focus est ramené sur le main stable lors des changements de route, y compris pendant le chargement. Liens d’évitement et d’aide, titres de document, statut de navigation.

La coque reste de taille stable pour une largeur donnée. L’écran a une hauteur fixe de 390 px, avec défilement natif interne et scrollbar personnalisée olive. Le contenu reste intégralement accessible au clavier, au toucher et à la molette ; sur une fiche sans liens, haut/bas font défiler le texte. Cibles directionnelles 44px, focus distinct de la sélection, contrastes testés avec axe. Aucun clignotement ni animation continue. L’audit automatisé ne constitue pas une certification WCAG : validation humaine au lecteur d’écran recommandée.

Press Start 2P est chargée via Google Fonts (SIL Open Font License), avec repli monospace. Le navigateur contacte donc Google Fonts. Aucun analytics, cookie applicatif ou backend. Le CV original et les coordonnées personnelles ne sont pas distribués.

## Déploiement

GitHub Actions : lint, tests unitaires, tests Playwright/axe et build production avant déploiement GitHub Pages sur chaque push vers `main`. Dans Settings → Pages, la source est GitHub Actions. Base URL `/folio/`. Les PR exécutent les contrôles sans déployer.

Le site rend hommage à une console portable classique ; aucune affiliation avec Nintendo, aucun asset ou logo propriétaire utilisé.
