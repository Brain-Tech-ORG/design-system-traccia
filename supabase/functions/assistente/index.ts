// L'assistente come Edge Function di Supabase. La logica sta in risposta.mjs.
//
// Segreti (Edge Functions > Secrets, mai nel repository):
//   OPENAI_API_KEY        la chiave: l'unico necessario
//   ASSISTENTE_MODELLO    un altro modello OpenAI
//   ASSISTENTE_ORIGINI    da dove si puo' chiamare, separate da virgole
//   ASSISTENTE_SITO       il sito da cui leggere le conoscenze
import OpenAI from "npm:openai@7.82.1";
import { crea, sapere } from "./risposta.mjs";

// Copiando la chiave da una pagina entrano a capo e caratteri invisibili, e la
// richiesta non parte nemmeno. Nel registro va il difetto, mai la chiave.
const chiave = (Deno.env.get("OPENAI_API_KEY") ?? "").replace(/[\s\u200b-\u200f\u2060\ufeff]/g, "");
const valida = /^sk-[\w-]{20,}$/.test(chiave);
if (chiave && !valida) console.error(`assistente: OPENAI_API_KEY non ha la forma di una chiave (${chiave.length} caratteri): va inserita di nuovo`);
const sito = Deno.env.get("ASSISTENTE_SITO") ?? "https://brain-tech-org.github.io/design-system-traccia/";

Deno.serve(crea({
  client: valida ? new OpenAI({ apiKey: chiave, maxRetries: 1, timeout: 60_000 }) : null,
  modello: Deno.env.get("ASSISTENTE_MODELLO") ?? "gpt-6.1-terra",
  origini: (Deno.env.get("ASSISTENTE_ORIGINI") ?? "https://brain-tech-org.github.io").split(",").map((o) => o.trim()),
  sa: sapere(async () => {
    const r = await fetch(new URL("sito/dati/assistente.json", sito), { signal: AbortSignal.timeout(10_000) });
    if (!r.ok) throw new Error(`conoscenze: ${r.status}`);
    return r.json();
  }),
}));
