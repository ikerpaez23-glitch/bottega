// Ilustraciones propias en SVG. Todo el contenido es fijo, sin datos externos.
const svg = (className, markup) => {
  const n = document.createElement("span");
  n.className = className;
  n.setAttribute("aria-hidden", "true");
  n.innerHTML = markup;
  return n;
};

export const skyline = () => svg("skyline", `<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7a36b"/><stop offset="1" stop-color="#fde3b0"/></linearGradient></defs>
<rect width="360" height="150" fill="url(#sky)"/><circle cx="292" cy="46" r="24" fill="#fff3cf"/>
<path d="M0 106q70-38 150-8t210-14v66H0z" fill="#8a9a5b"/>
<g fill="#f6e7d0"><rect x="96" y="82" width="86" height="44"/><rect x="194" y="44" width="22" height="82"/></g>
<path d="M104 82q2-42 35-48 33 6 35 48z" fill="#b5482f"/><path d="M139 34v48M121 41q-8 16-9 41M157 41q8 16 9 41" stroke="#f6e7d0" stroke-width="2" fill="none"/>
<rect x="134" y="22" width="10" height="13" fill="#f6e7d0"/><path d="M132 22l7-10 7 10z" fill="#b5482f"/>
<g fill="#2f6b3c"><rect x="194" y="56" width="22" height="4"/><rect x="194" y="78" width="22" height="4"/><rect x="194" y="100" width="22" height="4"/></g>
<g fill="#8a5a3c"><rect x="201" y="63" width="8" height="10" rx="4"/><rect x="201" y="86" width="8" height="10" rx="4"/></g>
<g fill="#e9b872"><rect x="14" y="96" width="34" height="30"/><rect x="50" y="88" width="30" height="38"/><rect x="232" y="94" width="36" height="32"/><rect x="272" y="86" width="28" height="40"/><rect x="304" y="100" width="44" height="26"/></g>
<g fill="#b5482f"><path d="M10 97l21-12 21 12zM47 89l18-12 18 12zM229 95l21-12 21 12zM269 87l17-12 17 12zM301 101l25-10 25 10z"/></g>
<rect y="124" width="360" height="26" fill="#5b93a8"/>
<path d="M0 120h360v10h-22a26 20 0 00-52 0h-40a30 22 0 00-60 0h-40a30 22 0 00-60 0H44a22 18 0 00-44 0z" fill="#c9925e"/></svg>`);

// [piel, pelo, peinado, ropa]
export const PEOPLE = {
  Sofia: ["#f1c7a3", "#4a2c1d", "long", "#7a4fb3"], Marco: ["#e6b08a", "#2a1c14", "short", "#2f6b8a"],
  Giulia: ["#f5d0b0", "#c9772f", "bun", "#2f7d4f"], Paolo: ["#d69a74", "#9b9b9b", "bald", "#a3392b"],
  Elena: ["#f3cbaa", "#e3b45a", "long", "#d0672f"], Bruno: ["#b97a55", "#141010", "curly", "#44506b"],
  Francesca: ["#efc4a0", "#6b1f2a", "bun", "#2a2a35"], Luca: ["#f0c29c", "#7a4a22", "curly", "#c0872b"],
  Conti: ["#eac0a0", "#d8d8d8", "short", "#5a3b2a"],
};

export function face(name, size = 64) {
  const [skin, hair, style, shirt] = PEOPLE[name];
  const top = {
    short: `<path d="M25 44q-2-28 25-29t25 29q-6-12-13-15-14 8-37 15z"/>`,
    long: `<path d="M22 78q-8-62 28-64t28 64H66V42Q48 44 36 30q-4 14-4 16v32z"/>`,
    bun: `<circle cx="50" cy="13" r="11"/><path d="M24 46q0-30 26-30t26 30q-10-20-26-19-18 0-26 19z"/>`,
    curly: `<g><circle cx="30" cy="34" r="11"/><circle cx="40" cy="22" r="12"/><circle cx="56" cy="21" r="12"/><circle cx="69" cy="32" r="12"/></g>`,
    bald: `<path d="M24 52q-1-12 4-18l3 18zM76 52q1-12-4-18l-3 18z"/>`,
  }[style];
  const glasses = name === "Conti" || name === "Francesca"
    ? `<g fill="none" stroke="#2a2019" stroke-width="2"><circle cx="39" cy="48" r="8"/><circle cx="61" cy="48" r="8"/><path d="M47 48h6"/></g>` : "";
  const node = svg("face", `<svg viewBox="0 0 100 100" width="${size}" height="${size}">
<circle cx="50" cy="50" r="50" fill="#fde3b0"/><path d="M18 92q4-24 32-24t32 24q-14 8-32 8t-32-8z" fill="${shirt}"/>
<rect x="43" y="62" width="14" height="12" rx="5" fill="${skin}"/><circle cx="50" cy="47" r="25" fill="${skin}"/><g fill="${hair}">${top}</g>
<g fill="#2a2019"><circle class="eye" cx="39" cy="48" r="3.5"/><circle class="eye" cx="61" cy="48" r="3.5"/></g>${glasses}
<path class="mouth" d="M41 60q9 8 18 0z" fill="#8c2f2a"/></svg>`);
  return node;
}
