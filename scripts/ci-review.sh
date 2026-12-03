#!/bin/sh
# Revue automatique en CI (task statement 3.6). -p : mode non interactif, sans quoi le pipeline reste bloqué.
# --output-format json : sortie exploitable par une machine. CLAUDE.md fournit le contexte du projet.
set -e
git diff "${1:-HEAD~1}" | claude -p \
  "Relis ce diff. Signale uniquement les bugs avérés et les failles de sécurité, avec fichier, ligne, gravité et correctif. S'il n'y a rien, réponds RAS." \
  --output-format json
