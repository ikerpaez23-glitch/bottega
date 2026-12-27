// Tutor con Gemini: llamada por turnos, modo profesor y resumen final.
import { FIREBASE, SITE_KEY } from "./config.js";
import * as L from "./logic.js";
import { face } from "./art.js";
import { S, allItems, persist, el, btn, show, say, unlockVoice, hush, SR, answerBox, speech, reward, confetti, chime } from "./ui.js";

const MODEL = "gemini-3.5-flash-lite";
const LIVE_MODEL = "gemini-4-live";

const SCENES = [
  ["🎁 Un regalo", "Eres un turista italiano que busca un regalo y no sabe qué comprar.", "Recomienda un regalo y consigue que lo compre.", "Marco"],
  ["👜 Vender un bolso", "Eres una clienta que mira bolsos de piel y duda por el precio.", "Vende el bolso y cobra con tarjeta.", "Sofia"],
  ["📏 Tallas y colores", "Eres un cliente que quiere una camiseta en otra talla y color.", "Encuentra talla y color y di el precio.", "Luca"],
  ["💶 Cobrar en efectivo", "Eres un cliente que paga en efectivo, pide bolsa y revisa el cambio.", "Di el total, da el cambio y despídete.", "Paolo"],
  ["🧭 El camino", "Eres un turista que entra a preguntar cómo llegar al Ponte Vecchio.", "Da indicaciones claras.", "Elena"],
  ["💔 Devolución", "Eres un cliente con prisa que quiere devolver una taza rota.", "Calma al cliente y ofrece una solución.", "Bruno"],
  ["🧑‍💼 Tu primer día", "Eres la jefa de la tienda y explicas las tareas del primer día.", "Entiende las tareas y haz dos preguntas.", "Francesca"],
  ["☕ Charla libre", "Eres un compañero italiano charlando en un descanso.", "Habla de ti durante unos turnos.", "Giulia"],
  ["🎓 Modo profesor", "", "Pregunta cualquier duda en español.", "Conti"],
];
const LEVELS = [["A1", "muy fácil: frases de menos de 8 palabras"], ["A2", "sencillo: una o dos frases"], ["B1", "natural: velocidad y expresiones reales"]];

const chatPrompt = (scene, level) => scene[1]
  ? `Te llamas ${scene[3]}. ${scene[1]} Estás en una tienda de souvenirs del centro de Florencia.
El usuario es un hispanohablante que hace de dependiente y practica italiano. Su misión: ${scene[2]}
Habla siempre en italiano de nivel ${level[0]} (${level[1]}) y mantén viva la conversación. Sal del papel solo en "correccion".
Devuelve SOLO JSON con estas claves:
"it": tu réplica en italiano.
"es": su traducción al español.
"correccion": en español y con amabilidad, qué dijo mal el usuario y cómo se dice bien; "" si estaba bien. La entrada puede venir de dictado: ignora puntuación y mayúsculas.
"sugerencia": una respuesta en italiano que el usuario podría darte ahora.
"cumplida": true solo cuando el usuario ya haya logrado su misión.`
  : `Eres un profesor de italiano paciente para un hispanohablante que va a trabajar en una tienda de souvenirs en Florencia.
Responde en español, breve y con ejemplos. Devuelve SOLO JSON con las claves "es" (tu explicación en español), "it" (un ejemplo en italiano), "correccion" (""), "sugerencia" (otra pregunta útil, en español), "cumplida" (false).`;

const livePrompt = (scene, level) => (scene[1]
  ? `Te llamas ${scene[3]}. ${scene[1]} Estás en una tienda de souvenirs del centro de Florencia. El usuario hace de dependiente. Su misión: ${scene[2]}`
  : `Eres un profesor de italiano paciente y conversas con el usuario sobre su trabajo en una tienda de souvenirs de Florencia.`)
  + ` El usuario habla español y está practicando italiano de nivel ${level[0]} (${level[1]}).
Es una llamada de voz: habla en italiano, despacio y claro, con frases cortas, y acaba tu turno para que conteste.
Si se equivoca, dile en una frase en español cómo se dice y sigue en italiano. Si te pide ayuda en español, ayúdale.`;

