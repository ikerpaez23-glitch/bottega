// Estado guardado, piezas de pantalla, voz, sonidos y la mascota.
import { UNITS } from "./data.js";
import * as L from "./logic.js";

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export let S = { ...L.blank(), ...load("bottega", {}) };
if (!Object.keys(S.progress).length) S.progress = load("progress", {}); // de la primera versión
export let prefs = { sound: true, anim: true, rate: 0.9, theme: "auto", ...load("prefs", {}) };
export const persist = () => { put("bottega", S); put("prefs", prefs); };
export const replaceState = next => { S = next; persist(); };
export const applyTheme = () => { document.documentElement.dataset.theme = prefs.theme; };

export const allUnits = () => S.mine.length
  ? [...UNITS, { id: "mine", icon: "📝", name: "Mis palabras", tip: "", talk: [], items: S.mine }] : UNITS;
export const allItems = () => allUnits().flatMap(u => u.items);

/* ---------- DOM ---------- */
// Todo el texto entra como nodo de texto, nunca como HTML (las respuestas de la IA no son de fiar).
export function el(tag, props = {}, ...kids) {
  const { aria, ...rest } = props;
  const n = Object.assign(document.createElement(tag), rest);
  if (aria) n.setAttribute("aria-label", aria);
  n.append(...kids.flat(Infinity).filter(k => k != null && k !== false && k !== ""));
  return n;
}
export const btn = (label, onclick, className = "", aria) => el("button", { type: "button", onclick, className, aria }, label);
export const show = (...kids) => {
  document.getElementById("view").replaceChildren(...kids.flat(Infinity).filter(Boolean));
  scrollTo(0, 0);
};
export const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export function bar(value, max, label) {
  const fill = el("i");
  fill.style.width = Math.min(100, 100 * value / max) + "%";
  const n = el("div", { className: "bar", role: "progressbar", aria: label }, fill);
  n.setAttribute("aria-valuenow", value);
  n.setAttribute("aria-valuemax", max);
  return n;
}
// «+2 XP» que sube flotando
export function fly(text) {
  if (!prefs.anim) return;
  const n = el("div", { className: "fly", aria: "" }, text);
  document.body.append(n);
  setTimeout(() => n.remove(), 900);
}
export function toast(text) {
  const t = el("div", { className: "toast", role: "status" }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

/* ---------- mascota: Brunello, el gato de la tienda ---------- */
export function cat(mood = "happy", size = 96) {
  const eyes = {
    happy: '<circle cx="38" cy="52" r="5"/><circle cx="62" cy="52" r="5"/>',
    party: '<path d="M32 54q6-9 12 0M56 54q6-9 12 0" fill="none" stroke="#2a2019" stroke-width="4" stroke-linecap="round"/>',
    sad: '<circle cx="38" cy="54" r="6"/><circle cx="62" cy="54" r="6"/><circle cx="40" cy="52" r="2" fill="#fff"/><circle cx="64" cy="52" r="2" fill="#fff"/>',
    sleepy: '<path d="M32 52h12M56 52h12" stroke="#2a2019" stroke-width="4" stroke-linecap="round"/>',
  }[mood];
  const mouth = mood === "sad" ? "M43 70q7-5 14 0" : mood === "party" ? "M42 65q8 12 16 0z" : "M42 66q4 6 8 0q4 6 8 0";
  const d = el("span", { className: "cat " + mood });
  // SVG fijo del propio código, sin datos externos.
  d.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
<path d="M16 46L18 10l24 18zM84 46L82 10 58 28z" fill="#d9823f"/><ellipse cx="50" cy="56" rx="37" ry="34" fill="#e8954f"/>
<path d="M50 23v13M38 25l3 10M62 25l-3 10" stroke="#b9632a" stroke-width="4" stroke-linecap="round"/>
<ellipse cx="50" cy="68" rx="19" ry="14" fill="#fbeedb"/><g fill="#2a2019">${eyes}</g>
<path d="M46 61h8l-4 4z" fill="#b5483a"/><path d="${mouth}" fill="none" stroke="#2a2019" stroke-width="2.5" stroke-linecap="round"/>
<path d="M28 66L8 62M28 72L10 76M72 66l20-4M72 72l18 4" stroke="#8a6a50" stroke-width="1.5" stroke-linecap="round"/>
<path d="M27 86q23 11 46 0l-4 9q-19 8-38 0z" fill="#2f6b3c"/></svg>`;
  return d;
}
export const speech = (mood, text) => el("div", { className: "speech" }, cat(mood, 76), el("p", {}, text));

/* ---------- voz, micrófono y sonidos ---------- */
// Las frases de las lecciones están grabadas (audio.mjs); lo demás lo lee la voz del móvil.
let clips = {};
fetch("audio/index.json").then(r => r.json()).then(j => { clips = j; }).catch(() => {});
const player = new Audio();
// iPhone solo deja sonar un reproductor que ya haya arrancado con un toque.
addEventListener("pointerdown", () => {
  player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  player.play().catch(() => {});
}, { once: true });
export const hush = () => { player.pause(); window.speechSynthesis?.cancel(); };
function deviceVoice(text, rate, onDone) {
  if (!window.speechSynthesis) return onDone?.();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "it-IT"; u.rate = rate;
  if (onDone) u.onend = u.onerror = onDone;
  const v = L.bestVoice(speechSynthesis.getVoices());
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
export function play(url, rate = prefs.rate, onDone, onFail) {
  hush();
  player.src = url;
  player.defaultPlaybackRate = player.playbackRate = rate / 0.9; // 0.9 = velocidad «Normal»
  player.onended = player.onerror = onDone ?? null;
  player.play().catch(e => { if (e.name === "AbortError") onDone?.(); else onFail?.(); });
}
export function say(text, rate = prefs.rate, onDone) {
  hush();
  const file = clips[text];
  if (!file) return deviceVoice(text, rate, onDone);
  play("audio/" + file, rate, onDone, () => deviceVoice(text, rate, onDone));
}
// iPhone solo deja sonar la voz si arranca desde un toque, antes de esperar a la red.
export const unlockVoice = () => window.speechSynthesis?.speak(new SpeechSynthesisUtterance(""));

export const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export function mic(onText, status, label = "🎤 Hablar", lang = () => "it-IT") {
  if (!SR) return null;
  return btn(label, () => {
    hush();
    const r = new SR();
    r.lang = lang();
    r.onresult = e => { status.textContent = ""; onText(e.results[0][0].transcript); };
    r.onerror = e => { status.textContent = `No te he oído (${e.error}). Prueba otra vez, o usa el micrófono del teclado.`; };
    r.onend = () => { if (status.textContent === "Escuchando…") status.textContent = ""; };
    status.textContent = "Escuchando…";
    try { r.start(); } catch { status.textContent = "El micrófono ya está activo."; }
  }, "mic");
}

export function answerBox(onSubmit, { speak = true, placeholder = "Escribe en italiano", lang, ...attrs } = {}) {
  const input = el("input", { placeholder, autocomplete: "off", autocapitalize: "off", aria: placeholder, ...attrs });
  const status = el("p", { className: "mut", role: "status" });
  const form = el("form", { className: "row" }, input, el("button", { className: "pri" }, "OK"));
  form.onsubmit = e => {
    e.preventDefault();
    const t = input.value.trim();
    if (t) { input.value = ""; onSubmit(t); }
  };
  return el("div", { className: "stack" }, form, speak && mic(onSubmit, status, undefined, lang), status);
}

let audio;
export function chime(kind) {
  if (!prefs.sound) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  audio.resume();
  const notes = { ok: [660, 880], bad: [220, 180], win: [523, 659, 784, 1047] }[kind];
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.11;
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 0.2);
  });
}

export function confetti() {
  if (!prefs.anim || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = el("div", { className: "confetti", aria: "" });
  for (let i = 0; i < 40; i++) {
    const p = el("i");
    p.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 70% 55%);animation-delay:${Math.random() * 0.4}s`;
    box.append(p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 2200);
}

// XP con celebración de nivel y de logros nuevos.
export function reward(xp) {
  const before = L.level(S.xp);
  L.addXp(S, xp);
  if (L.level(S.xp) > before) { toast(`¡Subes al nivel ${L.level(S.xp)}!`); confetti(); }
  checkAchievements();
  persist();
  dispatchEvent(new Event("xp"));
}
export function checkAchievements() {
  for (const id of L.unlockedAchievements(S)) {
    if (S.seen.includes(id)) continue;
    S.seen.push(id);
    const a = L.ACHIEVEMENTS.find(a => a[0] === id);
    toast(`${a[1]} Logro: ${a[2]}`);
    chime("win");
  }
}
