---
paths: ["**/*.test.ts"]
---

# Tests

- Un test par comportement, nommé par une phrase en français.
- `node:test` et `node:assert/strict` uniquement, pas de bibliothèque de test.
- Pas de mock du module testé : on teste des fonctions pures avec des données en dur.
