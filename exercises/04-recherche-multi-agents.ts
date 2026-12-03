/**
 * Exercice 4 du guide Architect : pipeline de recherche multi-agents.
 * Domaines 1, 2 et 5.
 *
 *   npm run ex4
 *
 * Écart avec le guide d'examen : le guide nomme « Task » l'outil qui lance un subagent et demande que
 * allowedTools contienne "Task". Dans la version du SDK installée ici, cet outil s'appelle "Agent".
 * À l'examen, répondez « Task ».
 *
 * À faire :
 *   1. Lancer. Vérifier dans la sortie que les deux analystes partent dans le même tour (appels parallèles).
 *   2. Retirer "Agent" de allowedTools : que se passe-t-il ?
 *   3. Le synthesizer n'a aucun outil : il ne travaille que sur ce que le coordinateur écrit dans son prompt
 *      (contexte isolé). Raccourcir la consigne du coordinateur pour qu'il ne transmette qu'un résumé : que perd le rapport ?
 *   4. Les deux sources donnent des chiffres différents : le rapport présente-t-il les deux, avec source et date ?
 *      Retirer la date du format demandé aux analystes et relancer.
 *   5. Renommer exercises/data/source-b.md pour provoquer un échec : le coordinateur reçoit-il une erreur
 *      exploitable, et le rapport signale-t-il le trou de couverture ?
 */
import { query } from "@anthropic-ai/claude-agent-sdk";
import { show } from "../lib/print.ts";

const finding = "Réponds par une liste JSON d'objets {claim, evidence, source, date}. evidence est une citation exacte.";

await show(
  query({
    prompt:
      "Quelle est la part du télétravail chez les salariés ? Sources : exercises/data/source-a.md et exercises/data/source-b.md. " +
      "Critères de qualité : chaque affirmation du rapport cite sa source et sa date ; les désaccords entre sources sont exposés, pas arbitrés.",
    options: {
      model: process.env.MODEL,
      systemPrompt:
        "Tu es coordinateur de recherche. Tu délègues l'analyse de chaque source à un doc-analyst, en parallèle, " +
        "puis tu passes tous leurs constats, tels quels, au synthesizer. Un subagent ne voit que ce que tu écris dans son prompt.",
      agents: {
        "doc-analyst": {
          description: "Analyse UN document local et en extrait des constats sourcés.",
          prompt: "Tu analyses le document indiqué. " + finding,
          tools: ["Read"],
        },
        synthesizer: {
          description: "Rédige le rapport final à partir de constats déjà extraits. Ne lit aucun fichier.",
          prompt:
            "Tu rédiges un rapport court. Conserve source et date de chaque affirmation. Sépare ce qui est établi de ce qui est contesté. " +
            "Si deux chiffres divergent, présente les deux, attribués, sans en choisir un.",
          tools: [],
        },
      },
      allowedTools: ["Agent"],
      settingSources: [],
      maxTurns: 20,
    },
  })
);
