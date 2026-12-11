// Orca pet: realistic-style killer whale, smooth vector art rendered to a sprite sheet.
// Frames are 384x416. ANIMS (name, frames, durations) is the single source for pet.json.

const FW = 384, FH = 416, SCALE = 1, COLS = 12;
const PET = { id: 'orca', displayName: 'Orca Pet', description: 'A killer whale that spy-hops, breaches and blows spouts.' };
const WL = 338; // waterline
const TAU = Math.PI * 2;
const f = (n) => +(+n).toFixed(2);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const rad = (d) => d * Math.PI / 180;
function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

const BODY = 'M 132 2 C 132 -14, 118 -26, 96 -32 C 70 -40, 30 -44, 0 -42 C -40 -38, -80 -24, -112 -12 ' +
  'L -128 -7 L -128 5 C -100 14, -60 30, -20 38 C 20 44, 70 40, 100 28 C 118 20, 130 12, 132 2 Z';
const FLUKE = 'M -122 -6 C -140 -10, -156 -24, -178 -31 C -173 -18, -168 -8, -159 -2 Q -165 0 -159 2 ' +
  'C -168 8, -173 18, -178 29 C -156 22, -140 10, -122 6 Z';
// paddle flipper, angled back-down along the body
const PEC = 'M 4 -2 C 10 10, 4 26, -12 40 C -24 50, -40 56, -48 50 C -54 44, -44 32, -32 22 C -20 12, -8 2, 4 -2 Z';
const WHITE = 'M 134 5 Q 116 12 98 12 C 80 14, 60 20, 40 24 C 14 27, -14 25, -34 18 C -54 11, -68 1, -80 -5 ' +
  'Q -90 -8 -86 2 C -80 12, -70 20, -56 30 L -56 70 L 150 70 Z';
// dorsal fin: upright and collapsed shapes, blended by `droop`
const FIN_UP = [40, -40, 32, -72, 12, -104, -14, -120, -10, -96, -12, -66, -24, -38];
const FIN_DOWN = [40, -40, 26, -60, 4, -74, -46, -66, -28, -58, -14, -50, -24, -38];
const HL_UP = [28, -42, 22, -66, 8, -92, -8, -110];
const HL_DOWN = [28, -42, 18, -56, 0, -66, -38, -63];
const lerpPts = (a, b, t) => a.map((v, i) => f(v + (b[i] - v) * t));
let UID = 0;
const waveY = (x, ph) => WL + 1.6 * Math.sin(x / 23 + ph) + 0.8 * Math.sin(x / 9 - ph * 2);
function wavePts(ph, rev) {
  const pts = [];
  for (let x = 0; x <= FW; x += 8) pts.push(`${x} ${f(waveY(x, ph))}`);
  return (rev ? pts.reverse() : pts).join(' L ');
}
const BELOW = (() => {
  const dx = 186 * Math.sqrt(1 - (8 / 48) ** 2);
  return `M ${f(192 - dx)} ${WL} L ${f(192 + dx)} ${WL} A 186 48 0 1 1 ${f(192 - dx)} ${WL} Z`;
})();

const DEFS = `<defs>
<linearGradient id="black" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46536a"/><stop offset=".16" stop-color="#1b222d"/><stop offset=".62" stop-color="#090c11"/><stop offset="1" stop-color="#202835"/></linearGradient>
<linearGradient id="white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e9eff4"/><stop offset="1" stop-color="#b9c7d4"/></linearGradient>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1428" stop-opacity="0"/><stop offset=".55" stop-color="#0a1428" stop-opacity="0"/><stop offset="1" stop-color="#0a1428" stop-opacity=".5"/></linearGradient>
<radialGradient id="pool" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#3d8fc9" stop-opacity=".95"/><stop offset=".55" stop-color="#1f6aa3" stop-opacity=".8"/><stop offset=".85" stop-color="#174f80" stop-opacity=".35"/><stop offset="1" stop-color="#123f68" stop-opacity="0"/></radialGradient>
<radialGradient id="glint"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#bfe6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="mist"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#e6f2fb" stop-opacity="0"/></radialGradient>
<filter id="b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1"/></filter>
<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="under" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0.18 0 0 0 0.02  0 0.28 0 0 0.1  0 0 0.38 0 0.22  0 0 0 0.5 0"/><feGaussianBlur stdDeviation="1.6"/></filter>
<linearGradient id="sheet" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".7" stop-color="#dff1ff" stop-opacity=".7"/><stop offset="1" stop-color="#bfe3ff" stop-opacity=".15"/></linearGradient>
<clipPath id="bodyClip" clipPathUnits="userSpaceOnUse"><path d="${BODY}"/></clipPath>
<clipPath id="above" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="${FW}" height="${WL}"/></clipPath>
<clipPath id="below" clipPathUnits="userSpaceOnUse"><path d="${BELOW}"/></clipPath>
<clipPath id="cell" clipPathUnits="userSpaceOnUse"><rect width="${FW}" height="${FH}"/></clipPath>
</defs>`;

