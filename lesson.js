// Lecciones, precios de oído y prueba de nivel.
import { UNITS } from "./data.js";
import * as L from "./logic.js";
import { S, allItems, persist, el, btn, show, shuffle, bar, say, SR, mic, answerBox, chime, confetti, speech, reward, cat, fly } from "./ui.js";

const words = t => t.split(" ").filter(Boolean);

// 4 opciones distintas tomando el lado `i` de cada tarjeta.
function options(item, i, pool) {
  const out = [item[i]];
  for (const x of shuffle(pool).concat(shuffle(allItems()))) {
    if (out.length === 4) break;
    if (!out.includes(x[i]) && x[0] !== item[0] && !L.sameMeaning(x[1], item[1])) out.push(x[i]);
  }
  return shuffle(out);
}
const choiceList = (opts, right, done, lang) => el("div", { className: "stack" },
  opts.map(o => { const b = btn(o, () => {
    b.classList.add(o === right ? "hit" : "miss");
    if (o !== right) [...b.parentNode.children].find(x => x.textContent === right)?.classList.add("hit");
    done(o === right);
  }, "choice"); if (lang) b.lang = lang; return b; }));
const listenRow = it => el("div", { className: "row" }, btn("🔊 Escuchar", () => say(it), "grow"), btn("🐢", () => say(it, 0.6), "", "Escuchar despacio"));
const title = t => el("h2", {}, t);
const big = (t, lang) => el("p", { className: "big", lang: lang ?? "es" }, t);

/* Cada ejercicio devuelve los nodos a mostrar y llama a done(acertado). */
const EX = {
  choose: ([it, es], done, pool) => { say(it); return [title("¿Qué significa?"), big(it, "it"), listenRow(it), choiceList(options([it, es], 1, pool), es, done)]; },
  reverse: (item, done, pool) => [title("¿Cómo se dice?"), big(item[1]), choiceList(options(item, 0, pool), item[0], done, "it")],
  listen: (item, done, pool) => { say(item[0]); return [title("¿Qué has oído?"), listenRow(item[0]), choiceList(options(item, 0, pool), item[0], done, "it")]; },
  type: ([it, es], done) => [title("Escríbelo o dilo en italiano"), big(es),
    answerBox(t => done(L.accepts(t, [it, es], allItems()))), btn("No lo sé", () => done(false))],
  dictation: ([it], done) => { say(it); return [title("Dictado: escribe lo que oigas"), listenRow(it),
    answerBox(t => done(L.norm(L.spell(t)) === L.norm(it)), { speak: false }), btn("No lo sé", () => done(false))]; },
  speak: ([it, es], done) => {
    const status = el("p", { className: "mut", role: "status" });
    let tries = 0;
    return [title("Pronuncia"), big(it, "it"), el("p", { className: "mut center" }, es), listenRow(it),
      mic(t => {
        if (L.similarity(t, it) >= 0.7) return done(true);
        if (++tries >= 3) return done(false);
        status.textContent = `He entendido «${t}». Inténtalo otra vez.`;
      }, status, "🎤 Dilo"), status, btn("Ahora no puedo hablar", () => done(null))];
  },
  order: ([it, es], done) => {
    const picked = [], line = el("div", { className: "tiles line", lang: "it", aria: "Tu frase" }), tray = el("div", { className: "tiles", lang: "it" });
    for (const w of shuffle(words(it.toLowerCase().replace(/[?!.,¿¡]/g, "")))) {
      const tile = btn(w, () => {
        if (tile.parentNode === tray) { line.append(tile); picked.push(tile); }
        else { tray.append(tile); picked.splice(picked.indexOf(tile), 1); }
      });
      tray.append(tile);
    }
    return [title("Ordena la frase"), big(es), line, tray,
      btn("Comprobar", () => done(L.norm(picked.map(b => b.textContent).join(" ")) === L.norm(it)), "pri")];
  },
  gap: ([it, es], done, pool) => {
    const w = words(it), strip = s => s.replace(/[?!.,¿¡]/g, "");
    const at = w.reduce((best, x, i) => strip(x).length > strip(w[best]).length ? i : best, 0);
    const right = strip(w[at]);
    const others = [...new Set(shuffle(pool.concat(allItems())).flatMap(p => words(p[0])).map(strip))]
      .filter(x => x.length > 2 && L.norm(x) !== L.norm(right)).slice(0, 3);
    const text = w.map((x, i) => i === at ? x.replace(right, "_____") : x).join(" ");
    return [title("Completa el hueco"), big(text, "it"), el("p", { className: "mut center" }, es),
      choiceList(shuffle([right, ...others]), right, done, "it")];
  },
  dialog: ([q, ok, ...bad], done) => { say(q); return [title("Te dice un cliente… ¿qué respondes?"),
    el("div", { className: "msg", lang: "it" }, q), listenRow(q), choiceList(shuffle([ok, ...bad]), ok, done, "it")]; },
};

