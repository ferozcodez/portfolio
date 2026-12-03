import * as THREE from 'three'

// The sun sits at the centre of the system and lights every planet and moon from where it really is,
// so each has a day side facing it, a soft terminator and a night side.
export const SUN_POS = new THREE.Vector3(0, 0, 0)

// Surface looks per project. Active projects are warm and sunlit; older work is cold.
// type 0 = gas giant (bands), 1 = rocky (terrain).
export const LOOKS = {
  latch: { type: 0, a: '#b9804a', b: '#f1dcb4', c: '#7a4a28', atmo: '#ffd2a0', ring: true },
  estimator: { type: 1, a: '#7e3219', b: '#c8693c', c: '#3f170b', atmo: '#ff9d6e' },
  tasker: { type: 1, a: '#93704a', b: '#dbbd8f', c: '#5e4128', atmo: '#ffdcaf' },
  commons: { type: 0, a: '#a8634f', b: '#ebbd9c', c: '#6e372e', atmo: '#ffb99d' },
  giftease: { type: 0, a: '#22468f', b: '#5f8ad8', c: '#16275c', atmo: '#86b6ff' },
  'mission-control': { type: 1, a: '#5f7083', b: '#b8c7d6', c: '#343e4b', atmo: '#acd1ff' },
  field: { type: 1, a: '#4c4f55', b: '#8d9198', c: '#27292d', atmo: '#9db4d6' },
  flows: { type: 0, a: '#346f78', b: '#94c9cb', c: '#1f4b52', atmo: '#a2f0ff' }
}

// Ashima Arts 3D simplex noise (MIT), used for bands, storms and terrain.
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){float a=0.5,s=0.0;for(int i=0;i<5;i++){s+=a*snoise(p);p*=2.03;a*=0.5;}return s;}
`

export function surfaceMaterial(look, seed, active) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSun: { value: SUN_POS },
      uA: { value: new THREE.Color(look.a) },
      uB: { value: new THREE.Color(look.b) },
      uC: { value: new THREE.Color(look.c) },
      uAtmo: { value: new THREE.Color(look.atmo) },
      uType: { value: look.type },
      uSeed: { value: seed },
      uTime: { value: 0 },
      uFocus: { value: 0 },
      uLight: { value: active ? 1.0 : 0.72 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vP; varying vec3 vView; varying vec3 vW;
      void main(){
        vP = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vView = cameraPosition - wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uA, uB, uC, uAtmo; uniform float uType, uSeed, uTime, uFocus, uLight;
      varying vec3 vN; varying vec3 vP; varying vec3 vView; varying vec3 vW;
      ${NOISE}
      void main(){
        vec3 p = vP + uSeed;
        vec3 col;
        if (uType < 0.5) {
          // Soft latitude bands, gently warped, with faint fine streaks and one storm.
          float warp = fbm(vec3(p.x * 1.2, p.y * 4.0, p.z * 1.2) + vec3(0.0, 0.0, uTime * 0.01));
          float b = vP.y * 4.2 + warp * 0.55;
          float bands = smoothstep(-0.6, 0.6, sin(b * 3.1));
          float fine = 0.5 + 0.5 * sin(b * 17.0 + warp * 2.0);
          col = mix(uA, uB, bands * 0.85);
          col = mix(col, uC, (1.0 - bands) * 0.25 + fine * 0.08);
          float storm = 1.0 - smoothstep(0.0, 0.16, length(vec2(atan(vP.z, vP.x) - 0.9, (vP.y + 0.3) * 2.2)));
          col = mix(col, uB * 1.05, storm * 0.6);
        } else {
          float n = fbm(p * 2.2);
          col = mix(uA, uB, smoothstep(-0.15, 0.4, n));
          col = mix(col, uC, smoothstep(0.3, 0.62, fbm(p * 7.0 + 1.7)) * 0.55);
          col *= 0.82 + 0.32 * fbm(p * 15.0);
        }
        vec3 N = normalize(vN); vec3 V = normalize(vView);
        float ndl = dot(N, normalize(uSun - vW));
        float day = smoothstep(-0.1, 0.6, ndl);
        float limb = mix(0.55, 1.0, pow(max(dot(N, V), 0.0), 0.45));
        col *= (0.025 + day * uLight * (1.0 + 0.2 * uFocus)) * limb;
        float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
        col += uAtmo * fres * smoothstep(-0.35, 0.6, ndl) * (0.45 + 0.45 * uFocus) * uLight;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

// A thin glowing shell just outside the surface; brightest at the sunlit limb.
export function atmosphereMaterial(look, active) {
  return new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN_POS }, uAtmo: { value: new THREE.Color(look.atmo) }, uFocus: { value: 0 }, uLight: { value: active ? 1.0 : 0.6 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vWN; varying vec3 vW;
      void main(){
        vN = normalize(normalMatrix * normal);
        vWN = normalize(mat3(modelMatrix) * normal);
        vW = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uAtmo; uniform float uFocus, uLight;
      varying vec3 vN; varying vec3 vWN; varying vec3 vW;
      void main(){
        // Back faces of a shell 1.1x the planet: -vN.z runs from 0 at the outer edge to about 0.42 at the planet's limb.
        float rim = pow(clamp(-vN.z / 0.42, 0.0, 1.0), 2.2);
        float sun = smoothstep(-0.4, 0.7, dot(vWN, normalize(uSun - vW)));
        gl_FragColor = vec4(uAtmo, 1.0) * rim * sun * (0.55 + 0.5 * uFocus) * uLight;
      }`,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false
  })
}

// Saturn-style ring with fine bands, lit by the same sun.
export function ringMaterial(look) {
  return new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Color(look.b) }, uC: { value: new THREE.Color(look.a) }, uInner: { value: 1 }, uOuter: { value: 2 } },
    vertexShader: /* glsl */ `
      varying float vR;
      void main(){ vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uA, uC; uniform float uInner, uOuter;
      varying float vR;
      void main(){
        float t = clamp((vR - uInner) / (uOuter - uInner), 0.0, 1.0);
        float bands = 0.55 + 0.45 * sin(t * 70.0) * sin(t * 23.0 + 1.3);
        float gap = smoothstep(0.58, 0.6, t) * (1.0 - smoothstep(0.64, 0.66, t));
        float edge = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.9, 1.0, t));
        float a = edge * bands * (1.0 - gap * 0.85) * 0.55;
        gl_FragColor = vec4(mix(uC, uA, bands) * 0.85, a);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false
  })
}

// The sun: slowly boiling granulation, brighter than white so the bloom pass gives it a glow. Not tone mapped on purpose.
export function sunMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec3 vN; varying vec3 vView;
      void main(){
        vP = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vView = cameraPosition - wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vP; varying vec3 vN; varying vec3 vView;
      ${NOISE}
      void main(){
        float big = fbm(vP * 2.4 + vec3(0.0, uTime * 0.03, 0.0));
        float gran = fbm(vP * 11.0 + vec3(uTime * 0.06, 0.0, -uTime * 0.04));
        vec3 col = mix(vec3(1.0, 0.42, 0.1), vec3(1.0, 0.82, 0.5), smoothstep(-0.35, 0.45, big));
        col *= 1.35 + 0.55 * gran;
        float mu = max(dot(normalize(vN), normalize(vView)), 0.0);
        col *= mix(0.55, 1.15, pow(mu, 0.6));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false
  })
}
