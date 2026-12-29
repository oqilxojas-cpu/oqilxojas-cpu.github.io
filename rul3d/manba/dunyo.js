// Dunyo: yo'l, dala, tog', osmon, daraxtlar. Birlik = metr, yurish yo'nalishi -Z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { sin, cos, abs, max, min, floor, PI, exp, sqrt, atan } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
export const qis = (x, a = 0, b = 1) => max(a, min(b, x));
export const sil = (a, b, x) => { const t = qis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function tasodif(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function shov(x, y) { const i = floor(x), j = floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); }
export function fbm(x, y, n = 4) { let s = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { s += a * shov(x, y); k += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / k; }

/* ---------- Yo'l chizig'i ---------- */
const kuch = s => sil(60, 420, s);
export const X = s => kuch(s) * (62 * sin(s / 205) + 13 * sin(s / 84 + 1));
export const Y = s => 5.5 * sin(s / 170) + 2.2 * sin(s / 71 + 2);
export const X1 = s => (X(s + .5) - X(s - .5));
export const Y1 = s => (Y(s + .5) - Y(s - .5));
export const egrilik = s => X1(s + 2) / 4 - X1(s - 2) / 4;
const q = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
export function nuqta(s, d = 0, y = 0) { const yaw = -atan(X1(s)); q.yaw = yaw; q.pitch = atan(Y1(s)); q.x = X(s) + cos(yaw) * d; q.z = -s - sin(yaw) * d; q.y = Y(s) + y; return q; }
export function qoy(o, s, d, y = 0) { const p = nuqta(s, d, y); o.position.set(p.x, p.y, p.z); o.rotation.set(p.pitch, p.yaw, 0, 'YXZ'); }
export const YARIM = 6.1;

export function balandlik(d, s) {
  const a = abs(d), yon = d > 0 ? 40 : 0, x = X(s) + d;
  const och = .25 + 1.05 * sil(.3, .7, shov(s / 520 + yon, yon));
  let h = Y(s) - .3 - .35 * sil(8, 11, a) + .3 * sil(12, 20, a);
  h += sil(11, 45, a) * (fbm(x / 38, s / 38, 3) - .42) * 4.5;
  h += sil(30, 260, a) * fbm(x / 170 + 5, s / 170, 4) * 62 * och;
  h += sil(170, 640, a) * (1 - abs(2 * fbm(x / 330 + 9, s / 330, 4) - 1)) * 130 * och;
  return h;
}

/* ---------- Teksturalar ---------- */
function tuval(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
export function tekstura(w, h, f, srgb = true, takror = false) { const t = new THREE.CanvasTexture(tuval(w, h, f)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (takror) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function donalar(g, w, h, n, r) { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const k = (r() - .5) * n; d[i] += k; d[i + 1] += k; d[i + 2] += k; } g.putImageData(im, 0, 0); }
const YE = 14; // yo'l polotnosi eni
function asfalt() {
  const N = 1024, r = tasodif(7), px = x => (x + YE / 2) / YE * N;
  const rang = tekstura(N, N, g => {
    g.fillStyle = '#57565a'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, R = 40 + r() * 130; for (const oy of [-N, 0, N]) { const gr = g.createRadialGradient(x, y + oy, 0, x, y + oy, R); const c = r() < .5 ? '30,30,34' : '128,124,120'; gr.addColorStop(0, `rgba(${c},.10)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - R, y + oy - R, 2 * R, 2 * R); } }
    // g'ildirak izlari
    for (const l of [-3.8, 0, 3.8]) for (const k of [-.85, .85]) { const c = px(l + k), w = 34, gr = g.createLinearGradient(c - w, 0, c + w, 0); gr.addColorStop(0, 'rgba(22,22,26,0)'); gr.addColorStop(.5, 'rgba(22,22,26,.34)'); gr.addColorStop(1, 'rgba(22,22,26,0)'); g.fillStyle = gr; g.fillRect(c - w, 0, w * 2, N); }
    // chiziqlar
    const chiz = (x, w, y, h) => { g.fillStyle = '#e6e3da'; g.fillRect(px(x) - w * N / YE / 2, y, w * N / YE, h); };
    chiz(-YARIM + .1, .17, 0, N); chiz(YARIM - .1, .17, 0, N);
    for (const l of [-1.9, 1.9]) chiz(l, .15, 0, N * .36);
    // yeyilgan joylar, yoriqlar
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(80,79,82,${.3 + r() * .5})`; g.fillRect(r() * N, r() * N, 1 + r() * 3, 1 + r() * 3); }
    g.lineWidth = 1.3; for (let i = 0; i < 7; i++) { let x = r() * N, y = r() * N * .6 + 100; g.strokeStyle = 'rgba(20,20,22,.55)'; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 14; j++) { x += (r() - .5) * 34; y += (r() - .3) * 16; g.lineTo(x, y); } g.stroke(); }
    donalar(g, N, N, 46, r);
  }, true, true);
  const bump = tekstura(512, 512, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); donalar(g, 512, 512, 150, r); }, false, true);
  bump.repeat.set(5, 4); rang.anisotropy = 16;
  return { rang, bump };
}
const barg = (ranglar, n, uz, en) => tekstura(256, 256, (g) => { const r = tasodif(n); g.clearRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { const a = r() * 6.28, R = sqrt(r()) * 102; g.save(); g.translate(128 + cos(a) * R, 128 + sin(a) * R); g.rotate(r() * 6.28); g.fillStyle = ranglar[floor(r() * ranglar.length)]; g.beginPath(); g.ellipse(0, 0, uz * (.7 + r() * .6), en * (.7 + r() * .5), 0, 0, 6.3); g.fill(); g.restore(); } });
const maysa = gul => tekstura(256, 256, g => { const r = tasodif(gul ? 91 : 90); g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = 24 + r() * 208, h = 90 + r() * 150, e = (r() - .5) * 70, gr = g.createLinearGradient(0, 256, 0, 256 - h); gr.addColorStop(0, '#3f4a22'); gr.addColorStop(.55, ['#7d9140', '#8b9a49', '#6f8738'][i % 3]); gr.addColorStop(1, ['#c9c37a', '#b3bb68', '#d8cd8c'][i % 3]); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 4, 256); g.quadraticCurveTo(x + e * .2 - 2, 256 - h * .6, x + e, 256 - h); g.quadraticCurveTo(x + e * .3 + 4, 256 - h * .5, x + 4, 256); g.fill(); }
  if (gul) for (let i = 0; i < 13; i++) { const x = 30 + r() * 196, y = 20 + r() * 110; g.fillStyle = ['#d9301c', '#e8452a', '#c62314'][i % 3]; g.beginPath(); g.ellipse(x, y, 13, 10, r(), 0, 6.3); g.fill(); g.fillStyle = '#1c0f0c'; g.beginPath(); g.arc(x, y + 1, 3.4, 0, 6.3); g.fill(); } });

