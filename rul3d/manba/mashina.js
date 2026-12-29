// Mashinalar: kuzov (kuzov.js) + g'ildirak, oyna, relslar. Old tomoni -Z.
import * as THREE from 'three';
import { bolak, mat, quti, qosh, tekstura, tasodif, lerp } from './dunyo.js';
import { andoza, kuzovGeo, chizma, boyoq, chiroq as chiroqK } from './kuzov.js';
import { haqiqiy, chiroqH, modelYukla, batafsil } from './haqiqiy.js';
import { MODEL } from './modellar.js';
export { modelYukla, batafsil };
export const chiroq = (a, b, c) => { chiroqK(a, b, c); chiroqH(a, b, c); };
const { sin, cos, PI, max } = Math, qora = '#0e0f11';

/* ---------- G'ildirak (radiusi 1 ga nisbatan emas, metrda) ---------- */
function gildirak(R, en, tur) {
  const l = [], d = [], Z = mat(0, 0, 0, 0, 0, PI / 2), r0 = R * .68, h = en / 2;
  const pr = [[r0, -h + .012], [r0 + .012, -h + .002], [R * .86, -h - .004], [R * .95, -h + .008], [R * .985, -h + .025], [R, -h + .05], [R, h - .05], [R * .985, h - .025], [R * .95, h - .008], [R * .86, h + .004], [r0 + .012, h - .002], [r0, h - .012]].map(p => new THREE.Vector2(p[0], p[1]));
  l.push(bolak(new THREE.LatheGeometry(pr, 36), '#161618', Z), bolak(new THREE.CylinderGeometry(r0 * .98, r0 * .98, en * .5, 28), '#0b0b0c', Z));
  const rg = tur === 'pol' ? '#aeb2b8' : '#c3c6cb', shakl = new THREE.Shape(), ek = [], ichR = r0 * .95;
  const nay = (a0, w0, w1, r1, r2, ky = 0) => { const s = new THREE.Shape(); s.moveTo(r1, -w0 / 2); s.quadraticCurveTo((r1 + r2) / 2, -Math.min(w0, w1) * .42 + ky, r2, -w1 / 2); s.lineTo(r2, w1 / 2); s.quadraticCurveTo((r1 + r2) / 2, Math.min(w0, w1) * .42 + ky, r1, w0 / 2); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .005, bevelThickness: .006, bevelSegments: 1, curveSegments: 3 }); g.deleteAttribute('uv'); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g.applyMatrix4(new THREE.Matrix4().makeRotationZ(a0)); };
  if (tur === 'qosh') for (let i = 0; i < 5; i++) for (const e of [-.2, .2]) ek.push(nay(i / 5 * PI * 2 + e, .034, .03, .045, ichR)); else if (tur === 'keng') for (let i = 0; i < 5; i++) ek.push(nay(i / 5 * PI * 2, .06, .085, .03, ichR)); else if (tur === 'kop') for (let i = 0; i < 10; i++) ek.push(nay(i / 10 * PI * 2, .024, .026, .04, ichR)); else for (let i = 0; i < 8; i++) ek.push(nay(i / 8 * PI * 2, .075, .1, .03, ichR));
  for (const y of [-1, 1]) {
    const A = mat(y * (h - .036), 0, 0, 0, y * PI / 2, 0); for (const g of ek) d.push(bolak(g, rg, A));
    d.push(bolak(new THREE.TorusGeometry(r0 * .975, .011, 6, 32), rg, mat(y * (h - .008), 0, 0, 0, PI / 2, 0)), bolak(new THREE.CylinderGeometry(.036, .046, .04, 16), rg, mat(y * (h - .014), 0, 0, 0, 0, -y * PI / 2)), bolak(new THREE.CylinderGeometry(.022, .022, .006, 12), '#d79a22', mat(y * (h + .006), 0, 0, 0, 0, PI / 2)));
    l.push(bolak(new THREE.CylinderGeometry(r0 * .62, r0 * .62, .012, 24), '#5b5e63', mat(y * (h - .075), 0, 0, 0, 0, PI / 2)));
  }
  return { rez: qosh(l), disk: qosh(d) };
}

