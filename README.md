# claude-certif-lab

Dépôt d'entraînement pour les certifications Claude Certified Developer et Architect (Foundations).
Il se lance dans GitHub Codespaces, y compris depuis Safari sur iPad : un vrai terminal Linux, avec
Claude Code et l'Agent SDK installés.

## Démarrer

1. Ajouter votre clé API comme secret Codespaces : GitHub > Settings > Codespaces > Secrets > `ANTHROPIC_API_KEY`,
   en autorisant ce dépôt. Utilisez une clé dédiée avec un plafond de dépenses.
2. Sur la page du dépôt : Code > Codespaces > Create codespace on main.
3. Attendre la fin de l'installation, puis dans le terminal : `claude --version` et `npm run typecheck`.

Chaque exécution consomme des tokens sur votre compte. `MODEL=claude-haiku-5-5 npm run ex3` réduit le coût.
Pensez à arrêter le Codespace quand vous avez fini : le quota gratuit de GitHub est limité.

## Exercices

Ce sont les quatre exercices de préparation du guide d'examen Architect, plus un sur les sessions.
Chaque fichier commence par la liste des manipulations à faire.

| Commande | Exercice | Domaines Architect |
| --- | --- | --- |
| `npm run ex1` | Agent multi-outils, erreurs structurées, hook d'escalade (Agent SDK) | 1, 2, 5 |
| `exercises/02-claude-code.md` | CLAUDE.md, règles par chemin, skill, commande, MCP, mode plan, CI | 3, 2 |
| `npm run ex3` | Extraction structurée, validation et réessai, lots (API) | 4, 5 |
| `npm run ex4` | Coordinateur et subagents, provenance des sources (Agent SDK) | 1, 2, 5 |
| `npm run ex5` | Reprise et fork de session (Agent SDK) | 1 |

## Ce que contient le dépôt

- `CLAUDE.md`, `.claude/rules/`, `.claude/skills/`, `.claude/commands/`, `.mcp.json` : la configuration Claude Code à manipuler.
- `mcp/support-server.ts` : un serveur MCP en stdio (un outil, une resource, des erreurs structurées).
- `src/api/` : un petit module métier et ses tests, matière première pour Claude Code.
- `scripts/ci-review.sh` : Claude Code en mode non interactif, comme dans un pipeline.

## Écarts connus avec le guide d'examen (version 1.0, juillet 2026)

- Le guide nomme `Task` l'outil qui lance un subagent ; le SDK installé ici l'appelle `Agent`.
- Le guide impose un outil avec `tool_choice` (`any` ou outil nommé) ; les modèles récents refusent ces valeurs.

À l'examen, répondez selon le guide.

## État des vérifications

Le code passe la vérification de types contre les versions installées des SDK, et le serveur MCP répond en local.
Les exercices qui appellent Claude n'ont pas été exécutés avant publication : signalez-moi ce qui casse.
