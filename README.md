# La mia AI — versione Vercel con accesso Google obbligatorio

Chat personale in italiano, simile a Muse, che usa Google Gemini
(gemini-2.5-flash, con fallback automatico a gemini-2.5-flash-lite).

**Come funziona, in breve:** quando si apre l'app bisogna accedere
con il proprio account Google, altrimenti la chat resta bloccata e
non viene inviato nessun messaggio. Dopo l'accesso con Google la
chat si sblocca. Non bisogna inserire nessuna chiave API nel browser:
la chiave Gemini è salvata solo come variabile d'ambiente su Vercel,
il browser chiama solo `/api/chat` sul sito Vercel e il server
verifica il token Google prima di chiamare Gemini.

## File in questa cartella

- `index.html` — l'app: grafica, cronologia, suggerimenti, nuova chat
  e accesso con Google (Google Identity Services). Non contiene
  nessuna chiave API, nessun Client ID e nessun segreto. Il token
  ID Google resta solo in memoria in questa scheda del browser, non
  viene mai salvato e non viene mai mostrato in chiaro. Chiama solo
  `/api/chat` e `/api/config` sul tuo sito Vercel.
- `api/chat.js` — funzione serverless Vercel (Node). Prima verifica
  l'idToken Google con Google (`tokeninfo`): controlla che `aud`
  sia il `GOOGLE_CLIENT_ID` configurato su Vercel, che il token
  non sia scaduto e che ci sia un'email. Se manca, è invalido o
  scaduto risponde 401 in italiano, senza chiamare Gemini. Se è
  valido, chiama Gemini con `GEMINI_API_KEY` da `process.env` e
  risponde solo con il testo, in JSON `{ text }`.
- `api/config.js` — funzione serverless Vercel (Node). Restituisce
  solo il `GOOGLE_CLIENT_ID` pubblico letto da `process.env`, per
  inizializzare il pulsante "Accedi con Google" nel browser. Non
  restituisce mai `GEMINI_API_KEY` o altri segreti.
- `vercel.json` — configurazione minima per il deploy su Vercel.

## Cosa serve prima di iniziare

1. **Una nuova chiave Gemini** da Google AI Studio:
   https://aistudio.google.com/apikey
   - Clicca **Create API key** e copiala.
   - **Rigenerane una nuova**: la chiave vecchia è stata incollata
     in chat in passato, quindi non va più usata. Quella nuova
     **non va mai incollata in chat, nel codice o nel repo GitHub**.
2. **Un OAuth Client ID Google** per il login, creato in Google
   Cloud Console (vedi passo 1 sotto).

## Passo 1 — Crea l'OAuth Client ID in Google Cloud Console

1. Vai su https://console.cloud.google.com/apis/credentials
   e accedi con lo stesso account Google che usi per Gemini.
2. Se non hai ancora un progetto, creane uno (per esempio
   "La mia AI") e selezionalo.
3. Clicca **Create Credentials → OAuth client ID**.
   - Se ti chiede di configurare la schermata di consenso OAuth,
     falla prima: tipo di utente **External**, nome app
     "La mia AI", email di supporto la tua, poi salva.
   - **Application type: Web application**
   - Nome: per esempio "La mia AI - Web"
   - **Authorized JavaScript origins** — aggiungi il dominio
     Vercel del sito. Se non conosci ancora l'indirizzo esatto,
     metti per ora quello che userai, per esempio:
     ```
     https://ai-personale-vercel.vercel.app
     ```
     Dopo il primo deploy su Vercel, torna qui e aggiungi
     l'indirizzo reale del sito (quello `.vercel.app` che ti
     dà Vercel), se è diverso. Senza l'origine giusta il
     pulsante "Accedi con Google" non funziona.
   - **Authorized redirect URIs: non serve aggiungerne** per
     Google Identity Services con il pulsante in questa app.
4. Clicca **Create** e copia il **Client ID** che ti mostra
   (inizia con numeri e finisce con
   `.apps.googleusercontent.com`). Quello è pubblico, ma **non
   scriverlo mai nel codice o nel repo**: va solo su Vercel,
   nel passo 3, come variabile `GOOGLE_CLIENT_ID`.
   - Il **Client secret** che vedi accanto **non serve** per
     questa app e non va mai usato nel browser: non copiarlo
     da nessuna parte.

## Passo 2 — Metti questi file su GitHub, in un repo NUOVO

**Non sovrascrivere il repo `xmiki89/Ai-personale` di GitHub Pages:**
quella versione è diversa e se sostituisci il suo `index.html` con
questo, il sito GitHub Pages smette di funzionare, perché questa
versione chiama `/api/chat` e `/api/config`, che su GitHub Pages
non esistono.

Crea invece un **nuovo repo pubblico** (per esempio
`Ai-personale-vercel`) e carica questi file:

- `index.html` (in radice)
- `api/chat.js` (crea la cartella `api/` nel repo, se non c'è)
- `api/config.js` (nella stessa cartella `api/`)
- `vercel.json`

> ⚠️ **Mai** scrivere `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID` (o i
> loro valori) in nessun file del repo. Vanno solo su Vercel,
> nel passo 3.

## Passo 3 — Importa il repo in Vercel e imposta le variabili

1. Vai su https://vercel.com e accedi con GitHub (account `xmiki89`).
2. Clicca **Add New… → Project**.
3. Cerca e scegli il **nuovo repo**, clicca **Import**.
4. **Non premere ancora Deploy.** Prima imposta le variabili:
   - In **Environment Variables** aggiungi:
     - Nome: `GOOGLE_CLIENT_ID`
       Valore: il Client ID copiato al passo 1
     - Nome: `GEMINI_API_KEY`
       Valore: la nuova chiave Gemini appena creata
   - Lascia gli Environment su **Production** (va bene così).
5. Clicca **Deploy** e aspetta che finisca.

Vercel ti darà un indirizzo tipo:

```
https://ai-personale-vercel.vercel.app
```

6. **Controlla l'origine:** se l'indirizzo reale è diverso da
   quello messo al passo 1, torna in Google Cloud Console →
   Credentials → il tuo OAuth Client ID e aggiungilo in
   **Authorized JavaScript origins**, poi fai **Redeploy** su
   Vercel (Deployments → ⋯ → Redeploy) se hai cambiato qualcosa.

## Passo 4 — Prova l'app

1. Apri l'indirizzo `.vercel.app`.
2. L'app si apre **bloccata**: vedi solo il messaggio e il
   pulsante **Accedi con Google**. Casella di scrittura e
   suggerimenti sono disattivati.
3. Premi **Accedi con Google**, scegli il tuo account Google
   e conferma.
4. In alto vedi nome/email del tuo account Google e il pulsante
   **Esci**. La chat si sblocca: scrivi un messaggio e ricevi
   la risposta.
5. Con **Esci** (o chiudendo/ricaricando la pagina) l'app si
   riblocca e bisogna accedere di nuovo.

## Se qualcosa non va

- **Non compare il pulsante Accedi con Google / "Login Google
  non configurato"** — manca `GOOGLE_CLIENT_ID` su Vercel.
  Aggiungilo e fai **Redeploy**: le variabili nuove valgono
  solo dopo un nuovo deploy.
- **Il pulsante Google dà errore di origine / "The given origin
  is not allowed"** — il dominio Vercel non è in **Authorized
  JavaScript origins** nel Client ID. Aggiungi l'indirizzo
  esatto `.vercel.app` in Google Cloud Console, poi riprova.
- **"Devi accedere con Google" / errore 401 dopo l'accesso** —
  il token Google è scaduto o non è valido per questa app.
  Esci e accedi di nuovo con Google. Se succede sempre,
  controlla che `GOOGLE_CLIENT_ID` su Vercel sia uguale a
  quello del Client ID in Google Cloud Console.
- **"Il server non è configurato: manca GEMINI_API_KEY"** —
  manca la variabile d'ambiente su Vercel. Aggiungila e fai
  **Redeploy**.
- **"Limite gratuito raggiunto" / errore 429** — hai raggiunto
  il limite giornaliero gratuito di Gemini. Aspetta e riprova
  più tardi.
- **"La chiave Gemini non è stata accettata"** — la chiave è
  scaduta o revocata. Creane una nuova su Google AI Studio e
  aggiorna `GEMINI_API_KEY` su Vercel, poi Redeploy.
- **La pagina Vercel dà 404** — controlla che `index.html` sia
  nella radice del repo e che il deploy sia finito.

## Sicurezza — leggi prima di condividere il link

- La chiave Gemini **non è** nel codice e **non è** nel repo:
  sta solo su Vercel. Non metterla mai in `index.html`, in
  `api/chat.js`, in `api/config.js` o in un file `.env` caricato
  su GitHub.
- Il `GOOGLE_CLIENT_ID` **non è** nel codice: sta solo su Vercel
  e viene letto dal server tramite `/api/config`. Non scriverlo
  in nessun file del repo.
- Il token ID Google resta **solo in memoria** nella scheda del
  browser e non viene mai salvato né mostrato. Il server lo
  verifica con Google a ogni messaggio.
- **Chiunque ha un account Google e il link può accedere e usare
  la quota gratuita di Gemini di Ferdik.** Questa versione non
  limita gli accessi a un solo account: il login serve a far
  accedere solo persone con un account Google, non a scegliere
  chi può entrare. Se in futuro vuoi limitare l'uso solo al tuo
  account, bisognerà aggiungere un controllo sull'email
  autorizzata in `api/chat.js`.
- Se rigeneri la chiave Gemini, aggiorna `GEMINI_API_KEY` su
  Vercel e fai Redeploy.