const andozalar = {}; for (const k in MODEL) andozalar[k] = andoza(MODEL[k]);
export const OLCH = Object.fromEntries(Object.entries(MODEL).map(([k, o]) => [k, { w: o.W, l: o.jamiL || o.L, h: Math.max(...o.tepa.map(p => p[1])) }]));
OLCH.onix.l = 4.163; // modeli xetchbek
export const M = {};
let gCh, gKich, gSoya;
export function tayyorla() {
  const St = THREE.MeshStandardMaterial;
  M.det = new St({ side: THREE.DoubleSide, vertexColors: true, roughness: .55, metalness: .1 }); M.rez = new St({ vertexColors: true, roughness: .8 }); M.disk = new St({ vertexColors: true, roughness: .3, metalness: .75 });
  M.orqa = new St({ color: '#7a0808', roughness: .15, emissive: '#ff1408', emissiveIntensity: .5 });
  M.tarvuz = new THREE.MeshPhysicalMaterial({ roughness: .4, clearcoat: .5, clearcoatRoughness: .25, map: tekstura(512, 256, g => { const r = tasodif(44); g.fillStyle = '#5f9a3a'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 9; i++) { const x = i * 512 / 9 + 12; for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(20,58,22,${.5 + k * .2})`; g.lineWidth = 24 - k * 7; g.beginPath(); for (let y = 0; y <= 256; y += 8) g.lineTo(x + (r() - .5) * (16 - k * 3), y); g.stroke(); } } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(200,220,140,${r() * .16})`; g.fillRect(r() * 512, r() * 256, 5, 2); } }) });
  gCh = new THREE.SphereGeometry(1, 26, 18); gKich = new THREE.SphereGeometry(1, 12, 9); gSoya = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2);
  M.soya = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false, map: tekstura(128, 128, g => { const im = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const x = Math.abs((i % 128) / 63.5 - 1), y = Math.abs(((i / 128) | 0) / 63.5 - 1), d = Math.sqrt(Math.pow(max(0, x - .55) / .45, 2) + Math.pow(max(0, y - .72) / .28, 2)), t = Math.min(1, d); im.data[i * 4 + 3] = 215 * (1 - t * t * (3 - 2 * t)); } g.putImageData(im, 0, 0); }) });
}
export const tarvuzGeo = () => gCh;
const kesh = {}, gk = {}, mesh = (g, m, soya = true) => { const e = new THREE.Mesh(g, m); e.castShadow = soya; e.receiveShadow = true; return e; };
function shakl(tur) {
  if (kesh[tur]) return kesh[tur]; const a = andozalar[tur], H = a.L / 2 - (a.siljish || 0), w = a.W / 2, d = [], q = { a, qism: [], g: kuzovGeo(a), tx: chizma(a) }; const kg = a.R + '_' + a.gen + a.disk; q.gil = gk[kg] || (gk[kg] = gildirak(a.R, a.gen, a.disk));
  // g'ildirak uyasi ichi
  for (const x of a.xr > a.L ? [a.xf] : [a.xf, a.xr]) { d.push(quti(a.W * .52, a.R + a.gr - a.past(x) - .05, a.gr * 2.1, 0, (a.R + a.gr + a.past(x) + .03) / 2, x - H, '#050506')); for (const k of [-1, 1]) d.push(bolak(new THREE.CylinderGeometry(a.gr + .012, a.gr + .012, .34, 24, 1, true, -.25, PI + .5), '#060607', mat(k * (a.en(x) - .19), a.R, x - H, 0, 0, PI / 2))); }
  // yon oynalar (ko'zgu)
  const ox = a.kozgu, oy = a.B(ox) + .075, oe = a.en(ox) * .955, kz = []; for (const k of [-1, 1]) { const g = new THREE.SphereGeometry(1, 18, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.pow(Math.abs(v), .62); p.setXYZ(i, f(p.getX(i)) * .1, f(p.getY(i)) * .062, p.getZ(i) > .5 ? .035 : f(p.getZ(i)) * (p.getZ(i) < 0 ? .075 : .035)); } g.computeVertexNormals(); kz.push(g.applyMatrix4(mat(k * (oe + .1), oy, ox - H, 0, k * .12, 0))); d.push(quti(.1, .022, .05, k * (oe + .005), oy - .05, ox - H + .005, qora), quti(.165, .095, .006, k * (oe + .1), oy, ox - H + .038, '#2c3338', 0, k * .12)); }
  q.qism.push([qosh(kz), 'toza', 1]);
  if (a.antenna) d.push(quti(.008, .2, .008, 0, a.T(a.antenna) + .08, a.antenna - H, qora, .9)); if (a.suzgich) d.push(bolak(new THREE.ConeGeometry(.035, .06, 4), qora, mat(0, a.T(a.suzgich) + .02, a.suzgich - H, 0, PI / 4, 0, 1, 1, 2.6)));
  if (a.rels) for (const k of [-1, 1]) { const [x0, x1] = a.rels, P = []; for (let i = 0; i <= 8; i++) { const x = lerp(x0, x1, i / 8); P.push(new THREE.Vector3(k * (a.relsE(x) - .07), lerp(a.relsY(x), a.T(x), .55) + (i % 8 ? .042 : .0), x - H)); } d.push(bolak(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 20, .014, 6), a.relsRang || '#9a9ea3')); }
  if (a.mufta !== 0 && !a.jamiL) d.push(bolak(new THREE.CylinderGeometry(.026, .026, .14, 14, 1, true), '#8d9095', mat(w * .52, a.past(a.L - .1) - .005, H - .1, PI / 2)));
  if (a.qoshimcha) a.qoshimcha({ d, q, quti, bolak, qosh, mat, qora, THREE, M, H, w, tasodif, gKich });
  q.qism.push([qosh(d.map(g => { for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) g.deleteAttribute(n); return g; })), M.det, 1]); return kesh[tur] = q;
}
const bk = {};
export function mashina(tur, rang, raq = 0, men = false) {
  const q = shakl(tur), a = q.a, G = new THREE.Group(), B = new THREE.Group(), kl = tur + rang + men, bo = bk[kl] || (bk[kl] = { boy: boyoq(rang, a, q.tx, q.g.userData.S, men), toza: new THREE.MeshPhysicalMaterial({ color: a.kozguQora ? '#1a1b1d' : rang, metalness: .1, roughness: a.kozguQora ? .6 : .35, clearcoat: a.kozguQora ? 0 : 1 }), rang: new THREE.MeshPhysicalMaterial({ color: rang, roughness: .35, clearcoat: 1, side: THREE.DoubleSide }) });
  const kz = mesh(q.g, bo.boy); if (a.siljish) kz.position.z = a.siljish; B.add(kz); for (const [g, m, s] of q.qism) { const e = mesh(g, m === 'toza' ? bo.toza : m === 'rang' ? bo.rang : m, s !== 0); B.add(e); }
  G.add(B); const gl = [], sj = a.siljish || 0, L = a.jamiL || a.L;
  for (const x of [a.xf, a.orqaX || a.xr]) for (const y of [-1, 1]) { const Sg = new THREE.Group(), Wg = new THREE.Group(); Wg.add(mesh(q.gil.rez, M.rez), mesh(q.gil.disk, M.disk, false)); Sg.position.set(y * (a.W / 2 - a.gen / 2 - .022), a.R, x - a.L / 2 + sj); Sg.add(Wg); G.add(Sg); gl.push({ S: Sg, W: Wg, old: x === a.xf }); }
  const s = new THREE.Mesh(gSoya, M.soya); s.scale.set(a.W * 1.3, 1, L * 1.12); s.position.y = .075; s.renderOrder = 2; G.add(s); return haqiqiy({ G, B, gl, R: a.R, soya: s, tur }, rang, men);
}
