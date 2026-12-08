# La mia AI — versione Vercel aperta (senza chiave nel browser)

Chat personale in italiano, simile a Muse, che usa Google Gemini
(gemini-2.5-flash, con fallback automatico a gemini-2.5-flash-lite).

**Come funziona, in breve:** chiunque ha il link può usare subito la
chat, senza inserire nessuna chiave API e senza nessun codice di
sblocco. La chiave Gemini è salvata solo come variabile d'ambiente
su Vercel: il browser chiama solo `/api/chat` sul sito Vercel e il
server chiama Gemini con la chiave nascosta.

## File in questa cartella

- `index.html` — l'app: grafica, cronologia, suggerimenti, nuova chat.
  Non contiene nessuna chiave API e non chiede nessuna chiave o
  codice all'utente. Chiama solo `/api/chat` sul tuo sito Vercel.
- `api/chat.js` — funzione serverless Vercel (Node). Legge solo
  `GEMINI_API_KEY` dalle variabili d'ambiente e chiama Gemini.
  Risponde solo con il testo, in JSON `{ text }`.
- `vercel.json` — configurazione minima per il deploy su Vercel.

## Cosa serve prima di iniziare

Una **nuova chiave Gemini** da Google AI Studio:
https://aistudio.google.com/apikey

- Clicca **Create API key** e copiala.
- **Rigenerane una nuova**: la chiave vecchia è stata incollata in
  chat in passato, quindi non va più usata. Quella nuova **non va
  mai incollata in chat, nel codice o nel repo GitHub**.

## Passo 1 — Metti questi file su GitHub, in un repo NUOVO

**Non sovrascrivere il repo `xmiki89/Ai-personale` di GitHub Pages:**
quella versione è diversa e se sostituisci il suo `index.html` con
questo, il sito GitHub Pages smette di funzionare, perché questa
versione chiama `/api/chat`, che su GitHub Pages non esiste.

Crea invece un **nuovo repo pubblico** (per esempio
`Ai-personale-vercel`) e carica questi file:

- `index.html` (in radice)
- `api/chat.js` (crea la cartella `api/` nel repo, se non c'è)
- `vercel.json`

> ⚠️ **Mai** scrivere `GEMINI_API_KEY` (o il suo valore) in nessun
> file del repo. Va solo su Vercel, nel passo 2.

## Passo 2 — Importa il repo in Vercel

1. Vai su https://vercel.com e accedi con GitHub (account `xmiki89`).
2. Clicca **Add New… → Project**.
3. Cerca e scegli il **nuovo repo**, clicca **Import**.
4. **Non premere ancora Deploy.** Prima imposta la variabile:
   - In **Environment Variables** aggiungi:
     - Nome: `GEMINI_API_KEY`
       Valore: la nuova chiave Gemini appena creata
   - Lascia gli Environment su **Production** (va bene così).
   - **Solo** questa variabile: non serve nessun'altra variabile.
5. Clicca **Deploy** e aspetta che finisca.

Vercel ti darà un indirizzo tipo:

```
https://ai-personale-vercel.vercel.app
```

## Passo 3 — Prova l'app

1. Apri l'indirizzo `.vercel.app`.
2. L'app si apre **pronta a chattare**: casella di scrittura e
   suggerimenti attivi, senza chiedere chiave o codice.
3. Scrivi un messaggio e ricevi la risposta.
4. Chiunque ha il link può fare la stessa cosa, subito, senza
   inserire nulla.

## Se qualcosa non va

- **"Il server non è configurato: manca GEMINI_API_KEY"** — manca
  la variabile d'ambiente su Vercel. Aggiungila e fai **Redeploy**
  (Vercel → Deployments → ⋯ → Redeploy): le variabili nuove valgono
  solo dopo un nuovo deploy.
- **"Limite gratuito raggiunto" / errore 429** — hai raggiunto il
  limite giornaliero gratuito di Gemini. Aspetta e riprova più tardi.
- **"La chiave Gemini non è stata accettata"** — la chiave è scaduta
  o revocata. Creane una nuova su Google AI Studio e aggiorna
  `GEMINI_API_KEY` su Vercel, poi Redeploy.
- **La pagina Vercel dà 404** — controlla che `index.html` sia nella
  radice del repo e che il deploy sia finito.

## Sicurezza — leggi prima di condividere il link

- La chiave Gemini **non è** nel codice e **non è** nel repo: sta
  solo su Vercel. Non metterla mai in `index.html`, in `api/chat.js`
  o in un file `.env` caricato su GitHub.
- **Chiunque ha il link usa la quota gratuita di Gemini di Ferdik.**
  Questa è la versione aperta, scelta da Ferdik: non c'è blocco,
  non c'è codice, non c'è login. Se non vuoi più che qualcuno la
  usi, devi togliere il link / rendere privato il deploy, oppure
  rigenerare la chiave Gemini e aggiornare `GEMINI_API_KEY` su
  Vercel (poi Redeploy).
- Se rigeneri la chiave Gemini, aggiorna `GEMINI_API_KEY` su Vercel
  e fai Redeploy. La versione vecchia su GitHub Pages, con il blocco
  tramite impronta del token, non c'entra più con questa versione.
