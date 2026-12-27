// Ranking de los tres sobre una Firebase Realtime Database gratuita (API REST, sin librerías).
import * as L from "./logic.js";
import { PLAYERS, DB_URL } from "./config.js";
import { S, el, show, cat } from "./ui.js";

const address = id => `${DB_URL.replace(/\/+$/, "")}/liga${id ? "/" + id : ""}.json`;
const myId = () => S.name.toLowerCase();
const get = async id => {
  const res = await fetch(address(id), { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(res.status);
  return res.json();
};

async function push() {
  if (!DB_URL || !PLAYERS.includes(S.name) || !S.xp) return;
  // Un móvil recién instalado (o Safari frente al icono) no debe pisar una puntuación mayor.
  // shortcut: si alguien borra su progreso, su marca antigua se queda hasta superarla o borrarla en Firebase.
  if (((await get(myId()))?.xp ?? 0) > S.xp) return;
  const res = await fetch(address(myId()), { method: "PUT", body: JSON.stringify(L.entry(S)), signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(res.status);
}

// Sin base de datos (o sin red) solo se conoce la puntuación de este móvil.
const local = () => L.standings({ [myId()]: L.entry(S) }, PLAYERS);
let cache = null;
export async function standings() {
  if (!DB_URL) return local();
  await push();
  return (cache = L.standings(await get(), PLAYERS));
}
export const lastStandings = () => cache ?? local();

let timer;
addEventListener("xp", () => { clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), 1500); });

export async function ranking(mode = "weekXp") {
  const list = el("div", { className: "stack" });
  const note = el("p", { className: "mut center", role: "status" });
  const tab = (id, label) => {
    const b = el("button", { type: "button", onclick: () => ranking(id) }, label);
    b.setAttribute("aria-pressed", mode === id);
    return b;
  };
  const paint = all => {
    const players = [...all].sort((a, b) => b[mode] - a[mode]);
    const best = Math.max(1, players[0][mode]);
    list.replaceChildren(...players.map((p, i) => {
      const fill = el("i");
      fill.style.width = 100 * p[mode] / best + "%";
      return el("div", { className: `rank ${p.id === myId() ? "me" : ""}` },
        el("span", { className: "pos" }, ["🥇", "🥈", "🥉"][i] ?? String(i + 1)),
        el("div", {}, el("b", {}, p.name + (p.id === myId() ? " (tú)" : "")), el("div", { className: "bar" }, fill),
          el("small", { className: "mut" }, p.joined ? `🔥 ${p.streak}` : "Aún sin puntos")),
        el("strong", {}, `${p[mode]} XP`));
    }));
  };
  show(el("h1", {}, "Ranking"), el("div", { className: "tiles" }, tab("weekXp", "Esta semana"), tab("xp", "Desde siempre")), list, note);
  paint(lastStandings());
  if (!DB_URL) return note.textContent = "Todavía no está conectado: de momento solo ves tus puntos.";
  try {
    const players = await standings();
    if (list.isConnected) paint(players);
  } catch {
    note.replaceChildren(cat("sad", 64), el("br"), "No puedo leer el ranking. Revisa la conexión.");
  }
}
