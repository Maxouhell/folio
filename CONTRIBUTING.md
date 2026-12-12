# Commits

Utiliser la convention Conventional Commits (format Commitizen) :

```text
type(scope): description
```

Types usuels : feat, fix, refactor, test, docs, chore, ci. Scope court lié à la fonctionnalité. Description technique en anglais, impérative. Exemple : `fix(console): keep screen height fixed with native scrolling`. Ne pas réécrire les commits déjà publiés.

Avant publication : revue du diff, lint, tests unitaires, tests navigateur et build. La CI bloque le déploiement en cas d’échec.
