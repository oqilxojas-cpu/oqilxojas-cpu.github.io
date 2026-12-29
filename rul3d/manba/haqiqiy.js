// Haqiqiy 3D modellar (*.bin, Blender'da soddalashtirilgan). Yuklanguncha chizma mashina turadi, keyin o'rniga qo'yiladi.
// Manbalar (sketchfab.com, hammasi CC BY 4.0, soddalashtirilgan va bo'yalgan):
// cobalt "chevrolet Cobalt ltz", gentra "Gentra" - uzb_rx7 (@uzbek_supra); damas "Daewoo Damas 1", nexia "Chevrolet Daewoo Nexia 2 2016 concept" - ItsDiyor;
// matiz "Daewoo_ Matiz", onix "Chevrolet Onix 2024", nexia3 "Chevrolet Nexia3 Midnight" - UZBEK 3D (@Uzbek3D); spark "Chevrolet Spark MK3 2009-2022" - Merc_TV (@szymonpasterczyk)
import * as THREE from 'three';
import { tekstura } from './dunyo.js';
const V = '?v=5', FAYL = { gentra: { raqam: ['10', 'B 274 KA'] }, nexia: { raqam: ['20', 'E 190 EA'] }, nexia3: { raqam: ['30', 'S 518 TA'] }, damas: { raqam: ['40', 'T 303 BA'] }, matiz: { raqam: ['25', 'A 118 LA'] }, spark: { raqam: ['01', 'M 806 OA'] }, onix: { raqam: ['80', 'D 777 DA'] }, cobalt: { url: 'cobalt.bin?v=4', raqam: ['01', 'A 001 AI'], orqa: [.535, 2.222], old: [.36, -2.262] } }, MOD = {}, KUT = {}, MT = {}, bo = {};
function och(buf) {
  const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n;
  H.lod = H.lod.map(Q => Object.fromEntries(Q.map(([m, v, i, a, b, c]) => { const g = new THREE.BufferGeometry(), p = new Int16Array(buf, o + a, v * 3), P = new Float32Array(v * 3); for (let k = 0; k < P.length; k++) P[k] = p[k] / 32767 * 3; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o + b, v * 3), 3, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o + c, i), 1)); return [m, g]; })));
  return H;
}
function matlar() {
  if (MT.qora) return; const D = { side: THREE.DoubleSide }, P = o => new THREE.MeshPhysicalMaterial({ ...D, ...o }), St = o => new THREE.MeshStandardMaterial({ ...D, ...o });
  MT.qora = St({ color: '#0d0e10', roughness: .42 }); MT.oyna = P({ color: '#07090b', roughness: .05, metalness: .15, clearcoat: 1, clearcoatRoughness: .03 }); MT.kumush = St({ color: '#c9ccd1', roughness: .2, metalness: .9 }); MT.sariq = St({ color: '#c4610c', roughness: .2 });
  for (const q of ['', 'M']) { MT['qizil' + q] = P({ color: '#8d0a08', roughness: .08, clearcoat: 1, transparent: true, opacity: .62, emissive: '#ff1408', emissiveIntensity: .05 }); MT['qizY' + q] = MT['qizil' + q].clone(); MT['stop' + q] = St({ color: '#7a0808', roughness: .3, emissive: '#ff1a0a', emissiveIntensity: .5 }); }
  MT.tiniq = P({ color: '#dfe8ee', roughness: .03, clearcoat: 1, transparent: true, opacity: .16, depthWrite: false }); MT.fara = St({ color: '#fff6e0', roughness: .2, emissive: '#fff0cf', emissiveIntensity: .4 }); MT.g_rezina = St({ color: '#141416', roughness: .82 }); MT.g_disk = St({ color: '#b4b8be', roughness: .28, metalness: .85 }); MT.g_kumush = MT.kumush; MT.g_qora = MT.qora;
}
export function chiroqH(orqa, old, men) { if (!MT.qora) return; MT.stop.emissiveIntensity = orqa * 1.2; MT.stopM.emissiveIntensity = men * 1.2; MT.qizil.emissiveIntensity = orqa * .12; MT.qizilM.emissiveIntensity = men * .16; MT.qizY.emissiveIntensity = orqa * .4; MT.qizYM.emissiveIntensity = men * .5; MT.fara.emissiveIntensity = .3 + old * 1.1; }
const RAQ = {};
function raqamGeo(f) { return RAQ[f] || (RAQ[f] = new THREE.MeshStandardMaterial({ roughness: .45, map: tekstura(512, 112, g => { g.fillStyle = '#111'; g.fillRect(0, 0, 512, 112); g.fillStyle = '#f1f1ee'; g.fillRect(5, 5, 502, 102); g.fillStyle = '#111'; g.fillRect(104, 5, 5, 102); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 80px Arial'; g.fillText(FAYL[f].raqam[0], 56, 60, 78); g.fillText(FAYL[f].raqam[1], 285, 60, 330); g.fillStyle = '#1a9ad6'; g.fillRect(460, 30, 36, 10); g.fillStyle = '#e8e8e8'; g.fillRect(460, 40, 36, 8); g.fillStyle = '#2c9a4b'; g.fillRect(460, 48, 36, 10); }) })); }
const tx = new THREE.PlaneGeometry(.5, .11);
function qoyModel(m, rang, men) {
  const f = m.tur, F = FAYL[f], H = MOD[f], K = F.url ? H.lod[men ? 0 : 1] : (men && KAT[f] || H).lod[0], rq = F.url ? [F.orqa, F.old] : [H.raqam[1], H.raqam[0]]; matlar(); const boy = bo[rang] || (bo[rang] = new THREE.MeshPhysicalMaterial({ color: rang, side: THREE.DoubleSide, roughness: .34, metalness: .08, clearcoat: 1, clearcoatRoughness: .05 }));
  m.B.clear(); for (const n in K) if (n[1] !== '_') { const e = new THREE.Mesh(K[n], n === 'boyoq' ? boy : (men && MT[(n === 'qizil' && !K.stop ? 'qizY' : n) + 'M']) || MT[n === 'qizil' && !K.stop ? 'qizY' : n]); e.castShadow = n === 'boyoq' || n === 'oyna' || n === 'qora'; e.receiveShadow = n !== 'tiniq' && n !== 'qizil'; if (n === 'tiniq' || n === 'qizil') e.renderOrder = 3; m.B.add(e); }
  rq.forEach(([y, z], i) => { const e = new THREE.Mesh(tx, raqamGeo(f)); e.position.set(0, y, z); e.rotation.y = i ? Math.PI : 0; m.B.add(e); });
  const J = F.url && Object.values(H.gil); for (const g of m.gl) { const o = g.old ? -1 : 1, x = Math.sign(g.S.position.x), j = J && J.find(j => Math.sign(j[0]) === x && Math.sign(j[2]) === o); if (j) g.S.position.set(x * .715, j[1], j[2]); else g.S.position.set(x * H.gil[0], H.R, -H.gil[g.old ? 1 : 2]); g.W.clear(); const ich = new THREE.Group(); ich.rotation.y = x < 0 ? Math.PI : 0; for (const n in K) if (n[1] === '_') { const e = new THREE.Mesh(K[n], MT[n]); e.castShadow = n === 'g_rezina'; e.receiveShadow = true; ich.add(e); } g.W.add(ich); }
  m.R = H.R || .318; m.haqiqiy = true;
}
const ol = u => fetch(u).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(och), KAT = {};
export function haqiqiy(m, rang, men) { const f = m.tur; if (!FAYL[f]) return m; (KUT[f] || (KUT[f] = [])).push([m, rang, men]); if (MOD[f]) qoyModel(m, rang, men); return m; }
// batafsil nusxa faqat tanlangan mashinaga yuklanadi
export function batafsil(f) { if (!FAYL[f] || FAYL[f].url || KAT[f] !== undefined) return; KAT[f] = null; ol(f + '_b.bin' + V).then(H => { KAT[f] = H; if (MOD[f]) KUT[f].forEach(k => k[2] && qoyModel(...k)); }).catch(() => { KAT[f] = undefined; }); }
export const modelYukla = async bosh => { const L = Object.keys(FAYL).sort((a, b) => (b === bosh) - (a === bosh) || (b === 'cobalt') - (a === 'cobalt')); batafsil(bosh); for (let i = 0; i < L.length; i += 2) await Promise.all(L.slice(i, i + 2).map(f => ol(FAYL[f].url || f + '.bin' + V).then(H => { MOD[f] = H; (KUT[f] || []).forEach(k => qoyModel(...k)); }).catch(() => {}))); };
