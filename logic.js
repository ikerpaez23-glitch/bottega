// Lógica pura: sin DOM ni localStorage, para poder probarla con node.
const DAY = 864e5;
const GAPS = [0, 1, 3, 7, 16, 35]; // días según la caja (repaso espaciado Leitner)

export function review(card, ok, now = Date.now()) {
  const box = ok ? Math.min((card?.box ?? 0) + 1, GAPS.length - 1) : 0;
  return { box, due: now + GAPS[box] * DAY, wrong: (card?.wrong ?? 0) + (ok ? 0 : 1) };
}

// Repasos vencidos primero; luego como mucho `fresh` palabras nuevas.
export function pickSession(items, progress, now = Date.now(), size = 10, fresh = 5) {
  const due = items.filter(([it]) => progress[it] && progress[it].due <= now)
    .sort((a, b) => progress[a[0]].due - progress[b[0]].due).slice(0, size);
  const neu = items.filter(([it]) => !progress[it]).slice(0, Math.min(fresh, size - due.length));
  return [...due, ...neu];
}

const U = ["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci",
  "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove"];
const T = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];

export function numero(n) {
  if (n < 20) return U[n];
  if (n < 100) {
    const u = n % 10, t = T[Math.floor(n / 10)];
    if (!u) return t;
    return (u === 1 || u === 8 ? t.slice(0, -1) : t) + (u === 3 ? "tré" : U[u]);
  }
  const h = Math.floor(n / 100), r = n % 100;
  return (h > 1 ? U[h] : "") + (r >= 80 && r < 90 ? "cent" : "cento") + (r ? numero(r) : "");
}

export const norm = s => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
  .replace(/[^a-z0-9]+/g, " ").trim();
export const bare = s => norm(s).replace(/^(il|lo|la|l|i|gli|le) /, "");

// «Por favor (coloquial)» y «Por favor» valen lo mismo: no pueden salir como opciones enfrentadas.
const meanings = es => es.replace(/\(.*?\)/g, "").split("/").map(norm).filter(Boolean);
export const sameMeaning = (a, b) => meanings(a).some(m => meanings(b).includes(m));
// El dictado del iPhone escribe «10» donde se dijo «dieci».
export const spell = s => s.replace(/\d+/g, d => +d < 1000 ? numero(+d) : +d === 1000 ? "mille" : d);
// Vale la tarjeta pedida o cualquier otra con la misma traducción exacta.
export const accepts = (typed, [it, es], cards) =>
  cards.concat([[it, es]]).some(c => norm(c[1]) === norm(es) && bare(c[0]) === bare(spell(typed)));

// Parte de las palabras esperadas que aparecen en lo dictado (0 a 1).
export function similarity(said, target) {
  const want = bare(target).split(" "), got = norm(spell(said)).split(" ");
  return want.filter(w => got.includes(w)).length / want.length;
}

/* ---------- días, racha, XP ---------- */
export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const dayNum = k => Math.round(Date.parse(k + "T00:00:00Z") / DAY);
export const lastDays = (n, now = Date.now()) =>
  Array.from({ length: n }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - (n - 1 - i)); return dayKey(d); });

export const blank = () => ({
  name: "", goal: 30, xp: 0, streak: 0, best: 0, last: "", freezes: 1, unlocked: 0,
  progress: {}, mine: [], days: {}, claimed: {}, seen: [], perfects: 0, lessons: 0, talks: 0, mistakes: [],
});

export const today = (s, now = Date.now()) =>
  s.days[dayKey(now)] ??= { xp: 0, secs: 0, ok: 0, bad: 0, lessons: 0, talks: 0, msgs: 0, perfect: 0 };

const missed = (s, now) => s.last ? Math.max(0, dayNum(dayKey(now)) - dayNum(s.last) - 1) : 0;
export const liveStreak = (s, now = Date.now()) => missed(s, now) > s.freezes ? 0 : s.streak;

export function addXp(s, amount, now = Date.now()) {
  const key = dayKey(now);
  if (s.last !== key) {
    const gap = missed(s, now);
    if (s.last && gap <= s.freezes) { s.freezes -= gap; s.streak += 1; } else s.streak = 1;
    s.last = key;
    s.best = Math.max(s.best, s.streak);
  }
  s.xp += amount;
  today(s, now).xp += amount;
}

