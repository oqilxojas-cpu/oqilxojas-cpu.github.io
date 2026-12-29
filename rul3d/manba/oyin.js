// O'yin: boshqaruv, fizika, kamera, effektlar, ovoz.
import * as THREE from 'three';
import { Quvur } from './quvur.js';
import { Dunyo, HOLAT, VAQT, X1, Y, egrilik, nuqta, qoy, lerp, qis, YARIM, tekstura } from './dunyo.js';
import { Ovoz } from './ovoz.js';
import { mashina, tayyorla, tarvuzGeo, chiroq, OLCH, M, modelYukla, batafsil } from './mashina.js';

const $ = i => document.getElementById(i), PI = Math.PI, { abs, min, max, sin, cos, exp, random } = Math;
const MOBIL = matchMedia('(pointer:coarse)').matches && min(screen.width, screen.height) < 900;
const TINCH = matchMedia('(prefers-reduced-motion:reduce)').matches;
const xotira = { ol: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, qoy: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
let xabarT = 0; function xabar(m) { const x = $('xabar'); x.textContent = m; x.classList.add('kor'); clearTimeout(xabarT); xabarT = setTimeout(() => x.classList.remove('kor'), 3200); }

/* ---------- Rul: telefon qiyshayishi, barmoq, klaviatura ---------- */
let DATCHIK = false, BARMOQ = true, XOM = 0, ANG = 0, RUL = 0, SEZ = +(xotira.ol('rul_sez') || 32), TES = xotira.ol('rul_tes') === '1', barm = null, tugma = 0, kelgan = 0;
const ekranBur = () => { const o = screen.orientation; return (o && typeof o.angle === 'number' ? o.angle : (window.orientation || 0)) * PI / 180; };
function burildi(e) { if (e.beta == null || e.gamma == null) return; const b = e.beta * PI / 180, g = e.gamma * PI / 180, ux = -cos(b) * sin(g), uy = sin(b), a = ekranBur(); XOM = Math.asin(max(-1, min(1, -(ux * cos(a) - uy * sin(a))))) * 180 / PI; kelgan++; }
function rulQadam(dt) {
  if (BARMOQ) { const t = tugma || (barm == null ? 0 : max(-1, min(1, (barm / innerWidth - .5) * 2.6))); ANG += (t * SEZ - ANG) * (1 - exp(-dt * 8)); }
  else ANG += ((TES ? -XOM : XOM) - ANG) * (1 - exp(-dt * 22));
  const r = max(-1, min(1, ANG / SEZ)), o = abs(r) < .04 ? 0 : (abs(r) - .04) / .96; RUL = Math.sign(r) * o;
}
const manzil = () => location.href.split(/[?#]/)[0];
function xatoKorsat(m) { $('xatom').textContent = m; $('xato').hidden = false; }
async function rulYoq() {
  $('xato').hidden = true;
  if (!window.DeviceOrientationEvent) { xatoKorsat("Bu qurilmada qiyshayish datchigi yo'q. Barmoq yoki klaviatura bilan haydang."); return false; }
  try { if (DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') throw 0; } }
  catch (e) { xatoKorsat("Harakat datchigiga ruxsat berilmadi. Instagram ichida bo'lsangiz, havolani Safari yoki Chrome'da oching."); return false; }
  removeEventListener('deviceorientation', burildi); addEventListener('deviceorientation', burildi); const bor = kelgan;
  for (let i = 0; i < 15 && kelgan === bor; i++) await new Promise(r => setTimeout(r, 100));
  if (kelgan === bor) { xatoKorsat("Datchikdan signal kelmadi. Telefonda ochib ko'ring yoki barmoq bilan haydang."); return false; }
  DATCHIK = true; BARMOQ = false; return true;
}

/* ---------- Ovoz (ovoz.js) ---------- */
let AC = null, OV = null, OVOZ = xotira.ol('rul_ovoz') !== '0', YOZ = null; // YOZ - video uchun ovoz voqealari yozuvi
let BAYT = null; const ovozOl = () => BAYT || (BAYT = fetch('ovoz.m4a?v=1').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { BAYT = null; return null; }));
let ovKut = null; function ovozYoq() { try { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = AC || new A(); AC.resume && AC.resume().catch(() => {}); if (OV || ovKut) return; ovKut = ovozOl().then(b => b && new Promise((r, j) => { const p = AC.decodeAudioData(b.slice(0), r, j); p && p.catch && p.catch(() => {}); })).then(b => { ovKut = null; if (!b) return; OV = new Ovoz(AC, AC.destination, OVOZ, b); if (rejim === 'oyin') { OV.mashina(GARAJ[TAN][0]); if (S.h === 'sanoq' && S.san > 2) OV.voqea('yoq', AC.currentTime + .01); else OV.yoqT = 0; } }).catch(() => { ovKut = null; }); } catch (e) { AC = OV = null; } }
function voqea(n, q = {}) { if (YOZ) YOZ.push([n, q]); if (n === 'urildi') try { navigator.vibrate && navigator.vibrate([70, 40, 160]); } catch (e) {} if (OV) OV.voqea(n, AC.currentTime + .005, q); }
function ovozQadam(d) { if (!OV && !YOZ) return; const oy = rejim === 'oyin', h = oy ? { v: S.v, tez: S.tez, rul: RUL, tosh: S.chet && S.h === 'yol', mas: S.mas, hol: S.h, san: S.san, sanT: S.sanT, sek: sekin, yon: S.n.filter(o => abs(o.s - S.mas) < 70).map(o => ({ o: o.id, dy: o.s - S.mas, dx: o.x - S.x, v: o.v })) } : { v: 0, tez: 0, rul: 0, mas: 0, hol: '', sek: 1, yon: [] }; if (YOZ) YOZ.push(h); if (OV) OV.yangila(AC.currentTime, d, h); }
const ovozMatn = () => { $('tovushb').textContent = OVOZ ? 'Ovoz: bor' : "Ovoz: yo'q"; }; ovozMatn();

/* ---------- Sahna ---------- */
let rd; try { rd = new THREE.WebGLRenderer({ canvas: $('sahna'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { $('yuklash').textContent = "Bu qurilmada 3D grafika ishlamadi. Boshqa brauzerda ochib ko'ring."; throw e; }
rd.shadowMap.enabled = true; rd.shadowMap.type = MOBIL ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; rd.toneMapping = THREE.NoToneMapping; rd.debug.checkShaderErrors = false;
const sahna = new THREE.Scene(), kam = new THREE.PerspectiveCamera(55, 1, .25, 5000); kam.rotation.order = 'YXZ';
const FINAL = { uniforms: { tDiffuse: { value: null }, tNur: { value: null }, nurK: { value: .1 }, eks: { value: 1 }, tez: { value: 0 }, vaqt: { value: 0 }, markaz: { value: new THREE.Vector2(.5, .55) }, men: { value: new THREE.Vector4(.5, .3, .1, .1) }, zarba: { value: 0 }, qora: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse,tNur;uniform float nurK,eks,tez,vaqt,zarba,qora;uniform vec2 markaz;uniform vec4 men;varying vec2 vUv;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){ vec2 d=vUv-markaz; float r=length(d); vec2 e=(vUv-men.xy)/men.zw; float himoya=smoothstep(.85,1.7,length(e));
   float k=tez*smoothstep(.16,.85,r)*himoya*.11+zarba*.03; vec3 c; if(k>.0008){ float j=h(gl_FragCoord.xy+fract(vaqt)*61.); c=vec3(0.); for(int i=0;i<9;i++)c+=texture2D(tDiffuse,vUv-d*k*((float(i)+j)/9.)).rgb; c/=9.; } else c=texture2D(tDiffuse,vUv).rgb;
   if(zarba>.01){c.r=mix(c.r,texture2D(tDiffuse,vUv+d*zarba*.025).r,.8);c.b=mix(c.b,texture2D(tDiffuse,vUv-d*zarba*.025).b,.8);}
   c+=texture2D(tNur,vUv).rgb*nurK; c=aces(c*eks*.86); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.1); c=mix(c,c*c*(3.-2.*c),.22); c+=vec3(-.006,.0,.012)*(1.-l); c*=1.-.34*smoothstep(.35,1.,length(vUv-.5)*1.25);
   c=pow(max(c,0.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy+fract(vaqt*7.)*113.)-.5)*.022; gl_FragColor=vec4(c*(1.-qora),1.); }` };
const DMAX = min(devicePixelRatio || 1, 1.5); let W = 1, H = 1, DPR = min(DMAX, Math.sqrt((MOBIL ? 6.2e5 : 1.25e6) / (innerWidth * innerHeight)));
const fin = FINAL, ko = new Quvur(rd, FINAL, MOBIL || devicePixelRatio > 1.25 ? 2 : 4);
let QAT = null; function olcham() { W = QAT ? QAT[0] : innerWidth; H = QAT ? QAT[1] : innerHeight; rd.setPixelRatio(DPR); rd.setSize(W, H, false); ko.olcham(W * DPR, H * DPR); kam.aspect = W / H; kam.updateProjectionMatrix(); }

tayyorla(); const dunyo = new Dunyo(sahna, rd, MOBIL);
const chir = new THREE.SpotLight('#fff0d0', 0, 110, .62, .8, 1.05);
// tanlanadigan mashinalar
const GARAJ = [['cobalt', 'Cobalt', '#eceae4'], ['gentra', 'Gentra', '#1c3f6e'], ['nexia3', 'Nexia 3', '#8e1b1b'], ['spark', 'Spark', '#2f6fa8'], ['onix', 'Onix', '#b3202a'], ['malibu', 'Malibu', '#16181b'], ['tracker', 'Tracker', '#5b6067'], ['captiva', 'Captiva', '#16181b'], ['damas', 'Damas', '#eceae4'], ['nexia', 'Nexia 2', '#c4c8cc'], ['matiz', 'Matiz', '#c8b514']];
let TAYYOR3D = false, TAN = max(0, GARAJ.findIndex(g => g[0] === xotira.ol('rul3d_mashina'))), MEN = null, EN = OLCH.cobalt; const garaj = [];
const menYasa = i => garaj[i] || (garaj[i] = mashina(GARAJ[i][0], GARAJ[i][2], 0, true));
function mashinaTanla(i) { TAN = (i + GARAJ.length) % GARAJ.length; if (MEN) sahna.remove(MEN.G); MEN = menYasa(TAN); EN = OLCH[GARAJ[TAN][0]]; sahna.add(MEN.G); chir.position.set(0, .75, -EN.l / 2 + .1); MEN.G.add(chir, chir.target); $('mnom').textContent = GARAJ[TAN][1]; xotira.qoy('rul3d_mashina', GARAJ[TAN][0]); if (TAYYOR3D) batafsil(GARAJ[TAN][0]); }
chir.target.position.set(0, -.6, -26); mashinaTanla(TAN);

// zarrachalar: chang, uchqun, tutun
class Zarra {
  constructor(n, additiv) { this.n = n; this.i = 0; this.l = Array.from({ length: n }, () => ({ u: 0 })); const g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('rang', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('kat', new THREE.BufferAttribute(this.s, 1)); this.g = g; this.bor = 0;
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 rang;attribute float kat;varying vec4 v;uniform float h;void main(){v=rang;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(260.,kat*h/max(.5,-p.z));gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=${additiv ? 'pow(max(0.,1.-d),2.)' : 'smoothstep(1.,.1,d)'};if(a*v.a<.004)discard;gl_FragColor=vec4(v.rgb,a*v.a);}` })); this.m.frustumCulled = false; sahna.add(this.m); }
  qosh(x, y, z, vx, vy, vz, u, k, r, a, og = 0, os = 0) { this.bor = 1; Object.assign(this.l[this.i = (this.i + 1) % this.n], { x, y, z, vx, vy, vz, u, U: u, k, r, a, og, os }); }
  yur(dt, h) { if (!this.bor) { this.m.visible = false; return; } this.m.visible = true; this.m.material.uniforms.h.value = h; let bor = 0; const P = this.p, C = this.c; for (let i = 0; i < this.n; i++) { const o = this.l[i]; if (o.u <= 0) { this.c[i * 4 + 3] = 0; this.s[i] = 0; continue; } bor++; o.u -= dt; o.vy -= o.og * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.og > 5 && o.y < o.er) { o.y = o.er; o.vy *= -.4; } const t = max(0, o.u / o.U); const a = i * 3, b = i * 4; P[a] = o.x; P[a + 1] = o.y; P[a + 2] = o.z; C[b] = o.r[0]; C[b + 1] = o.r[1]; C[b + 2] = o.r[2]; C[b + 3] = o.a * t; this.s[i] = o.k + o.os * (1 - t); } this.bor = bor; for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true; }
  toz() { for (const o of this.l) o.u = 0; }
}
const chang = new Zarra(260, false), uchqun = new Zarra(200, true);
// uchib ketadigan tarvuzlar
const tarS = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(tarvuzGeo(), M.tarvuz); m.castShadow = true; m.visible = false; m.scale.setScalar(.28); sahna.add(m); return { m, v: new THREE.Vector3() }; });
// yig'iladigan tarvuzlar + yerda nur halqasi
const halqaT = tekstura(128, 128, g => { const r = g.createRadialGradient(64, 64, 22, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.62, 'rgba(255,255,255,.95)'); r.addColorStop(.72, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const halqaM = new THREE.MeshBasicMaterial({ map: halqaT, color: new THREE.Color(1.5, 1.05, .35), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), halqaG = new THREE.PlaneGeometry(2.1, 2.1).rotateX(-PI / 2);
const tarH = [], tarOl = () => { let t = tarH.find(t => !t.band); if (!t) { const G = new THREE.Group(), m = new THREE.Mesh(tarvuzGeo(), M.tarvuz), h = new THREE.Mesh(halqaG, halqaM); m.scale.set(.5, .46, .5); m.castShadow = true; h.position.y = .09; h.renderOrder = 3; G.add(m, h); t = { G, m }; tarH.push(t); sahna.add(G); } t.band = true; t.G.visible = true; return t; };
// transport
const OQ = '#eceae4', QORA = '#16181b', KUL = '#a9adb2'; // v - tezligi, u - qanchalik ko'p uchrashi
const TUR = { cobalt: { v: 19, u: 22 }, gentra: { v: 19, u: 17 }, nexia: { v: 17, u: 10 }, nexia3: { v: 18, u: 9 }, spark: { v: 17, u: 11 }, matiz: { v: 16, u: 7 }, onix: { v: 20, u: 8 }, malibu: { v: 21, u: 5 }, tracker: { v: 20, u: 6 }, captiva: { v: 20, u: 4 }, damas: { v: 15, u: 12 }, labo: { v: 13, u: 14 } };
const RANG = { cobalt: [OQ, KUL, OQ, '#1b1d20'], gentra: [OQ, QORA, '#1c3f6e'], nexia: ['#c4c8cc', OQ, '#1d4a3c'], nexia3: [OQ, '#6e1717'], spark: [OQ, '#2f6fa8', '#b3202a'], matiz: ['#c8b514', OQ], onix: [OQ, QORA], malibu: [QORA, OQ], tracker: [OQ, '#8e1b1b'], captiva: [QORA, KUL], damas: [OQ], labo: [OQ] };
const turOl = () => { let r = random() * 125; for (const k in TUR) if ((r -= TUR[k].u) < 0) return k; return 'cobalt'; };
const hovuz = {}; function mashOl(tur) { const l = hovuz[tur] || (hovuz[tur] = []); let m = l.find(m => !m.band); if (!m) { const r = RANG[tur]; m = mashina(tur, r[l.length % r.length], l.length); l.push(m); sahna.add(m.G); } m.band = true; m.G.visible = true; m.B.rotation.set(0, 0, 0); return m; } const mashQ = m => { m.band = false; m.G.visible = false; };

/* ---------- O'yin holati ---------- */
const QATOR = 3.8; let S = null, rejim = 'kirish', TOXTA = false, rekord = +(xotira.ol('rul3d_rekord') || 0), DEMO = 340, sekin = 1, silk = 0;
const nol = () => ({ h: 'sanoq', san: 4, sanT: .9, mas: 0, v: 0, x: 0, bur: 0, og: 0, tez: 0, n: [], t: [], kut: 90, tar: 0, zor: 0, kombo: 0, kT: 0, m500: 500, tarKut: 120, chet: 0, ot: 0, yaw: 0, ay: 0, vx: 0, y: 0, vy: 0, kir: 0 });
function tozala() { if (S) { S.n.forEach(o => mashQ(o.m)); S.t.forEach(o => { o.o.band = false; o.o.G.visible = false; }); } tarS.forEach(t => { t.m.visible = false; }); chang.toz(); uchqun.toz(); }
function yangi() { tozala(); S = nol(); dunyo.yangila(0, kam, 0, 0, true); sekin = 1; silk = 0; rejim = 'oyin'; document.body.dataset.rejim = 'oyin'; $('yakun').classList.remove('kor'); $('hud').classList.remove('kor'); $('korsatma').textContent = BARMOQ ? (MOBIL ? "Ekranning chap yoki o'ng tomonini bosib turing" : "← → tugmalari yoki sichqoncha bilan buring") : 'Telefonni rul kabi buring'; }
let nomer = 0; function mashinaQoy() {
  const s = S.mas + 330, qiyin = min(1, S.mas / 1500), k = random() < .12 + qiyin * .5 ? 2 : 1, b = Math.floor(random() * 3);
  for (let i = 0; i < k; i++) { const tur = turOl(); S.n.push({ s: s + i * (5 + random() * 6), x: ((b + i) % 3 - 1) * QATOR, tur, v: TUR[tur].v, m: mashOl(tur), bur: 0, f: random() * 9, id: ++nomer }); }
  S.kut = (36 + random() * 18) * (1.25 - .35 * qiyin) + S.v * .55;
}
let yozT = 0; function yozuv(m, tur = '') { const y = $('yozuv'); y.textContent = m; y.className = ''; void y.offsetWidth; y.className = 'kor ' + tur; clearTimeout(yozT); yozT = setTimeout(() => { y.className = ''; }, 1300); }
function sanoqKorsat(m) { const e = $('sanoq'); e.textContent = m; e.classList.remove('ur'); void e.offsetWidth; e.classList.add('ur'); }
function urildi(o) {
  S.h = 'urildi'; S.ot = 0; S.nima = o.tur; silk = 1; sekin = .22; const kuch = max(6, S.v - o.v), tom = Math.sign(S.x - o.x) || 1; o.v += kuch * .4; o.zarba = tom * -.5; S.v = min(S.v * .42, 16); S.ay = tom * (1.6 + random()); S.vx = tom * 3.2; S.vy = 2.6;
  const p = nuqta(S.mas + EN.l / 2, (S.x + o.x) / 2, .8), er = p.y - .75; for (let i = 0; i < 170; i++) { const a = random() * 6.28, q = 3 + random() * 11; uchqun.qosh(p.x, p.y, p.z, cos(a) * q, 1 + random() * 7, sin(a) * q - S.v * .5, .5 + random() * 1.1, .035 + random() * .05, [9, 3.6 + random() * 2, .8], 1, 12); uchqun.l[uchqun.i].er = er; }
  for (let i = 0; i < 26; i++) chang.qosh(p.x, p.y, p.z, (random() - .5) * 5, 1 + random() * 2, (random() - .5) * 5 - 4, 1.4 + random(), .6, [.16, .15, .14], .5, 0, 2.6);
  if (o.tur === 'labo') tarS.forEach(t => { const q = nuqta(o.s - 2 + random() * 2, o.x + (random() - .5) * 1.8, 2 + random()); t.m.position.set(q.x, q.y, q.z); t.m.visible = true; t.v.set((random() - .5) * 9, 3 + random() * 6, 2 - random() * 9); });
  $('hud').classList.remove('kor'); voqea('urildi', { labo: o.tur === 'labo' });
}
const NIMA = { labo: 'Tarvuzlar ketdi!', nexia: 'Nexiaga urildingiz!', ...Object.fromEntries(GARAJ.filter(g => g[0] !== 'nexia').map(g => [g[0], g[1].replace(' 3', '') + 'ga urildingiz!'])) };
function sana(el, n, b) { const t0 = performance.now(), f = t => { const k = qis((t - t0) / 900), q = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(n * q) + b; if (k < 1) requestAnimationFrame(f); }; if (TINCH) el.textContent = n + b; else requestAnimationFrame(f); }
function yakun() { const m = Math.round(S.mas), yr = m > rekord; if (yr) { rekord = m; xotira.qoy('rul3d_rekord', m); } $('ysar').textContent = yr ? 'Yangi rekord!' : NIMA[S.nima]; sana($('ymas'), m, ' m'); $('yrek').textContent = rekord + ' m'; $('ytar').textContent = S.tar; $('yzor').textContent = S.zor; $('yakun').classList.add('kor'); document.body.dataset.rejim = 'yakun'; }

function qadam(dt) {
  if (S.h === 'sanoq') { S.sanT -= dt; if (S.sanT <= 0) { S.san--; S.sanT = .8; if (S.san <= 0) { S.h = 'yol'; sanoqKorsat('Ketdik!'); $('korsatma').textContent = ''; $('hud').classList.add('kor'); voqea('ketdi'); } else { sanoqKorsat(S.san); voqea('sanoq'); } } }
  if (S.h === 'yol') {
    const tosh = abs(S.x) > YARIM - .7, mak = tosh ? 13 : 20 + 33 * (1 - exp(-S.mas / 900)), v0 = S.v; S.v += (mak - S.v) * (1 - exp(-dt * (S.v > mak ? 2.6 : .75))); S.tez = (S.v - v0) / dt; const d = S.v * dt; S.mas += d; S.chet = tosh;
    const yon = RUL * (3.2 + S.v * .2) * min(1, S.v / 9) - egrilik(S.mas) * S.v * S.v * .3; S.x = qis(S.x + yon * dt, -9.2, 9.2); S.bur += (RUL - S.bur) * (1 - exp(-dt * 9)); S.yaw = -Math.atan2(RUL * (3.2 + S.v * .2) * min(1, S.v / 9), max(S.v, 9)) * .85;
    S.kut -= d * (1 - 14 / max(24, S.v + 4)); if (S.kut <= 0) mashinaQoy(); S.tarKut -= d; S.kT -= dt; if (S.kT <= 0) S.kombo = 0;
    if (S.tarKut <= 0) { const l = (Math.floor(random() * 3) - 1) * QATOR; for (let i = 0; i < 4; i++) S.t.push({ s: S.mas + 260 + i * 9, x: l, o: tarOl(), f: i }); S.tarKut = 150 + random() * 130; }
    for (const o of S.n) { const y = o.s - S.mas, T = OLCH[o.tur], ora = abs(o.x - S.x) - (T.w + EN.w) / 2; if (ora < -.12 && abs(y) < (T.l + EN.l) / 2 - .15) { urildi(o); break; }
      if (!o.o && y < -(T.l + EN.l) * .35) { o.o = 1; if (ora < 1.15 && S.v > o.v + 4) { S.zor++; S.kombo = S.kT > 0 ? S.kombo + 1 : 1; S.kT = 4; yozuv(S.kombo > 1 ? `Zo'r! ×${S.kombo}` : "Zo'r!", 'zor'); voqea('zor', { p: qis((o.x - S.x) / 3, -1, 1), signal: S.zor % 3 === 1 }); } } }
    for (const c of S.t) if (!c.ol && abs(c.s - S.mas - .8) < 2.4 && abs(c.x - S.x) < 1.75) { c.ol = 1; S.tar++; voqea('tarvuz'); const h = $('htar'); h.textContent = S.tar; h.parentNode.classList.remove('ur'); void h.offsetWidth; h.parentNode.classList.add('ur'); const p = nuqta(c.s, c.x, .9); for (let i = 0; i < 12; i++) { const a = random() * 6.28; uchqun.qosh(p.x, p.y, p.z, cos(a) * 3, 2 + random() * 3, sin(a) * 3 - S.v * .7, .5, .12, [2.4, 1.7, .5], 1, 4); } }
    if (S.mas >= S.m500) { yozuv(S.m500 + ' metr!', 'marra'); S.m500 += 500; voqea('marra'); }
  } else if (S.h === 'urildi') { S.ot += dt / max(sekin, .22); sekin = S.ot < .9 ? .22 : min(1, sekin + dt * 2.4); S.v *= exp(-dt * 1.5); S.mas += S.v * dt; S.x = qis(S.x + S.vx * dt, -9.2, 9.2); S.vx *= exp(-dt * 1.6); S.yaw += S.ay * dt; S.ay *= exp(-dt * 1.1); S.vy -= 12 * dt; S.y += S.vy * dt; if (S.y < 0) { S.y = 0; S.vy *= -.25; } S.tez = -8; if (S.ot > 2.4 && !$('yakun').classList.contains('kor')) yakun(); }
  for (const o of S.n) { o.s += o.v * dt; if (o.zarba) { o.bur += o.zarba * dt; o.zarba *= exp(-dt * 1.2); o.v *= exp(-dt * .9); } if (S.h === 'urildi' && o.s < S.mas && o.s > S.mas - 45) o.v *= exp(-dt * 3); }
  S.n = S.n.filter(o => o.s - S.mas > -22 || (mashQ(o.m), false)); S.t = S.t.filter(c => (!c.ol && c.s - S.mas > -9) || (c.o.band = c.o.G.visible = false));
}

/* ---------- Ko'rinish ---------- */
const ks = new THREE.Vector3(), kq = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(); let kfov = 55, kroll = 0, kbirinchi = true, tik = 0;
function mashChiz(m, s, x, dt, v, bur = 0, y = 0) { qoy(m.G, s, x, .05 + y); m.G.rotation.y += bur; for (const g of m.gl) g.W.rotation.x -= v * dt / m.R; }
function chiz(dt, xdt) {
  const demo = rejim === 'kirish', s = demo ? DEMO : S.mas, x = demo ? 0 : S.x, v = demo ? 24 : S.v, f = VAQT.value, tun = HOLAT.tun; if (demo) DEMO += v * dt; const st = demo ? DEMO : s;
  // o'z mashinamiz
  mashChiz(MEN, st, x, dt, v, demo ? 0 : S.yaw, demo ? 0 : S.y); const bur = demo ? 0 : S.bur, tosh = !demo && S.chet && S.h === 'yol'; MEN.B.rotation.z = lerp(MEN.B.rotation.z, bur * .045 * qis(v / 25) + (demo ? 0 : S.y * .25), 1 - exp(-dt * 8)); MEN.B.rotation.x = lerp(MEN.B.rotation.x, demo ? 0 : qis(S.tez * .0035, -.03, .025), 1 - exp(-dt * 6)); MEN.B.position.y = sin(f * 31) * .003 * qis(v / 20) + (tosh ? sin(f * 47) * .025 : 0); for (const g of MEN.gl) if (g.old) g.S.rotation.y = lerp(g.S.rotation.y, -bur * .34, .25); MEN.soya.position.y = .02 - (demo ? 0 : S.y);
  const tormoz = !demo && (S.h !== 'yol' || S.tez < -3); M.orqa.emissiveIntensity = .28 + tun * 2.8; chiroq(.25 + tun * 2.6, .35 + tun * 5, tormoz ? 4.5 : .7 + tun * 1.6); chir.intensity = tun * 330;
  if (!demo) { for (const o of S.n) { mashChiz(o.m, o.s, o.x + sin(f * .6 + o.f) * .07, dt, o.v, o.bur); const yq = o.s - st < 65; if (yq !== o.yq) { o.yq = yq; o.m.G.traverse(e => { if (e.isMesh && e !== o.m.soya) e.castShadow = yq; }); } const gk = o.s - st < 150; if (gk !== o.gk) { o.gk = gk; for (const g of o.m.gl) g.S.visible = gk; } } for (const c of S.t) { qoy(c.o.G, c.s, c.x, .05); c.o.m.position.y = .85 + sin(f * 3 + c.f) * .12; c.o.m.rotation.set(.35, f * 1.6 + c.f, 0); } }
  if (tosh || (!demo && S.h === 'urildi' && v > 3)) for (let i = 0; i < 2; i++) { const p = nuqta(st - 1.4, x + (random() < .5 ? -.8 : .8), .15); chang.qosh(p.x, p.y, p.z, (random() - .5) * 2, 1 + random() * 1.4, -v * .45, .9 + random() * .6, .5, [HOLAT.ufq.r * .5, HOLAT.ufq.g * .46, HOLAT.ufq.b * .4], .22, 0, 2.6); }
  for (const t of tarS) if (t.m.visible) { t.v.y -= 11 * dt; t.m.position.addScaledVector(t.v, dt); const er = Y(-t.m.position.z) + .32; if (t.m.position.y < er) { t.m.position.y = er; t.v.y *= -.42; t.v.x *= .8; t.v.z *= .8; } t.m.rotation.x += t.v.z * dt * 3; t.m.rotation.z -= t.v.x * dt * 3; }
  // kamera
  const tikka = kam.aspect < 1; let fov, roll = 0;
  if (demo) { const a = tikka ? .6 * cos(f * .16) : f * .13 + .8, R = tikka ? 11.5 : 7.2, p = nuqta(st, tikka ? 0 : 0, 0); v1.set(p.x + sin(a) * R, p.y + 1.25 + .55 * sin(f * .21), p.z + cos(a) * R); v2.set(p.x, p.y + (tikka ? .1 : .62), p.z); if (!tikka) { const qx = cos(a) * 1.7, qz = -sin(a) * 1.7; v2.x -= qx; v2.z -= qz; } fov = tikka ? 52 : 40; ks.copy(v1); kq.copy(v2); }
  else {
    const t = S.h === 'sanoq' ? 1 - qis((S.san - 1 + S.sanT) / 3.6) : 1, e = t * t * (3 - 2 * t), uz = (tikka ? 7.4 : 6.5) + v * .018, bal = (tikka ? 3 : 2.35) + max(0, EN.h - 1.35) * .75, p = nuqta(st - uz, x * .84, 0); v1.set(p.x, p.y + bal, p.z); const q = nuqta(st + 11, x * .9, 0); v2.set(q.x, q.y + (tikka ? .75 : 1.05), q.z);
    if (e < 1) { const a = lerp(PI + 1.02, 0, e), o = nuqta(st, 0, 0), R = lerp(tikka ? 8.6 : 5.4, uz, e), yw = o.yaw; const nx = o.x + sin(a + yw) * R, nz = o.z + cos(a + yw) * R, ny = o.y + lerp(.75, bal, e); v1.set(nx, ny, nz); v2.lerpVectors(v1.clone().set(o.x, o.y + .6, o.z), v2, Math.pow(e, tikka ? 7 : 4)); }
    if (S.h === 'urildi') { const a = S.ot * .33 + .1, o = nuqta(st, x, 0), R = 6.8 + S.ot * .5; v1.set(o.x + sin(a) * R, o.y + 1.5 + S.ot * .35, o.z + cos(a) * R); v2.set(o.x, o.y + .6, o.z); }
    const kk = S.h === 'yol' ? 0 : 1; if (kbirinchi || S.h === 'sanoq') { ks.copy(v1); kq.copy(v2); } else { const a = 1 - exp(-xdt * (kk ? 3.5 : 14)), b = 1 - exp(-xdt * (kk ? 6 : 16)); if (S.h === 'yol') { ks.z += -(S.v * dt); kq.z += -(S.v * dt); } ks.lerp(v1, a); kq.lerp(v2, b); }
    kbirinchi = false; fov = (tikka ? 66 : 52) + qis((v - 14) / 40) * 15; roll = -bur * .035 * qis(v / 25);
  }
  silk = max(0, silk - xdt * 1.6); const tit = TINCH ? 0 : silk * silk * .3 + (demo ? 0 : qis((v - 28) / 30) * .008 + (tosh ? .035 : 0)); kam.position.set(ks.x + sin(f * 61) * tit, ks.y + sin(f * 73 + 1) * tit, ks.z); kam.lookAt(kq); kroll = lerp(kroll, roll, 1 - exp(-xdt * 5)); kam.rotation.z = kroll;
  if (!demo && !BARMOQ) kam.rotateZ(max(-60, min(60, ANG)) * PI / 180);
  kfov = demo || kbirinchi ? fov : lerp(kfov, fov, 1 - exp(-xdt * 3)); kam.fov = kfov; kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  dunyo.yangila(st, kam, 0, dt); const hh = H * DPR / (2 * Math.tan(kfov * PI / 360)); chang.yur(dt, hh); uchqun.yur(dt, hh);
  const U = fin.uniforms; U.eks.value = HOLAT.eks * (1.14 + .3 * (1 - qis(HOLAT.kuch / 1.6)) + .25 * tun); U.vaqt.value = f % 100; U.tez.value = TINCH || demo || S.h !== 'yol' ? 0 : qis((v - 16) / 34); U.zarba.value = silk; v1.copy(MEN.G.position); v1.y += .6; const uz = v1.distanceTo(kam.position); v1.project(kam); const o = 2.1 / (uz * Math.tan(kfov * PI / 360)) / 2; U.men.value.set(v1.x * .5 + .5, v1.y * .5 + .5, o * 1.15 / kam.aspect, o); U.nurK.value = ko.nurYoq ? 0 : .11 + tun * .07;
  if (!demo && ++tik % 3 === 0) { $('hmas').textContent = Math.round(S.mas); const km = Math.round(S.v * 3.6); $('hkm').textContent = km; $('yoy').style.strokeDashoffset = 100 - qis(km / 200) * 100; }
  $('nuq').style.transform = `translateX(${(RUL * 84).toFixed(1)}px)`;
  ko.render(sahna, kam);
}
// Silliqlik birinchi o'rinda: kadr yetmasa tiniqlik, keyin mayda narsalar kamayadi; ortig'i bo'lsa tiniqlik qaytadi
let oT = 0, oyna = [], kut = 1.2, past = 0, yaxshi = 0, sinov = null, tiklash = true; const PAST = MOBIL ? .7 : .6;
function dprQoy(d) { DPR = d; olcham(); kut = .35; oyna = []; }
function sifat(d) {
  if (kut > 0) { kut -= d; return; } oyna.push(d); if (oyna.length < 45) return; oyna.sort((a, b) => a - b); const fps = 1 / oyna[27]; oyna = [];
  if (sinov) { const q = sinov; sinov = null; if (fps < q.fps * 1.06) { // tiniqlik yordam bermadi: yuk protsessorda
      if (!dunyo.kam) { dunyo.kam = true; dunyo.uzoq = MOBIL ? 8 : 11; dprQoy(q.dpr); } else kut = 1e9; return; } }
  if (fps < 51) { past++; yaxshi = 0; if (past >= 2) { past = 0; tiklash = false; if (DPR > PAST) { sinov = { fps, dpr: DPR }; dprQoy(max(PAST, DPR * max(.74, min(.9, Math.sqrt(fps / 60))))); } else if (ko.samples > 2) { ko.samples = 2; dprQoy(DPR); } else ko.nurYoq = true; } }
  else { past = 0; if (fps > 57 && tiklash && DPR < DMAX && ++yaxshi >= 4) { yaxshi = 0; dprQoy(min(DMAX, DPR * 1.15)); } }
}
function halqa(ts) { requestAnimationFrame(halqa); let d = (ts - oT) / 1000; oT = ts; if (TOXTA || !(d > 0)) return; if (d < .15) sifat(d); d = min(d, .05); kadr(d); }
function kadr(d) { rulQadam(d); const dt = d * (rejim === 'oyin' ? sekin : 1); if (rejim === 'oyin') qadam(dt); chiz(dt, d); ovozQadam(d); }

/* ---------- Tugmalar ---------- */
const ovozMotor = () => { if (OV) OV.mashina(GARAJ[TAN][0]); voqea('yoq'); };
function oyinOch() { ovozYoq(); ovozMotor(); kbirinchi = true; yangi(); uygoq(); }
function kirOch() { tozala(); rejim = 'kirish'; document.body.dataset.rejim = 'kirish'; $('yakun').classList.remove('kor'); $('hud').classList.remove('kor'); DEMO = 340; dunyo.yangila(DEMO, kam, 0, 0, true); if (DATCHIK) sozKorsat(); }
function sozKorsat() { $('sozlash').hidden = false; $('sez').value = 64 - SEZ; $('tes').checked = TES; $('bosh').textContent = 'Haydash'; $('tush').textContent = "Rul yoqildi. Telefonni burib ko'ring: pastdagi nuqta siljiydi."; }
$('sez').oninput = e => { SEZ = 64 - e.target.value; xotira.qoy('rul_sez', SEZ); }; $('tes').onchange = e => { TES = e.target.checked; xotira.qoy('rul_tes', TES ? '1' : '0'); };
$('bosh').onclick = async () => { ovozYoq(); if (!MOBIL) { BARMOQ = true; oyinOch(); return; } if (DATCHIK) { BARMOQ = false; oyinOch(); return; } $('bosh').disabled = true; const ok = await rulYoq(); $('bosh').disabled = false; if (ok) sozKorsat(); };
$('barmoq').onclick = () => { BARMOQ = true; oyinOch(); }; $('yana').onclick = () => { kbirinchi = true; ovozMotor(); yangi(); }; $('ysoz').onclick = kirOch; $('molda').onclick = () => mashinaTanla(TAN - 1); $('mkey').onclick = () => mashinaTanla(TAN + 1);
$('tovushb').onclick = () => { OVOZ = !OVOZ; xotira.qoy('rul_ovoz', OVOZ ? '1' : '0'); ovozMatn(); if (OV) OV.bosh.gain.setTargetAtTime(OVOZ ? 1 : 0, AC.currentTime, .05); };
if (!MOBIL) { $('bosh').textContent = 'Haydash'; $('barmoq').hidden = true; $('tush').textContent = "Chap va o'ng tugmalari yoki sichqoncha bilan buring. Telefonda ochsangiz, telefonning o'zi rul bo'ladi."; }
const cv = $('sahna'); cv.addEventListener('pointerdown', e => { e.preventDefault(); barm = e.clientX; }); addEventListener('pointermove', e => { if (barm != null) barm = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { barm = null; });
const TUGM = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }; addEventListener('keydown', e => { if (TUGM[e.code] && rejim === 'kirish') { if (!e.repeat && document.activeElement !== $('sez')) mashinaTanla(TAN + TUGM[e.code]); return; } if (TUGM[e.code]) { tugma = TUGM[e.code]; BARMOQ = true; } if ((e.code === 'Enter' || e.code === 'Space') && $('yakun').classList.contains('kor') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); $('yana').click(); } }); addEventListener('keyup', e => { if (TUGM[e.code] === tugma) tugma = 0; }); addEventListener('blur', () => { tugma = 0; barm = null; });
$('ulash').onclick = async () => { const m = { title: 'Tarvuz yo\'li 3D', text: `Men ${rekord} metr yurdim. O'tasizmi?`, url: manzil() }; try { if (navigator.share) { await navigator.share(m); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(m.url); xabar('Havola nusxalandi'); } catch (e) { xabar(m.url); } };
$('nusxa').onclick = async () => { try { await navigator.clipboard.writeText(manzil()); xabar('Havola nusxalandi'); } catch (e) { xabar(manzil()); } };
let UYG = null; async function uygoq() { try { if (navigator.wakeLock && !UYG) { UYG = await navigator.wakeLock.request('screen'); UYG.addEventListener('release', () => { UYG = null; }); } } catch (e) {} }
let olT = 0; addEventListener('resize', () => { clearTimeout(olT); olT = setTimeout(() => { const a = (innerWidth > innerHeight) !== (W > H); olcham(); if (a && MOBIL && rejim === 'oyin' && S.h === 'yol') { S.h = 'sanoq'; S.san = 4; S.sanT = .3; S.n = S.n.filter(o => o.s - S.mas > 60 || (mashQ(o.m), false)); } }, 120); });
document.addEventListener('visibilitychange', () => { TOXTA = document.hidden; if (document.hidden) { if (AC) AC.suspend().catch(() => {}); return; } if (AC && AC.state !== 'running') AC.resume().catch(() => {}); if (rejim === 'oyin') uygoq(); });

/* ---------- Ishga tushirish ---------- */
async function boshla() {
  try { await Promise.race([Promise.all([document.fonts.load('800 40px Barlow'), document.fonts.load('700 40px Barlow')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  olcham(); $('yrek0').textContent = rekord ? `Rekord: ${rekord} m` : ''; const k = nuqta(DEMO); kam.position.set(k.x, k.y + 3, k.z + 8); kam.lookAt(k.x, k.y, k.z);
  dunyo.aksTayyorla(); dunyo.yangila(DEMO, kam, 0, 0, true);
  // hamma narsani bir marta ko'rinmas holda chizib qo'yamiz: o'yin paytida birinchi ko'rinishda qotmasin
  const isit = []; let i = 0; for (const t in RANG) for (const _ of new Set(RANG[t])) { const m = mashOl(t); isit.push(m); qoy(m.G, DEMO + 12 + (i % 9) * 6, (i % 3 - 1) * QATOR, .05); i++; } isit.push(...GARAJ.map((_, j) => { const m = menYasa(j); m.garaj = 1; if (m !== MEN) { sahna.add(m.G); qoy(m.G, DEMO + 20 + j * 6, 8, .05); } return m; }));
  const th = tarOl(); qoy(th.G, DEMO + 8, 0, .05); tarS.forEach(t => { t.m.visible = true; t.m.position.copy(th.G.position); }); chang.qosh(k.x, k.y, k.z, 0, 0, 0, .01, .1, [0, 0, 0], .01); uchqun.qosh(k.x, k.y, k.z, 0, 0, 0, .01, .1, [0, 0, 0], .01); const madan = []; sahna.traverse(e => { if (e.frustumCulled && (e.isMesh || e.isLine || e.isPoints)) { e.frustumCulled = false; madan.push(e); } }); rd.compile(sahna, kam); chiz(.001, .001); madan.forEach(e => { e.frustumCulled = true; });
  for (const m of isit) if (!m.garaj) mashQ(m); else if (m !== MEN) sahna.remove(m.G); th.band = th.G.visible = false; tarS.forEach(t => { t.m.visible = false; }); isit.length = 0; kbirinchi = true; document.body.classList.add('tayyor'); TAYYOR3D = true; modelYukla(GARAJ[TAN][0]); setTimeout(ovozOl, 600); requestAnimationFrame(halqa);
}
boshla();
window.OYIN = { kadr, holat: () => S, oyna: () => ({ rejim, DPR, chaqiriq: rd.info.render.calls, uch: rd.info.render.triangles }), qoyMas: m => { S.mas = m; S.m500 = (Math.floor(m / 500) + 1) * 500; S.n.forEach(o => mashQ(o.m)); S.n = []; dunyo.yangila(m, kam, 0, 0, true); kbirinchi = true; }, toxta: b => { TOXTA = b; }, dpr: v => { DPR = v; olcham(); kut = 1e9; }, HOLAT, Ovoz, voqea, qat: (w, h) => { QAT = [w, h]; DPR = 1; olcham(); kut = 1e9; }, yoz: () => (YOZ = []), rul: x => { tugma = x; BARMOQ = true; }, tur: (o, t) => { mashQ(o.m); o.tur = t; o.v = TUR[t].v; o.m = mashOl(t); o.yq = o.gk = undefined; }, tanla: mashinaTanla, korik(l, kat = 1.2, ba = 1.9) { // sinov: mashinalarni 4 tomondan yonma-yon chizadi
    TOXTA = true; let c = $('korikc'); if (!c) { c = document.createElement('canvas'); c.id = 'korikc'; c.style.cssText = 'position:fixed;inset:0;z-index:99;width:100%;height:100%'; document.body.append(c); } const n = l.length, us = n === 1 ? 2 : 4, qa = n === 1 ? 2 : n; c.width = 1600; c.height = 1200; const g = c.getContext('2d'), ew = 1600 / us, eh = 1200 / qa, k = new THREE.OrthographicCamera(-2 * kat, 2 * kat, 2 * kat * eh / ew, -2 * kat * eh / ew, .1, 400); DPR = 1.5; olcham();
    l.forEach((i, y) => { mashinaTanla(i); chiz(1e-4, 1e-4); [PI - .6, .6, PI / 2, PI].forEach((a, x) => { const p = MEN.G.position, yw = MEN.G.rotation.y; k.position.set(p.x + sin(a + yw) * 14, p.y + (x < 2 ? ba * 1.9 : 1.5), p.z + cos(a + yw) * 14); k.lookAt(p.x, p.y + .72, p.z); k.updateMatrixWorld(); fin.uniforms.eks.value = 1.15; ko.render(sahna, k); g.drawImage(cv, (n === 1 ? x % 2 : x) * ew, (n === 1 ? x >> 1 : y) * eh, ew, eh); }); }); }, ichki: { rd, ko, sahna, dunyo, fin, kam, MEN: () => MEN, egr: egrilik } };
