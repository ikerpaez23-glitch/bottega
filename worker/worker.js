// Cloudflare Worker: entrega un permiso de un solo uso para hablar con Gemini en directo.
// La clave (secreto GEMINI_KEY) no sale de aquí. Solo responde a la app (token de App Check válido).
const PROJECT = "969259031111";
const ORIGIN = "https://ikerpaez23-glitch.github.io";
const JWKS = "https://firebaseappcheck.googleapis.com/v1/jwks";
const MODEL = "models/gemini-4-live";

const bytes = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(bytes(s)));

export async function valid(token, keys, now = Date.now() / 1000) {
  try {
    const [h, p, sig] = token.split(".");
    const head = json(h), body = json(p);
    const jwk = keys.find(k => k.kid === head.kid);
    if (head.alg !== "RS256" || !jwk || !(body.exp > now)) return false;
    if (body.iss !== `https://firebaseappcheck.googleapis.com/${PROJECT}` || ![body.aud].flat().includes(`projects/${PROJECT}`)) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, bytes(sig), new TextEncoder().encode(`${h}.${p}`));
  } catch { return false; }
}

export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Headers": "x-app-check", "Access-Control-Allow-Methods": "POST", Vary: "Origin" };
    const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || req.headers.get("Origin") !== ORIGIN) return reply(403, { error: "no" });
    const { keys } = await (await fetch(JWKS, { cf: { cacheTtl: 3600 } })).json();
    if (!await valid(req.headers.get("x-app-check") ?? "", keys)) return reply(401, { error: "app" });
    if (!env.GEMINI_KEY) return reply(500, { error: "sin clave" });
    const at = mins => new Date(Date.now() + mins * 60000).toISOString();
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: { "x-goog-api-key": env.GEMINI_KEY, "Content-Type": "application/json" },
      // El permiso vale para una llamada y solo para el modelo de voz.
      body: JSON.stringify({ uses: 1, newSessionExpireTime: at(2), expireTime: at(30),
        bidiGenerateContentSetup: { model: MODEL }, fieldMask: "model" }),
    });
    const out = await res.json();
    return res.ok ? reply(200, { token: out.name }) : reply(res.status, { error: out.error?.message ?? "google" });
  },
};
