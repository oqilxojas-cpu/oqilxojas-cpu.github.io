// Kuzov: haqiqiy yon ko'rinish + kesimlar bo'yicha yasaladi, detallar (oyna, eshik, chiroq, panjara) 4 tomonlama chizmadan tushadi.
// O'lchov metrda. x - old bamperdan orqaga, y - yerdan balandlik, e - o'rtadan yonga.
import * as THREE from 'three';
import { sil, lerp, qis } from './dunyo.js';
const { sin, cos, abs, max, min, PI, hypot, pow } = Math;

// nuqtalardan oshib ketmaydigan silliq chiziq
export function chiziq(p) {
  const n = p.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m.push(d[0]); for (let i = 1; i < n - 1; i++) { const a = d[i - 1], b = d[i], h0 = p[i][0] - p[i - 1][0], h1 = p[i + 1][0] - p[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m.push(a * b <= 0 ? 0 : (w1 + w2) / (w1 / a + w2 / b)); } m.push(d[n - 2]);
  return x => { if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
}
export function andoza(o) {
  const T = chiziq(o.tepa), B = chiziq(o.bel), F = chiziq(o.old), Q = chiziq(o.orqa), [pf, ef, pr, er] = o.reja;
  const en = x => o.W / 2 * (1 - (1 - pf) * pow(max(0, 1 - x / .85), ef) - (1 - pr) * pow(max(0, 1 - (o.L - x) / .85), er));
  const g = x => sil(.03, .3, T(x) - B(x));
  const relsY = x => lerp(B(x) + (T(x) - B(x)) * .72, T(x) - o.tomQ, g(x)), relsE = x => lerp(en(x) * .84, min(o.tomE, en(x) * .84), sil(.05, .5, T(x) - B(x)));
  const past = x => o.past + .1 * pow(max(0, 1 - x / .5), 2) + .12 * pow(max(0, 1 - (o.L - x) / .55), 2);
  return { ...o, T, B, F, Q, en, relsY, relsE, past, gr: o.R + .042 };
}
const KS = [1, 2, 2, 8, 8, 3, 1, 5, 4, 5]; // har bo'lakdagi oraliq nuqtalar
function kesim(a, x) {
  const w = a.en(x), t = a.T(x), b = a.B(x), p = a.past(x), ry = a.relsY(x), re = a.relsE(x), gg = sil(.03, .3, t - b), k = lerp(p, b, a.qirra);
  const P = [[0, p], [w * .88, p], [w * .955, p + .07], [w, lerp(p, b, .45)], [w * .99, k], [w * .955, b - .012], [w * .955 - .012 - .02 * gg, b + .008], [re, ry], [re * .72, lerp(ry, t, .8)], [0, t]], R = [0, .05, .05, .2, .035, .02, .02, .055, .2, 0], O = [P[0]];
  for (let i = 1; i < P.length - 1; i++) { const A = P[i - 1], C = P[i], D = P[i + 1], l1 = hypot(A[0] - C[0], A[1] - C[1]) || 1e-6, l2 = hypot(D[0] - C[0], D[1] - C[1]) || 1e-6, r = min(R[i], l1 * .46, l2 * .46), u = [C[0] + (A[0] - C[0]) / l1 * r, C[1] + (A[1] - C[1]) / l1 * r], v = [C[0] + (D[0] - C[0]) / l2 * r, C[1] + (D[1] - C[1]) / l2 * r], z = O[O.length - 1], n = KS[i - 1]; for (let j = 1; j <= n; j++) O.push([lerp(z[0], u[0], j / n), lerp(z[1], u[1], j / n)]); for (let j = 1; j <= 3; j++) { const f = j / 3; O.push([(1 - f) * (1 - f) * u[0] + 2 * f * (1 - f) * C[0] + f * f * v[0], (1 - f) * (1 - f) * u[1] + 2 * f * (1 - f) * C[1] + f * f * v[1]]); } if (i === 7) O.S = O.length - 2; }
  { const z = O[O.length - 1], n = 6; for (let j = 1; j <= n; j++) O.push([lerp(z[0], 0, j / n), lerp(z[1], t, j / n)]); } return O;
}
export function kuzovGeo(a, N = 76) {
  const st = [], r = .045, L = a.L; for (const k of [0, .3, .6, .85]) st.push([0, k, r]); for (let i = 0; i <= 4; i++) { const f = i / 4 * PI / 2; st.push([r * (1 - cos(f)), 1, r * (1 - sin(f))]); }
  for (let i = 1; i < N; i++) st.push([lerp(r, L - r, i / N), 1, 0]); for (let i = 4; i >= 0; i--) { const f = i / 4 * PI / 2; st.push([L - r * (1 - cos(f)), 1, r * (1 - sin(f))]); } for (const k of [.85, .6, .3, 0]) st.push([L, k, r]);
  const P = [], S = [], I = []; let n = 0, ch = 0;
  for (const [x, k, ich] of st) {
    const c = kesim(a, x), yc = (a.past(x) + a.T(x)) / 2, hh = (a.T(x) - a.past(x)) / 2, w = a.en(x); n = c.length; ch = c.S; const fa = 1 - sil(0, .75, x), fo = 1 - sil(0, .75, L - x);
    c.forEach(([e, y], j) => { e = e * (1 - ich / w) * k; y = yc + (y - yc) * (1 - ich / hh) * k; for (const q of [a.xf, a.xr]) { const d = hypot(x - q, y - a.R); if (y > .1 && j < ch) e += .013 * Math.exp(-pow((d - a.gr - .025) / .04, 2)) * sil(.5, .8, e / w); }
      const m = e / (a.W / 2); P.push(e, y, x + fa * (a.F(y) + a.yoy[0] * m * m) - fo * (a.Q(y) + a.yoy[1] * m * m) - L / 2); S.push(j, e / a.relsE(x)); });
  }
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < n - 1; j++) { const q = i * n + j; I.push(q, q + 1, q + n, q + 1, q + n + 1, q + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const nn = g.attributes.normal, m = P.length / 3;
  let s = 0; for (let i = 0; i < m; i++) s += nn.getX(i) * P[i * 3]; const y = s < 0 ? -1 : 1, V = new THREE.Vector3(), P2 = [], N2 = [], S2 = [], I2 = [];
  for (const b of [1, -1]) for (let i = 0; i < m; i++) { V.fromBufferAttribute(nn, i).multiplyScalar(y); if (i % n === 0 || i % n === n - 1) V.x = 0; if (V.lengthSq() < .01) V.set(0, 0, P[i * 3 + 2] < 0 ? -1 : 1); V.normalize(); P2.push(P[i * 3] * b, P[i * 3 + 1], P[i * 3 + 2]); N2.push(V.x * b, V.y, V.z); S2.push(S[i * 2], S[i * 2 + 1] * b); }
  for (let i = 0; i < I.length; i += 3) { const [p, q, t] = [I[i], I[i + 1], I[i + 2]]; y > 0 ? I2.push(p, q, t, p + m, t + m, q + m) : I2.push(p, t, q, p + m, q + m, t + m); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); G.setAttribute('aS', new THREE.Float32BufferAttribute(S2, 2)); G.setIndex(I2); G.userData.S = ch; return G;
}

/* ---------- Chizma: 1024x1024 da yon, old, orqa, tepa ko'rinish ---------- */
const U = { // [rang, g'adir-budurlik, metall, yonish: .5 old, 1 orqa]
  shisha: ['#0a0e12', .04, 0, 0], shisha2: ['#1a2126', .06, 0, 0], qora: ['#0f1012', .55, 0, 0], plast: ['#1d1f22', .7, 0, 0], xrom: ['#dfe2e6', .14, 1, 0], kul: ['#8c9197', .35, .8, 0], tilla: ['#d79a22', .25, .7, 0], qizil: ['#8d0909', .12, 0, 1], qizil2: ['#c81a12', .1, 0, 1], toq: ['#3a0405', .12, 0, .75], oq: ['#dfe4e8', .1, .1, 0], amber: ['#c4610c', .12, 0, 0], uy: ['#30363d', .1, .4, 0], uy2: ['#6d757e', .12, .7, 0], linza: ['#f2f6fa', .05, .2, .5], drl: ['#ffffff', .1, 0, .5], raqam: ['#f1f1ec', .4, 0, 0], yozuv: ['#cfd3d8', .2, .8, 0], tirqish: ['rgba(0,0,0,.8)', .8, 0, 0], soya: ['rgba(0,0,0,.28)', .5, 0, 0], yorug: ['rgba(255,255,255,.35)', .3, 0, 0] };
export function chizma(a) {
  const chiz = maska => {
    const Z = maska ? 512 : 1024, k = Z / 1024, c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d'), s1 = 1024 / a.L, H = a.fh || 1.21, Ho = a.fo || 1.21;
    const st = n => { const u = U[n]; if (!maska) return u[0]; const al = /rgba.*,(.*)\)/.exec(u[0]); return `rgba(${u[1] * 255 | 0},${u[2] * 255 | 0},${u[3] * 255 | 0},${al ? al[1] * (n === 'yorug' ? 0 : 1) : 1})`; };
    const pan = { yon: () => { g.setTransform(s1 * k, 0, 0, -400 / 1.9 * k, 0, 400 * k); }, old: () => g.setTransform(256 * k, 0, 0, -306 / Ho * k, 256 * k, 710 * k), orqa: () => g.setTransform(256 * k, 0, 0, -306 / H * k, 768 * k, 710 * k), tepa: () => g.setTransform(s1 * k, 0, 0, 150 * k, 0, 866 * k) }, chek = { yon: [0, 0, 1024, 400], old: [0, 404, 512, 306], orqa: [512, 404, 512, 306], tepa: [0, 714, 1024, 306] };
    const Q = {
      a, g, maska, panel(n, f) { g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.beginPath(); g.rect(...chek[n]); g.clip(); pan[n](); f(); g.restore(); },
      yol(p, yum = 0) { g.beginPath(); if (!yum) { p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); return; } const n = p.length; const o = (A, C) => { const l = hypot(A[0] - C[0], A[1] - C[1]), r = min(yum, l * .45) / (l || 1); return [C[0] + (A[0] - C[0]) * r, C[1] + (A[1] - C[1]) * r]; }; for (let i = 0; i < n; i++) { const A = p[(i + n - 1) % n], C = p[i], D = p[(i + 1) % n], u = o(A, C), v = o(D, C); i ? g.lineTo(...u) : g.moveTo(...u); g.quadraticCurveTo(C[0], C[1], v[0], v[1]); } g.closePath(); },
      ikki(p, f) { f(p); f(p.map(q => [-q[0], q[1]])); },
      tola(p, n, yum = 0) { Q.yol(p, yum); g.fillStyle = st(n); g.fill(); },
      cheti(p, n, en, yum = 0) { Q.yol(p, yum); g.strokeStyle = st(n); g.lineWidth = en; g.lineJoin = 'round'; g.stroke(); },
      chiz(p, n = 'tirqish', en = .009) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.strokeStyle = st(n); g.lineWidth = en; g.lineCap = 'round'; g.stroke(); },
      doira(x, y, r, n, sx = 1) { g.beginPath(); g.ellipse(x, y, r * sx, r, 0, 0, 6.3); g.fillStyle = st(n); g.fill(); },
      ichida(p, yum, f) { g.save(); Q.yol(p, yum); g.clip(); f(); g.restore(); },
      matn(m, x, y, b, n, qal = 800, enx) { g.save(); g.translate(x, y); g.scale(.01, -.01); g.fillStyle = st(n); g.font = `${qal} ${b * 100}px Barlow,Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, 0, 0, enx ? enx * 100 : undefined); g.restore(); },
      // tayyor bo'laklar
      raqam(y, t = a.raqam) { const w = .26, h = .056; Q.tola([[-w - .012, y - h - .01], [w + .012, y - h - .01], [w + .012, y + h + .01], [-w - .012, y + h + .01]], 'qora', .01); Q.tola([[-w, y - h], [w, y - h], [w, y + h], [-w, y + h]], 'raqam', .008); Q.chiz([[-.165, y - h], [-.165, y + h]], 'qora', .005); Q.matn(t[0], -.213, y - .003, .082, 'qora', 800, .085); Q.matn(t[1], .02, y - .003, .086, 'qora', 800, .33); if (!maska) { g.fillStyle = '#1a9ad6'; g.fillRect(.215, y + .012, .035, .012); g.fillStyle = '#1f9e4b'; g.fillRect(.215, y - .014, .035, .012); } },
      nishon(y, s = 1) { Q.tola([[-.085 * s, y - .02 * s], [.085 * s, y - .02 * s], [.085 * s, y + .02 * s], [-.085 * s, y + .02 * s]], 'xrom', .012); Q.tola([[-.076 * s, y - .013 * s], [.076 * s, y - .013 * s], [.076 * s, y + .013 * s], [-.076 * s, y + .013 * s]], 'tilla', .008); },
      panjara(p, o = {}) { Q.tola(p, 'qora', o.yum ?? .03); Q.ichida(p, o.yum ?? .03, () => { const y0 = min(...p.map(q => q[1])), y1 = max(...p.map(q => q[1])), q = o.qad || .034; for (let y = y0 + q / 2; y < y1; y += q) Q.chiz([[-1, y], [1, y]], o.chiziq || 'plast', q * .42); if (o.tur) for (let x = -1; x < 1; x += q * 1.3) Q.chiz([[x, y0], [x, y1]], 'plast', q * .35); }); if (o.xrom !== 0) Q.cheti(p, 'xrom', o.xrom || .016, o.yum ?? .03); },
      fara(p, l, o = {}) { const y = o.yum ?? .03; Q.ikki(p, q => { const b = q === p ? 1 : -1; Q.tola(q, 'uy', y); Q.ichida(q, y, () => { for (const [x, yy, r] of l) { Q.doira(b * x, yy, r * 1.22, 'uy2'); Q.doira(b * x, yy, r, 'uy'); Q.doira(b * x, yy, r * .74, 'linza'); } if (o.drl) Q.chiz(o.drl.map(z => [b * z[0], z[1]]), 'drl', o.drlEn || .016); if (o.amber) Q.tola(o.amber.map(z => [b * z[0], z[1]]), 'amber', .01); }); Q.cheti(q, 'tirqish', .008, y); }); },
      chiroq(p, qism = [], o = {}) { const y = o.yum ?? .03; Q.ikki(p, q => { const b = q === p ? 1 : -1; Q.tola(q, 'toq', y); Q.ichida(q, y, () => { for (const [n, z] of qism) Q.tola(z.map(v => [b * v[0], v[1]]), n, .018); }); Q.cheti(q, 'tirqish', .008, y); }); },
      // yon ko'rinish
      oynalar(l, o = {}) { const pt = x => a.B(x) + (o.past || .022), tp = x => a.relsY(x) - (o.tepa || .035); const us = []; for (const [x0, x1, q0 = 0, q1 = 0] of l) { const P = [], n = 26; const e = (x, q, t) => x + q * t; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([x, pt(x)]); } for (let i = n; i >= 0; i--) { const x = lerp(e(x0, q0, 1), e(x1, q1, 1), i / n); P.push([x, max(pt(x) + .001, tp(x))]); } us.push(P); }
        if (o.ustun !== 0) { const A = l[0], Z = l[l.length - 1], P = [], n = 40; for (let i = 0; i <= n; i++) { const x = lerp(A[0] - .02, Z[1] + .02, i / n); P.push([x, pt(x) - .012]); } for (let i = n; i >= 0; i--) { const x = lerp(A[0] + (A[2] || 0) - .02, Z[1] + (Z[3] || 0) + .02, i / n); P.push([x, max(pt(x) - .012, tp(x) + .014)]); } Q.tola(P, 'qora', .02); }
        for (const P of us) { Q.tola(P, 'shisha', .025); Q.ichida(P, .025, () => { const m = P[0][0]; for (const d of [.25, .4]) Q.doira(m + d * 1.1 + .25, a.B(m + .4) + .17, .1, 'shisha2', .8); }); }
        if (o.xrom) { const A = l[0], Z = l[l.length - 1], P = []; for (let i = 0; i <= 40; i++) { const x = lerp(A[0], Z[1], i / 40); P.push([x, pt(x) - .014]); } Q.chiz(P, 'xrom', .013); } },
      eshik(l, dastak = []) { for (const p of l) Q.chiz(p); for (const x of dastak) { const y = a.B(x) - .085; Q.tola([[x - .1, y - .024], [x + .1, y - .024], [x + .1, y + .024], [x - .1, y + .024]], 'soya', .022); Q.tola([[x - .092, y - .004], [x + .092, y - .004], [x + .092, y + .018], [x - .092, y + .018]], a.dast || 'yorug', .01); Q.chiz([[x - .09, y - .008], [x + .09, y - .008]], 'tirqish', .006); } },
      old2(o = {}) { const [c0, c1] = a.old2; const n = 24; const P = []; for (let i = 0; i <= n; i++) { const x = lerp(c0, c1, i / n); P.push([x, -.93]); } for (let i = n; i >= 0; i--) P.push([lerp(c0, c1, i / n), .93]); Q.tola(P.map(([x, y]) => [x + .05 * (y * y), y]), 'shisha', .05); Q.chiz([[c0 + .02, -.8], [c0 + .06, -.1]], 'plast', .02); Q.chiz([[c0 + .02, .05], [c0 + .06, .75]], 'plast', .02); },
      arka(en, n = 'plast') { for (const x of [a.xf, a.xr]) { g.beginPath(); g.arc(x, a.R, a.gr + en / 2, 0, 6.3); g.strokeStyle = st(n); g.lineWidth = en; g.stroke(); } },
      orqa2() { const [c0, c1] = a.orqa2; Q.tola([[c0, -.9], [c1 - .05, -.93], [c1, -.6], [c1, .6], [c1 - .05, .93], [c0, .9]], 'shisha', .06); for (let i = 1; i < 6; i++) Q.chiz([[lerp(c0, c1, i / 6), -.75], [lerp(c0, c1, i / 6), .75]], 'shisha2', .006); },
      kapot(x0, x1, e = .97) { Q.chiz([[x1, -e], [x0 + .25, -e], [x0, -.7], [x0, .7], [x0 + .25, e], [x1, e]], 'tirqish', .01); },
      yukxona(x0, x1, e = .97) { Q.chiz([[x0, -e], [x1, -e]], 'tirqish', .01); Q.chiz([[x0, e], [x1, e]], 'tirqish', .01); Q.chiz([[x0, -e], [x0, e]], 'tirqish', .01); }
    };
    a.chiz(Q); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; if (!maska) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  return [chiz(false), chiz(true)];
}

/* ---------- Bo'yoq ---------- */
const nurOrqa = { value: .4 }, nurOld = { value: .6 }, nurMen = { value: 1 };
export function chiroq(orqa, old, men) { nurOrqa.value = orqa; nurOld.value = old; nurMen.value = men; }
export function boyoq(rang, a, tx, S, men) {
  const c = new THREE.Color(rang), och = c.r + c.g + c.b > 1.9, m = new THREE.MeshPhysicalMaterial({ color: rang, metalness: och ? 0 : .45, roughness: och ? .3 : .36, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.2 });
  const u = { tR: { value: tx[0] }, tM: { value: tx[1] }, uG: { value: new THREE.Vector4(a.xf - a.L / 2, a.xr - a.L / 2, a.R, a.gr) }, uK: { value: new THREE.Vector4(a.L, a.fh || 1.21, S, a.pastQ || 0) }, uFo: { value: a.fo || 1.21 }, uOrq: men ? nurMen : nurOrqa, uOld: nurOld };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec2 aS;varying float vS,vE;varying vec3 vO,vNo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vS=aS.x;vE=aS.y;vO=position;vNo=normal;');
    s.fragmentShader = `uniform sampler2D tR,tM;uniform vec4 uG,uK;uniform float uOrq,uOld,uFo;varying float vS,vE;varying vec3 vO,vNo;vec4 kR,kM;
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
     vec3 nn=normalize(vNo); float ax=abs(vO.x),X=vO.z+uK.x*.5; float d=min(distance(vO.zy,uG.xz),distance(vO.zy,uG.yz));
     if(d<uG.w&&ax>.4&&vS<uK.z)discard;
     vec2 uv; if(nn.z<-.6&&X<1.&&vO.y<uFo)uv=vec2((256.-vO.x*256.)/1024.,(710.-vO.y*306./uFo)/1024.); else if(nn.z>.6&&X>uK.x-1.&&vO.y<uK.y)uv=vec2((768.+vO.x*256.)/1024.,(710.-vO.y*306./uK.y)/1024.);
     else if(vS>uK.z){ uv=vec2(X/uK.x,(866.+clamp(vE,-1.,1.)*150.)/1024.); } else uv=vec2(X/uK.x,(400.-vO.y*210.526)/1024.);
     float lod=log2(max(length(dFdx(vO)),length(dFdy(vO)))*230.)-.6; uv.y=1.-uv.y; kR=textureLod(tR,uv,max(0.,lod)); kM=textureLod(tM,uv,max(0.,lod-1.));
     diffuseColor.rgb=mix(diffuseColor.rgb,kR.rgb,kR.a); float qq=max(1.-smoothstep(uK.w-.004,uK.w+.004,vO.y),(1.-smoothstep(uG.w+.004,uG.w+.012,d))*step(.4,ax)*step(vS,uK.z)); if(nn.y<-.6)qq=1.; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),qq); diffuseColor.rgb*=mix(.55,1.,smoothstep(.12,.42,vO.y));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(roughness,kM.r,kM.a),.7,qq);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(mix(metalness,kM.g,kM.a),0.,qq);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float b=kM.b*kM.a; totalEmissiveRadiance+=kR.rgb*(smoothstep(.62,.9,b)*uOrq*1.6+smoothstep(.3,.45,b)*(1.-smoothstep(.55,.65,b))*uOld); }')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n { float gz=kR.a*(1.-smoothstep(.04,.09,kM.r))*(1.-kM.g)*(1.-step(.2,kM.b)); vec3 q=gl_FragColor.rgb; gl_FragColor.rgb=mix(min(q,vec3(3.5)),q*.7/(1.+q*1.6),gz); }');
  };
  m.customProgramCacheKey = () => 'kuzov3'; return m;
}