// Nivel n empieza en 50·n·(n-1) XP: 0, 100, 300, 600, 1000…
export const level = xp => Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2);
export const levelStart = n => 50 * n * (n - 1);

/* ---------- misiones y logros ---------- */
export const weekKey = (now = Date.now()) => {
  const d = new Date(now);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  return dayKey(d);
};

export function quests(s, now = Date.now()) {
  const d = today(s, now);
  const pool = [
    ["lessons", "Completa 2 lecciones", d.lessons, 2],
    ["perfect", "Haz una lección perfecta", d.perfect, 1],
    ["ok", "Acierta 20 ejercicios", d.ok, 20],
    ["msgs", "Di 5 frases al tutor", d.msgs, 5],
    ["mins", "Estudia 10 minutos", Math.floor(d.secs / 60), 10],
  ];
  const n = dayNum(dayKey(now));
  const daily = [["goal", "Cumple tu objetivo de XP", d.xp, s.goal], pool[n % 5], pool[(n + 2) % 5]];
  const week = Object.entries(s.days).filter(([k]) => k >= weekKey(now) && k <= dayKey(now)).map(e => e[1]);
  const sum = f => week.reduce((a, x) => a + x[f], 0);
  const weekly = [
    ["wxp", "Gana 300 XP esta semana", sum("xp"), 300],
    ["wdays", "Estudia 5 días distintos", week.filter(x => x.xp).length, 5],
    ["wtalk", "Termina 3 conversaciones", sum("talks"), 3],
  ];
  const make = (list, period, reward) => list.map(([id, text, value, goal]) =>
    ({ id: `${period}:${id}`, text, value: Math.min(value, goal), goal, reward,
      done: value >= goal, claimed: !!s.claimed[`${period}:${id}`] }));
  return { daily: make(daily, dayKey(now), 15), weekly: make(weekly, "w" + weekKey(now), 50) };
}

// Cofre de una misión: XP fijo y, en las semanales, un protector de racha (máximo 3).
export function claim(s, quest, now = Date.now()) {
  if (!quest.done || s.claimed[quest.id]) return null;
  s.claimed[quest.id] = true;
  addXp(s, quest.reward, now);
  const freeze = quest.id.startsWith("w") && s.freezes < 3;
  if (freeze) s.freezes += 1;
  return { xp: quest.reward, freeze };
}

export const learned = s => Object.values(s.progress).filter(c => c.box >= 3).length;
export const seen = s => Object.keys(s.progress).length;

export const ACHIEVEMENTS = [
  ["first", "🐣", "Primer paso", "Termina tu primera lección", s => s.lessons >= 1],
  ["s3", "🔥", "Arranque", "Racha de 3 días", s => s.best >= 3],
  ["s7", "🔥", "Una semana", "Racha de 7 días", s => s.best >= 7],
  ["s30", "🌋", "Imparable", "Racha de 30 días", s => s.best >= 30],
  ["w50", "📘", "Primeras 50", "Conoce 50 palabras", s => seen(s) >= 50],
  ["w200", "📚", "Vocabulario", "Conoce 200 palabras", s => seen(s) >= 200],
  ["w500", "🧠", "Diccionario", "Conoce 500 palabras", s => seen(s) >= 500],
  ["m100", "💎", "Bien grabado", "Domina 100 palabras", s => learned(s) >= 100],
  ["p1", "🎯", "Sin fallos", "Una lección perfecta", s => s.perfects >= 1],
  ["p20", "🏹", "Puntería", "20 lecciones perfectas", s => s.perfects >= 20],
  ["t1", "🗣️", "Rompe el hielo", "Termina una conversación", s => s.talks >= 1],
  ["t20", "🎙️", "Charlatán", "Termina 20 conversaciones", s => s.talks >= 20],
  ["x1000", "⚡", "Mil", "Consigue 1000 XP", s => s.xp >= 1000],
  ["x5000", "👑", "Maestro de la bottega", "Consigue 5000 XP", s => s.xp >= 5000],
];
export const unlockedAchievements = s => ACHIEVEMENTS.filter(a => a[4](s)).map(a => a[0]);