/* ---------- Geometriya yordamchilari ---------- */
export function bolak(geo, rang, m) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m); const n = g.attributes.position.count, c = new THREE.Color(rang), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
export const mat = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export const quti = (w, h, d, x, y, z, rang, rx = 0, ry = 0, rz = 0) => bolak(new THREE.BoxGeometry(w, h, d), rang, mat(x, y, z, rx, ry, rz));
export const qosh = l => mergeGeometries(l, false);

function tojgeo(n, joy, olch, seed) { // barglar bulutchasi: normallar toj markazidan tashqariga
  const r = tasodif(seed), P = [], N = [], U = [], C = [], I = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Euler(), m = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const [x, y, z, nx, ny, nz, ich] = joy(r), k = olch * (.75 + r() * .5); e.set((r() - .5) * 1.6, r() * 6.28, (r() - .5) * 1.2); a.set(k / 2, 0, 0).applyEuler(e); b.set(0, k / 2, 0).applyEuler(e); const o = P.length / 3, tus = (.42 + .58 * ich) * (.86 + r() * .28);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.set(x, y, z).addScaledVector(a, u).addScaledVector(b, v); P.push(c.x, c.y, c.z); m.set(nx, ny, nz).normalize(); N.push(m.x, m.y, m.z); U.push(u * .5 + .5, v * .5 + .5); C.push(tus, tus, tus); } I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}

export const VAQT = { value: 0 };
function shamol(m, kuchi, past) { // shamolda tebranish + ikki tomonlama tekis yorug'lik
  m.onBeforeCompile = s => {
    s.uniforms.uT = VAQT;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float fz=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17; float hh=max(0.,position.y-${past.toFixed(1)});
      transformed.x+=(sin(uT*1.7+fz)+.5*sin(uT*3.9+fz*2.3+position.y))*hh*${kuchi}; transformed.z+=cos(uT*1.3+fz)*hh*${kuchi}*.6;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
  }; m.customProgramCacheKey = () => 'sh' + kuchi + past; return m;
}

/* ---------- Fasl: kunduzdan tungacha ---------- */
const R = h => new THREE.Color(h);
const FASL = [ // masofa, tepa, ufq, nur rangi, nur kuchi, quyosh balandligi(gradus), tun, atrof kuchi, ekspozitsiya
  [0, '#2c66ad', '#bcd3e0', '#fff0d2', 3.6, 27, 0, 1, .92],
  [500, '#3069a8', '#d3d6cd', '#ffe3b0', 3.5, 19, 0, 1, .95],
  [1100, '#3d6496', '#f0b878', '#ffb566', 3.4, 9, 0, .95, 1.0],
  [1650, '#33426f', '#e5794a', '#ff7c3c', 2.5, 3.2, 0, .8, 1.1],
  [2050, '#151d42', '#694a62', '#ff6a3a', .0, -4, .55, .5, 1.25],
  [2500, '#050a18', '#14203a', '#9fbcff', .75, 38, 1, .32, 1.35],
  [1e9, '#050a18', '#14203a', '#9fbcff', .75, 38, 1, .32, 1.35]].map(f => [f[0], R(f[1]), R(f[2]), R(f[3]), f[4], f[5], f[6], f[7], f[8]]);
