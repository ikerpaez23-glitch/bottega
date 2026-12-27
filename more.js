// Estadísticas, misiones, logros y ajustes.
import { SHOP_IDS } from "./data.js";
import * as L from "./logic.js";
import { PLAYERS } from "./config.js";
import { S, prefs, allUnits, persist, replaceState, applyTheme, put, getKey, el, btn, show, bar, toast, say, chime, confetti, checkAchievements } from "./ui.js";

const card = (...kids) => el("section", { className: "card" }, kids);
const stat = (value, label) => el("p", {}, el("b", {}, String(value)), label);

export function goals() {
  const q = L.quests(S);
  const row = quest => el("div", { className: "quest" },
    el("div", {}, el("span", {}, quest.text), bar(quest.value, quest.goal, quest.text), el("small", { className: "mut" }, `${quest.value}/${quest.goal}`)),
    quest.claimed ? el("span", { aria: "Cobrado" }, "✅")
      : btn("🎁", () => {
        const r = L.claim(S, quest);
        if (!r) return;
        chime("win"); confetti();
        toast(`Cofre: +${r.xp} XP${r.freeze ? " y 1 protector de racha" : ""}`);
        checkAchievements(); persist(); goals();
      }, quest.done ? "pri chest" : "chest", `Abrir cofre: ${quest.text}`));
  const rows = list => list.map(x => {
    const n = row(x);
    const b = n.querySelector(".chest");
    if (b) b.disabled = !x.done;
    return n;
  });
  show(el("h1", {}, "Misiones"),
    card(el("h2", {}, "Hoy"), rows(q.daily)),
    card(el("h2", {}, "Esta semana"), rows(q.weekly)),
    card(el("h2", {}, "Logros"), el("div", { className: "medals" }, L.ACHIEVEMENTS.map(([, icon, name, text, test]) => {
      const got = test(S);
      return el("div", { className: got ? "medal" : "medal off" }, el("span", {}, got ? icon : "🔒"), el("b", {}, name), el("small", {}, text));
    }))));
}

export function stats() {
  const week = L.lastDays(7);
  const xp = week.map(k => S.days[k]?.xp ?? 0);
  const max = Math.max(S.goal, ...xp);
  const chart = el("div", { className: "chart", role: "img", aria: "XP de los últimos 7 días: " + xp.join(", ") },
    week.map((k, i) => {
      const col = el("i");
      col.style.height = 4 + 90 * xp[i] / max + "px";
      return el("div", {}, el("small", {}, String(xp[i])), col, el("small", {}, "DLMXJVS"[new Date(k + "T12:00").getDay()]));
    }));

  const last35 = L.lastDays(35);
  const calendar = el("div", { className: "cal", role: "img", aria: `Estudiaste ${last35.filter(k => S.days[k]?.xp).length} de los últimos 35 días` },
    last35.map(k => {
      const v = S.days[k]?.xp ?? 0;
      return el("i", { title: `${k}: ${v} XP`, className: v >= S.goal ? "full" : v ? "some" : "" });
    }));

  const weeks = [4, 3, 2, 1, 0].map(n => {
    const start = L.weekKey(Date.now() - n * 7 * 864e5);
    const end = L.weekKey(Date.now() - (n - 1) * 7 * 864e5);
    const total = Object.entries(S.days).filter(([k]) => k >= start && (n === 0 || k < end)).reduce((a, [, d]) => a + d.xp, 0);
    return el("tr", {}, el("td", {}, n ? `Hace ${n} sem.` : "Esta semana"), el("td", {}, total + " XP"));
  });

  const days = Object.values(S.days);
  const sum = f => days.reduce((a, d) => a + (d[f] ?? 0), 0);
  const ok = sum("ok"), bad = sum("bad");
  const topics = allUnits().map(u => {
    const cards = u.items.map(([it]) => S.progress[it]).filter(Boolean);
    return { u, cards, known: cards.filter(c => c.box >= 3).length, wrong: cards.reduce((a, c) => a + (c.wrong ?? 0), 0) };
  }).filter(t => t.cards.length);
  const weak = allUnits().flatMap(u => u.items)
    .filter(([it]) => S.progress[it]?.wrong && S.progress[it].box < 3)
    .sort((a, b) => S.progress[b[0]].wrong - S.progress[a[0]].wrong).slice(0, 8);

  show(el("h1", {}, "Estadísticas"),
    el("div", { className: "tiles stats" },
      stat(S.xp, "XP total"), stat(L.level(S.xp), "nivel"), stat("🔥 " + L.liveStreak(S), "racha"), stat(S.best, "mejor racha"),
      stat(L.seen(S), "palabras vistas"), stat(L.learned(S), "dominadas"), stat(Math.round(sum("secs") / 60), "minutos"),
      stat(ok + bad ? Math.round(100 * ok / (ok + bad)) + "%" : "–", "aciertos")),
    card(el("h2", {}, "Preparado para la tienda"), bar(L.readiness(allUnits(), SHOP_IDS, S.progress), 100, "Preparado para la tienda"),
      el("p", { className: "mut" }, L.readiness(allUnits(), SHOP_IDS, S.progress) + " % (según lo que dominas del vocabulario de tienda)")),
    card(el("h2", {}, "XP por día"), chart),
    card(el("h2", {}, "Por semanas"), el("table", {}, weeks)),
    card(el("h2", {}, "Calendario"), calendar),
    topics.length > 0 && card(el("h2", {}, "Por tema"), topics.map(t => el("div", { className: "quest" }, el("div", {},
      el("span", {}, `${t.u.icon} ${t.u.name}`), bar(t.known, t.u.items.length, t.u.name),
      el("small", { className: "mut" }, `${t.known}/${t.u.items.length} dominadas · ${t.wrong} fallos`))))),
    card(el("h2", {}, "Puntos débiles"), weak.length
      ? el("table", {}, weak.map(([it, es]) => el("tr", {}, el("td", { lang: "it" }, it), el("td", {}, es), el("td", {}, `×${S.progress[it].wrong}`))))
      : el("p", { className: "mut" }, "Todavía ninguno.")),
    S.mistakes.length > 0 && card(el("h2", {}, "Correcciones del tutor"),
      S.mistakes.slice(-10).reverse().map(m => el("p", {}, el("s", {}, m.mal), " → ", el("b", { lang: "it" }, m.bien)))));
}

