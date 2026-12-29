// Mashina ovozlari. Hammasi shu yerda hisoblab yasaladi: motor halqalari porlashlardan (silindrlar bo'yicha) quriladi,
// aylanishga qarab almashadi. Vaqt tashqaridan beriladi (t), shuning uchun video uchun oflayn ham chizsa bo'ladi.
const { min, max, abs, sin, cos, PI, random, exp, hypot, round } = Math, qis = (x, a = 0, b = 1) => max(a, min(b, x)), SR = 24000;
// c - silindr, p - ton (katta motor past), g - eskilik (g'irchillash), t - turbo
const MOTOR = { cobalt: { c: 4, p: 1, g: .45, t: 0 }, gentra: { c: 4, p: .97, g: .45, t: 0 }, nexia3: { c: 4, p: 1.02, g: .5, t: 0 }, spark: { c: 4, p: 1.16, g: .4, t: 0 }, onix: { c: 3, p: 1, g: .35, t: .7 }, malibu: { c: 4, p: .8, g: .25, t: .6 }, tracker: { c: 3, p: .94, g: .35, t: .8 }, captiva: { c: 4, p: .76, g: .4, t: 0 }, damas: { c: 3, p: 1.2, g: 1, t: 0 }, nexia: { c: 4, p: 1.03, g: .9, t: 0 }, matiz: { c: 3, p: 1.26, g: .7, t: 0 } };
const AYL = [850, 1500, 2400, 3500, 4900], UZAT = [0, 10.5, 18, 27, 38, 62];

function suzgich(x, tur, f, Q, sr = SR) { // halqa bo'yicha ikki marta yuradi: ulanish joyi bilinmaydi
  const w = 2 * PI * f / sr, a = sin(w) / (2 * Q), c = cos(w), a0 = 1 + a, b = tur === 'bp' ? [a, 0, -a] : tur === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -1 - c, (1 + c) / 2], n = x.length, y = new Float32Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const v = (b[0] * x[i] + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
}
const kuch = (x, r) => { let s = 0; for (const v of x) s += v * v; const k = r / Math.sqrt(s / x.length + 1e-9); for (let i = 0; i < x.length; i++) x[i] *= k; return x; };
function halqaYasa(m, rpm) {
  const sikl = SR * 120 / rpm, n = max(4, round(1.1 * SR / sikl)), len = round(n * sikl), x = new Float32Array(len), har = Array.from({ length: m.c }, () => 1 + (random() - .5) * .42), siz = SR * .0009, ich = sikl / m.c;
  for (let k = 0; k < n * m.c; k++) { const p = (k + (random() - .5) * .035) * ich, A = har[k % m.c] * (1 + (random() - .5) * .2); for (let j = 0; j < ich * 1.6; j++) { const q = j / siz, e = q * exp(1 - q), o = exp(-j / (ich * .34)); x[(round(p) + j + len) % len] += A * (e * 1.2 - o * sin(j / ich * PI) * .32 + (random() - .5) * o * (.1 + m.g * .16)); } }
  const y = new Float32Array(len), P = m.p, F = [[95 * P, 1.4, .75], [185 * P, 2.2, 1.1], [340 * P, 2.8, 2.1], [620 * P, 3, 3.1], [1120 * P, 2.4, 3.6], [2250, 1.6, 3 + m.g * 1.4]];
  for (const [f, q, v] of F) { const z = suzgich(x, 'bp', f, q); for (let i = 0; i < len; i++) y[i] += z[i] * v; }
  kuch(y, .3); for (let i = 0; i < len; i++) y[i] = Math.tanh(y[i] * 1.9);
  const ch = new Float32Array(len); for (let k = 0; k < n * m.c * 2; k++) { const p = round(k * ich / 2 + random() * 9), A = .5 + random() * .5; for (let j = 0; j < 60; j++) ch[(p + j) % len] += (random() - .5) * A * exp(-j / 12); } const cz = suzgich(ch, 'bp', 3300, 1.2); // klapanlar chiqillashi
  for (let i = 0; i < len; i++) y[i] += cz[i] * (.1 + m.g * .3) * (rpm < 2000 ? 1 : .6); return kuch(suzgich(y, 'hp', 52, .7), .2);
}
function zarbaYasa(sr) { // to'qnashuv: gursillash, tunuka ezilishi, oyna sinishi
  const n = sr * 2.6 | 0, L = [new Float32Array(n), new Float32Array(n)]; let past = 0;
  for (let i = 0; i < n; i++) { const t = i / sr, w = random() * 2 - 1; past += (w - past) * .06; const g = sin(2 * PI * (34 * t + 11 * (1 - exp(-t * 9)))) * exp(-t * 7) * 1.1 + past * exp(-t * 6) * 3 + w * exp(-t * 38) * .8; L[0][i] += g; L[1][i] += g; }
  const qosh = (t0, f, tau, v, pn, sh = 0) => { const a = t0 * sr | 0, fz = random() * 6; for (let i = a, e = min(n, a + tau * 7 * sr); i < e; i++) { const t = (i - a) / sr, q = (sin(2 * PI * f * t * (1 + .04 * exp(-t * 30)) + fz) + (random() - .5) * sh) * exp(-t / tau) * v * min(1, t * 900); L[0][i] += q * (1 - pn); L[1][i] += q * pn; } };
  for (let k = 0; k < 7; k++) { const t0 = k ? .02 + k * .045 + random() * .04 : 0, v = .3 * exp(-k * .3); for (let j = 0; j < 9; j++) qosh(t0, 140 * Math.pow(1.36, j) * (1 + random() * .25), .025 + random() * .09, v * (1 - j * .07) * random(), .3 + random() * .4, 1.6); }
  for (let k = 0; k < 95; k++) { const t0 = .05 + Math.pow(random(), 2.2) * 1.5; qosh(t0, 2600 + random() * 6200, .008 + random() * .035, .22 * (1.25 - t0 * .6) * random(), random()); }
  for (let k = 0; k < 6; k++) qosh(.55 + random() * 1.1, 300 + random() * 900, .03 + random() * .05, .12, random(), .8); // yerga tushgan bo'laklar
  let mx = 0; for (const c of L) for (const v of c) mx = max(mx, abs(v)); for (const c of L) for (let i = 0; i < n; i++) c[i] = Math.tanh(c[i] / mx * 2.2) * .9; return L;
}

