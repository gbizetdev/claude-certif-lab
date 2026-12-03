/**
 * Sessions : reprise et fork (task statement 1.7 du guide Architect).
 *
 *   npm run ex5
 *
 * En ligne de commande, l'équivalent est : claude --resume <session>.
 *
 * À faire :
 *   1. Lancer. Les deux suites partent de la même analyse : laquelle connaît la proposition de l'autre ?
 *   2. Modifier src/api/orders.ts entre l'analyse et la reprise sans le dire à l'agent : s'en aperçoit-il ?
 *      Recommencer en l'annonçant dans le prompt de reprise.
 *   3. Dire quand il vaut mieux repartir d'une session neuve avec un résumé plutôt que reprendre.
 */
import { query } from "@anthropic-ai/claude-agent-sdk";
import { show } from "../lib/print.ts";

const base = { model: process.env.MODEL, allowedTools: ["Read", "Grep", "Glob"], settingSources: [], maxTurns: 10 };

console.log("=== Analyse de départ ===");
const sessionId = await show(query({ prompt: "Lis src/api/orders.ts et résume en trois lignes ce que fait ce module.", options: base }));
if (!sessionId) throw new Error("Pas d'identifiant de session");

console.log("\n=== Fork A : une piste, dans une session indépendante ===");
await show(query({ prompt: "Propose une stratégie de tests unitaires, en cinq lignes.", options: { ...base, resume: sessionId, forkSession: true } }));

console.log("\n=== Fork B : une autre piste, depuis la même base ===");
await show(query({ prompt: "Propose une stratégie de tests d'intégration, en cinq lignes.", options: { ...base, resume: sessionId, forkSession: true } }));

console.log("\n=== Reprise de la session d'origine ===");
await show(query({ prompt: "Quelles stratégies de test ont été proposées jusqu'ici dans cette conversation ?", options: { ...base, resume: sessionId } }));
