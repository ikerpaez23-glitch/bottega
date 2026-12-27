// Graba las frases de las lecciones con voz neuronal (necesita `edge-tts`). Uso: node audio.mjs
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { UNITS } from "./data.js";

const run = promisify(execFile);
const texts = [...new Set(["Buongiorno, posso aiutarla?",
  ...UNITS.flatMap(u => [...u.items.map(i => i[0]), ...(u.talk ?? []).flat()])])]
  .filter(t => !/\bIker\b/.test(t)); // los nombres propios no salen de casa: usan la voz del móvil
mkdirSync("audio", { recursive: true });
const index = {};
const queue = texts.slice();
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let t; (t = queue.shift()) !== undefined;) {
    const file = createHash("sha1").update(t).digest("hex").slice(0, 12) + ".mp3";
    const path = "audio/" + file;
    for (let n = 0; n < 3 && !(existsSync(path) && statSync(path).size > 0); n++)
      await run("edge-tts", ["--voice", "it-IT-IsabellaNeural", `--text=${t}`, "--write-media", path]).catch(() => {});
    if (existsSync(path) && statSync(path).size > 0) index[t] = file;
  }
}));
writeFileSync("audio/index.json", JSON.stringify(index));
console.log(`${Object.keys(index).length}/${texts.length} audios`);
