// Funzione serverless Vercel per "La mia AI" di Ferdik.
//
// GET /api/config
// Restituisce SOLO il GOOGLE_CLIENT_ID pubblico, letto da
// process.env, perché il browser ne ha bisogno per inizializzare
// Google Identity Services (pulsante "Accedi con Google").
//
// Non restituisce MAI GEMINI_API_KEY, nessun token, nessun segreto
// e nessuna altra variabile d'ambiente. Se GOOGLE_CLIENT_ID non è
// configurato su Vercel, restituisce { clientId: "" } e il browser
// mostra che il login Google non è configurato.

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Usa GET." });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID || "";

  // Solo il Client ID pubblico. Nient'altro.
  return res.status(200).json({ clientId });
}