const SUMMARY = `Acaba la conversación. Evalúa SOLO las frases del usuario. Devuelve SOLO JSON:
{"nota": entero de 0 a 10, "resumen": "dos frases en español, animando", "errores": [{"mal": "lo que dijo", "bien": "cómo se dice"}], "palabras": [{"it": "", "es": ""}]}
"errores": como mucho 5. "palabras": hasta 6 palabras o frases útiles que salieron en la conversación.`;

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
let sdk;
// El SDK solo se descarga al usar el tutor: las lecciones siguen sin dependencias.
function connect() {
  sdk ??= Promise.all(["app", "app-check", "ai"].map(n => import(`${SDK}${n}.js`))).then(([core, check, gen]) => {
    const app = core.initializeApp(FIREBASE);
    check.initializeAppCheck(app, { provider: new check.ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
    return { gen, ai: gen.getAI(app, { backend: new gen.GoogleAIBackend() }) };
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
      const b = btn("", () => call(s, level), "person");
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
  const speak = (words, rate) => { state("talking", "está hablando…"); say(words, rate, () => state("")); };

  async function send(said) {
    if (busy) return;
    busy = true;
    unlockVoice();
    const turn = { role: "user", parts: [{ text: said ?? "(Empieza tú la conversación.)" }] };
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
      history = [...recent, { role: "model", parts: [{ text: raw }] }];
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
      if (teacher) state(""); else speak(out.it);
      status.scrollIntoView({ block: "nearest" });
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

  // Llamada en directo: micrófono abierto y el tutor contesta con voz, sin pulsar nada.
  let line = null, dialing = false;
  const phone = btn("📞 Llamar y hablar seguido", () => line ? hangUp() : dial(), "pri");
  async function dial() {
    if (dialing) return;
    dialing = true; phone.disabled = true; hush(); unlockVoice();
    state("thinking", "está descolgando…"); status.textContent = "";
    let session;
    try {
      const { gen, ai } = await connect();
      session = await gen.getLiveGenerativeModel(ai, {
        model: LIVE_MODEL, systemInstruction: livePrompt(scene, level),
        generationConfig: {
          responseModalities: [gen.ResponseModality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: /Sofia|Elena|Francesca|Giulia|Conti/.test(scene[3]) ? "Kore" : "Puck" } } },
        },
      }).connect();
      const audio = await gen.startAudioConversation(session);
      if (gone()) { await audio.stop(); await session.close(); return; }
      await session.sendTextRealtime("(Descuelga y empieza tú la conversación.)");
      line = { session, audio, start: Date.now() };
      // La librería no avisa si el servidor corta ni al cambiar de pantalla: se vigila.
      line.watch = setInterval(() => {
        if (gone()) hangUp();
        else if (!session.inConversation) hangUp("Se ha cortado la llamada (duran unos 10 minutos como mucho). Vuelve a llamar.");
      }, 1000);
      phone.textContent = "📵 Colgar";
      state("talking", "está al teléfono");
      status.textContent = "Habla cuando quieras. Te escucha todo el rato.";
    } catch (e) {
      session?.close();
      state("");
      status.textContent = /NotAllowed|Permission/.test(`${e.name} ${e.message}`) ? "Da permiso al micrófono para poder llamar." : explain(e);
    } finally {
      dialing = false; phone.disabled = false;
    }
  }
  async function hangUp(why = "Llamada terminada.") {
    if (!line) return;
    const { session, audio, start, watch } = line;
    line = null;
    clearInterval(watch);
    phone.textContent = "📞 Llamar y hablar seguido";
    state(""); status.textContent = why;
    await audio.stop(); await session.close();
    const secs = Math.round((Date.now() - start) / 1000);
    const d = L.today(S);
    d.secs += secs;
    // Menos de un minuto no cuenta como conversación.
    if (secs >= 60) { S.talks++; d.talks++; reward(15); }
    persist();
  }

  // En modo profesor se pregunta en español.
  const box = answerBox(send, teacher ? { placeholder: "Escribe tu duda", lang: () => "es-ES" } : {});
  box.classList.add("call");
  show(el("div", { className: "row top" }, btn("←", () => talk(), "ghost", "Volver"), el("h1", {}, scene[0]),
    btn(teacher ? "Salir" : "Terminar", finish)),
    stage,
    el("p", { className: "mut" }, teacher ? scene[2] : `Misión: ${scene[2]}`),
    phone,
    !teacher && btn("💬 Practicar por escrito", e => { e.currentTarget.remove(); send(null); }),
    log, status, box,
    !SR && el("p", { className: "mut" }, "Este navegador no reconoce voz. Dicta con el micrófono del teclado."));
}
