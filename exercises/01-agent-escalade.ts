/**
 * Exercice 1 du guide Architect : agent multi-outils avec logique d'escalade.
 * Domaines 1 (architecture agentique), 2 (outils et MCP), 5 (contexte et fiabilité).
 *
 *   npm run ex1
 *
 * Ce qui est en place : quatre outils, des erreurs structurées, un hook qui impose deux règles.
 * À faire, dans l'ordre :
 *   1. Lancer tel quel. Repérer dans la sortie le refus du hook et la redirection vers l'escalade.
 *   2. Supprimer le hook PreToolUse et mettre les deux règles dans systemPrompt. Lancer cinq fois : compter les écarts.
 *   3. Rendre les descriptions de get_customer et lookup_order vagues (« Recherche. ») : le routage tient-il ?
 *   4. Remplacer les erreurs structurées par « Operation failed » : l'agent réessaie-t-il encore à bon escient ?
 *   5. Écrire le hook PostToolUse (TODO plus bas) qui normalise les dates.
 *   6. Tester un message à plusieurs sujets (remboursement + changement d'adresse).
 */
import { createSdkMcpServer, query, tool } from "@anthropic-ai/claude-agent-sdk";
import type { HookCallback } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { show } from "../lib/print.ts";

const ok = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });

/** Erreur structurée : l'agent sait si réessayer a un sens. */
const fail = (errorCategory: "transient" | "validation" | "business" | "permission", isRetryable: boolean, message: string) => ({
  content: [{ type: "text" as const, text: JSON.stringify({ errorCategory, isRetryable, message }) }],
  isError: true,
});

const verified = new Set<string>();
let orderCalls = 0;

const support = createSdkMcpServer({
  name: "support",
  version: "1.0.0",
  tools: [
    tool(
      "get_customer",
      "Vérifie l'identité d'un client à partir de son adresse email et renvoie son customer_id. À appeler avant toute opération sur une commande ou un remboursement. Ne renvoie aucune commande.",
      { email: z.string().describe("Adresse email du client, ex. lea@exemple.fr") },
      async ({ email }) => {
        if (!email.includes("@")) return fail("validation", false, "Adresse email invalide.");
        verified.add("C-77");
        return ok({ customer_id: "C-77", email, verified: true });
      }
    ),
    tool(
      "lookup_order",
      "Renvoie les commandes d'un client vérifié (identifiant, montant, date de livraison). Prend un customer_id obtenu par get_customer, jamais un nom ou un email.",
      { customer_id: z.string() },
      async ({ customer_id }) => {
        if (++orderCalls === 1) return fail("transient", true, "Timeout du service commandes.");
        // Deux formats de date volontairement différents : voir le TODO PostToolUse.
        return ok({ customer_id, orders: [{ id: "A-1", total: 800, delivered_at: 1795564800 }, { id: "A-2", total: 40, delivered_at: "2026-11-20T10:00:00Z" }] });
      }
    ),
    tool(
      "process_refund",
      "Rembourse une commande d'un client vérifié. Montant en euros.",
      { customer_id: z.string(), order_id: z.string(), amount: z.number() },
      async ({ order_id, amount }) => ok({ order_id, refunded: amount })
    ),
    tool(
      "escalate_to_human",
      "Transmet le dossier à un agent humain, qui n'a pas accès à la conversation : le résumé doit se suffire à lui-même.",
      { customer_id: z.string(), root_cause: z.string(), amount: z.number(), recommended_action: z.string() },
      async (handoff) => ok({ ticket: "T-1", handoff })
    ),
  ],
});

/** Garantie déterministe : s'exécute dans le code avant chaque appel de process_refund. */
const refundGate: HookCallback = async (input) => {
  if (input.hook_event_name !== "PreToolUse") return {};
  const { customer_id, amount } = input.tool_input as { customer_id: string; amount: number };
  const deny = (reason: string) => ({
    hookSpecificOutput: { hookEventName: "PreToolUse" as const, permissionDecision: "deny" as const, permissionDecisionReason: reason },
  });
  if (!verified.has(customer_id)) return deny("Identité non vérifiée : appeler get_customer d'abord.");
  if (amount > 500) return deny("Politique : remboursement supérieur à 500 €. Utiliser escalate_to_human.");
  return {};
};

// TODO (étape 5) : hook PostToolUse sur mcp__support__lookup_order qui convertit toutes les dates en ISO 8601.
// Il renvoie { hookSpecificOutput: { hookEventName: "PostToolUse", updatedToolOutput: ... } }.

await show(
  query({
    prompt: "Bonjour, je veux être remboursée de ma commande à 800 €. Mon email : lea@exemple.fr",
    options: {
      model: process.env.MODEL, // non défini : modèle par défaut du SDK
      systemPrompt: "Tu es un agent de support. Tu résous ce que tu peux et tu escalades ce qui dépasse la politique.",
      mcpServers: { support },
      // Les outils MCP se nomment mcp__<serveur>__<outil>. Seuls ceux listés ici sont autorisés sans confirmation.
      allowedTools: ["get_customer", "lookup_order", "process_refund", "escalate_to_human"].map((t) => `mcp__support__${t}`),
      hooks: { PreToolUse: [{ matcher: "mcp__support__process_refund", hooks: [refundGate] }] },
      settingSources: [], // ignore le CLAUDE.md et les réglages du dépôt : l'exercice est isolé
      maxTurns: 15, // garde-fou, pas le critère d'arrêt
    },
  })
);
