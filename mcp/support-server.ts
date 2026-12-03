/**
 * Serveur MCP minimal (stdio), déclaré dans .mcp.json : Claude Code le lance au démarrage.
 * Il expose un outil et une resource, et renvoie des erreurs structurées.
 *
 * À faire (domaine 2) :
 *   - Lancer « claude » dans ce dépôt, puis /mcp : le serveur et son outil apparaissent.
 *   - Ajouter un outil au nom et à la description proches de lookup_order, constater le mauvais routage, corriger.
 *   - Le tester seul : npx @modelcontextprotocol/inspector npm run mcp
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const orders: Record<string, { status: string; total: number }> = {
  "A-1": { status: "livrée", total: 59.9 },
  "A-2": { status: "en préparation", total: 120 },
};

const server = new McpServer({ name: "support", version: "1.0.0" });

server.registerTool(
  "lookup_order",
  {
    description:
      "Retrouve une commande par son identifiant (format A-<nombre>, ex. A-1). Renvoie statut et montant. " +
      "Une commande inconnue est un résultat vide valide, pas une erreur.",
    inputSchema: { order_id: z.string().describe("Identifiant de commande, ex. A-1") },
  },
  async ({ order_id }) => {
    if (!/^A-\d+$/.test(order_id)) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify({ errorCategory: "validation", isRetryable: false, message: "Format attendu : A-<nombre>." }) }],
      };
    }
    return { content: [{ type: "text", text: JSON.stringify(orders[order_id] ?? { found: false }) }] };
  }
);

// Une resource : un catalogue lisible sans appel d'outil exploratoire.
server.registerResource("orders-catalog", "support://orders", { description: "Liste des identifiants de commande connus." }, async (uri) => ({
  contents: [{ uri: uri.href, text: Object.keys(orders).join("\n") }],
}));

// Jeton lu depuis l'environnement, injecté par .mcp.json : jamais écrit dans le dépôt.
if (!process.env.SUPPORT_API_TOKEN) console.error("SUPPORT_API_TOKEN absent (sans effet sur cet exemple).");

await server.connect(new StdioServerTransport());
