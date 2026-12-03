/**
 * Exercice 3 du guide Architect : pipeline d'extraction de données structurées.
 * Domaines 4 (prompts et sorties structurées) et 5 (contexte et fiabilité).
 *
 *   npm run ex3
 *
 * Écart avec le guide d'examen : le guide impose l'outil par tool_choice ("any" ou outil nommé).
 * Les modèles récents refusent ces deux valeurs (erreur 400) ; ici l'outil est en strict: true,
 * tool_choice reste "auto" et la consigne demande l'appel. À l'examen, répondez selon le guide.
 *
 * À faire :
 *   1. Lancer. Le numéro de TVA est absent du document 2 : vaut-il null, ou une valeur inventée ?
 *   2. Rendre vat_number non nullable et relancer.
 *   3. Le document 3 a un total faux : suivre la boucle validation, réessai avec l'erreur.
 *   4. Ajouter deux exemples few-shot pour un format de document différent (tableau, texte narratif).
 *   5. Écrire le traitement par lots (TODO en bas) : 50 % moins cher, jusqu'à 24 h, résultats reliés par custom_id.
 *   6. Ajouter un score de confiance par champ et router vers une revue humaine sous un seuil.
 */
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const MODEL = process.env.MODEL ?? "claude-opus-5-5";

const docs = [
  "Facture F-201, Durand SARL, TVA FR12345678901. Licence annuelle : 400 €. Total : 400 €.",
  "Facture F-202 de la société Martin. Prestation de conseil : 1 200 €. Total : 1 200 €.",
  "Facture F-203, Petit SAS, TVA FR98765432109. 3 licences à 40 €. Support : 30 €. Total indiqué : 160 €.",
];

const recordInvoice: Anthropic.Tool = {
  name: "record_invoice",
  description: "Enregistre les champs extraits d'une facture.",
  strict: true,
  input_schema: {
    type: "object",
    properties: {
      invoice_id: { type: "string" },
      vendor: { type: "string" },
      // Nullable : un champ requis non nullable pousse le modèle à inventer quand l'information manque.
      vat_number: { anyOf: [{ type: "string" }, { type: "null" }] },
      lines: {
        type: "array",
        items: {
          type: "object",
          properties: { label: { type: "string" }, amount: { type: "number" } },
          required: ["label", "amount"],
          additionalProperties: false,
        },
      },
      stated_total: { type: "number" },
      calculated_total: { type: "number" },
      conflict_detected: { type: "boolean" },
    },
    required: ["invoice_id", "vendor", "vat_number", "lines", "stated_total", "calculated_total", "conflict_detected"],
    additionalProperties: false,
  },
};

type Invoice = { lines: { amount: number }[]; calculated_total: number; conflict_detected: boolean; [k: string]: unknown };

async function extract(doc: string, feedback = ""): Promise<Invoice> {
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    tools: [recordInvoice],
    system: "Tu extrais des factures. Appelle toujours record_invoice. Une information absente du document vaut null.",
    messages: [{ role: "user", content: `<document>${doc}</document>${feedback}` }],
  });
  const call = msg.content.find((b) => b.type === "tool_use");
  if (!call) throw new Error(`Aucun appel d'outil (stop_reason ${msg.stop_reason})`);
  return call.input as Invoice;
}

for (const doc of docs) {
  let data = await extract(doc);
  // Validation sémantique : le schéma garantit la forme, pas l'arithmétique.
  const sum = data.lines.reduce((a, l) => a + l.amount, 0);
  if (sum !== data.calculated_total) {
    console.log("  validation en échec, réessai avec l'erreur");
    data = await extract(
      doc,
      `\n\nExtraction précédente : ${JSON.stringify(data)}\nErreur de validation : la somme des lignes vaut ${sum}, calculated_total vaut ${data.calculated_total}. Corrige.`
    );
  }
  console.log(JSON.stringify(data));
}

// TODO (étape 5) : client.messages.batches.create({ requests: docs.map((doc, i) => ({ custom_id: `doc-${i}`, params: {...} })) }),
// attendre processing_status === "ended", lire les résultats, ne resoumettre que les custom_id en échec.
