// Navegación, bienvenida y recorrido.
import * as L from "./logic.js";
import { S, allUnits, allItems, persist, applyTheme, el, btn, show, bar, say, speech, cat, toast, chime, confetti, checkAchievements } from "./ui.js";
import { lesson, prices, placement } from "./lesson.js";
import { goals, stats, settings } from "./more.js";
import { talk } from "./tutor.js";
import { ranking, standings, lastStandings } from "./league.js";
import { PLAYERS } from "./config.js";
import { skyline, face } from "./art.js";

const DEADLINE = "2027-03-15";
const CHAPTERS = [[0, "Primeros pasos", "c1"], [4, "En la bottega", "c2"], [10, "Per le strade di Firenze", "c3"], [16, "La vita in Italia", "c4"], [24, "Parlare sul serio", "c5"]];

function mascot() {
  const d = L.today(S), away = S.last && S.last !== L.dayKey() && !L.liveStreak(S);
  const hi = S.name ? `, ${S.name}` : "";
  if (d.xp >= S.goal) return speech("party", `Objetivo cumplido${hi}. Grande!`);
  if (away) return speech("sad", `¡Qué alegría verte${hi}! Te he guardado el sitio. Una lección y volvemos al ritmo.`);
  if (d.xp) return speech("happy", `Te faltan ${S.goal - d.xp} XP para el objetivo de hoy. Forza!`);
  if (new Date().getHours() < 7) return speech("sleepy", `Buonanotte${hi}… ¿una lección antes de dormir?`);
  return speech("happy", `Ciao${hi}! ¿Aprendemos cinco palabras nuevas?`);
}

function home() {
  const units = allUnits().filter(u => u.id !== "mine");
  const open = L.openUpTo(units, S);
  const now = Date.now();
  const due = allItems().filter(([it]) => S.progress[it]?.due <= now);
  const errors = allItems().filter(([it]) => S.progress[it]?.wrong && S.progress[it].box < 3);
  const days = Math.ceil((new Date(DEADLINE) - now) / 864e5);
  const d = L.today(S);

  // Un cofre cada tres unidades: se abre al superar la tercera.
  const chest = i => {
    const quest = { id: `chest:${i}`, done: i < open, reward: 25 };
    const opened = S.claimed[quest.id];
    return el("li", { className: "node" }, btn(opened ? "✨" : "🎁", () => {
      if (opened) return toast("Este cofre ya está vacío.");
      if (!L.claim(S, quest)) return toast("Supera las unidades anteriores para abrirlo.");
      chime("win"); confetti(); toast("¡Cofre abierto! +25 XP"); checkAchievements(); persist(); dispatchEvent(new Event("xp")); home();
    }, `chest-node ${quest.done && !opened ? "ready" : ""}`, "Cofre de premio"));
  };
  const unitCard = (u, i) => {
    const locked = i > open && u.id !== "mine";
    const disc = btn(locked ? "🔒" : u.icon, () => locked ? toast("Completa antes la unidad anterior.") : unitScreen(u), "disc", `${u.name}${locked ? " (bloqueada)" : ""}`);
    const ring = el("span", { className: "ring" }, disc);
    ring.style.setProperty("--p", `${Math.round(100 * L.unitRatio(u, S.progress))}%`);
    return el("li", { className: `node ${locked ? "locked" : ""} ${L.unitRatio(u, S.progress, 3) >= 0.9 ? "gold" : ""} ${i === open ? "current" : ""} p${i % 4}` },
      i === open && el("b", { className: "here" }, "¡Aquí!"), ring, el("span", {}, u.name),
      !locked && el("span", { className: "stars", aria: "Estrellas" }, [0.3, 0.6, 0.9].map(t => L.unitRatio(u, S.progress, 3) >= t ? "★" : "☆").join("")));
  };
  const all = allUnits();
  const chapters = CHAPTERS.map(([from, name, color], c) => {
    const to = CHAPTERS[c + 1]?.[0] ?? all.length;
    return el("section", { className: `chapter ${color}` },
      el("header", {}, el("small", {}, `Capítulo ${c + 1}`), el("h2", {}, name)),
      el("ol", { className: "path" }, all.slice(from, to).flatMap((u, i) => (from + i) % 3 === 2 ? [unitCard(u, from + i), chest(from + i)] : [unitCard(u, from + i)])));
  });

  const goalRing = el("div", { className: "goal", role: "img", aria: `Objetivo de hoy: ${d.xp} de ${S.goal} XP` }, el("b", {}, `${Math.min(d.xp, S.goal)}`), el("small", {}, `/${S.goal} XP`));
  goalRing.style.setProperty("--p", `${Math.min(100, Math.round(100 * d.xp / S.goal))}%`);

  const league = el("button", { type: "button", className: "promo gold", onclick: () => go("ranking") },
    el("span", { className: "promo-icon" }, "🏆"), el("span", {}, el("b", {}, "Liga de la bottega"), el("small", {}, PLAYERS.join(" · "))));
  const leaderLine = players => {
    const top = [...players].sort((a, b) => b.weekXp - a.weekXp)[0];
    if (top?.weekXp) league.querySelector("small").textContent = top.id === S.name.toLowerCase() ? `Vas en cabeza con ${top.weekXp} XP` : `${top.name} lidera con ${top.weekXp} XP. ¡A por el primer puesto!`;
  };
  leaderLine(lastStandings());
  standings().then(leaderLine).catch(() => {});

  show(
    el("div", { className: "hud" },
      el("span", { title: "Racha" }, `🔥 ${L.liveStreak(S)}`),
      el("span", { title: "Protectores de racha" }, `🧊 ${S.freezes}`),
      el("span", { title: "Nivel" }, `⭐ ${L.level(S.xp)}`),
      el("span", { title: "XP" }, `⚡ ${S.xp}`),
      btn("⚙️", () => go("settings"), "ghost", "Ajustes")),
    el("div", { className: "hero" }, skyline(),
      el("p", {}, days > 0 ? el("b", {}, `${days} días`) : el("b", {}, "Sei a Firenze!"), days > 0 ? " para Florencia" : " In bocca al lupo.")),
    mascot(),
    el("section", { className: "card today" }, goalRing,
      el("div", {}, el("h2", {}, "Objetivo de hoy"), el("p", { className: "mut" }, d.xp >= S.goal ? "Conseguido. Cada XP de más sube en el ranking." : "Una lección y lo tienes casi hecho."),
        btn("▶ Lección", () => lesson(all[open].items, { onExit: home, unit: all[open] }), "pri"))),
    el("button", { type: "button", className: "promo", onclick: () => go("talk") },
      el("span", { className: "faces" }, face("Sofia", 48), face("Marco", 48), face("Giulia", 48)),
      el("span", {}, el("b", {}, "Tutor de IA"), el("small", {}, "Habla en italiano con clientes de la tienda"))),
    league,
    el("div", { className: "tiles quick" },
      due.length > 0 && btn(`🔁 Repasar (${due.length})`, () => lesson(due, { onExit: home, review: true })),
      errors.length > 0 && btn(`🩹 Mis errores (${errors.length})`, () => lesson(errors, { onExit: home, review: true })),
      btn("💶 Precios de oído", () => prices(home)),
      S.lessons === 0 && btn("📍 Prueba de nivel", () => placement(home))),
    chapters);
}