function match(items, finish) {
  let pick = null, left = items.length, misses = new Set();
  const cell = (text, item, side) => {
    const b = btn(text, () => {
      if (side === 0) say(item[0]);
      if (!pick || pick.side === side) {
        pick?.b.classList.remove("sel");
        pick = { b, item, side };
        return b.classList.add("sel");
      }
      pick.b.classList.remove("sel");
      if (pick.item[1] === item[1]) {
        b.disabled = pick.b.disabled = true;
        chime("ok");
        if (!--left) finish(misses);
      } else { misses.add(item).add(pick.item); chime("bad"); }
      pick = null;
    }, "choice");
    b.lang = side ? "es" : "it";
    return b;
  };
  const a = shuffle(items).map(i => cell(i[0], i, 0)), b = shuffle(items).map(i => cell(i[1], i, 1));
  return [title("Empareja"), el("div", { className: "pairs" }, a.flatMap((x, k) => [x, b[k]]))];
}

function typeFor(item, box) {
  const long = words(item[0]).length >= 3;
  const list = box <= 0 ? ["choose", "listen", "reverse"]
    : box === 1 ? ["listen", "reverse", long ? "gap" : "choose", SR ? "speak" : "choose"]
    : ["type", "dictation", long ? "order" : "type", long ? "gap" : "reverse", SR ? "speak" : "type"];
  return list[Math.floor(Math.random() * list.length)];
}