export class Ovoz {
  constructor(ac, chiqish, bor = true) {
    this.ac = ac; const G = this.G = v => { const g = ac.createGain(); g.gain.value = v; return g; }, F = this.F = (tur, f, q = .7) => { const b = ac.createBiquadFilter(); b.type = tur; b.frequency.value = f; b.Q.value = q; return b; }, ul = this.ul = (...a) => { for (let i = 1; i < a.length; i++) a[i - 1].connect(a[i]); return a[a.length - 1]; };
    this.bosh = G(bor ? 1 : 0); const k = ac.createDynamicsCompressor(); k.threshold.value = -13; k.ratio.value = 5; k.attack.value = .004; k.release.value = .16; const ch = ac.createDynamicsCompressor(); ch.threshold.value = -4; ch.ratio.value = 20; ch.knee.value = 2; ch.attack.value = .001; ch.release.value = .08; ul(this.bosh, F('highpass', 42), k, G(.62), ch, chiqish);
    const n = SR * 3, ov = ac.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const d = ov.getChannelData(c); let a = 0, b = 0, e = 0; for (let i = 0; i < n; i++) { const w = random() * 2 - 1; a = .997 * a + w * .06; b = .96 * b + w * .16; e = .6 * e + w * .35; d[i] = (a + b + e * .5) * .42; } for (let i = 0; i < 1200; i++) { const q = i / 1200; d[i] = d[i] * q + d[n - 1200 + i] * (1 - q); } } this.shov = ov; ov.oxir = (n - 1200) / SR;
    // aks-sado: ochiq yo'l, qisqa
    const is = ac.sampleRate, ir = ac.createBuffer(2, is * .9 | 0, is); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const t = i / is; l += (random() * 2 - 1 - l) * .2; d[i] = l * exp(-t * 7) * (t < .02 ? 0 : .5); } } const cv = ac.createConvolver(); cv.buffer = ir; this.sado = G(1); ul(this.sado, cv, G(.55), this.bosh);
    // motor yo'li
    this.mLp = F('lowpass', 900, .8); this.mPk = F('peaking', 520, .8); this.mG = G(0); this.boy = G(1); const mSh = F('highshelf', 1000); mSh.gain.value = 9; ul(this.boy, this.mPk, mSh, this.mLp, this.mG, this.bosh);
    this.tur = ac.createOscillator(); this.turG = G(0); ul(this.tur, this.turG, this.bosh); this.tur.start();
    const sh = (r, ...z) => { const g = G(0), s = this.halqa(ov, r); ul(s, ...z, g, this.bosh); return { s, g, f: z[0] }; };
    this.guv = sh(.8, F('lowpass', 220, .8)); this.shina = sh(1, F('bandpass', 950, .7)); this.shamol = sh(1.25, F('bandpass', 600, .45), F('highpass', 220)); this.shagal = sh(1.6, F('bandpass', 1900, .6));
    this.chG = G(0); this.chO = [742, 1115, 1490].map((f, i) => { const o = ac.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = f; const g = G([.35, .3, .16][i]); ul(o, g, this.chG); o.start(); return [o, f]; }); const cf = F('bandpass', 1150, 1.1), cn = this.halqa(ov, 1), cq = F('bandpass', 1050, 7); ul(cn, cq, G(1.6), this.chG); const fm = G(240), fs = this.halqa(ov, 2.3); ul(fs, fm); this.chO.forEach(([o]) => fm.connect(o.detune)); ul(this.chG, cf, this.bosh); // shina chiyillashi
    // yonidagi mashinalar
    this.kesh = {}; const A = this.bufer(halqaYasa(MOTOR.cobalt, 2400)), B = this.bufer(halqaYasa(MOTOR.damas, 2700)); this.yon = [0, 1, 2, 3].map(i => { const g = G(0), pn = ac.createStereoPanner ? ac.createStereoPanner() : G(1), f = F('lowpass', 2500), m = this.halqa(i % 2 ? B : A, 1), s = this.halqa(ov, 1.1); const hp = F('highpass', 260), sg = G(1.5); ul(m, G(.8), f); ul(s, hp, sg, f); ul(f, g, pn, this.bosh); return { g, pn, f, m, s, sg, o: null }; });
    const zz = zarbaYasa(SR), zb = ac.createBuffer(2, zz[0].length, SR); zz.forEach((d, c) => zb.copyToChannel(d, c)); this.zarba = zb;
    this.rpm = 0; this.uz = 1; this.alm = 0; this.yuk = 0; this.yoqT = 1e9; this.chok = 0; this.zT = -9;
  }
  bufer(d) { const b = this.ac.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; }
  halqa(b, r) { const s = this.ac.createBufferSource(); s.buffer = b; s.loop = true; if (b.oxir) s.loopEnd = b.oxir; s.playbackRate.value = r; s.start(0, random() * b.duration * .8); return s; }
  mashina(tur) { if (this.t === tur) return; this.t = tur; this.m = MOTOR[tur] || MOTOR.cobalt; const l = this.kesh[tur] || (this.kesh[tur] = AYL.map(r => this.bufer(halqaYasa(this.m, r)))); if (this.hal) this.hal.forEach(h => { h.s.stop(); h.g.disconnect(); }); this.hal = l.map((b, i) => { const s = this.halqa(b, 1), g = this.G(0); this.ul(s, g, this.boy); return { s, g, r: AYL[i] }; }); }
  // bir martalik tovushlar
  shovq(t, tur, f, f2, L, v, q = 1, pan = 0, sado = 0) { const ac = this.ac, s = ac.createBufferSource(), b = this.F(tur, f, q), g = this.G(0); s.buffer = this.shov; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + L); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + L); this.ul(s, b, g); this.pan(g, pan, sado); s.start(t, random() * 2); s.stop(t + L); }
  ton(t, f, f2, L, v, tur = 'sine', sado = 0) { const o = this.ac.createOscillator(), g = this.G(0); o.type = tur; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + L); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0006, t + L); this.ul(o, g); this.pan(g, 0, sado); o.start(t); o.stop(t + L); }
  pan(g, p, sado) { let e = g; if (p && this.ac.createStereoPanner) { e = this.ac.createStereoPanner(); e.pan.value = p; g.connect(e); } e.connect(this.bosh); if (sado) { const s = this.G(sado); e.connect(s); s.connect(this.sado); } }
  signal(t, p) { // yonidan o'tgan haydovchining signali: "bip-biip", uzoqlashgani uchun toni pasayadi
    for (const [a, L] of [[0, .13], [.2, .42]]) for (const f of [418, 524]) { const o = this.ac.createOscillator(), b = this.F('lowpass', 2100, 1), g = this.G(0); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.03, t + a); o.frequency.linearRampToValueAtTime(f * .93, t + a + L); g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(.085, t + a + .012); g.gain.setValueAtTime(.075, t + a + L - .03); g.gain.linearRampToValueAtTime(0, t + a + L); this.ul(o, b, g); this.pan(g, p, .5); o.start(t + a); o.stop(t + a + L + .02); } }
  voqea(n, t, q = {}) {
    if (n === 'yoq') { this.yoqT = t + .72; this.rpm = 0; this.uz = 1; this.zT = -9; for (let i = 0; i < 7; i++) { const a = t + .04 + i * .098; this.shovq(a, 'bandpass', 420, 300, .085, .55, 1.6); this.ton(a, 118 + i * 3, 86, .09, .16, 'sawtooth'); } this.ton(t, 640, 760, .72, .018, 'square'); this.shovq(t + .7, 'lowpass', 700, 160, .3, .5); }
    else if (n === 'tarvuz') { this.ton(t, 330, 190, .13, .4); this.ton(t, 660, 400, .06, .16); this.ton(t + .05, 988, 988, .16, .07); this.ton(t + .12, 1319, 1319, .26, .07); }
    else if (n === 'zor') { this.shovq(t, 'bandpass', 1500, 360, .5, .8, .8, q.p || 0); if (q.signal) this.signal(t + .12, (q.p || 0) * .8); }
    else if (n === 'marra') { this.ton(t, 784, 784, .2, .08); this.ton(t + .11, 1175, 1175, .36, .08); }
    else if (n === 'sanoq') this.ton(t, 520, 520, .16, .12); else if (n === 'ketdi') this.ton(t, 1040, 1040, .42, .13);
    else if (n === 'chok') { const L = q.L; for (const a of [0, L]) { this.ton(t + a, 120, 60, .07, .12 * q.v); this.shovq(t + a, 'lowpass', 750, 260, .06, .4 * q.v); } }
    else if (n === 'urildi') { this.zT = t; const s = this.ac.createBufferSource(), g = this.G(1.9), w = this.G(.6); s.buffer = this.zarba; s.connect(g); g.connect(this.bosh); g.connect(w); w.connect(this.sado); s.start(t); this.shovq(t + .8, 'highpass', 3600, 2600, 3.6, .38); if (q.labo) for (let i = 0; i < 9; i++) { const a = t + .35 + i * .14 + random() * .1; this.ton(a, 190 + random() * 60, 70, .12, .3); this.shovq(a, 'bandpass', 1400, 420, .16, .55, 1.2, random() * 1.4 - .7); } }
  }
  /* h: v, tez, rul, tosh, mas, hol ('sanoq'|'yol'|'urildi'|''), san, sek, yon: [{o,dy,dx,v,katta}] */
  yangila(t, dt, h) {
    if (!this.hal) return; const S = (p, v, c) => p.setTargetAtTime(v, t, c), { v } = h, yoq = t > this.yoqT && h.hol, sek = .45 + .55 * h.sek; let mo = 0, nish = 0, y = 0;
    if (yoq) {
      if (h.hol === 'sanoq') { const q = t - this.yoqT; nish = q < .3 ? 1900 : 880; if (h.san === 2 && h.sanT < .5) nish = 2900; if (h.san === 1 && h.sanT < .62) nish = 4300; y = nish > 1000 ? .8 : .12; mo = .6; }
      else if (h.hol === 'yol') {
        const oldi = this.uz; if (this.alm <= 0) { if (this.uz < 5 && v > UZAT[this.uz] * (.86 + .14 * qis(h.tez / 5))) this.uz++; else if (this.uz > 1 && v < UZAT[this.uz - 1] * .74) this.uz--; }
        if (this.uz !== oldi) { this.alm = this.uz > oldi ? .3 : .18; this.ton(t + .1, 130, 60, .07, .16); this.shovq(t + .1, 'bandpass', 900, 500, .05, .3); if (this.m.t && this.uz > oldi) this.shovq(t + .02, 'bandpass', 3600, 1500, .28, .5 * this.m.t, .9); }
        this.alm -= dt; nish = max(1250 + 900 * qis(1 - v / 9), 5250 * v / UZAT[this.uz]); y = this.alm > .07 ? 0 : h.tosh ? .75 : qis(.38 + h.tez * .13 + abs(h.rul) * .08, .06, 1); mo = 1;
      } else { nish = max(500, 2600 - (t - this.zT) * 1900); y = 0; mo = qis(1.1 - (t - this.zT) * .55); }
    }
    this.rpm += (nish - this.rpm) * (1 - exp(-dt * (nish > this.rpm ? (h.hol === 'sanoq' ? 7 : 11) : (h.hol === 'sanoq' ? 4 : 10)))); this.yuk += (y - this.yuk) * (1 - exp(-dt * 14)); const r = max(500, this.rpm), k = this.yuk;
    this.hal.forEach((q, i) => { const a = i ? AYL[i - 1] : 1, b = i < 4 ? AYL[i + 1] : 1e9, w = r <= q.r ? (i ? qis(Math.log(r / a) / Math.log(q.r / a)) : 1) : (i < 4 ? qis(1 - Math.log(r / q.r) / Math.log(b / q.r)) : 1); S(q.g.gain, sin(w * PI / 2), .02); S(q.s.playbackRate, r / q.r * sek, .025); });
    S(this.mLp.frequency, 620 + k * 3600 + r * .4 * (.4 + k), .04); S(this.mPk.gain, k * 7, .05); S(this.mG.gain, mo * (.42 + k * .62) * (.75 + r / 9000), .05);
    S(this.tur.frequency, (2100 + r * .95) * sek, .12); S(this.turG.gain, mo * k * this.m.t * .011 * qis((r - 1600) / 2000), .15);
    const q = h.hol === 'yol' || h.hol === 'urildi' ? 1 : 0, vk = qis(v / 45), esh = 1 + .25 * sin(t * 1.7) * sin(t * .63);
    S(this.guv.g.gain, q * (vk * .3 + (h.tosh ? .55 : 0)), .08); S(this.guv.f.frequency, 150 + v * 6, .1); S(this.shina.g.gain, q * vk * .2, .08); S(this.shina.f.frequency, 620 + v * 12, .1); S(this.shamol.g.gain, (q * vk * vk * .5 + (h.hol === 'urildi' ? .05 : 0)) * esh, .12); S(this.shamol.f.frequency, 380 + v * 17, .12);
    S(this.shagal.g.gain, h.tosh && q ? qis(v / 14) * (.55 + random() * .7) : 0, .02);
    const uk = h.hol === 'urildi' ? qis((v - 1.5) / 9) * qis(1.7 - (t - this.zT)) * .3 : q * qis((abs(h.rul) - .7) / .3) * qis((v - 16) / 16) * .17; S(this.chG.gain, uk, uk > .02 ? .05 : .1); for (const [o, f] of this.chO) S(o.frequency, f * (.86 + .1 * vk + .08 * abs(h.rul)) * sek, .08);
    if (h.hol === 'yol' && !h.tosh) { const d = Math.floor(h.mas / 26); if (d !== this.chok) { this.chok = d; if (v > 8) this.voqea('chok', t, { L: 2.6 / v, v: .4 + vk * .6 }); } }
    // boshqa mashinalar: yaqinlashganda balandlaydi, o'tib ketganda toni tushadi (Dopler)
    const yq = q ? h.yon.slice().sort((a, b) => abs(a.dy) - abs(b.dy)).slice(0, 4) : []; for (const e of this.yon) if (e.o && !yq.some(o => o.o === e.o)) { e.o = null; S(e.g.gain, 0, .08); }
    for (const o of yq) { let e = this.yon.find(e => e.o === o.o); if (!e) { e = this.yon.find(e => !e.o); if (!e) continue; e.o = o.o; } const m = hypot(o.dy, o.dx, 1.9), ych = (v - o.v) * o.dy / m, dop = 343 / (343 - qis(ych * 1.9, -120, 120)); S(e.g.gain, min(1.25, 3.4 / Math.pow(m, 1.25)) * (h.hol === 'urildi' ? .5 : 1), .035); S(e.pn.pan || e.pn.gain, e.pn.pan ? qis(o.dx / (m * .85) , -.9, .9) : 1, .04); S(e.m.playbackRate, dop * (.85 + o.v / 60) * sek, .03); S(e.s.playbackRate, 1.1 * dop * sek, .03); S(e.f.frequency, 700 + 9000 / m, .04); S(e.sg.gain, 1 + 1.6 * qis(1 - m / 7), .04); }
  }
}