/* ---------- recorrido ---------- */
export const unitRatio = (unit, progress, min = 1) =>
  unit.items.filter(([it]) => (progress[it]?.box ?? -1) >= min).length / unit.items.length;

// Cada unidad se abre al acertar el 70 % de la anterior (o por la prueba de nivel).
export function openUpTo(units, s) {
  let i = s.unlocked;
  while (i < units.length - 1 && unitRatio(units[i], s.progress) >= 0.7) i++;
  return i;
}

export function readiness(units, ids, progress) {
  const items = units.filter(u => ids.includes(u.id)).flatMap(u => u.items);
  return Math.round(100 * items.reduce((a, [it]) => a + Math.min(progress[it]?.box ?? 0, 3), 0) / (items.length * 3));
}

// Valida una copia importada: solo se aceptan campos conocidos y con su mismo tipo.
export function restore(text) {
  const data = JSON.parse(text);
  if (!data || typeof data.xp !== "number" || typeof data.progress !== "object") throw new Error("No es una copia de Bottega.");
  const base = blank();
  for (const k of Object.keys(base)) {
    const v = data[k];
    if (v != null && typeof v === typeof base[k] && Array.isArray(v) === Array.isArray(base[k])) base[k] = v;
  }
  return base;
}

/* ---------- ranking ---------- */
export function entry(s, now = Date.now()) {
  const week = weekKey(now);
  const weekXp = Object.entries(s.days).reduce((a, [k, d]) => k >= week ? a + d.xp : a, 0);
  return { name: s.name.slice(0, 30), xp: s.xp, week, weekXp, streak: liveStreak(s, now) };
}

// Los tres salen siempre, aunque aún no hayan entrado. Lo que llega de la base no es de fiar:
// se fuerza el tipo, y el XP de otra semana no cuenta.
export function standings(data, players, now = Date.now()) {
  const n = v => Math.max(0, Math.round(Number(v) || 0));
  return players.map(name => {
    const p = data?.[name.toLowerCase()];
    return { id: name.toLowerCase(), name, joined: !!p, xp: n(p?.xp),
      weekXp: p?.week === weekKey(now) ? n(p.weekXp) : 0, streak: n(p?.streak) };
  });
}

// iPhone ofrece voces robóticas o de broma en italiano: hay que elegir, no coger la primera.
const JOKE_VOICES = /eloquence|eddy|flo\b|grandma|grandpa|nonn[ao]|reed|rocko|sandy|shelley|compact.*eloq/i;
export function bestVoice(voices) {
  const score = v => {
    const id = `${v.name} ${v.voiceURI}`;
    return (JOKE_VOICES.test(id) ? -100 : 0) + (/premium/i.test(id) ? 40 : /enhanced|mejorada|natural|neural/i.test(id) ? 30 : 0)
      + (/siri/i.test(id) ? 20 : /google/i.test(id) ? 15 : /alice|federica|emma|luca|elsa/i.test(id) ? 10 : 0);
  };
  return voices.filter(v => v.lang.replace("_", "-") === "it-IT").sort((a, b) => score(b) - score(a))[0];
}

// Llamada: el turno acaba tras hablar y callar 1,2 s (o a los 20 s).
export function hear(turn, level, ms) {
  if (level > 0.02) { turn.voice += ms; turn.quiet = 0; } else turn.quiet += ms;
  turn.total = turn.voice ? turn.total + ms : 0;
  return turn.voice >= 250 && (turn.quiet >= 1200 || turn.total >= 20000);
}

// Trozos de micrófono (Float32) a WAV de 16 bits, reducidos a unos 16 kHz.
export function wav(chunks, rate) {
  const step = Math.max(1, Math.floor(rate / 16000)), out = rate / step;
  const all = chunks.flatMap(c => Array.from(c)), n = Math.floor(all.length / step);
  const v = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (at, s) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  text(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); text(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, out, true); v.setUint32(28, out * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, all[i * step])) * 32767, true);
  return new Uint8Array(v.buffer);
}