export function lesson(items, { onExit, unit, review = false } = {}) {
  const picked = review ? shuffle(items).slice(0, 10) : L.pickSession(items, S.progress, Date.now(), 8, 5);
  const session = picked.length ? picked : shuffle(items).slice(0, 8); // todo al día: práctica libre
  const fresh = session.filter(([it]) => !S.progress[it]);
  const queue = [];
  fresh.forEach(i => queue.push({ kind: "intro", item: i }, { kind: "choose", item: i }));
  shuffle(session.filter(i => !fresh.includes(i))).forEach(i => queue.push({ kind: typeFor(i, S.progress[i[0]].box), item: i }));
  if (session.length >= 4) queue.push({ kind: "match", items: shuffle(session).slice(0, 4) });
  fresh.forEach(i => queue.push({ kind: ["listen", "reverse", words(i[0]).length >= 3 ? "order" : "listen"][Math.floor(Math.random() * 3)], item: i }));
  for (const d of shuffle(unit?.talk ?? []).slice(0, 2)) queue.push({ kind: "dialog", item: d });

  let done = 0, mistakes = 0, good = 0, earned = 0, combo = 0, last = Date.now();
  const firstToday = S.last !== L.dayKey();
  const failed = new Set(), promoted = new Set();
  const day = () => L.today(S);

  const tick = () => { day().secs += Math.min(60, Math.round((Date.now() - last) / 1000)); last = Date.now(); };
  const record = (item, ok) => {
    const it = item[0];
    if (!ok) failed.add(it);
    // Si ya falló en esta lección, el acierto no sube de caja: vuelve a salir mañana.
    const card = S.progress[it];
    if (!ok) S.progress[it] = L.review(card, false);
    else if (failed.has(it)) S.progress[it] = { ...L.review(undefined, true), wrong: card?.wrong ?? 1 };
    else if (!promoted.has(it) && (!card || card.due <= Date.now())) S.progress[it] = L.review(card, true);
    if (ok) promoted.add(it);
  };

  const frame = (...body) => show(
    el("div", { className: "row top" }, btn("✕", onExit, "ghost", "Salir de la lección"), bar(done, done + queue.length, "Avance de la lección")),
    el("div", { className: "stack" }, body));

  function next() {
    if (!queue.length) return finish();
    const q = queue[0];
    if (q.kind === "intro") {
      const [it, es] = q.item;
      say(it);
      return frame(title("Palabra nueva"), big(it, "it"), big(es), listenRow(it),
        btn("Entendido", () => { tick(); queue.shift(); done++; persist(); next(); }, "pri"));
    }
    if (q.kind === "match") {
      return frame(match(q.items, misses => {
        tick(); queue.shift(); done++;
        q.items.forEach(i => { if (misses.has(i)) { record(i, false); mistakes++; } });
        const hit = q.items.length - misses.size;
        day().ok += hit; day().bad += misses.size; good += hit; earned += 2 * hit; reward(2 * hit);
        const here = document.getElementById("view").firstChild;
        setTimeout(() => here.isConnected && next(), 500);
      }));
    }
    let answered = false;
    const feedback = el("div", { className: "stack", role: "status" });
    const nodes = EX[q.kind](q.item, ok => {
      if (answered || !body.isConnected) return;
      answered = true;
      tick();
      queue.shift();
      if (ok === null) { done++; return next(); } // no puede hablar: ni suma ni resta
      const isDialog = q.kind === "dialog";
      const [it, es] = q.item;
      chime(ok ? "ok" : "bad");
      let bonus = 0;
      if (ok) {
        done++; good++; day().ok++; combo++;
        bonus = combo % 5 === 0 ? 3 : 0; // premio por encadenar aciertos
        earned += 2 + bonus; reward(2 + bonus); fly(`+${2 + bonus} XP`);
      } else { combo = 0; mistakes++; day().bad++; queue.push(q.kind === "speak" ? { ...q, kind: "choose" } : q); }
      if (!isDialog) { record(q.item, ok); say(it); }
      else say(es);
      persist();
      body.querySelectorAll("button, input").forEach(n => { n.disabled = true; });
      const go = btn("Continuar", next, "pri");
      feedback.className = "stack sheet " + (ok ? "good" : "wrong");
      if (bonus) chime("win");
      feedback.append(
        el("div", { className: "row" }, cat(ok ? "party" : "sad", 52),
          el("strong", {}, ok ? ["¡Bravo!", "¡Perfetto!", "¡Benissimo!", "¡Ottimo!", "¡Grande!", "¡Fantastico!"][done % 6] : "Casi. La respuesta era:")),
        combo >= 3 && el("p", { className: "combo" }, `🔥 ${combo} seguidas${bonus ? " · +3 XP extra" : ""}`),
        el("p", {}, isDialog ? es : `${it} = ${q.item[1]}`), go);
      go.focus();
      go.scrollIntoView({ block: "nearest" });
    }, items);
    const body = el("div", { className: "stack" }, nodes);
    frame(body, feedback);
  }

  function finish() {
    const perfect = !mistakes;
    const bonus = 10 + (perfect ? 5 : 0);
    S.lessons++; day().lessons++;
    if (perfect) { S.perfects++; day().perfect++; }
    reward(bonus);
    chime("win"); confetti();
    const summary = () => show(el("div", { className: "stack center" },
      speech("party", perfect ? "¡Sin un solo fallo! Sono fiero di te." : "¡Lección terminada! Cada fallo de hoy es una palabra que mañana sabrás."),
      el("div", { className: "tiles stats" },
        el("p", {}, el("b", {}, "+" + (earned + bonus)), "XP"),
        el("p", {}, el("b", {}, Math.round(100 * good / Math.max(1, good + mistakes)) + "%"), "aciertos"),
        el("p", {}, el("b", {}, "🔥 " + L.liveStreak(S)), "racha")),
      btn("Continuar", onExit, "pri")));
    if (!firstToday) return summary();
    // primera lección del día: fiesta de la racha
    const streak = L.liveStreak(S);
    show(el("div", { className: "stack center" }, el("div", { className: "flame" }, "🔥"),
      el("p", { className: "huge" }, String(streak)), el("h1", {}, streak === 1 ? "¡Racha encendida!" : `¡${streak} días seguidos!`),
      el("div", { className: "week" }, L.lastDays(7).map(k => el("span", { className: S.days[k]?.xp ? "on" : "" },
        "DLMXJVS"[new Date(k + "T12:00").getDay()]))),
      btn("Continuar", summary, "pri")));
  }
  next();
}

