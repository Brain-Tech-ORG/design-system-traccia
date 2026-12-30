// L'assistente come Edge Function di Supabase. La logica sta in risposta.mjs.
//
// Segreti (Edge Functions > Secrets, mai nel repository):
//   ANTHROPIC_API_KEY     la chiave
//   ASSISTENTE_MODELLO    l'identificativo del modello
//   ASSISTENTE_ORIGINI    da dove si puo' chiamare, separate da virgole;
//                         senza, solo il sito su GitHub Pages
import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";
import { crea } from "./risposta.mjs";

const chiave = Deno.env.get("ANTHROPIC_API_KEY");

Deno.serve(crea({
  client: chiave ? new Anthropic({ apiKey: chiave, maxRetries: 1, timeout: 60_000 }) : null,
  modello: Deno.env.get("ASSISTENTE_MODELLO"),
  origini: (Deno.env.get("ASSISTENTE_ORIGINI") ?? "https://brain-tech-org.github.io").split(",").map((o) => o.trim()),
}));
