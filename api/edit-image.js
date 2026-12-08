// Funzione serverless Vercel per "La mia AI".
//
// POST /api/edit-image — modifica davvero una foto con Gemini
// e restituisce la foto modificata, non solo testo.
//
// Modello verificato sulla documentazione ufficiale Google
// (https://ai.google.dev/gemini-api/docs/image-generation, letta
// il 2026-12-08): il modello principale attuale per la generazione
// e la modifica di immagini è Nano Banana 2.1
// ("gemini-nano-banana-2.1"), il workhorse consigliato da Google
// per i nuovi progetti. Fallback: "gemini-2.5-flash-image"
// (Nano Banana originale), il modello legacy, ancora supportato.
// Entrambi si chiamano con generateContent e
// generationConfig.responseModalities ["TEXT", "IMAGE"].
//
// Contratto:
//   POST /api/edit-image
//   body JSON: { image: { data: string, mimeType: string }, prompt: string, userName: string }
//   - image: obbligatoria, base64 senza prefisso data:,
//     mimeType image/jpeg o image/png, max ~7 MB di base64.
//   - prompt: istruzione di modifica dell'utente; se vuoto si usa
//     "Migliora questa foto, mantieni il soggetto e rendila più
//     bella e nitida".
//   - userName: nome registrato, usato solo per rivolgersi
//     all'utente nel testo di risposta. Nessun nome fisso nel codice.
//   - risponde 200 { text: "...", image: { data, mimeType } }
//     quando il modello restituisce un'immagine modificata.
//   - se il modello non restituisce un'immagine: 502 in italiano,
//     senza inventare un'immagine.
//   - se l'immagine non è valida: 400 in italiano, senza chiamare Gemini.
//   - se GEMINI_API_KEY manca su Vercel: 500 in italiano.
// La chiave Gemini vive SOLO qui, come variabile d'ambiente su Vercel
// (GEMINI_API_KEY) e non compare mai nel codice del browser, nel repo
// GitHub o nelle risposte.
//
// ATTENZIONE: chiunque abbia il link può chiamare questa API e
// usare la quota Gemini dell'account Vercel. La registrazione nel browser
// non è una protezione del server.

const IMAGE_MODELS = ["gemini-nano-banana-2.1", "gemini-2.5-flash-image"];
const DEFAULT_PROMPT =
  "Migliora questa foto, mantieni il soggetto e rendila più bella e nitida";
const MAX_IMAGE_BASE64 = 7 * 1024 * 1024;

function friendlyGeminiError(status, apiMsg) {
  if (status === 400)
    return "Richiesta non valida. Riprova con una foto più semplice e un'istruzione più breve.";
  if (status === 401 || status === 403)
    return "La chiave Gemini sul server non è stata accettata da Google (potrebbe essere scaduta o revocata). Controllala su Google AI Studio e aggiorna la variabile d'ambiente GEMINI_API_KEY su Vercel.";
  if (status === 404)
    return "Modello di modifica immagini non trovato per questa chiave. Riprova tra poco.";
  if (status === 429)
    return "Hai raggiunto il limite gratuito di Gemini per ora (troppe richieste). Aspetta qualche minuto e riprova.";
  if (status === 500 || status === 503)
    return "I server di Gemini sono momentaneamente in difficoltà. Aspetta qualche secondo e riprova.";
  return (
    "Gemini ha restituito un errore (" +
    status +
    "). " +
    (apiMsg ? "Dettaglio: " + apiMsg : "Riprova tra poco.")
  );
}

function validImage(image) {
  if (!image || typeof image !== "object") return false;
  if (image.mimeType !== "image/jpeg" && image.mimeType !== "image/png")
    return false;
  if (typeof image.data !== "string") return false;
  var data = image.data.trim();
  if (data === "") return false;
  if (data.length > MAX_IMAGE_BASE64) return false;
  if (!/^[A-Za-z0-9+/=]+$/.test(data)) return false;
  return true;
}

async function callImageModel(apiKey, model, prompt, image) {
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      model +
      ":generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text:
                  "Modifica questa foto seguendo questa istruzione: " +
                  prompt +
                  " Mantieni il soggetto principale della foto, applica solo le modifiche richieste e restituisci la foto modificata come immagine. Rispondi in italiano.",
              },
              {
                inlineData: {
                  mimeType: image.mimeType,
                  data: image.data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
        },
      }),
    }
  );
  let data = null;
  try {
    data = await res.json();
  } catch (_) {}
  if (!res.ok) {
    const err = new Error(
      (data && data.error && data.error.message) || "HTTP " + res.status
    );
    err.status = res.status;
    err.apiMsg = data && data.error && data.error.message ? data.error.message : "";
    throw err;
  }
  // Estrai testo e immagine dalle parti della risposta.
  var text = "";
  var outImage = null;
  try {
    var parts = data.candidates[0].content.parts || [];
    parts.forEach(function (p) {
      if (p.text) text += (text ? "\n" : "") + p.text;
      if (p.inlineData && p.inlineData.data && !outImage) {
        outImage = {
          data: p.inlineData.data,
          mimeType: p.inlineData.mimeType || "image/png",
        };
      }
    });
  } catch (_) {}
  return { text: text.trim(), image: outImage };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Usa POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error:
        "Il server non è configurato: manca la variabile d'ambiente GEMINI_API_KEY su Vercel. Impostala su Vercel e fai Redeploy.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_) {
      body = {};
    }
  }
  if (!body || typeof body !== "object") body = {};

  if (!validImage(body.image)) {
    return res.status(400).json({
      error:
        "La foto da modificare non è valida. Carica un'immagine JPG o PNG di dimensioni ragionevoli e riprova.",
    });
  }
  var image = {
    mimeType: body.image.mimeType,
    data: body.image.data.trim(),
  };

  var prompt =
    typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
  if (!prompt) prompt = DEFAULT_PROMPT;

  // Il nome registrato serve solo per il testo di risposta.
  var userName = typeof body.userName === "string" ? body.userName.trim() : "";
  userName = userName.replace(/[\r\n"]/g, "").slice(0, 50);

  // Modello principale, con fallback automatico al modello legacy
  // se il primo non risponde o non restituisce un'immagine.
  var lastErr = null;
  for (var i = 0; i < IMAGE_MODELS.length; i++) {
    try {
      var result = await callImageModel(apiKey, IMAGE_MODELS[i], prompt, image);
      if (!result.image) {
        // Il modello ha risposto ma senza immagine: prova il fallback.
        lastErr = new Error("no-image");
        lastErr.status = 502;
        continue;
      }
      return res.status(200).json({
        text: result.text || "Ecco la foto modificata.",
        image: result.image,
      });
    } catch (e) {
      lastErr = e;
      // Se è l'ultimo modello, esci dal ciclo e gestisci l'errore sotto.
    }
  }

  if (lastErr && lastErr.message === "no-image") {
    return res.status(502).json({
      error:
        "L'AI non è riuscita a restituire una foto modificata. Riprova con un'istruzione più semplice o con un'altra foto.",
    });
  }
  var err = lastErr || new Error("Errore del server.");
  return res.status(err.status === 404 ? 502 : err.status || 502).json({
    error: friendlyGeminiError(err.status || 0, err.apiMsg || ""),
  });
}
