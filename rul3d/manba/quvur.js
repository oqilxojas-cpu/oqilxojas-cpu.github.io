// Tasvir quvuri: sahna (HDR, tekislangan) -> yengil nur sochilishi -> yakuniy rang. Telefon videokartasi uchun tejamli.
import * as THREE from 'three';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const KICH = `uniform sampler2D t;uniform vec2 px;uniform float bosh,chegara;varying vec2 vUv;
vec3 o(vec2 k){vec3 c=min(texture2D(t,vUv+k*px).rgb,vec3(14.));if(bosh>.5){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-chegara)/max(l,.001);c/=1.+l*.12;}return c;}
void main(){gl_FragColor=vec4((o(vec2(0.))*4.+o(vec2(1.,1.))+o(vec2(-1.,1.))+o(vec2(1.,-1.))+o(vec2(-1.,-1.)))/8.,1.);}`;
const KATTA = `uniform sampler2D t;uniform vec2 px;uniform float k;varying vec2 vUv;vec3 o(float x,float y){return texture2D(t,vUv+vec2(x,y)*px).rgb;}
void main(){gl_FragColor=vec4((o(-1.,0.)+o(1.,0.)+o(0.,1.)+o(0.,-1.)+2.*(o(-.5,.5)+o(.5,.5)+o(.5,-.5)+o(-.5,-.5)))/12.*k,1.);}`;
export class Quvur {
  constructor(rd, final, samples) {
    this.rd = rd; this.samples = samples; this.nurYoq = false; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sh = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sh.add(this.q);
    const m = (f, u, o = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, ...o });
    this.mk = m(KICH, { t: { value: null }, px: { value: new THREE.Vector2() }, bosh: { value: 0 }, chegara: { value: 1.1 } }); this.mt = m(KATTA, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .8 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.mf = m(final.fragmentShader, final.uniforms); this.uniforms = final.uniforms; this.z = []; this.r11 = true;
  }
  nishon(w, h, s) { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: this.r11 ? THREE.RGBFormat : THREE.RGBAFormat, samples: s, depthBuffer: s >= 0 && !!this.bosh, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); if (this.r11) t.texture.internalFormat = 'R11F_G11F_B10F'; return t; }
  olcham(w, h) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0); if (this.A) this.A.dispose(); this.z.forEach(t => t.dispose()); this.bosh = true; this.A = this.nishon(w, h, this.samples); this.bosh = false; this.z = []; this.w = w; this.h = h;
    for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); if (i || 1) this.z.push(this.nishon(w, h, 0)); }
    if (!this.tek) { this.tek = true; const gl = this.rd.getContext(); this.rd.setRenderTarget(this.A); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { this.r11 = false; this.olcham(this.w, this.h); } this.rd.setRenderTarget(null); }
  }
  chiz(m, n) { this.q.material = m; this.rd.setRenderTarget(n); this.rd.render(this.sh, this.kam); }
  render(sahna, kam) {
    const rd = this.rd; rd.setRenderTarget(this.A); rd.autoClear = true; rd.render(sahna, kam); rd.shadowMap.autoUpdate = false; rd.autoClear = false;
    if (!this.nurYoq) { let o = this.A; for (let i = 0; i < 6; i++) { const u = this.mk.uniforms; u.t.value = o.texture; u.px.value.set(1 / o.width, 1 / o.height); u.bosh.value = i ? 0 : 1; this.chiz(this.mk, this.z[i]); o = this.z[i]; }
      for (let i = 5; i > 0; i--) { const u = this.mt.uniforms; u.t.value = this.z[i].texture; u.px.value.set(1 / this.z[i].width, 1 / this.z[i].height); this.chiz(this.mt, this.z[i - 1]); } }
    const u = this.uniforms; u.tDiffuse.value = this.A.texture; u.tNur.value = this.z[0].texture; this.chiz(this.mf, null); rd.autoClear = true; rd.shadowMap.autoUpdate = true;
  }
}