// world position of a local orca point
function tp(o, [lx, ly]) {
  const r = rad(o.rot || 0), s = o.s || 1;
  return [o.x + s * (lx * Math.cos(r) - ly * Math.sin(r)), o.y + s * (lx * Math.sin(r) + ly * Math.cos(r))];
}

function orca(o) {
  const { x, y, rot = 0, s = 1, fluke = 0, pecN = 0, pecF = 0, droop = 0 } = o;
  const p = lerpPts(FIN_UP, FIN_DOWN, droop), h = lerpPts(HL_UP, HL_DOWN, droop);
  const fin = `M ${p[0]} ${p[1]} C ${p[2]} ${p[3]}, ${p[4]} ${p[5]}, ${p[6]} ${p[7]} C ${p[8]} ${p[9]}, ${p[10]} ${p[11]}, ${p[12]} ${p[13]} Z`;
  const rim = 'stroke="#93a9c4" stroke-opacity=".38" stroke-width="1.2" stroke-linejoin="round"';
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})">` +
    `<g transform="translate(62 24) rotate(${f(pecF - 6)}) scale(.82)"><path d="${PEC}" fill="#05070a"/></g>` +
    `<path d="${fin}" fill="url(#black)" ${rim}/>` +
    `<path d="M ${h[0]} ${h[1]} C ${h[2]} ${h[3]}, ${h[4]} ${h[5]}, ${h[6]} ${h[7]}" stroke="#8ea3c0" stroke-width="3" fill="none" opacity=".6" filter="url(#b1)"/>` +
    `<g transform="rotate(${f(fluke)} -126 0)"><path d="${FLUKE}" fill="url(#black)" ${rim}/>` +
    `<path d="M -126 -5 C -142 -10, -156 -22, -172 -28" stroke="#8ea3c0" stroke-width="2.4" fill="none" opacity=".5" filter="url(#b1)"/></g>` +
    `<path d="${BODY}" fill="url(#black)"/>` +
    `<g clip-path="url(#bodyClip)">` +
    `<path d="${WHITE}" fill="url(#white)"/>` +
    `<ellipse cx="-44" cy="-29" rx="30" ry="8" fill="#a7b1be" opacity=".75" filter="url(#b4)"/>` +
    `<ellipse cx="71" cy="-15" rx="21" ry="7.6" transform="rotate(10 71 -15)" fill="url(#white)"/>` +
    `<rect x="-180" y="-50" width="320" height="96" fill="url(#shade)"/>` +
    // blue light bounced up from the water onto the belly
    `<path d="M 124 16 C 84 40, 0 46, -104 12" stroke="#4aa3e0" stroke-width="6" fill="none" opacity=".4" filter="url(#b2)"/>` +
    `<path d="M 112 -24 C 80 -38, 30 -42, -40 -33" stroke="#b9cbe0" stroke-width="5" fill="none" opacity=".38" filter="url(#b2)"/>` +
    `<path d="M 124 -14 Q 116 -24 100 -28" stroke="#fff" stroke-width="2.6" fill="none" opacity=".55" filter="url(#b1)"/>` +
    `</g>` +
    `<path d="${BODY}" fill="none" ${rim}/>` +
    `<path d="M 131 6 Q 117 10 100 11" stroke="#000" stroke-width="1.4" fill="none" opacity=".55"/>` +
    `<circle cx="96" cy="-4" r="4.2" fill="#3a4556" opacity=".7"/>` +
    `<circle cx="96" cy="-4" r="3" fill="#040507"/><circle cx="97" cy="-5" r="1" fill="#fff" opacity=".85"/>` +
    `<g transform="translate(58 30) rotate(${f(pecN)})"><path d="${PEC}" fill="url(#black)" ${rim}/>` +
    `<path d="M 0 4 C 2 16, -10 30, -30 40" stroke="#8fa4bf" stroke-width="2.2" fill="none" opacity=".35" filter="url(#b1)"/></g>` +
    `</g>`;
}

