// Tutor con Gemini: llamada por turnos, modo profesor y resumen final.
import { FIREBASE, SITE_KEY, LIVE_URL } from "./config.js";
import * as live from "./live.js";
import * as L from "./logic.js";
import { face } from "./art.js";
import { S, allItems, persist, el, btn, show, say, play, unlockVoice, hush, SR, answerBox, speech, reward, confetti, chime } from "./ui.js";

const MODEL = "gemini-3.5-flash-lite";
const VOICE_MODEL = "gemini-3.8-flash-lite-tts";

const SCENES = [
  ["💬 Habla de lo que quieras", "libre", "Cualquier tema, como con una amiga italiana.", "Giulia"],
  ["🎁 Un regalo", "Eres un turista italiano que busca un regalo y no sabe qué comprar.", "Recomienda un regalo y consigue que lo compre.", "Marco"],
  ["👜 Vender un bolso", "Eres una clienta que mira bolsos de piel y duda por el precio.", "Vende el bolso y cobra con tarjeta.", "Sofia"],
  ["📏 Tallas y colores", "Eres un cliente que quiere una camiseta en otra talla y color.", "Encuentra talla y color y di el precio.", "Luca"],
  ["💶 Cobrar en efectivo", "Eres un cliente que paga en efectivo, pide bolsa y revisa el cambio.", "Di el total, da el cambio y despídete.", "Paolo"],
  ["🧭 El camino", "Eres un turista que entra a preguntar cómo llegar al Ponte Vecchio.", "Da indicaciones claras.", "Elena"],
  ["💔 Devolución", "Eres un cliente con prisa que quiere devolver una taza rota.", "Calma al cliente y ofrece una solución.", "Bruno"],
  ["🧑‍💼 Tu primer día", "Eres la jefa de la tienda y explicas las tareas del primer día.", "Entiende las tareas y haz dos preguntas.", "Francesca"],
  ["🎓 Modo profesor", "", "Pregunta cualquier duda en español.", "Conti"],
];
const voiceOf = scene => /Sofia|Elena|Francesca|Giulia|Conti/.test(scene[3]) ? "Kore" : "Puck";
const LEVELS = [["A1", "muy fácil: frases de menos de 8 palabras"], ["A2", "sencillo: una o dos frases"], ["B1", "natural: velocidad y expresiones reales"]];

// Las claves de la respuesta son las mismas en la charla libre y en las escenas.
const REPLY_KEYS = `Devuelve SOLO JSON con estas claves:
"it": tu réplica en italiano.
"es": su traducción al español.
"correccion": en español y con amabilidad, qué dijo mal el usuario y cómo se dice bien; "" si estaba bien. La entrada puede venir de dictado: ignora puntuación y mayúsculas.
"sugerencia": una respuesta en italiano que el usuario podría darte ahora.
"oido": si la entrada es un audio, transcribe literalmente lo que dice el usuario, con sus errores ("" si no se oye nada claro; entonces deja "it" como "Scusi, può ripetere?"). Si es texto, "".
"cumplida": true solo cuando el usuario ya haya logrado su misión.`;
const chatPrompt = (scene, level) => scene[1] === "libre"
  ? `Te llamas ${scene[3]}. Eres una amiga italiana de Florencia y habláis por teléfono de lo que el usuario quiera: su día, viajes, música, comida, deporte, planes o cualquier otra cosa.
El usuario habla español y está aprendiendo italiano. Habla siempre en italiano de nivel ${level[0]} (${level[1]}), con frases cortas. Sigue su tema, cuenta algo tuyo y acaba casi siempre con una pregunta. No le lleves a ningún tema de trabajo si no lo saca. Si pide ayuda en español, ayúdale.
No hay misión: "cumplida" es siempre false.
${REPLY_KEYS}`
  : scene[1]
  ? `Te llamas ${scene[3]}. ${scene[1]} Estás en una tienda de souvenirs del centro de Florencia.
El usuario es un hispanohablante que hace de dependiente y practica italiano. Su misión: ${scene[2]}
Habla siempre en italiano de nivel ${level[0]} (${level[1]}) y mantén viva la conversación. Sal del papel solo en "correccion".
${REPLY_KEYS}`
  : `Eres un profesor de italiano paciente para un hispanohablante que va a trabajar en una tienda de souvenirs en Florencia.
Responde en español, breve y con ejemplos. Devuelve SOLO JSON con las claves "es" (tu explicación en español), "it" (un ejemplo en italiano), "correccion" (""), "sugerencia" (otra pregunta útil, en español), "oido" (si la entrada es un audio, su transcripción literal; si no, ""), "cumplida" (false).`;

