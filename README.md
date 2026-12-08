# La mia AI — versione Vercel con registrazione semplice

Chat personale in italiano, simile a Muse, che usa Google Gemini
(gemini-2.5-flash, con fallback automatico a gemini-2.5-flash-lite).

**Come funziona, in breve:** quando si apre l'app bisogna
registrarsi (nome e password) o accedere con i dati salvati in
questo browser, altrimenti la chat resta bloccata e non viene
inviato nessun messaggio. Dopo la registrazione o l'accesso la
chat si sblocca e dice "Benvenuto, \<nome\>". Non bisogna inserire
nessuna chiave API nel browser: la chiave Gemini è salvata solo
come variabile d'ambiente su Vercel, il browser chiama solo
`/api/chat` sul sito Vercel.

**Non c'è più nessun login Google:** non serve `GOOGLE_CLIENT_ID`
e non serve Google Cloud Console. Serve solo `GEMINI_API_KEY`
su Vercel (vedi sotto).

## File in questa cartella

- `index.html` — l'app: grafica, cronologia, suggerimenti, nuova
  chat e registrazione/accesso semplice. Non contiene nessuna
  chiave API e nessun segreto. Nome e password sono salvati solo
  in `localStorage` di questo browser (chiave `lamiaai_user`,
  JSON `{name, password}`). La sessione (chi è loggato ora) vive
  solo in memoria in questa scheda: con **Esci** o chiudendo la
  pagina bisogna accedere di nuovo, mentre l'account registrato
  resta salvato in `localStorage` per il prossimo login.
- `api/chat.js` — funzione serverless Vercel (Node). Accetta
  `{ messages, userName, image? }`, chiama Gemini con
  `GEMINI_API_KEY` da `process.env` e risponde solo con il testo,
  in JSON `{ text }`. Non verifica nessun token e non controlla
  nessuna registrazione: la registrazione avviene solo nel browser.
  Se c'è una foto allegata, la passa a Gemini come `inlineData`
  nell'ultimo messaggio utente.
- `vercel.json` — configurazione minima per il deploy su Vercel.
- `api/config.js` — **eliminato**: serviva solo a dare al browser
  il `GOOGLE_CLIENT_ID` per il login Google, che non c'è più.

## Registrazione e accesso — come funziona

1. **Prima volta (nessun account in questo browser):** l'app
   mostra la scheda **Registrati**. Inserisci un nome e una
   password di almeno 4 caratteri e premi **Registrati**: nome
   e password vengono salvati in `localStorage` (chiave
   `lamiaai_user`) e la chat si sblocca subito, con
   "Benvenuto, \<nome\>" e il tuo nome in alto con il pulsante
   **Esci**.
2. **Volte dopo (account già salvato):** l'app mostra la scheda
   **Accedi**, con il nome già pronto. Inserisci la password
   e premi **Accedi**: se nome e password corrispondono a quelli
   salvati, la chat si sblocca e dice "Benvenuto, \<nome\>".
   Se sono sbagliati, compare l'errore "Nome o password
   sbagliati. Riprova."
3. **Esci:** riblocca l'app e cancella la sessione in memoria.
   L'account registrato resta salvato in `localStorage`, quindi
   al prossimo accesso basta fare login.
4. **Registrarsi di nuovo** con un nome diverso sovrascrive
   l'account salvato in questo browser.

## Caricare e modificare una foto

1. Dopo aver fatto login, premi il pulsante rotondo **+** a
   sinistra del campo di scrittura e scegli una foto dal
   dispositivo (`accept="image/*"`).
2. Sopra il campo di scrittura compare l'**anteprima** con il
   nome del file. Puoi modificarla subito, prima di inviarla:
   - **Ruota 90°** — ruota di 90° a ogni click.
   - **Specchia** — ribalta la foto orizzontalmente.
   - **Originale / Bianco e nero / Seppia** — tre filtri
     semplici, uno alla volta.
   - **Reimposta** — toglie rotazione, specchio e filtri.
   - **Rimuovi foto** — toglie l'allegato.
   L'anteprima mostra subito ogni modifica.
