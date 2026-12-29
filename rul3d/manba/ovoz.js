// Mashina ovozlari: hammasi haqiqiy yozuvlardan (ovoz.m4a, bo'laklari ovozlar.js da). Motor halqalari oborotga qarab almashadi.
// Vaqt tashqaridan beriladi (t), shuning uchun video uchun oflayn ham chizsa bo'ladi.
import { OV_J } from './ovozlar.js';
const { min, max, abs, sin, PI, random, exp, log } = Math, qis = (x, a = 0, b = 1) => max(a, min(b, x));
// s - yozuv to'plami (A: toza, B: baland glushitel), p - ton (kichik motor ingichka), p2 - past tonlar (dB), y - yorqinlik (dB)
const MOTOR = { cobalt: ['A', 1, 0, 0], gentra: ['A', .97, 1, 0], nexia3: ['A', 1.03, 0, 1], spark: ['A', 1.12, -3, 1], onix: ['A', .94, 2, -1], malibu: ['A', .85, 5, -3], tracker: ['A', .91, 3, -1], captiva: ['A', .82, 5, -2], damas: ['B', 1.09, -2, 3], nexia: ['B', 1, 1, 2], matiz: ['B', 1.18, -4, 3] };
const UZAT = [0, 10.5, 18, 27, 38, 62], CHEG = 4800;