const select = (label, options, value, onchange) => {
  const s = el("select", {}, options.map(([v, t]) => el("option", { value: v }, t)));
  s.value = String(value);
  s.onchange = () => onchange(s.value);
  return el("label", {}, label, s);
};

async function exportData() {
  const file = new File([JSON.stringify(S)], `bottega-${L.dayKey()}.json`, { type: "application/json" });
  // En iPhone la hoja de compartir es la forma fiable de guardar un archivo.
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  const a = el("a", { href: URL.createObjectURL(file), download: file.name });
  a.click();
  URL.revokeObjectURL(a.href);
}

export function settings(onReset) {
  // ajustes generales, tutor, copia de seguridad
  const key = el("input", { type: "password", value: getKey(), autocomplete: "off" });
  const picker = el("input", { type: "file", accept: "application/json,.json" });
  picker.onchange = async () => {
    try {
      const next = L.restore(await picker.files[0].text());
      if (!confirm("Se sustituirá tu progreso actual por el de la copia. ¿Continuar?")) return;
      replaceState(next); toast("Progreso recuperado.");
    } catch { toast("Ese archivo no es una copia de Bottega."); }
  };
  show(el("h1", {}, "Ajustes"),
    card(select("Quién eres", PLAYERS.map(p => [p, p]), S.name, v => { S.name = v; persist(); }),
      select("Objetivo diario", [[20, "Tranquilo · 20 XP"], [30, "Normal · 30 XP"], [60, "Serio · 60 XP"], [100, "A tope · 100 XP"]], S.goal, v => { S.goal = +v; persist(); }),
      select("Tema", [["auto", "Automático"], ["light", "Claro"], ["dark", "Oscuro"]], prefs.theme, v => { prefs.theme = v; applyTheme(); persist(); }),
      select("Velocidad de la voz", [[0.7, "Lenta"], [0.9, "Normal"], [1.05, "Rápida"]], prefs.rate, v => { prefs.rate = +v; persist(); say("Buongiorno, posso aiutarla?"); }),
      select("Sonidos", [["true", "Sí"], ["false", "No"]], prefs.sound, v => { prefs.sound = v === "true"; persist(); chime("ok"); }),
      select("Animaciones", [["true", "Sí"], ["false", "No"]], prefs.anim, v => { prefs.anim = v === "true"; persist(); })),
    card(el("h2", {}, "Tutor"),
      el("label", {}, "Clave de Gemini (se guarda solo en este móvil)", key),
      btn("Guardar clave", () => { put("key", key.value.trim()); toast("Clave guardada."); }, "pri"),
      el("a", { href: "https://aistudio.google.com/apikey", target: "_blank", rel: "noopener" }, "Crear una clave gratis"),
      el("p", { className: "mut" }, "En el plan gratis, Google puede usar lo que escribas para mejorar sus modelos. No digas datos personales.")),
    card(el("h2", {}, "Tu progreso"),
      btn("Guardar una copia", exportData),
      el("label", {}, "Recuperar una copia", picker),
      btn("Borrar todo y empezar de cero", () => {
        if (!confirm("Se borrará todo tu progreso y no se puede deshacer. ¿Seguro?")) return;
        replaceState(L.blank()); localStorage.removeItem("progress"); onReset();
      }, "danger")),
    card(el("h2", {}, "Instalar en iPhone"), el("p", {}, "En Safari: botón Compartir → «Añadir a pantalla de inicio». Si allí el micrófono falla, usa la app desde Safari o dicta con el teclado.")));
}