// where the body crosses the waterline: [centerX, halfWidth] or null
function crossing(o) {
  const r = rad(o.rot || 0), s = o.s || 1, sn = Math.sin(r);
  if (Math.abs(sn) < 0.12) {
    const a = tp(o, [-150, 0]), b = tp(o, [128, 0]);
    if (Math.abs(o.y - WL) > 46 * s) return null;
    return [(a[0] + b[0]) / 2, Math.abs(b[0] - a[0]) / 2];
  }
  const lx = (WL - o.y) / (sn * s);
  if (lx < -165 || lx > 128) return null;
  const [cx] = tp(o, [lx, 0]);
  return [cx, Math.min(150 * s, (42 * s) / Math.abs(sn))];
}

const water = {
  pool: (ph) => `<ellipse cx="192" cy="346" rx="186" ry="48" fill="url(#pool)"/>` +
    `<path d="M ${f(70 + 6 * Math.sin(ph))} 332 Q 120 327 170 331" stroke="#d8efff" stroke-width="2" fill="none" opacity=".35" filter="url(#b1)"/>` +
    `<path d="M ${f(220 - 6 * Math.sin(ph))} 360 Q 270 356 318 359" stroke="#d8efff" stroke-width="2" fill="none" opacity=".25" filter="url(#b1)"/>` +
    `<path d="M ${f(110 + 5 * Math.cos(ph))} 372 Q 160 368 205 371" stroke="#d8efff" stroke-width="1.6" fill="none" opacity=".2" filter="url(#b1)"/>` +
    // twinkling sun glints on the surface
    [[78, 350], [300, 346], [236, 372], [140, 362]].map(([gx, gy], k) => {
      const tw = Math.sin(ph * 2 + k * 1.9);
      return tw > 0.3 ? `<ellipse cx="${gx}" cy="${gy}" rx="${f(3 + 3 * tw)}" ry="1" fill="#fff" opacity="${f(0.7 * tw)}"/>` : '';
    }).join(''),
  ripples: (cx, phase, k = 1, fade = 1) => range(3).map((j) => {
    const t = (phase + j / 3) % 1, rx = (30 + 90 * t) * k;
    if (rx > Math.min(cx, FW - cx) - 12) return ''; // keep rings inside the frame
    return `<ellipse cx="${f(cx)}" cy="${WL + 5}" rx="${f(rx)}" ry="${f(rx * 0.2)}" fill="none" stroke="#e8f6ff" stroke-width="${f(2.2 - t)}" opacity="${f(0.55 * (1 - t) * fade)}"/>`;
  }).join(''),
  foam: (cx, hw0) => {
    const k = hw0 > 80 ? 0.35 : 1; // lying flat: soft wash, not a bright bar
    const hw = Math.min(hw0, cx - 24, FW - cx - 24); // stay inside the frame
    return `<ellipse cx="${f(cx)}" cy="${WL + 2}" rx="${f(hw + 10)}" ry="${f(7 * (k < 1 ? 0.7 : 1))}" fill="#fff" opacity="${f(0.8 * k)}" filter="url(#b2)"/>` +
      range(6).map((j) => `<circle cx="${f(cx - hw + (2 * hw * j) / 5)}" cy="${WL + 2 + (j % 2) * 3}" r="${2 + (j % 3)}" fill="#fff" opacity="${f(0.7 * k)}"/>`).join('');
  },
  splash: (cx, t, power = 1, seed = 1, bias = 0) => {
    if (t < 0 || t > 1.25) return '';
    const r = rng(seed);
    let out = '';
    // crown: tapered water sheets that rise and fall back
    const H = 46 * power * Math.sin(Math.PI * Math.min(1, t / 1.05));
    if (H > 2) {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5, base = cx + u * 44 * power, lean = u * 50 * power * (0.4 + t);
        const h = H * (0.55 + 0.45 * Math.cos(u * Math.PI)) * (0.85 + 0.3 * r());
        const w = (5 + 3 * r()) * power;
        out += `<path d="M ${f(base - w)} ${WL + 2} Q ${f(base + lean * 0.4 - w * 0.4)} ${f(WL - h * 0.6)} ${f(base + lean)} ${f(WL - h)} ` +
          `Q ${f(base + lean * 0.4 + w * 0.4)} ${f(WL - h * 0.6)} ${f(base + w)} ${WL + 2} Z" fill="url(#sheet)" opacity="${f(Math.min(1, 1.25 - t))}"/>`;
      }
      out += `<ellipse cx="${f(cx)}" cy="${WL + 1}" rx="${f(30 * power)}" ry="6" fill="#fff" opacity="${f(0.6 * (1 - t / 1.25))}" filter="url(#b2)"/>`;
    }
    const n = Math.round(16 * power);
    for (let i = 0; i < n; i++) {
      const a = rad(bias + (r() - 0.5) * 120), sp = (110 + r() * 130) * power, sz = (1.6 + r() * 3.6) * Math.sqrt(power);
      const px = cx + Math.sin(a) * sp * t * 0.8, py = WL - Math.cos(a) * sp * t + 300 * t * t;
      if (py > WL + 4) continue;
      out += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(sz)}" ry="${f(sz * 1.25)}" fill="#ffffff" stroke="#9fd0f2" stroke-width=".8" opacity="${f(Math.max(0, 0.95 - t * 0.6))}"/>`;
    }
    return out;
  },
  spout: (x, y, t) => {
    if (t <= 0 || t >= 1) return '';
    const rise = Math.min(1, t * 1.8), fade = (1 - t) ** 0.8, r = rng(77);
    let out = '';
    // bushy mist column that widens as it rises
    for (let k = 0; k < 18; k++) {
      const u = k / 17, hgt = 130 * rise * u, spread = (6 + 28 * u) * rise;
      const cx = x + 3 * u + spread * 0.5 * Math.sin(k * 2.1 + t * 3);
      out += `<circle cx="${f(cx)}" cy="${f(y - hgt)}" r="${f(7 + 15 * u * (0.5 + t))}" fill="url(#mist)" opacity="${f(0.75 * fade)}" filter="url(#b4)"/>`;
    }
    // droplets falling out of the plume
    for (let k = 0; k < 12; k++) {
      const u = 0.3 + 0.7 * r(), side = (r() - 0.5) * 2;
      const px = x + side * 30 * u * rise, py = y - 118 * rise * u + 40 * t * t * r();
      out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(0.9 + r() * 1.2)}" fill="#fff" opacity="${f(0.85 * fade)}"/>`;
    }
    return out;
  },
  glint: (x, y, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><circle r="9" fill="url(#glint)"/>` +
    `<path d="M0 -9 Q1 -1 9 0 Q1 1 0 9 Q-1 1 -9 0 Q-1 -1 0 -9Z" fill="#fff"/></g>`,
  bubbles: (x, y, k) => range(5).map((j) => {
    const t = ((k / 12) + j / 5) % 1;
    return `<circle cx="${f(x + 8 * Math.sin(t * 9 + j))}" cy="${f(y - 70 * t)}" r="${f(2.5 + j % 3)}" fill="#d8f0ff" fill-opacity=".25" stroke="#e8f7ff" stroke-width="1.2" opacity="${f(1 - t)}"/>`;
  }).join(''),
  cloud: (k) => {
    const dx = 3 * Math.sin(k / 12 * TAU);
    let out = `<g transform="translate(${f(206 + dx)} 150)">` +
      `<g filter="url(#b2)" opacity=".92"><ellipse cx="0" cy="10" rx="64" ry="20" fill="#3f4856"/>` +
      `<circle cx="-28" cy="-2" r="25" fill="#56606f"/><circle cx="8" cy="-14" r="31" fill="#66717f"/>` +
      `<circle cx="40" cy="2" r="21" fill="#4e5866"/></g>` +
      `<path d="M -14 -36 Q 8 -46 30 -36" stroke="#a3adba" stroke-width="5" fill="none" opacity=".45" filter="url(#b2)"/>`;
    for (let j = 0; j < 7; j++) {
      const t = ((k / 12) * 2 + j / 7) % 1, rx = -48 + j * 16;
      out += `<path d="M ${rx} ${f(28 + 140 * t)} l -4 14" stroke="#9cc6ea" stroke-width="2" stroke-linecap="round" opacity="${f(0.8 * (1 - t))}"/>`;
    }
    return out + '</g>';
  },
};

function scene(o, ex = {}) {
  const ph = ex.ph || 0;
  let s = water.pool(ph);
  if (ex.reflect) s += `<ellipse cx="${f(ex.reflect[0])}" cy="${WL + 10}" rx="${f(ex.reflect[1])}" ry="10" fill="#06111f" opacity=".3" filter="url(#b4)"/>`;
  // gently moving waterline instead of a ruler-straight cut
  const id = ++UID, wph = ph * 2;
  s += `<clipPath id="ab${id}" clipPathUnits="userSpaceOnUse"><path d="M 0 0 L ${FW} 0 L ${wavePts(wph, true)} Z"/></clipPath>` +
    `<clipPath id="be${id}" clipPathUnits="userSpaceOnUse"><path d="M ${wavePts(wph, false)} L ${FW} ${FH} L 0 ${FH} Z"/></clipPath>`;
  s += `<g clip-path="url(#below)"><g clip-path="url(#be${id})"><g filter="url(#under)">${orca(o)}</g></g></g>`;
  const cr = crossing(o);
  if (cr) s += water.ripples(cr[0], ex.ripple ?? ph / TAU, ex.rk || 1);
  (ex.ringsAt || []).forEach(([cx, p, k, a]) => { s += water.ripples(cx, p, k, a); });
  (ex.under || []).forEach((u) => { s += u; });
  s += `<g clip-path="url(#ab${id})">${orca(o)}</g>`;
  // bright meniscus where the body meets the water
  if (cr) {
    const x0 = Math.max(16, cr[0] - cr[1]), x1 = Math.min(FW - 16, cr[0] + cr[1]);
    let d = '';
    for (let x = x0; x <= x1; x += 6) d += `${d ? 'L' : 'M'} ${f(x)} ${f(waveY(x, wph) - 0.6)} `;
    s += `<path d="${d}" stroke="#e9f7ff" stroke-width="1.6" fill="none" opacity=".55" filter="url(#b1)"/>`;
  }
  if (cr && ex.foam !== false) s += water.foam(cr[0], cr[1]);
  (ex.fx || []).forEach((u) => { s += u; });
  return s;
}

// ---------- animations ----------
const spy = { x: 182, y: 244, rot: -75, s: 1.12 };

// Two splashes per loop. Each keeps one seed for its whole life, so its droplets fly in arcs, and the
// previous one plays on to its end while the next one starts, so no crown vanishes mid-air.
const cycleSplash = (x, ph2, power, seed, bias) => {
  const u = ph2 % 1, c = Math.floor(ph2 + 1e-9) % 2;
  return water.splash(x, u, power, seed + c, bias) + water.splash(x, u + 1, power, seed + (c + 1) % 2, bias);
};
const porpoise = (n, amp, tilt, s, fl, spray) => range(n).map((i) => {
  const p = i / n * TAU;
  const o = { x: 206, y: 312 - amp * Math.sin(p), rot: -tilt * Math.cos(p), s, fluke: fl * Math.sin(p + 1.2), pecN: 10 * Math.sin(p) };
  const head = tp(o, [128, 0]), tail = tp(o, [-140, 0]);
  const fx = [];
  const t0 = ((p / TAU) + 1) % 1;
  fx.push(cycleSplash(head[0] - 10, 2 * t0, spray, 3, 25));
  fx.push(cycleSplash(tail[0] + 20, 2 * (t0 + 0.25), spray * 0.7, 11, -30));
  const wx0 = Math.max(14, tail[0] - 30), wx1 = Math.min(370, head[0]);
  const wake = `<path d="M ${f(wx0)} ${WL + 4} Q ${f((wx0 + wx1) / 2)} ${WL - 2} ${f(wx1)} ${WL + 2}" stroke="#fff" stroke-width="5" fill="none" opacity=".55" filter="url(#b2)"/>`;
  return scene(o, { ph: p, ripple: i / n, under: [wake], fx });
});
const runRight = porpoise(8, 30, 14, 0.9, 20, 0.75);
const working = porpoise(10, 46, 22, 0.86, 28, 1.0);

const waving = range(8).map((i) => {
  const p = i / 8 * TAU;
  const o = { ...spy, rot: -75 + 4 * Math.sin(p), pecN: -25 + 40 * Math.sin(p), pecF: 10 * Math.sin(p + 1) };
  const fin = tp(o, [40, 70]);
  const fx = Math.sin(p) > 0.7 ? [water.glint(fin[0] + 6, fin[1] - 4, 0.8)] : [];
  return scene(o, { ph: p, ripple: i / 8, fx });
});

const jumpKeys = [
  [196, 392, -82, 0.15], [202, 312, -74, 0.35], [210, 240, -62, 0.6], [222, 200, -42, 0.85],
  [232, 196, -16, 1.1], [240, 232, 12, null], [246, 298, 30, null], [250, 372, 42, null],
];
const jumping = jumpKeys.map(([x, y, rot, t], i) => {
  const o = { x, y, rot, s: 0.9, fluke: i < 4 ? 14 : -10, pecN: i < 4 ? 20 : -10 };
  const fx = [];
  if (t !== null) fx.push(water.splash(196, t, 1.1, 7, 0));
  if (i >= 5) fx.push(water.splash(244, (i - 5) * 0.32 + 0.08, 1.15, 19, 0));
  const rings = i >= 2 ? [[196, Math.min(1, (i - 2) / 6), 1]] : [];
  return scene(o, { ph: i / 8 * TAU, ringsAt: rings, fx, reflect: i >= 3 && i <= 5 ? [x, 60] : null });
});

// resting at the surface: head, back and fin well out of the water
const rest = { x: 200, y: WL - 4, rot: -4, s: 1.05 };

const failed = range(12).map((i) => {
  const ph = i / 12 * TAU;
  const o = { ...rest, y: WL + 4 + 3 * Math.sin(ph), rot: 3 + 1.5 * Math.sin(ph), droop: 1, pecN: 30 };
  const bh = tp(o, [60, -38]);
  return scene(o, { ph, ripple: i / 12, rk: 0.8, fx: [water.bubbles(bh[0], bh[1], i), water.cloud(i)] });
});

// idle: slow breathing at the surface, one spout per long loop
const IDLE_BOB = [0, 0.5, 1, 1.4, 1.6, 1.4, 1, 0.6, 0.3, 0.1, 0, 0];
const idle = range(12).map((i) => {
  const b = IDLE_BOB[i];
  const o = { ...rest, y: rest.y - 4 * b, rot: rest.rot - 1.5 * b, pecN: 24 + 4 * b, fluke: 5 * Math.sin(i / 12 * TAU) };
  const bh = tp(o, [62, -38]);
  return scene(o, { ph: i / 12 * TAU, ripple: i / 12, rk: 0.85, fx: [water.spout(bh[0], bh[1], (i - 2) / 7)] });
});

// waiting: spy-hop, peeking around
const waiting = range(12).map((i) => {
  const ph = i / 12 * TAU;
  const look = Math.sin(ph);
  const o = { ...spy, x: spy.x + 4 * look, y: spy.y + 5 * Math.sin(ph * 2), rot: -75 + 7 * look,
    pecN: 10 * Math.sin(ph + 1), pecF: -8 * look };
  return scene(o, { ph, ripple: i / 12 });
});

// review: rest at the surface with a few twinkles, dip the nose and lift the tail, then a low forward
// leap with sparkles, splash back in and resurface.
// Lower and longer than the hover breach. Each splash plays out to its end (t past 1.2) and its
// rings fade out, so nothing is cut off when the loop wraps to the rest pose.
// [x, y, rot, fluke, pecN, launch splash t, re-entry splash t, sparkle strength]
const reviewKeys = [
  [200, WL - 4, -6, 10, 22, null, null, 0.45],
  [198, WL + 2, 8, 22, 32, null, null, 0.3],
  [204, 362, 20, 18, 30, null, null, 0],
  [184, 372, -48, -12, 10, 0.12, null, 0],
  [192, 300, -54, 16, 20, 0.42, null, 0.3],
  [206, 246, -34, 10, 30, 0.74, null, 0.7],
  [224, 228, -6, -6, 38, 1.05, null, 1],
  [242, 248, 22, -14, 44, 1.22, null, 0.7],
  [252, 304, 40, -10, -10, null, 0.14, 0.3],
  [252, 372, 50, 8, -10, null, 0.52, 0],
  [222, 352, 8, 14, 18, null, 0.94, 0],
  [206, WL + 1, -3, 2, 24, null, 1.22, 0],
];
const review = reviewKeys.map(([x, y, rot, fluke, pecN, launch, entry, spark], i) => {
  const p = i / 12 * TAU;
  const o = { x, y, rot, s: 0.95, fluke, pecN };
  const fx = [];
  if (launch !== null) fx.push(water.splash(188, launch, 1, 5, -10));
  if (entry !== null) fx.push(water.splash(252, entry, 1.1, 17, 10));
  const sparks = [[-60, -70], [70, -86], [130, -30], [-150, -40], [20, 60]];
  sparks.forEach(([lx, ly], j) => {
    const tw = spark * (0.55 + 0.45 * Math.sin(i * 1.9 + j * 2.3));
    if (tw > 0.2) {
      const [gx, gy] = tp({ x, y, rot: 0, s: 1 }, [lx, ly]);
      const sc = 0.7 + 0.9 * tw, m = 9 * sc + 4; // big enough to read at Orca's 60 px minimum
      if (gx < m || gx > FW - m || gy < m) return; // a sparkle never touches the frame edge
      fx.push(water.glint(gx, gy, sc));
    }
  });
  const launchFade = [1, 1, 0.7, 0.4, 0.15], entryFade = [1, 0.55, 0.2];
  const rings = i >= 9 ? [[252, (i - 9) / 4, 1, entryFade[i - 9]]]
    : i >= 3 && i <= 7 ? [[188, (i - 3) / 5, 0.9, launchFade[i - 3]]] : [];
  return scene(o, { ph: p, ripple: i / 12, rk: 0.85, ringsAt: rings, fx, reflect: y < WL - 30 ? [x, 56] : null });
});

const ms = (n, v) => Array(n).fill(v);
const ANIMS = [
  ['idle', idle, [2200, 220, 200, 150, 150, 150, 160, 170, 200, 400, 600, 900]],
  ['running-right', runRight, ms(8, 90)],
  ['running-left', runRight, ms(8, 90)],
  ['waving', waving, ms(8, 110)],
  ['jumping', jumping, [140, 100, 100, 120, 120, 100, 100, 180]],
  ['failed', failed, ms(12, 150)],
  // waiting holds frames 3 and 9, where it looks furthest to each side, so it reads as peeking
  ['waiting', waiting, [160, 170, 190, 420, 190, 170, 160, 170, 190, 420, 190, 170]],
  ['running', working, ms(10, 95)],
  ['review', review, [900, 450, 150, 110, 100, 110, 150, 110, 100, 120, 170, 320]],
];

function sheet() {
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${COLS * FW * SCALE}" height="${ANIMS.length * FH * SCALE}">${DEFS}`;
  ANIMS.forEach(([name, frames], row) => {
    frames.forEach((svg, col) => {
      const x = col * FW * SCALE, y = row * FH * SCALE;
      const t = name === 'running-left'
        ? `translate(${x + FW * SCALE} ${y}) scale(${-SCALE} ${SCALE})`
        : `translate(${x} ${y}) scale(${SCALE})`;
      out += `<g transform="${t}"><g clip-path="url(#cell)">${svg}</g></g>`;
    });
  });
  return out + '</svg>';
}

if (typeof document !== 'undefined') document.body.innerHTML = sheet();
if (typeof module !== 'undefined') module.exports = { ANIMS, FW, FH, SCALE, COLS, PET };
