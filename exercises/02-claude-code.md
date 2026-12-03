# Exercice 2 : configurer Claude Code pour une équipe

Exercice 2 du guide Architect. Domaines 3 (configuration et workflows Claude Code) et 2 (outils et MCP).
Tout se fait dans le terminal du Codespace, avec la commande `claude`.

Le dépôt contient déjà une configuration de départ. À vous de la vérifier, de la casser, puis de l'étendre.

## 1. Hiérarchie de CLAUDE.md

- [ ] Lancer `claude`, puis `/memory` : quels fichiers sont chargés ?
- [ ] Créer `~/.claude/CLAUDE.md` avec une consigne personnelle (« réponds en anglais »). Elle s'applique chez vous ;
      un collègue qui clone le dépôt la reçoit-il ? Pourquoi ?
- [ ] Créer `src/api/CLAUDE.md` (niveau répertoire) et vérifier quand il est chargé.
- [ ] Découper : déplacer une section de `CLAUDE.md` dans un fichier à part et l'inclure avec `@chemin/vers/fichier.md`.

## 2. Règles par chemin

- [ ] Demander une modification de `src/api/orders.test.ts` : la règle `.claude/rules/tests.md` est-elle appliquée ?
- [ ] Demander une modification de `README.md` : cette règle est-elle chargée ?
- [ ] Ajouter une règle `paths: ["exercises/**/*"]`.
- [ ] Expliquer pourquoi une règle à motif glob convient mieux qu'un CLAUDE.md de sous-dossier pour des tests dispersés.

## 3. Skill et commande

- [ ] Lancer `/explore-codebase src/api` : le détail de l'exploration apparaît-il dans la conversation principale ?
- [ ] Retirer `context: fork` du SKILL.md et comparer l'état du contexte (`/context`).
- [ ] Demander au skill de modifier un fichier : `allowed-tools` l'en empêche-t-il ?
- [ ] Lancer `/explore-codebase` sans argument : que montre `argument-hint` ?
- [ ] Lancer `/review` après une modification. Créer une variante personnelle dans `~/.claude/skills/` sous un autre nom.

## 4. MCP

- [ ] `/mcp` : le serveur `support` (déclaré dans `.mcp.json`, niveau projet) est-il connecté ?
- [ ] Définir `SUPPORT_API_TOKEN` dans le terminal puis relancer : c'est l'expansion `${...}` qui évite de versionner un secret.
- [ ] Ajouter un second serveur au niveau utilisateur avec `claude mcp add` et vérifier que les deux coexistent.
- [ ] Demander « où en est la commande A-1 ? » : Claude utilise-t-il l'outil MCP ou cherche-t-il dans les fichiers avec Grep ?
      Appauvrir la description de l'outil dans `mcp/support-server.ts` et recommencer.

## 5. Mode plan ou exécution directe

- [ ] Correction d'un bug simple dans `isReturnable` (le délai doit être de 30 jours inclus) : exécution directe.
- [ ] « Ajoute la gestion des retours partiels » : mode plan d'abord. Comparer avec un essai sans plan.
- [ ] Faire écrire les tests d'abord, puis itérer en donnant les échecs de `npm test`.

## 6. CI

- [ ] Faire un commit, puis lancer `scripts/ci-review.sh`. Que se passe-t-il sans l'option `-p` ?
- [ ] Faire relire le code par la session qui l'a écrit, puis par ce script (instance indépendante). Comparer.
- [ ] Relancer après un nouveau commit en fournissant les constats précédents, pour n'obtenir que les nouveaux.
