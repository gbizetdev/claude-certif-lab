# claude-certif-lab

Dépôt d'entraînement aux certifications Claude. Ce fichier est le CLAUDE.md de niveau projet :
il est versionné, donc partagé avec toute l'équipe (contrairement à ~/.claude/CLAUDE.md).

## Conventions

- TypeScript strict, modules ES, pas de dépendance ajoutée sans raison.
- Tests avec le lanceur intégré de Node : `npm test`. Vérification des types : `npm run typecheck`.
- Les règles propres à un type de fichier sont dans `.claude/rules/` et ne se chargent que pour les fichiers concernés.
