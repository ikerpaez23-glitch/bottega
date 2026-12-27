import assert from "node:assert/strict";
import * as L from "./logic.js";
import { UNITS, SHOP_IDS } from "./data.js";

assert.deepEqual([0, 7, 21, 23, 28, 80, 101, 180, 208, 999].map(L.numero),
  ["zero", "sette", "ventuno", "ventitré", "ventotto", "ottanta", "centouno", "centottanta", "duecentootto", "novecentonovantanove"]);
assert.equal(L.review(undefined, true, 0).due, 864e5);
assert.equal(L.review({ box: 3 }, false, 0).box, 0);
assert.equal(L.review({ box: 5 }, true, 0).box, 5);
assert.equal(L.bare("la calamità"), "calamita");
assert.equal(L.similarity("quanto costa", "Quanto costa?"), 1);
assert.equal([0, 99, 100, 299, 300].map(L.level).join(), "1,1,2,2,3");

// racha: días seguidos, protector y rotura
const at = d => new Date(2027, 0, d, 12).getTime();
const s = L.blank();
L.addXp(s, 10, at(1)); L.addXp(s, 10, at(1)); assert.equal(s.streak, 1);
L.addXp(s, 10, at(2)); assert.equal(s.streak, 2);
L.addXp(s, 10, at(4)); assert.deepEqual([s.streak, s.freezes], [3, 0]);
assert.equal(L.liveStreak(s, at(6)), 0);
L.addXp(s, 10, at(9)); assert.deepEqual([s.streak, s.best], [1, 3]);

// misiones: un cofre solo se cobra una vez
L.today(s, at(9)).xp = 100;
const q = L.quests(s, at(9)).daily[0];
assert.ok(L.claim(s, q, at(9)));
assert.equal(L.claim(s, q, at(9)), null);

assert.equal(L.entry(s, at(9)).weekXp, 125); // lunes 4 + sábado 9 con su cofre
const table = L.standings({ miriam: { xp: "7", week: "2000-01-01", weekXp: 9 }, otro: { xp: 99 } }, ["Iker", "Miriam"]);
assert.deepEqual(table.map(p => [p.name, p.xp, p.weekXp, p.joined]), [["Iker", 0, 0, false], ["Miriam", 7, 0, true]]);
assert.ok(L.sameMeaning("Por favor (coloquial)", "Por favor"));
assert.ok(!L.sameMeaning("Buenos días", "Buenas tardes"));
assert.equal(L.spell("costa 10 euro"), "costa dieci euro");
assert.equal(L.similarity("7", "sette"), 1);
assert.ok(L.accepts("la stanza", ["la camera", "la habitación"], [["la stanza", "la habitación"]]));
assert.ok(!L.accepts("ciao", ["Arrivederci", "Adiós (formal)"], [["Ciao", "Hola / adiós (informal)"]]));

const all = UNITS.flatMap(u => u.items);
assert.ok(all.length >= 600, "faltan tarjetas: " + all.length);
assert.ok(all.every(p => p.length === 2 && p[0] && p[1]), "tarjeta mal formada");
const dup = all.map(i => i[0]).filter((v, i, a) => a.indexOf(v) !== i);
assert.deepEqual(dup, [], "italiano repetido");
assert.ok(UNITS.every(u => u.talk.every(t => t.length === 4)));
assert.ok(SHOP_IDS.every(id => UNITS.some(u => u.id === id)));
assert.equal(L.openUpTo(UNITS, L.blank()), 0);
assert.equal(L.readiness(UNITS, SHOP_IDS, {}), 0);
assert.equal(L.pickSession(all, {}, 0).length, 5);
assert.throws(() => L.restore('{"a":1}'));
assert.equal(L.restore('{"xp":5,"progress":{},"mine":"x","key":"k"}').mine.length, 0);
{
  const { bestVoice } = await import("./logic.js");
  const v = (name, voiceURI = name) => ({ name, voiceURI, lang: "it-IT" });
  const list = [v("Eddy", "com.apple.eloquence.it-IT.Eddy"), v("Rocko"), v("Alice"), { name: "Samantha", voiceURI: "x", lang: "en-US" }];
  if (bestVoice(list).name !== "Alice") throw new Error("voz de broma elegida");
  if (bestVoice([...list, v("Federica (Premium)")]).name !== "Federica (Premium)") throw new Error("no prefiere la premium");
}
{
  const { readFileSync, existsSync } = await import("node:fs");
  const { UNITS } = await import("./data.js");
  const index = JSON.parse(readFileSync(new URL("./audio/index.json", import.meta.url)));
  const missing = UNITS.flatMap(u => u.items).filter(([it]) => !/\bIker\b/.test(it) && !(index[it] && existsSync(new URL("./audio/" + index[it], import.meta.url))));
  if (missing.length) throw new Error(`frases sin audio: ${missing.length} (ejecuta node audio.mjs)`);
}
{
  const { hear, wav } = await import("./logic.js");
  const turn = { voice: 0, quiet: 0, total: 0 };
  if (hear(turn, 0, 5000) || hear(turn, 0.1, 500) || hear(turn, 0, 800) || !hear(turn, 0, 500)) throw new Error("fin de turno mal detectado");
  const w = wav([new Float32Array(48000)], 48000);
  if (w.length !== 44 + 32000 || new DataView(w.buffer).getUint32(24, true) !== 16000) throw new Error("WAV mal formado");
}
console.log("ok", all.length, "tarjetas,", UNITS.length, "unidades");