export class Ovoz {
  static async yukla(ac, bayt) { return ac.decodeAudioData(bayt); }
  constructor(ac, chiqish, bor, manba) {
    this.ac = ac; const G = this.G = v => { const g = ac.createGain(); g.gain.value = v; return g; }, F = this.F = (tur, f, q = .7, d = 0) => { const b = ac.createBiquadFilter(); b.type = tur; b.frequency.value = f; b.Q.value = q; b.gain.value = d; return b; }; this.ul = (...a) => { for (let i = 1; i < a.length; i++) a[i - 1].connect(a[i]); return a[a.length - 1]; };
    this.bosh = G(bor ? 1 : 0); const k = ac.createDynamicsCompressor(), ch = ac.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 3; k.attack.value = .008; k.release.value = .2; ch.threshold.value = -4; ch.ratio.value = 20; ch.knee.value = 2; ch.attack.value = .001; ch.release.value = .08; this.ul(this.bosh, F('highpass', 38), k, G(.72), ch, chiqish);
    const x = manba.getChannelData(0), sr = manba.sampleRate; this.b = {}; for (const n in OV_J) { const [a, L, h, f] = OV_J[n], q = ac.createBuffer(1, L * sr | 0, sr); q.copyToChannel(x.subarray(a * sr | 0, (a * sr | 0) + q.length), 0); q.h = h; q.f = f; this.b[n] = q; }
    this.past = F('lowshelf', 190); this.yor = F('highshelf', 2200); this.lp = F('lowpass', 6000, .5); this.mG = G(0); this.boy = G(1); this.ul(this.boy, this.past, this.yor, this.lp, this.mG, this.bosh);
    const sh = (n, ...z) => { const g = G(0), s = this.halqa(n); this.ul(s, ...z, g, this.bosh); return { s, g, f: z[0] }; };
    this.yolS = sh('yol', F('lowshelf', 110, .7, -6)); this.shina = sh('shina', F('highpass', 160)); this.shagal = sh('shina', F('bandpass', 1500, .5)); this.chiy = sh('chiy', F('highpass', 350));
    this.zanj = {}; this.otgan = new Set(); this.rpm = 0; this.uz = 1; this.alm = 0; this.yuk = 0; this.yoqT = 1e9; this.zT = -9;
  }
  halqa(n) { const s = this.ac.createBufferSource(), b = this.b[n]; s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = b.duration - (b.f || n === 'x' ? .2 : .2); s.start(0, .1 + random() * (b.duration - .4)); return s; }
  mashina(tur) {
    if (this.t === tur) return; this.t = tur; const [s, p, p2, y] = this.m = MOTOR[tur] || MOTOR.cobalt; this.past.gain.value = p2; this.yor.gain.value = y; if (this.hal) this.hal.forEach(h => { h.s.stop(); h.g.disconnect(); });
    const N = ['0', '1', '2'].map(i => 'y' + s + i), f = n => this.b[n].f; this.zY = [...N, 'y3', 'y4', 'y5', 'y6'].map(n => [n, f(n)]); this.zT_ = [...N, 't3', 't4', 't5'].map(n => [n, f(n)]);
    this.hal = [...N, 'y3', 'y4', 'y5', 'y6', 't3', 't4', 't5'].map(n => { const q = this.halqa(n), g = this.G(0); this.ul(q, g, this.boy); return { n, s: q, g, f: f(n) }; });
  }
  // bir martalik yozuv
  chal(n, t, v, { r = 1, pan = 0, bosh = 0, lp = 0, pan2 = null, L = 1 } = {}) { const ac = this.ac, s = ac.createBufferSource(), g = this.G(v); s.buffer = this.b[n]; s.playbackRate.value = r; let e = s; if (lp) e = this.ul(s, this.F('lowpass', lp)); e.connect(g); let o = g; if (ac.createStereoPanner && (pan || pan2 != null)) { o = ac.createStereoPanner(); o.pan.setValueAtTime(pan, t); if (pan2 != null) o.pan.linearRampToValueAtTime(pan2, t + L); g.connect(o); } o.connect(this.bosh); s.start(t, bosh); return g; }
  ton(t, f, L, v) { const o = this.ac.createOscillator(), g = this.G(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0006, t + L); this.ul(o, g, this.bosh); o.start(t); o.stop(t + L); }
  voqea(n, t, q = {}) {
    if (n === 'yoq') { this.yoqT = t + .95; this.rpm = 1250; this.uz = 1; this.zT = -9; this.otgan.clear(); this.chal(this.m && this.m[0] === 'B' ? 'yoqB' : 'yoqA', t + .02, .9, { r: this.m ? .5 + this.m[1] * .5 : 1 }); }
    else if (n === 'tarvuz') { this.chal('gup', t, .3, { r: 1.7 }); this.ton(t, 988, .15, .06); this.ton(t + .08, 1319, .26, .06); }
    else if (n === 'zor') { if (q.signal) this.chal('signal', t + .15, .3, { pan: (q.p || 0) * .7, lp: 3800, r: .97 }); }
    else if (n === 'marra') { this.ton(t, 784, .2, .06); this.ton(t + .11, 1175, .36, .06); } else if (n === 'sanoq') this.ton(t, 520, .16, .09); else if (n === 'ketdi') this.ton(t, 1040, .4, .1);
    else if (n === 'urildi') { this.zT = t; this.chal('zarba', t, 1.5); this.chal('chiyT', t + .22, .5); this.chal('otS', t + .9, .75, { pan: -.5, pan2: .7, L: 4 }); if (q.labo) for (let i = 0; i < 9; i++) this.chal('gup', t + .4 + i * .15 + random() * .1, .35 + random() * .3, { r: 1 + random() * .7, pan: random() * 1.4 - .7 }); }
  }
  /* h: v, tez, rul, tosh, mas, hol ('sanoq'|'yol'|'urildi'|''), san, sanT, sek, yon: [{o,dy,dx,v}] */
  yangila(t, dt, h) {
    if (!this.hal) return; const S = (p, v, c) => p.setTargetAtTime(v, t, c), { v } = h, yoq = t > this.yoqT && h.hol, sek = .6 + .4 * h.sek; let mo = 0, nish = 1000, y = 0;
    if (yoq) {
      if (h.hol === 'sanoq') { nish = 880; if (h.san === 2 && h.sanT < .5) nish = 2500; if (h.san === 1 && h.sanT < .62) nish = 3700; y = nish > 1000 ? 1 : .2; mo = .8; }
      else if (h.hol === 'yol') {
        const oldi = this.uz; if (this.alm <= 0) { if (this.uz < 5 && v > UZAT[this.uz] * (.84 + .14 * qis(h.tez / 5))) this.uz++; else if (this.uz > 1 && v < UZAT[this.uz - 1] * .72) this.uz--; }
        if (this.uz !== oldi) this.alm = this.uz > oldi ? .36 : .2;
        this.alm -= dt; nish = max(1250 + 900 * qis(1 - v / 9), CHEG * v / UZAT[this.uz]); y = this.alm > .1 ? 0 : h.tosh ? .8 : qis(.45 + h.tez * .14 + abs(h.rul) * .08); mo = 1;
      } else { nish = 700; y = 0; mo = qis(.9 - (t - this.zT) * 1.6); }
    }
    this.rpm += (nish - this.rpm) * (1 - exp(-dt * (nish > this.rpm ? (h.hol === 'sanoq' ? 6 : 9) : (h.hol === 'sanoq' ? 3.2 : 8)))); this.yuk += (y - this.yuk) * (1 - exp(-dt * 13)); const k = this.yuk, fz = max(700, this.rpm + sin(t * 5.1) * 9 + sin(t * 2.3) * 12) / 30 * this.m[1];
    // qo'shni oborotdagi yozuvlar orasida silliq o'tish
    const vazn = z => { const o = {}; let i = 0; while (i < z.length - 1 && fz > z[i + 1][1]) i++; const j = min(i + 1, z.length - 1); if (i === j || fz < z[0][1]) { o[z[i][0]] = 1; return o; } const q = qis((log(fz / z[i][1]) / log(z[j][1] / z[i][1]) - .5) * 2.2 + .5); o[z[i][0]] = Math.cos(q * PI / 2); o[z[j][0]] = sin(q * PI / 2); return o; };
    const a = vazn(this.zY), b = vazn(this.zT_); for (const q of this.hal) { S(q.g.gain, (a[q.n] || 0) * sin(k * PI / 2) + (b[q.n] || 0) * (q.n[0] === 't' ? .62 : .72) * Math.cos(k * PI / 2), .03); S(q.s.playbackRate, fz / q.f * sek, .025); }
    S(this.lp.frequency, 1500 + k * 6500 + this.rpm * .5, .05); S(this.mG.gain, mo * (1.05 + k * .4) * (.72 + this.rpm / 9000), h.hol === 'sanoq' && t < this.yoqT + .3 ? .12 : .06);
    const q = h.hol === 'yol' || h.hol === 'urildi' ? 1 : 0, vk = qis(v / 45);
    S(this.yolS.g.gain, q * Math.pow(vk, 1.3) * .36, .1); S(this.yolS.s.playbackRate, (.72 + vk * .5) * sek, .1); S(this.shina.g.gain, q * Math.pow(vk, 1.5) * .15, .1); S(this.shina.s.playbackRate, (.7 + vk * .5) * sek, .1);
    S(this.shagal.g.gain, h.tosh && q ? qis(v / 14) * (.7 + random() * 1.3) : 0, .02); S(this.shagal.s.playbackRate, .55, .1);
    const uk = q && h.hol === 'yol' ? qis((abs(h.rul) - .72) / .28) * qis((v - 17) / 16) * .3 : 0; S(this.chiy.g.gain, uk, uk > .02 ? .06 : .12); S(this.chiy.s.playbackRate, .86 + .1 * vk + .06 * abs(h.rul), .1);
    // yonidan o'tish: yozuvning eng baland joyi mashinalar tenglashgan paytga to'g'ri keladi (Dopler yozuvning o'zida bor)
    if (h.hol === 'yol') for (const o of h.yon) { const c = v - o.v; if (this.otgan.has(o.o) || c < 4 || o.dy < 0) continue; const n = o.o % 7 === 3 ? 'otS' : ['ot1', 'ot2', 'ot3'][o.o % 3], r = n === 'otS' ? 1 : qis(.8 + c / 60, .8, 1.3), T = o.dy / c, tp = this.b[n].f / r; if (T > tp && T > 1.6) continue; this.otgan.add(o.o); const bo = max(0, tp - T) * r, pn = qis(o.dx / 3.2, -1, 1); const g = this.chal(n, t, 0, { r, bosh: bo, pan: pn * .15, pan2: pn * .85, L: max(.05, T) }); g.gain.setTargetAtTime((n === 'ot3' ? .75 : 1) * .85 / (.55 + abs(o.dx) / 5.5), t, .12); }
  }
}
