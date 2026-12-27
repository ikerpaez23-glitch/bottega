// Llamada en directo con Gemini (voz a voz): el micrófono va seguido y se le puede cortar.
import { LIVE_URL } from "./config.js";

const WS = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=";

export const b64 = bytes => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(bin);
};
export const pcm16 = samples => new Uint8Array(Int16Array.from(samples, x => Math.max(-1, Math.min(1, x)) * 32767).buffer);
export const floats = data => Float32Array.from(new Int16Array(Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer), x => x / 32768);

export const setup = (system, voiceName) => ({ setup: {
  model: "models/gemini-4-live",
  generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } } },
  systemInstruction: { parts: [{ text: system }] },
  inputAudioTranscription: {}, outputAudioTranscription: {},
} });

// ctx y stream vienen del toque del botón. on: state(nombre), turn(dicho, respuesta), closed().
// Devuelve la función de colgar; lanza si no llega a conectar.
export async function open({ ctx, stream, appToken, system, voiceName, on }) {
  const res = await fetch(LIVE_URL, { method: "POST", headers: { "x-app-check": appToken }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`permiso ${res.status}`);
  const ws = new WebSocket(WS + (await res.json()).token);
  const playing = new Set();
  let at = 0, said = "", heard = "", node, source, done = false;
  const send = m => ws.readyState === 1 && ws.send(JSON.stringify(m));
  const silence = () => { playing.forEach(x => { x.onended = null; x.stop(); }); playing.clear(); at = 0; };
  const close = () => {
    if (done) return;
    done = true;
    silence(); node && (node.onaudioprocess = null); source?.disconnect(); node?.disconnect(); ws.close();
  };
  const flush = () => { if (said || heard) on.turn(said.trim(), heard.trim()); said = heard = ""; };
  const play = data => {
    const samples = floats(data);
    const buf = ctx.createBuffer(1, samples.length, 24000);
    buf.getChannelData(0).set(samples);
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(ctx.destination);
    at = Math.max(at, ctx.currentTime + 0.05);
    src.start(at); at += buf.duration;
    playing.add(src); on.state("talking");
    src.onended = () => { playing.delete(src); if (!playing.size) on.state("listening"); };
  };

  await new Promise((ok, fail) => {
    const timer = setTimeout(() => { fail(new Error("tarda")); close(); }, 10000);
    ws.onopen = () => send(setup(system, voiceName));
    ws.onclose = e => { clearTimeout(timer); fail(new Error(`cerrado ${e.code} ${e.reason}`)); if (!done) { flush(); close(); on.closed(); } };
    let queue = Promise.resolve(); // los mensajes llegan como Blob: se leen en orden
    ws.onmessage = e => { queue = queue.then(async () => {
      const m = JSON.parse(typeof e.data === "string" ? e.data : await e.data.text());
      if (m.setupComplete) { clearTimeout(timer); return ok(); }
      const c = m.serverContent;
      if (!c || done) return;
      if (c.interrupted) { silence(); on.state("listening"); flush(); }
      said += c.inputTranscription?.text ?? "";
      heard += c.outputTranscription?.text ?? "";
      for (const part of c.modelTurn?.parts ?? []) if (part.inlineData) play(part.inlineData.data);
      if (c.turnComplete) flush();
    }).catch(console.error); };
  });

  source = ctx.createMediaStreamSource(stream);
  // shortcut: ScriptProcessor está obsoleto pero va en todos los móviles; pasar a AudioWorklet si lo quitan.
  node = ctx.createScriptProcessor(4096, 1, 1);
  node.onaudioprocess = e => send({ realtimeInput: { audio: { mimeType: `audio/pcm;rate=${ctx.sampleRate}`, data: b64(pcm16(e.inputBuffer.getChannelData(0))) } } });
  source.connect(node); node.connect(ctx.destination);
  on.state("listening");
  send({ realtimeInput: { text: "(Empieza tú la conversación.)" } });
  return close;
}
