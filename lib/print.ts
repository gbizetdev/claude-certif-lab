import type { SDKMessage } from "@anthropic-ai/claude-agent-sdk";

/** Affiche le déroulé d'une session : texte, appels d'outils, résultat final. Renvoie l'identifiant de session. */
export async function show(stream: AsyncIterable<SDKMessage>): Promise<string | undefined> {
  let sessionId: string | undefined;
  for await (const m of stream) {
    if (m.type === "assistant") {
      // parent_tool_use_id non nul : le message vient d'un subagent.
      const who = m.parent_tool_use_id ? "  [subagent] " : "";
      for (const block of m.message.content) {
        if (block.type === "text") console.log(who + block.text);
        if (block.type === "tool_use") console.log(`${who}-> ${block.name} ${JSON.stringify(block.input)}`);
      }
    }
    if (m.type === "result") {
      sessionId = m.session_id;
      console.log(`\n[${m.subtype}] ${m.num_turns} tours, ${m.total_cost_usd.toFixed(4)} $, session ${m.session_id}`);
    }
  }
  return sessionId;
}
