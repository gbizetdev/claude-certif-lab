---
name: explore-codebase
description: Cartographie une zone du dépôt et rend un résumé court. À utiliser avant de modifier un module inconnu.
context: fork
allowed-tools: Read, Grep, Glob
argument-hint: <dossier ou module à explorer>
---

Explore $ARGUMENTS sans rien modifier.

Rends uniquement : les points d'entrée, les dépendances entre fichiers, les règles métier trouvées (avec fichier et ligne),
et les zones sans test. Dix lignes au plus : le détail de l'exploration reste dans ce contexte isolé.
