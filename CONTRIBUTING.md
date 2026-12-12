# Commits

Utiliser la convention Conventional Commits (format Commitizen) :

```text
type(scope): description
```

Types usuels : feat, fix, refactor, test, docs, chore, ci. Scope court lié à la fonctionnalité. Description technique en anglais, impérative. Exemple : `fix(console): keep screen height fixed with native scrolling`. Ne pas réécrire les commits déjà publiés.

Avant publication : revue du diff, lint, tests unitaires, tests navigateur et build. La CI bloque le déploiement en cas d’échec.

## Lisibilité et formatage

- Indentation de 4 espaces pour TypeScript, JavaScript, HTML/Angular, CSS et JSON ; 2 espaces pour YAML/YML.
- Une instruction par ligne, blocs conditionnels avec accolades, noms explicites et lignes vides entre les étapes logiques.
- `npm run format` applique Prettier ; `npm run format:check` contrôle sans modifier. La CI vérifie aussi le formatage avant le lint et les tests.
- `.editorconfig` et `.prettierrc` partagent ces règles. Le mode HTML strict préserve les espaces significatifs.
- Dépendances, fichiers générés, lockfile, assets SVG et réglages locaux non suivis sont exclus du reformatage.