export const HOLAT = { tepa: R(0), ufq: R(0), nur: R(0), kuch: 1, tun: 0, atrof: 1, eks: 1, yon: new THREE.Vector3(0, 1, 0) };
export function faslHisob(m) {
  let i = 0; while (m > FASL[i + 1][0]) i++; const a = FASL[i], b = FASL[i + 1], t = (m - a[0]) / (b[0] - a[0]), H = HOLAT;
  H.tepa.lerpColors(a[1], b[1], t); H.ufq.lerpColors(a[2], b[2], t); H.nur.lerpColors(a[3], b[3], t); H.kuch = lerp(a[4], b[4], t); H.tun = lerp(a[6], b[6], t); H.atrof = lerp(a[7], b[7], t); H.eks = lerp(a[8], b[8], t);
  const oy = m > 2050, el = (oy ? lerp(30, 38, min(1, t)) : lerp(a[5], b[5], t)) * PI / 180, az = oy ? -.5 : .62; H.yon.set(sin(az) * cos(el), sin(el), -cos(az) * cos(el)); if (oy) H.nur.copy(FASL[5][3]);
}

const OSMON_F = `
uniform vec3 tepa,ufq,nur,yon; uniform float tun,vaqt,muhit; varying vec3 vD;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.),c=max(dot(d,yon),0.);
 vec3 r=mix(ufq,tepa,1.-exp(-y*4.2)); r=mix(r,ufq*1.06,exp(-y*16.));
 float kun=1.-tun; r+=nur*(pow(c,6.)*.16+pow(c,48.)*.45)*kun*(1.-.5*y);
 if(d.y>.015){ vec2 p=d.xz/(d.y+.12)*1.25+vec2(vaqt*.006,0.); float f=fb(p),q=smoothstep(.5,.82,f+.05*fb(p*4.)); float ich=smoothstep(.0,.35,fb(p+yon.xz*.16)-f+.16);
  vec3 bul=mix(mix(ufq,tepa,.35)*.82,nur*1.15+ufq*.25,ich); bul=mix(bul,ufq*.35+tepa*.6,tun); bul+=nur*pow(c,12.)*.5*kun; r=mix(r,bul,q*smoothstep(.015,.16,d.y)*.9);
  if(tun>.3&&muhit<.5){ vec2 g=vec2(atan(d.x,d.z)*90.,asin(d.y)*90.),i=floor(g); float s=h(i); vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.6; r+=vec3(.9,.95,1.1)*smoothstep(.11,.0,length(o))*step(.955,s)*(1.-q)*(tun-.3)*1.6*(.7+.3*sin(vaqt*3.+s*900.)); } }
 if(muhit<.5){ float D=tun>.5?smoothstep(.99955,.9997,c)*3.5:smoothstep(.9992,.9996,c)*26.; r+=nur*D; } else r+=nur*pow(c,220.)*(tun>.5?1.5:9.);
 if(d.y<0.) r=mix(ufq,muhit>.5?mix(vec3(.115,.12,.07),vec3(.01,.013,.02),tun):ufq,smoothstep(0.,-.12,d.y));
 if(muhit>.5){ float a=atan(d.x,d.z); float t=.045+.09*n(vec2(a*4.,3.))+.03*n(vec2(a*17.,1.)); r=mix(r,mix(vec3(.02,.03,.015),vec3(.004,.006,.01),tun)+ufq*.05,(1.-smoothstep(t-.012,t+.012,d.y))*smoothstep(-.02,.0,d.y)); }
 gl_FragColor=vec4(r,1.); }`;