function unitScreen(u) {
  show(el("div", { className: "row top" }, btn("←", home, "ghost", "Volver"), el("h1", {}, `${u.icon} ${u.name}`)),
    el("div", { className: "stack" },
      btn("Empezar lección", () => lesson(u.items, { onExit: () => unitScreen(u), unit: u }), "pri"),
      el("p", { className: "mut center" }, `${u.items.filter(([it]) => S.progress[it]).length} de ${u.items.length} vistas`),
      u.tip && el("section", { className: "card" }, el("h2", {}, "Truco de gramática"), el("p", {}, u.tip)),
      el("section", { className: "card" }, el("h2", {}, "Palabras"),
        u.items.map(([it, es]) => el("div", { className: "word" },
          btn("🔊", () => say(it), "ghost", `Escuchar ${it}`), el("b", { lang: "it" }, it), el("span", {}, es))))));
}

function welcome() {
  let name = "";
  const nameRow = el("div", { className: "tiles", role: "group", aria: "¿Quién eres?" }, PLAYERS.map(p => {
    const b = btn(p, () => {
      name = p;
      nameRow.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    });
    b.setAttribute("aria-pressed", "false");
    return b;
  }));
  let goal = 30;
  const goalRow = el("div", { className: "tiles" }, [[20, "Tranquilo"], [30, "Normal"], [60, "Serio"]].map(([v, t]) => {
    const b = btn(`${t} · ${v} XP`, () => {
      goal = v;
      goalRow.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    });
    b.setAttribute("aria-pressed", v === goal);
    return b;
  }));
  const start = then => () => { if (!name) return toast("Primero toca tu nombre."); S.name = name; S.goal = goal; persist(); document.body.classList.remove("bare"); then(); };
  document.body.classList.add("bare");
  show(el("div", { className: "stack center" }, cat("party", 150), el("h1", {}, "Benvenuti alla Bottega"),
    el("p", {}, "Soy Brunello, el gato de la tienda. Voy a enseñarte el italiano que vas a usar de verdad."),
    el("h2", {}, "¿Quién eres?"), nameRow, el("h2", {}, "¿Cuánto quieres practicar al día?"), goalRow,
    btn("Empezar desde cero", start(home), "pri"), btn("Ya sé algo: hacer prueba de nivel", start(() => placement(home)))));
}

const TABS = { home, ranking: () => ranking(), goals, talk: () => talk(), stats, settings: () => settings(welcome) };
function go(tab) {
  window.speechSynthesis?.cancel();
  document.querySelectorAll("nav button").forEach(b =>
    b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  TABS[tab]();
}
document.querySelector("nav").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) go(b.dataset.tab); };
applyTheme();
if (PLAYERS.includes(S.name)) go("home"); else welcome();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