3. Scrivi un messaggio insieme alla foto (per esempio "che
   cosa c'è in questa foto?" o "come posso migliorare questa
   foto?") oppure invia solo la foto: in quel caso l'AI riceve
   la domanda "Che cosa c'è in questa foto?".
4. Premi **Invia**: il messaggio in chat mostra la foto
   inviata. Prima dell'invio la foto viene ridimensionata a
   un lato massimo di 1024 px ed esportata in JPEG qualità
   0.85, per non superare i limiti di Gemini/Vercel. Dopo
   l'invio l'allegato si cancella.

**Importante:** Gemini può **descrivere la foto e dare
suggerimenti di modifica**, ma **non restituisce una foto
modificata**: l'AI risponde sempre solo con testo. Le modifiche
con il + (ruota, specchia, filtri) avvengono solo nel browser,
prima dell'invio, e non cambiano il file originale sul
dispositivo.

## Sicurezza — leggi prima di condividere il link

- La registrazione è **semplice e locale, non è un account
  sicuro sul server**: nome e password sono salvati in chiaro
  in `localStorage` di questo browser, quindi non usare una
  password che usi altrove. Chiunque abbia il link può
  registrarsi e usare la quota Gemini del proprietario.
- La chiave Gemini **non è** nel codice e **non è** nel repo:
  sta solo su Vercel. Non metterla mai in `index.html`, in
  `api/chat.js` o in un file `.env` caricato su GitHub.
- Il server non controlla chi chiama `/api/chat`: chiunque
  abbia il link può usare l'app (e la quota Gemini).
- Se rigeneri la chiave Gemini, aggiorna `GEMINI_API_KEY` su
  Vercel e fai Redeploy.

## Cosa serve prima di iniziare

**Solo una nuova chiave Gemini** da Google AI Studio:
https://aistudio.google.com/apikey

- Clicca **Create API key** e copiala.
- **Rigenerane una nuova**: la chiave vecchia è stata incollata
  in chat in passato, quindi non va più usata. Quella nuova
  **non va mai incollata in chat, nel codice o nel repo GitHub**.
- Non serve nessun OAuth Client ID e nessuna configurazione
  su Google Cloud Console.

## Passo 1 — Metti questi file su GitHub

Il repo è già `xmiki89/Ai-personale-vercel` (branch `main`).

**Non sovrascrivere il repo `xmiki89/Ai-personale` di GitHub Pages:**
quella versione è diversa e se sostituisci il suo `index.html` con
questo, il sito GitHub Pages smette di funzionare, perché questa
versione chiama `/api/chat`, che su GitHub Pages non esiste.

Carica/aggiorna in `Ai-personale-vercel`:

- `index.html` (in radice)
- `api/chat.js` (nella cartella `api/`)
- `vercel.json`
- `README.md`
- **Elimina `api/config.js` dal repo**, se c'è: non serve più.

> ⚠️ **Mai** scrivere `GEMINI_API_KEY` (o il suo valore) in
> nessun file del repo. Va solo su Vercel, nel passo 2.

## Passo 2 — Importa il repo in Vercel e imposta la variabile

1. Vai su https://vercel.com e accedi con GitHub (account `xmiki89`).
2. Clicca **Add New… → Project**.
3. Cerca e scegli il repo `Ai-personale-vercel`, clicca **Import**.
   Se il progetto esiste già, vai invece nel progetto e fai un
   nuovo deploy dopo il push su GitHub.
4. **Non premere ancora Deploy.** Prima imposta la variabile:
   - In **Environment Variables** aggiungi:
     - Nome: `GEMINI_API_KEY`
       Valore: la nuova chiave Gemini appena creata
   - Lascia gli Environment su **Production** (va bene così).
   - **Non serve più `GOOGLE_CLIENT_ID`**: se era impostata,
     puoi rimuoverla da Vercel.
5. Clicca **Deploy** e aspetta che finisca.

Vercel ti darà un indirizzo tipo:

```
https://ai-personale-vercel.vercel.app
```

## Passo 3 — Prova l'app

1. Apri l'indirizzo `.vercel.app`.
2. L'app si apre **bloccata**: vedi il modulo di registrazione
   (nome e password). Casella di scrittura e suggerimenti sono
   disattivati.
3. Registrati con un nome e una password (almeno 4 caratteri).
   La chat si sblocca e in alto leggi "Benvenuto, \<nome\>".
4. Scrivi un messaggio e ricevi la risposta.
5. Per una foto: premi **+**, modificala nell'anteprima se vuoi
   (ruota, specchia, filtri), scrivi una domanda oppure invia
   solo la foto. L'AI ti descrive la foto e ti suggerisce come
   modificarla, ma risponde solo con testo.
6. Con **Esci** l'app si riblocca; per rientrare fai login con
   lo stesso nome e la stessa password.

## Se qualcosa non va

- **"Il server non è configurato: manca GEMINI_API_KEY"** —
  manca la variabile d'ambiente su Vercel. Aggiungila e fai
  **Redeploy**.
- **"Nome o password sbagliati"** — stai usando nome o password
  diversi da quelli salvati in questo browser. Controlla le
  maiuscole, oppure registrati di nuovo (sovrascrive l'account
  salvato in questo browser). Se hai cambiato browser o
  dispositivo, l'account non c'è: devi registrarti di nuovo lì.
- **"Limite gratuito raggiunto" / errore 429** — hai raggiunto
  il limite giornaliero gratuito di Gemini. Aspetta e riprova
  più tardi.
- **"La chiave Gemini non è stata accettata"** — la chiave è
  scaduta o revocata. Creane una nuova su Google AI Studio e
  aggiorna `GEMINI_API_KEY` su Vercel, poi Redeploy.
- **"La foto allegata non è valida"** — il file non è un'immagine
  JPG/PNG valida o è troppo grande. Prova con una foto più
  piccola: l'app la ridimensiona comunque a max 1024 px prima
  dell'invio.
- **La pagina Vercel dà 404** — controlla che `index.html` sia
  nella radice del repo e che il deploy sia finito.
- **Vedi ancora il login Google** — stai guardando una vecchia
  versione: fai Redeploy su Vercel dopo il push dei file nuovi
  ed elimina `api/config.js` dal repo.