export class Dunyo {
  constructor(sahna, renderer, mobil) {
    this.sahna = sahna; this.rd = renderer; this.mobil = mobil; this.bolaklar = new Map(); this.navbat = [];
    // osmon
    const u = { tepa: { value: HOLAT.tepa }, ufq: { value: HOLAT.ufq }, nur: { value: HOLAT.nur }, yon: { value: HOLAT.yon }, tun: { value: 0 }, vaqt: VAQT, muhit: { value: 0 } };
    const osm = o => new THREE.ShaderMaterial({ uniforms: o, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}', fragmentShader: OSMON_F });
    this.uOsm = u; this.osmon = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), osm(u)); this.osmon.renderOrder = 9; this.osmon.frustumCulled = false; sahna.add(this.osmon);
    this.uMuh = { ...u, muhit: { value: 1 }, tun: u.tun }; this.muhSahna = new THREE.Scene(); this.muhSahna.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), osm(this.uMuh)));
    this.pm = new THREE.PMREMGenerator(renderer); this.muhVaqt = -1;
    sahna.fog = new THREE.FogExp2(0xffffff, .00165);
    // yorug'lik
    this.quyosh = new THREE.DirectionalLight(0xffffff, 3); const S = this.quyosh; S.castShadow = true; const N = mobil ? 1024 : 2048; S.shadow.mapSize.set(N, N); Object.assign(S.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 }); S.shadow.bias = -.0004; S.shadow.normalBias = .05; sahna.add(S, S.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x556033, 1); sahna.add(this.hemi);
    this.togYasa(); this.materiallar();
  }
  togYasa() { // uzoqdagi qorli tog'lar
    const P = [], K = [], I = [], n = 220, m = 9;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = i / n * PI * 2, t = j / m, r = 2300 + t * 900, x = cos(a) * r, z = sin(a) * r; const cho = 1 - abs(2 * fbm(x / 520 + 30, z / 520 + 30, 6) - 1); const h = -40 + t * (170 + 640 * cho * cho) * (.75 + .5 * shov(a * 3, 4)); P.push(x, h, z); K.push(h); if (i < n && j < m) { const o = i * (m + 1) + j; I.push(o, o + m + 1, o + 1, o + 1, o + m + 1, o + m + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    this.tog = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...this.uOsm, kuch: { value: 1 } }, vertexShader: 'varying vec3 vN,vP;void main(){vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 tepa,ufq,nur,yon;uniform float tun,kuch;varying vec3 vN,vP;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 N=normalize(vN);if(N.y<0.)N=-N; float s=n(vP.xz/38.)*.6+n(vP.xz/13.)*.4; N=normalize(N+vec3(n(vP.xy/22.)-.5,0.,n(vP.zy/22.+9.)-.5)*.9);
      float qor=smoothstep(250.,390.,vP.y+s*150.-60.)*smoothstep(.25,.6,N.y+s*.3); vec3 a=mix(mix(vec3(.10,.12,.06),vec3(.17,.14,.12),smoothstep(60.,260.,vP.y+s*90.)),vec3(.86,.9,.97),qor);
      vec3 l=a*(nur*kuch*.42*max(dot(N,yon),0.)+mix(ufq,tepa,.5)*.6); float t=mix(.8,.42,smoothstep(0.,520.,vP.y)); gl_FragColor=vec4(mix(l,ufq,t),1.);}` }));
    this.tog.frustumCulled = false; this.tog.renderOrder = 8; this.sahna.add(this.tog);
  }
  materiallar() {
    const St = THREE.MeshStandardMaterial, as = asfalt(), r = tasodif(3);
    this.mYol = new St({ map: as.rang, ...(this.mobil ? {} : { bumpMap: as.bump, bumpScale: 1.2 }), roughness: .78, envMapIntensity: .9 });
    const yer = tekstura(512, 512, g => { g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const k = r() < .5; g.strokeStyle = k ? `rgba(60,62,48,${r() * .4})` : `rgba(250,246,214,${r() * .34})`; g.lineWidth = 1 + r() * 2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 14, y - 4 - r() * 12); g.stroke(); } donalar(g, 512, 512, 40, r); }, true, true);
    this.mYer = new St({ map: yer, vertexColors: true, roughness: 1, envMapIntensity: .5 });
    this.mYer.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec3 t1=texture2D(map,vMapUv).rgb,t2=texture2D(map,vMapUv*.13+.37).rgb,t3=texture2D(map,vMapUv*.021).rgb; diffuseColor.rgb*=t1*t2*t3*7.2;'); };
    this.mOddiy = new St({ vertexColors: true, roughness: .8 }); this.mTemir = new St({ color: '#a9adb0', roughness: .42, metalness: .75, side: THREE.DoubleSide });
    const bt = barg(['#5f7f34', '#4d6c2a', '#739040', '#8aa34c', '#3d5a24'], 190, 13, 6.5), tt = barg(['#5c7a3a', '#6f8c48', '#85a05a', '#48652d'], 210, 11, 6), L = o => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, alphaTest: .42, ...o });
    this.mBarg = shamol(L({ map: bt }), .012, 2); this.mTerak = shamol(L({ map: tt }), .014, 2); this.mMaysa = shamol(L({ map: maysa(0), alphaTest: .35, vertexColors: false }), .16, 0); this.mGul = shamol(L({ map: maysa(1), alphaTest: .35, vertexColors: false }), .16, 0);
    this.gTerakU = (this.terF = r => { const t = r(), a = r() * 6.28, R = 1.35 * Math.pow(sin(PI * Math.pow(t, .62)), .8) * (.45 + .55 * sqrt(r())); return [cos(a) * R, 1.8 + t * 12.4, sin(a) * R, cos(a), .35 + t * .3, sin(a), .35 + .65 * R / 1.35]; }) && tojgeo(32, this.terF, 2.8, 5); this.gTerak = tojgeo(95, this.terF, 1.75, 5);
    const tup = [[0, 6.2, 0, 2.5], [1.7, 5, .6, 1.9], [-1.6, 5.3, -.5, 2], [.3, 4.7, -1.8, 1.8], [-.4, 5, 1.8, 1.8]];
    this.gBargU = (this.bargF = r => { const c = tup[floor(r() * 5)], a = r() * 6.28, u = r() * 1.7 - .7, k = sqrt(max(0, 1 - u * u)), R = c[3] * (.55 + .45 * r()), x = c[0] + cos(a) * k * R, y = c[1] + u * R * .85, z = c[2] + sin(a) * k * R; return [x, y, z, x, y - 4.4, z, qis((y - 3) / 4.5) * .7 + .3 * R / c[3]]; }) && tojgeo(46, this.bargF, 3.2, 9); this.gBarg = tojgeo(150, this.bargF, 1.9, 9);
    const tana = (h, r1, r2) => { const g = new THREE.CylinderGeometry(r2, r1, h, 7, 4); g.translate(0, h / 2, 0); return g; };
    this.gTana1 = bolak(tana(9, .22, .07), '#8f8879'); this.gTana2 = qosh([bolak(tana(4.6, .3, .17), '#5b4636'), bolak(tana(3, .13, .05), '#5b4636', mat(0, 3, 0, 0, 0, -.7)), bolak(tana(3, .13, .05), '#5b4636', mat(0, 3.1, 0, .2, 0, .75))]);
    const m1 = new THREE.PlaneGeometry(1.5, 1); m1.translate(0, .48, 0); const m2 = m1.clone().rotateY(PI / 2); this.gMaysa = mergeGeometries([m1, m2]); { const n = this.gMaysa.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); }
    const t = new THREE.IcosahedronGeometry(1, 2); { const p = t.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(.72 + .5 * fbm(v.x * 1.7 + 5, v.y * 1.7 + v.z * 2.1 + 9, 3)); p.setXYZ(i, v.x, v.y * .72, v.z); } t.computeVertexNormals(); } this.gTosh = t; this.mTosh = new St({ color: '#8d8578', roughness: .95, map: yer });
    this.gUstun = qosh([bolak(new THREE.CylinderGeometry(.1, .17, 9.4, 8), '#8a8780', mat(0, 4.4, 0)), quti(2.3, .11, .11, 0, 8.5, 0, '#6f6c66'), ...[-1, 0, 1].map(k => bolak(new THREE.CylinderGeometry(.05, .07, .24, 6), '#3e2a22', mat(k * 1.02, 8.68, 0)))]);
    this.gBelgi = qosh([quti(.11, 1, .05, 0, .3, 0, '#eeeae0'), quti(.115, .2, .055, 0, .62, 0, '#15151a')]); this.gKoz = new THREE.PlaneGeometry(.06, .13).translate(0, .62, .032); this.mKoz = new THREE.MeshBasicMaterial({ color: '#ff5a20' });
    this.gRustun = quti(.12, 1, .14, 0, .1, 0, '#8f9397');
    this.gUy = this.uyYasa(); this.mSim = new THREE.LineBasicMaterial({ color: 0x1b1b1e, transparent: true, opacity: .75 }); this.mDer = new THREE.MeshBasicMaterial({ color: '#000' });
    this.gDer = mergeGeometries([[-2.5, 1.7], [2.4, 1.7]].map(([x, y]) => new THREE.PlaneGeometry(1.2, 1.15).translate(x, y, 3.06)));
  }
  uyYasa() {
    const tom = new THREE.BufferGeometry(), a = 5, b = 3.8, h0 = 3.1, h = 5, k = 2.2, v = [[-a, h0, b], [a, h0, b], [a, h0, -b], [-a, h0, -b], [-k, h, 0], [k, h, 0]], f = [0, 1, 5, 0, 5, 4, 1, 2, 5, 2, 3, 4, 2, 4, 5, 3, 0, 4, 0, 3, 2, 0, 2, 1], P = [], U = []; for (const i of f) { P.push(...v[i]); U.push(0, 0); } tom.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tom.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); tom.computeVertexNormals();
    const l = [quti(9, 4.6, 6, 0, .9, 0, '#e4d6bd'), quti(9.15, 1.3, 6.15, 0, -.2, 0, '#9d8a74'), bolak(tom, '#8c4a34'), quti(1.15, 2.2, .1, 0, 1.45, 3.02, '#2e6a86'), quti(.5, 1.2, .5, 2.4, 4.7, -.8, '#a5705a')]; for (const x of [-2.5, 2.4]) l.push(quti(1.5, 1.45, .08, x, 1.7, 3.01, '#f3ecdc')); return qosh(l);
  }
  aksTayyorla() { this.akslar = AKS.map(m => { faslHisob(m); this.uOsm.tun.value = HOLAT.tun; return this.pm.fromScene(this.muhSahna, 0, .1, 100).texture; }); this.pm.dispose(); }
  *bolakQur(k) { // 60 metrlik bo'lak, qismma-qism (kadr qotmasin)
    const L = 60, s0 = k * L, r = tasodif(k + 5000), G = new THREE.Group(), T = new THREE.Object3D(), c = new THREE.Color(); G.userData.k = k;
    const tasma = (ofs, h, qad, m, uv, son = []) => { const P = [], U = [], I = [], n = ofs.length, R = L / qad; for (let i = 0; i <= R; i++) for (let j = 0; j < n; j++) { const s = s0 + i * qad, p = nuqta(s, ofs[j], h[j]); P.push(p.x, p.y, p.z); const q = uv(ofs[j], i * qad, j); U.push(q[0], q[1]); if (i < R && j < n - 1 && !son.includes(j)) { const o = i * n + j; I.push(o, o + 1, o + n, o + 1, o + n + 1, o + n); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = new THREE.Mesh(g, m); e.userData.oz = 1; e.receiveShadow = true; G.add(e); return e; };
    tasma([-7, -3.5, 0, 3.5, 7], [0, .03, .05, .03, 0], 4, this.mYol, (d, s) => [(d + 7) / 14, s / 12]); yield;
    // yer
    const D = [-760, -560, -400, -290, -210, -150, -108, -78, -56, -40, -30, -23, -17, -13, -10, -8.4, -6.9, 0, 6.9, 8.4, 10, 13, 17, 23, 30, 40, 56, 78, 108, 150, 210, 290, 400, 560, 760], n = D.length, Rn = 6, P = [], N = [], C = [], U = [], I = [], v = new THREE.Vector3();
    for (let i = 0; i <= Rn; i++) { yield; for (let j = 0; j < n; j++) { const s = s0 + i * 10, d = D[j], a = abs(d), y = a < 7 ? Y(s) - .06 : balandlik(d, s), x = X(s) + d, e = a < 60 ? 1.5 : 8; P.push(x, y, -s); const hx = (balandlik(d + e, s) - balandlik(d - e, s)) / (2 * e), hs = (balandlik(d + X(s) - X(s + e), s + e) - balandlik(d + X(s) - X(s - e), s - e)) / (2 * e); v.set(-hx, 1, hs).normalize(); N.push(v.x, v.y, v.z);
      const f = fbm(x / 60, s / 60, 3), q = fbm(x / 14 + 7, s / 14, 2), qiya = 1 - v.y; c.set('#6d8034').lerp(T1, sil(.4, .68, f)).lerp(T2, sil(.5, .8, q) * .5).lerp(T3, sil(.1, .24, qiya + (q - .5) * .1)); if (a < 13) c.lerp(T4, 1 - sil(8, 11.5, a + (q - .5) * 3)); C.push(c.r, c.g, c.b); U.push(x / 4.5, s / 4.5); if (i < Rn && j < n - 1) { const o = i * n + j; I.push(o, o + 1, o + n, o + 1, o + n + 1, o + n); } } }
    const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); yg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); yg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); yg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); yg.setIndex(I); const ym = new THREE.Mesh(yg, this.mYer); ym.userData.oz = 1; ym.receiveShadow = true; G.add(ym);
    yield; // nusxalar
    const nus = (g, m, l, soya, rang) => { if (!l.length) return null; const e = new THREE.InstancedMesh(g, m, l.length); l.forEach((o, i) => { T.position.set(o[0], o[1], o[2]); T.rotation.set(o[5] || 0, o[3], 0, 'YXZ'); const q = o[4]; T.scale.set(q, o[6] || q, q); T.updateMatrix(); e.setMatrixAt(i, T.matrix); if (rang) { rang(c, o, i); e.setColorAt(i, c); } }); e.castShadow = !!soya; e.receiveShadow = soya !== 0; e.computeBoundingSphere(); G.add(e); return e; };
    const joy = (d, s, p = 0) => [X(s) + d, balandlik(d, s) + p, -s];
    const ter = [], dar = [], tosh = [], may = [], gul = [];
    const qator = [h2(floor(k / 3), 1) < .62, h2(floor(k / 3), 2) < .5];
    for (const t of [0, 1]) if (qator[t]) for (let s = 3; s < L; s += 7.5) if (r() < .9) { const d = (t ? 1 : -1) * (13.6 + r() * .9); ter.push([...joy(d, s0 + s, -.2), r() * 6, .82 + r() * .42]); }
    for (let i = 0; i < 15; i++) { const t = r() < .5 ? -1 : 1, d = t * (17 + Math.pow(r(), 1.6) * 130), s = s0 + r() * L; if (fbm(d / 60 + 3, s / 60, 2) < .42) continue; (r() < .22 ? ter : dar).push([...joy(d, s, -.25), r() * 6, .7 + r() * .75]); }
    for (let i = 0; i < 9; i++) { const d = (r() < .5 ? -1 : 1) * (11 + Math.pow(r(), 2) * 70); tosh.push([...joy(d, s0 + r() * L, .05), r() * 6, .25 + r() * r() * 1.5]); }
    const nm = this.mobil ? 380 : 900; for (let i = 0; i < nm; i++) { if (i % 150 === 149) yield; const d = (r() < .5 ? -1 : 1) * (8.7 + Math.pow(r(), 1.7) * 30), s = s0 + r() * L, z = shov((X(s) + d) / 9, s / 9); if (z < .28) continue; (z > .66 && r() < .55 ? gul : may).push([...joy(d, s, -.06), r() * 3.1, .55 + r() * .6]); }
    yield; const e1 = nus(this.gTana1, this.mOddiy, ter, 1), e2 = nus(this.gTerak, this.mTerak, ter, 1, (c, o, i) => c.setHSL(.24 + h2(i, k) * .05, .28, .72 + h2(k, i) * .2)), e3 = nus(this.gTana2, this.mOddiy, dar, 1), e4 = nus(this.gBarg, this.mBarg, dar, 1, (c, o, i) => c.setHSL(.19 + h2(i, k) * .09, .34, .68 + h2(k, i) * .24)); nus(this.gTosh, this.mTosh, tosh, 0); G.userData.dar = [[e1, this.gTana1, this.gTana1], [e2, this.gTerak, this.gTerakU], [e3, this.gTana2, this.gTana2], [e4, this.gBarg, this.gBargU]].filter(q => q[0]);
    yield; const yashil = (c, o, i) => c.setHSL(.17 + h2(i, k) * .07, .3, .62 + h2(k, i) * .3); G.userData.maysa = [nus(this.gMaysa, this.mMaysa, may, false, yashil), nus(this.gMaysa, this.mGul, gul, false, yashil)].filter(Boolean);
    yield; const mb = G.children.length; // belgi ustunchalar, simyog'och, to'siq
    const bel = []; const yoq = (d, s, y = 0) => { const p = nuqta(s, d, y); return [p.x, p.y, p.z, p.yaw, 1]; }; const rel = [h2(k, 11) < .3, h2(k, 12) < .3]; for (let s = 10; s < L; s += 20) for (const t of [0, 1]) if (!rel[t]) bel.push(yoq(t ? 7.7 : -7.7, s0 + s, 0)); nus(this.gBelgi, this.mOddiy, bel, 1); nus(this.gKoz, this.mKoz, bel, 0);
    const pr = [[0, .42], [.07, .5], [0, .58], [.07, .68], [0, .76]]; for (const t of [0, 1]) if (rel[t]) { const y = t ? 1 : -1; tasma(pr.map(p => y * (7.6 - p[0])), pr.map(p => p[1]), 4, this.mTemir, (d, s, j) => [j, s]).castShadow = true; const u = []; for (let s = 2; s < L; s += 4) u.push(yoq(y * 7.72, s0 + s, .16)); nus(this.gRustun, this.mOddiy, u, 1); }
    yield; { const D = 11.6, a = joy(D, s0 + 30, 0), b = joy(D, s0 + 90, 0), y1 = -atan(X1(s0 + 30)); nus(this.gUstun, this.mOddiy, [[...a, y1, 1]], 1); const S = [], m = 12; for (const x of [-1.02, 0, 1.02]) for (let i = 0; i < m; i++) for (const t of [i / m, (i + 1) / m]) S.push(lerp(a[0], b[0], t) + x, lerp(a[1], b[1], t) + 8.8 - 4 * t * (1 - t) * 1.1, lerp(a[2], b[2], t)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S, 3)); const l = new THREE.LineSegments(g, this.mSim); l.userData.oz = 1; G.add(l); }
    G.userData.mayda = G.children.slice(mb); yield; if (h2(k, 21) < .34) { const t = h2(k, 22) < .5 ? -1 : 1, d = t * (27 + r() * 14), s = s0 + 30, p = [...joy(d, s, .5), t > 0 ? -PI / 2 + .3 : PI / 2 - .3, 1]; nus(this.gUy, this.mOddiy, [p], 1); nus(this.gDer, this.mDer, [p], 0); }
    // har 500 metrda darvoza
    for (let m = 500; m < s0 + L; m += 500) if (m >= s0) this.darvoza(G, m);
    G.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); G.updateMatrixWorld(true); G.matrixWorldAutoUpdate = false; this.sahna.add(G); return G;
  }
  darvoza(G, m) {
    const g = new THREE.Group(); qoy(g, m, 0); g.rotation.x = 0; const f = qosh([...[-1, 1].flatMap(k => [quti(.32, 8, .32, k * 8.2, 3.6, 0, '#9a9fa3'), quti(.9, .5, .9, k * 8.2, .1, 0, '#8b8780')]), quti(16.7, .22, .22, 0, 7.5, 0, '#9a9fa3'), quti(16.7, .22, .22, 0, 6.1, 0, '#9a9fa3'), ...Array.from({ length: 14 }, (_, i) => quti(.09, 1.9, .09, -7.6 + i * 1.17, 6.8, 0, '#8d9296', 0, 0, i % 2 ? .68 : -.68))]); const e = new THREE.Mesh(f, this.mOddiy); e.castShadow = true; e.userData.oz = 1; g.add(e);
    const t = tekstura(512, 160, c => { c.scale(.5, .5); c.fillStyle = '#0d4f9e'; c.fillRect(0, 0, 1024, 320); c.strokeStyle = '#f4f4ee'; c.lineWidth = 9; c.beginPath(); c.roundRect(16, 16, 992, 288, 26); c.stroke(); c.fillStyle = '#f8f8f2'; c.textBaseline = 'middle'; c.font = '800 150px Barlow,Arial,sans-serif'; c.textAlign = 'left'; c.fillText(m + ' m', 62, 128); c.font = '700 62px Barlow,Arial,sans-serif'; c.fillText('oqilxoja.ai', 66, 244); c.lineWidth = 26; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(880, 260); c.lineTo(880, 78); c.moveTo(812, 142); c.lineTo(880, 72); c.lineTo(948, 142); c.stroke(); });
    const b = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.7, .1), new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: '#fff', emissiveMap: t, emissiveIntensity: .12 })); b.position.set(0, 6.9, .2); b.castShadow = true; b.userData.oz = b.userData.mt = 1; g.add(b); G.add(g);
  }
  ochir(G) { this.sahna.remove(G); G.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.oz) o.geometry.dispose(); if (o.userData.mt) { o.material.map.dispose(); o.material.dispose(); } }); }
  yangila(s, kam, mashq, dt, hammasi = false) {
    VAQT.value += dt; const k0 = floor((s - 45) / 60), son = this.uzoq || (this.mobil ? 11 : 15); for (const [k, G] of this.bolaklar) if (k < k0 || k > k0 + son + 1) { this.ochir(G); this.bolaklar.delete(k); }
    if (hammasi) { this.ish = null; for (let k = k0; k <= k0 + son; k++) if (!this.bolaklar.has(k)) { const g = this.bolakQur(k); let q; do q = g.next(); while (!q.done); this.bolaklar.set(k, q.value); } }
    else { if (!this.ish) for (let k = k0; k <= k0 + son; k++) if (!this.bolaklar.has(k)) { this.ish = { k, g: this.bolakQur(k) }; break; } if (this.ish) { const t = performance.now(); do { const q = this.ish.g.next(); if (q.done) { this.bolaklar.set(this.ish.k, q.value); this.ish = null; break; } } while (performance.now() - t < 1); } }
    for (const [k, G] of this.bolaklar) { const u = (k - k0) * 60; for (const m of G.userData.maysa) m.visible = u < (this.kam ? 90 : this.mobil ? 130 : 250); for (const m of G.userData.mayda) m.visible = u < (this.mobil ? 260 : 400); for (const [m, a, b] of G.userData.dar) { m.geometry = u < (this.mobil ? 110 : 170) ? a : b; m.castShadow = u < (this.mobil ? 70 : 110); } }
    faslHisob(max(0, s)); const H = HOLAT; this.uOsm.tun.value = H.tun; this.osmon.position.copy(kam.position); this.tog.position.set(kam.position.x, Y(s) - 30, kam.position.z); this.tog.material.uniforms.kuch.value = H.kuch;
    this.sahna.fog.color.copy(H.ufq); this.quyosh.color.copy(H.nur); this.quyosh.intensity = H.kuch; this.hemi.color.copy(H.tepa).lerp(H.ufq, .55); this.hemi.groundColor.set('#5a5a34').multiplyScalar(1 - H.tun * .9); this.hemi.intensity = lerp(1.15, .75, H.tun); this.sahna.environmentIntensity = lerp(.85, 1, H.tun);
    this.mKoz.color.set('#ff5a20').multiplyScalar(1 + H.tun * 2.5); this.mDer.color.set('#ffb95e').multiplyScalar(.12 + H.tun * 3); this.mMaysa.emissive.copy(H.nur).multiplyScalar(.03 * (1 - H.tun));
    // soya kamerasi, titramasligi uchun qadamga yaxlitlanadi
    const p = nuqta(s + 24), S = this.quyosh, tk = 92 / S.shadow.mapSize.x, yo = H.yon, a = V1.set(-yo.z, 0, yo.x).normalize(), b = V2.crossVectors(yo, a), c = V3.set(p.x, p.y, p.z), u = Math.round(c.dot(a) / tk) * tk, v = Math.round(c.dot(b) / tk) * tk, w = c.dot(yo); S.target.position.set(0, 0, 0).addScaledVector(a, u).addScaledVector(b, v).addScaledVector(yo, w); S.position.copy(S.target.position).addScaledVector(yo, 130);
    let i = 0; while (i < AKS.length - 1 && s > (AKS[i] + AKS[i + 1]) / 2) i++; if (this.akslar && this.muh !== i) { this.muh = i; this.sahna.environment = this.akslar[i]; }
  }
}
const AKS = [0, 500, 850, 1100, 1300, 1480, 1650, 1780, 1910, 2050, 2200, 2350, 2500];
const T1 = R('#b3a052'), T2 = R('#8a6f48'), T3 = R('#83735c'), T4 = R('#94836a'), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();