// Hablando en directo no hay JSON: se corrige de viva voz.
const livePrompt = (scene, level) => chatPrompt(scene, level).replace(REPLY_KEYS,
  "Responde solo con tu réplica hablada, corta. Si el usuario comete un error, di la forma correcta con naturalidad antes de seguir. Si pide ayuda en español, ayúdale.")
  .replace('"cumplida" es siempre false.', "");

const SUMMARY = `Acaba la conversación. Evalúa SOLO las frases del usuario. Devuelve SOLO JSON:
{"nota": entero de 0 a 10, "resumen": "dos frases en español, animando", "errores": [{"mal": "lo que dijo", "bien": "cómo se dice"}], "palabras": [{"it": "", "es": ""}]}
"errores": como mucho 5. "palabras": hasta 6 palabras o frases útiles que salieron en la conversación.`;

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
let sdk;
// El SDK solo se descarga al usar el tutor: las lecciones siguen sin dependencias.
function connect() {
  sdk ??= Promise.all(["app", "app-check", "ai"].map(n => import(`${SDK}${n}.js`))).then(([core, check, gen]) => {
    const app = core.initializeApp(FIREBASE);
    const guard = check.initializeAppCheck(app, { provider: new check.ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
    return { gen, ai: gen.getAI(app, { backend: new gen.GoogleAIBackend() }), appToken: async () => (await check.getToken(guard)).token };
  }).catch(e => { sdk = null; throw e; });
  return sdk;
}

async function ask(system, history) {
  const { gen, ai } = await connect();
  const model = gen.getGenerativeModel(ai,
    { model: MODEL, systemInstruction: system, generationConfig: { responseMimeType: "application/json" } },
    { timeout: 30000 });
  const raw = (await model.generateContent({ contents: history })).response.text();
  const out = JSON.parse(raw);
  if (!out || typeof out !== "object") throw new Error("Respuesta vacía. Prueba otra vez.");
  return { raw, out };
}

// Voz natural de Gemini para el tutor; si no queda cupo, habla la voz del móvil.
const spoken = new Map();
async function voiced(words, voiceName) {
  const id = voiceName + words;
  if (!spoken.has(id)) {
    const { gen, ai } = await connect();
    const res = await gen.getGenerativeModel(ai, { model: VOICE_MODEL, generationConfig: {
      responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
    } }, { timeout: 20000 }).generateContent(words);
    const data = res.response.inlineDataParts()?.[0]?.inlineData;
    if (!data) throw new Error("sin audio");
    spoken.set(id, `data:${data.mimeType};base64,${data.data}`);
  }
  return spoken.get(id);
}

const explain = e => e instanceof SyntaxError ? "Respuesta ilegible. Prueba otra vez."
  : e.customErrorData?.status === 429 ? "Habéis llegado al tope gratis de hoy. Espera un minuto; si sigue, volved mañana. Las lecciones funcionan igual."
  : e instanceof TypeError || /abort|time.?out|network|failed to fetch|load failed/i.test(e.message) ? "Sin conexión o el tutor tarda demasiado."
  : e.message === "Respuesta vacía. Prueba otra vez." ? e.message
  : `El tutor ha fallado (${e.customErrorData?.status ?? e.code ?? "?"}). Prueba otra vez.`;
const text = v => typeof v === "string" ? v : "";

let level = LEVELS[1];
export function talk() {
  const levels = el("div", { className: "tiles" }, LEVELS.map(l => {
    const b = btn(l[0], () => { level = l; levels.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    b.setAttribute("aria-pressed", l === level);
    return b;
  }));
  show(el("h1", {}, "Tu tutor de IA"), speech("happy", "Elige con quién quieres hablar. Te contestan en voz alta y te corrigen."),
    levels,
    el("div", { className: "cast" }, SCENES.map(s => {
      const b = btn("", () => { call(s, level); if (s[1] === "libre") document.querySelector(".call-btn")?.click(); }, s[1] === "libre" ? "person wide" : "person");
      b.append(face(s[3], 72), el("b", {}, s[0]), el("small", {}, `${s[3]} · ${s[2]}`));
      return b;
    })),
    el("p", { className: "mut" }, "Google puede usar lo que escribas o dictes para mejorar sus modelos: no digas datos personales."));
}

function call(scene, level) {
  const teacher = !scene[1];
  const log = el("div", { role: "log" });
  const status = el("p", { className: "mut", role: "status" });
  const system = chatPrompt(scene, level);
  let history = [], busy = false, turns = 0, alive = true, last = Date.now(), won = false;

  // Si el usuario cambia de pantalla, las respuestas pendientes se descartan.
  const gone = () => !alive || !log.isConnected;

  const mood = el("p", {}, scene[3]);
  const stage = el("div", { className: "stage" }, face(scene[3], 128), mood);
  const state = (name, label) => { stage.className = "stage " + name; mood.textContent = label ? `${scene[3]} ${label}` : scene[3]; };
  const speak = (words, rate) => new Promise(async done => {
    state("thinking", "va a hablar…");
    const end = () => { state(""); done(); };
    const device = () => say(words, rate, end);
    try {
      const url = await voiced(words, voiceOf(scene));
      if (gone()) return done();
      state("talking", "está hablando…");
      play(url, rate, end, device);
    } catch { if (gone()) done(); else device(); }
    setTimeout(done, 30000); // por si el móvil no avisa del final
  });

  async function send(said, audio) {
    if (busy) return;
    busy = true;
    unlockVoice();
    const turn = { role: "user", parts: [audio ? { inlineData: { mimeType: "audio/wav", data: audio } }
      : { text: said ?? "(Empieza tú la conversación.)" }] };
    const mine = said && el("div", { className: "msg me" }, said);
    if (mine) log.append(mine);
    status.textContent = "";
    state("thinking", "está pensando…");
    try {
      // shortcut: solo viajan los últimos turnos; subirlo si el tutor olvida el hilo.
      // Empieza siempre por un turno de usuario.
      const recent = [...history.slice(-20), turn];
      const { raw, out } = await ask(system, recent);
      if (gone()) return;
      if (!text(out.it) && !text(out.es)) throw new Error("Respuesta vacía. Prueba otra vez.");
      said = said ?? (text(out.oido) || undefined);
      if (audio && said) log.append(el("div", { className: "msg me" }, said));
      // En el historial se guarda el texto, no el audio.
      history = [...history.slice(-20), audio ? { role: "user", parts: [{ text: said ?? "(no se ha oído bien)" }] } : turn,
        { role: "model", parts: [{ text: raw }] }];
      if (text(out.correccion)) log.append(el("p", { className: "fix" }, "✏️ " + out.correccion));
      log.append(bubble(out));
      status.textContent = "";
      if (said) {
        turns++;
        const d = L.today(S);
        d.msgs++; d.secs += Math.min(90, Math.round((Date.now() - last) / 1000));
        reward(3);
        if (out.cumplida === true && !won) { won = true; reward(10); confetti(); chime("win"); log.append(el("p", { className: "good-text" }, "🏅 ¡Misión cumplida! +10 XP")); }
      }
      last = Date.now();
      status.scrollIntoView({ block: "nearest" });
      if (teacher && !line) state(""); else await speak(teacher ? `${text(out.es)} ${text(out.it)}` : out.it);
      return true;
    } catch (e) {
      mine?.remove();
      state("");
      status.textContent = explain(e);
      const input = box.querySelector("input");
      if (said && input) input.value = said;
    } finally {
      busy = false;
    }
  }

  function bubble(out) {
    const extra = el("div", { className: "mut" });
    const reveal = t => e => { extra.append(el("p", {}, t)); e.currentTarget.disabled = true; };
    return el("div", { className: "msg" },
      teacher && el("div", {}, text(out.es)),
      el("div", { lang: "it" }, text(out.it)),
      btn("🔊", () => speak(out.it), "", "Escuchar"), btn("🐢", () => speak(out.it, 0.6), "", "Escuchar despacio"),
      !teacher && text(out.es) && btn("Traducir", reveal(out.es)),
      text(out.sugerencia) && btn(teacher ? "Otra pregunta" : "¿Qué digo?", reveal(out.sugerencia)),
      extra);
  }

  async function finish() {
    hangUp();
    if (busy) return;
    if (teacher || !turns) return talk();
    busy = true;
    status.textContent = "Preparando tu resumen…";
    try {
      const { out } = await ask(SUMMARY, [...history.slice(-30), { role: "user", parts: [{ text: "(Fin. Dame el resumen.)" }] }]);
      if (gone()) return;
      alive = false;
      const errors = (Array.isArray(out.errores) ? out.errores : []).filter(e => text(e?.mal) && text(e?.bien)).slice(0, 5);
      const known = new Set(allItems().map(x => L.norm(x[0])));
      const words = (Array.isArray(out.palabras) ? out.palabras : [])
        .filter(w => text(w?.it) && text(w?.es) && !known.has(L.norm(w.it))).slice(0, 6);
      words.forEach(w => { S.mine.push([w.it, w.es]); S.progress[w.it] = { box: 0, due: Date.now(), wrong: 0 }; });
      S.mistakes = [...S.mistakes, ...errors.map(e => ({ mal: e.mal, bien: e.bien }))].slice(-50);
      // Menos de 3 turnos no cuenta como conversación terminada.
      if (turns >= 3) { S.talks++; L.today(S).talks++; reward(15); }
      persist(); confetti();
      const grade = Math.max(0, Math.min(10, Math.round(Number(out.nota) || 0)));
      show(el("div", { className: "stack" }, speech("party", text(out.resumen) || "¡Buen trabajo!"),
        el("p", { className: "big" }, `${grade}/10`),
        errors.length > 0 && el("section", { className: "card" }, el("h2", {}, "A mejorar"),
          errors.map(e => el("p", {}, el("s", {}, e.mal), " → ", el("b", { lang: "it" }, e.bien)))),
        words.length > 0 && el("section", { className: "card" }, el("h2", {}, "Palabras nuevas, ya en tu repaso"),
          words.map(w => el("p", {}, el("b", { lang: "it" }, w.it), " = " + w.es))),
        btn("Otra conversación", () => talk(), "pri")));
    } catch (e) {
      status.textContent = explain(e);
    } finally {
      busy = false;
    }
  }

  // Llamada: micrófono abierto, cada vez que callas te contesta. Sin pulsar nada.
  let line = null, dialing = false;
  const phone = btn("📞 Llamar y hablar seguido", () => line ? hangUp() : dial(), "pri call-btn");
  async function dial() {
    if (dialing || busy) return;
    dialing = true; phone.disabled = true; hush(); unlockVoice();
    // iPhone: el contexto de audio tiene que nacer dentro del toque.
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    try {
      await ctx.resume();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (gone()) { stream.getTracks().forEach(x => x.stop()); ctx.close(); return; }
      if (LIVE_URL && !teacher && await direct(ctx, stream)) return;
      const source = ctx.createMediaStreamSource(stream);
      // shortcut: ScriptProcessor está obsoleto pero va en todos los móviles; pasar a AudioWorklet si lo quitan.
      const node = ctx.createScriptProcessor(4096, 1, 1);
      const call = line = { listening: false, chunks: [], turn: null, start: Date.now(), said: false };
      const listen = () => {
        if (line !== call) return;
        Object.assign(call, { listening: true, chunks: [], turn: { voice: 0, quiet: 0, total: 0 } });
        state("listening", "te escucha…"); status.textContent = "Habla; cuando te calles te contesta.";
      };
      node.onaudioprocess = async e => {
        if (line !== call) return;
        if (gone()) return hangUp();
        if (!call.listening) return;
        const samples = e.inputBuffer.getChannelData(0);
        const level = Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
        call.chunks.push(new Float32Array(samples));
        const done = L.hear(call.turn, level, samples.length / ctx.sampleRate * 1000);
        if (!call.turn.voice) call.chunks = call.chunks.slice(-4); // solo un poco de margen antes de hablar
        if (!done) return;
        call.listening = false;
        const bytes = L.wav(call.chunks, ctx.sampleRate);
        let bin = "";
        for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
        if (await send(undefined, btoa(bin))) listen();
        else hangUp(status.textContent);
      };
      source.connect(node); node.connect(ctx.destination);
      call.close = () => { node.onaudioprocess = null; source.disconnect(); node.disconnect(); stream.getTracks().forEach(x => x.stop()); ctx.close(); };
      phone.textContent = "📵 Colgar";
      if (!history.length && !await send(null)) return hangUp(status.textContent);
      listen();
    } catch (e) {
      ctx.close();
      state("");
      status.textContent = /NotAllowed|Permission/.test(`${e.name} ${e.message}`) ? "Da permiso al micrófono para poder llamar." : "Este móvil no deja usar el micrófono aquí.";
    } finally {
      dialing = false; phone.disabled = false;
    }
  }
  // Voz en directo. Si falla al conectar, sigue la llamada por turnos.
  async function direct(ctx, stream) {
    const call = line = { start: Date.now(), said: false };
    const release = () => { stream.getTracks().forEach(x => x.stop()); ctx.close(); };
    state("thinking", "está descolgando…");
    try {
      const { appToken } = await connect();
      const close = await live.open({ ctx, stream, appToken: await appToken(), voiceName: voiceOf(scene),
        system: livePrompt(scene, level),
        on: {
          state: name => line === call && (gone() ? hangUp() : state(name, name === "talking" ? "está hablando…" : "te escucha…")),
          turn: heardTurn,
          closed: () => line === call && hangUp("Se ha cortado (límite por minuto o duración). Espera un momento y vuelve a llamar."),
        } });
      if (line !== call || gone()) { close(); release(); return true; }
      call.close = () => { clearInterval(call.tick); close(); release(); };
      const before = L.today(S).call ?? 0;
      const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
      call.tick = setInterval(() => {
        if (gone()) return hangUp();
        const secs = (Date.now() - call.start) / 1000;
        status.textContent = `⏱ En directo ${clock(secs)} · hoy llevas ${clock(before + secs)}`;
      }, 500);
      phone.textContent = "📵 Colgar";
      return true;
    } catch (e) {
      console.warn("voz en directo:", e.message);
      if (line === call) line = null;
      else { release(); return true; }
      return false;
    }
  }
  function heardTurn(said, reply) {
    if (said) {
      log.append(el("div", { className: "msg me" }, said));
      turns++;
      const d = L.today(S);
      d.msgs++; reward(3);
    }
    if (reply) log.append(bubble({ it: reply }));
    history = [...history.slice(-30), { role: "user", parts: [{ text: said || "(sigue)" }] }, { role: "model", parts: [{ text: reply || "…" }] }];
  }
  function hangUp(why = "Llamada terminada.") {
    if (!line) return;
    const { close, start } = line;
    line = null;
    close?.(); hush();
    phone.textContent = "📞 Llamar y hablar seguido";
    state(""); status.textContent = why;
    const secs = Math.min(1800, Math.round((Date.now() - start) / 1000));
    const d = L.today(S);
    d.secs += secs; d.call = (d.call ?? 0) + secs;
    persist();
  }

  // En modo profesor se pregunta en español.
  const box = answerBox(send, teacher ? { placeholder: "Escribe tu duda", lang: () => "es-ES" } : {});
  box.classList.add("call");
  show(el("div", { className: "row top" }, btn("←", () => talk(), "ghost", "Volver"), el("h1", {}, scene[0]),
    btn(teacher ? "Salir" : "Terminar", finish)),
    stage,
    el("p", { className: "mut" }, teacher || scene[1] === "libre" ? scene[2] : `Misión: ${scene[2]}`),
    phone,
    !teacher && btn("💬 Practicar por escrito", e => { e.currentTarget.remove(); send(null); }),
    log, status, box,
    !SR && el("p", { className: "mut" }, "Este navegador no reconoce voz. Dicta con el micrófono del teclado."));
}