/* ---------- precios de oído ---------- */
export function prices(onExit, streak = 0) {
  const euros = 1 + Math.floor(Math.random() * (streak < 5 ? 30 : 199));
  const cents = streak < 3 ? 0 : [0, 20, 50, 80, 90][Math.floor(Math.random() * 5)];
  const phrase = `${L.numero(euros)} euro${cents ? " e " + L.numero(cents) : ""}`;
  const value = euros + cents / 100;
  const out = el("div", { className: "stack", role: "status" });
  let answered = false;
  const check = t => {
    if (answered) return;
    answered = true;
    const ok = Number(t.replace(",", ".").replace(/[^\d.]/g, "")) === value;
    chime(ok ? "ok" : "bad");
    const d = L.today(S);
    d.secs += 10;
    if (ok) { d.ok++; reward(2); } else { d.bad++; persist(); }
    out.className = "stack sheet " + (ok ? "good" : "wrong");
    out.replaceChildren(el("strong", {}, ok ? "¡Esatto! +2 XP" : "No."),
      el("p", {}, `${value.toFixed(2).replace(".", ",")} € = ${phrase}`),
      btn("Siguiente", () => prices(onExit, ok ? streak + 1 : 0), "pri"));
  };
  show(el("div", { className: "row top" }, btn("✕", onExit, "ghost", "Salir"), el("h1", {}, "Precios de oído")),
    el("p", { className: "mut" }, `Seguidos: ${streak}. Escucha y escribe cuánto es.`),
    el("div", { className: "stack" }, listenRow(phrase),
      answerBox(check, { speak: false, placeholder: "12,50", inputMode: "decimal" }), out));
  say(phrase);
}

/* ---------- prueba de nivel ---------- */
export function placement(onExit) {
  let u = 0, k = 0, wrong = 0, questions;
  const last = Math.min(UNITS.length - 1, 14);
  const end = () => {
    // Las unidades superadas quedan abiertas y con sus palabras pendientes de un repaso suave.
    UNITS.slice(0, u).forEach(unit => unit.items.forEach(([it], i) => {
      S.progress[it] ??= { box: 2, due: Date.now() + (2 + i % 14) * 864e5, wrong: 0 };
    }));
    S.unlocked = Math.max(S.unlocked, u);
    persist();
    show(el("div", { className: "stack center" }, speech("party", u
      ? `Ya sabes bastante: empiezas en «${UNITS[u].name}».` : "Empezamos por el principio, sin prisa."),
      btn("Ver mi recorrido", onExit, "pri")));
  };
  const ask = () => {
    if (u > last) { u = last; return end(); }
    questions ??= shuffle(UNITS[u].items).slice(0, 4);
    const item = questions[k];
    const answer = ok => {
      if (ok === false) wrong++;
      if (ok === null || wrong >= 2) return end();
      if (++k === 4) { u++; k = 0; wrong = 0; questions = null; }
      ask();
    };
    show(el("div", { className: "row top" }, btn("✕", onExit, "ghost", "Salir"), el("h1", {}, "Prueba de nivel")),
      el("p", { className: "mut" }, UNITS[u].name),
      el("div", { className: "stack" }, big(item[1]), choiceList(options(item, 0, UNITS[u].items), item[0], answer, "it"),
        btn("No lo sé, paro aquí", () => answer(null))));
  };
  ask();
}
