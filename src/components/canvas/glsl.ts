// 3D simplex noise (Ashima Arts / Stefan Gustavson, MIT).
export const simplex3 = /* glsl */ `
vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

export const orbVertex = /* glsl */ `
uniform float uTime;
uniform float uDistort;
uniform float uFreq;
uniform vec3 uHit;        // pointer position on the orb (object space, unit sphere)
uniform float uHover;     // 0..1 pointer over the orb
uniform float uCharge;    // 0..1 press-and-hold
uniform float uShock;     // seconds since the last release
uniform float uShockAmp;  // strength of the last release
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vDisp;
varying float vRing;
varying float vHot;
${simplex3}

float ringAt(vec3 p){
  float d = distance(normalize(p), uHit);
  float front = uShock * 2.6;
  return exp(-pow((d - front) * 5.0, 2.0)) * uShockAmp * exp(-uShock * 1.4);
}

float field(vec3 p){
  float f = uFreq * (1.0 + uCharge * 1.6);
  float n = snoise(p * f + vec3(0.0, uTime * 0.22, uTime * 0.12));
  n += 0.5 * snoise(p * f * 2.1 - vec3(uTime * 0.18));
  // while charging: tight, fast spikes
  n += uCharge * 0.6 * snoise(p * 4.0 + uTime * 2.4);
  return n;
}

float disp(vec3 p){
  float d = distance(normalize(p), uHit);
  // the surface reaches toward the pointer
  float bulge = uHover * exp(-d * d * 5.0) * (0.24 + 0.06 * sin(uTime * 5.0));
  float amp = uDistort * (1.0 - uCharge * 0.35);
  return field(p) * amp + bulge + ringAt(p) * 0.4 - uCharge * 0.12;
}

vec3 displaced(vec3 p){
  return p + normal * disp(p);
}

void main(){
  vec3 tangent = normalize(cross(normal, vec3(0.0, 1.0, 0.0) + 0.0001));
  vec3 bitangent = normalize(cross(normal, tangent));
  float e = 0.02;
  vec3 p0 = displaced(position);
  vec3 p1 = displaced(position + tangent * e);
  vec3 p2 = displaced(position + bitangent * e);
  vec3 n = normalize(cross(p1 - p0, p2 - p0));
  if (dot(n, normal) < 0.0) n = -n;

  vDisp = field(position);
  vRing = ringAt(position);
  vHot = uHover * exp(-pow(distance(normalize(position), uHit), 2.0) * 7.0);
  vec4 mv = modelViewMatrix * vec4(p0, 1.0);
  vNormal = normalize(normalMatrix * n);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

export const orbFragment = /* glsl */ `
uniform float uTime;
uniform float uCharge;
uniform float uDim;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vDisp;
varying float vRing;
varying float vHot;

vec3 iridescence(float t){
  return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t));
}

void main(){
  float fres = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.4);
  float d = clamp(vDisp * 0.5 + 0.5, 0.0, 1.0);

  vec3 base = mix(uColorA, uColorB, smoothstep(0.15, 0.85, d));
  vec3 col = base * (0.18 + 0.6 * d);
  vec3 film = iridescence(fres * 0.8 + d * 0.35 + uTime * 0.03);
  col += mix(uColorC, film, 0.2) * fres * 1.9;

  // contour bands; they speed up and tighten while charging
  float speed = 1.2 + uCharge * 9.0;
  float bands = smoothstep(0.96 - uCharge * 0.08, 1.0, sin(vDisp * (26.0 + uCharge * 30.0) - uTime * speed) * 0.5 + 0.5);
  col += uColorC * bands * (0.35 + uCharge) * (1.0 - fres);

  float key = max(dot(vNormal, normalize(vec3(-0.6, 0.8, 0.6))), 0.0);
  col += base * pow(key, 6.0) * 0.8;

  // pointer hot spot, charge heat and the release shockwave
  col += uColorB * vHot * 0.35;
  col = mix(col, vec3(1.0, 0.94, 0.86), uCharge * (0.15 + fres * 0.6));
  col += mix(uColorC, vec3(1.0), 0.3) * min(vRing, 1.0) * 1.1;
  col *= 1.0 - uDim * 0.72;

  gl_FragColor = vec4(col, 1.0);
}
`;

export const galaxyVertex = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
attribute float aScale;
attribute vec3 aRandom;
attribute float aMix;
varying float vMix;
varying float vAlpha;

void main(){
  vec4 world = modelMatrix * vec4(position, 1.0);
  float r = length(world.xz);
  float angle = atan(world.x, world.z);
  angle += (1.0 / max(r, 0.4)) * uTime * 0.12 + uTime * 0.01;
  world.x = sin(angle) * r;
  world.z = cos(angle) * r;
  world.xyz += aRandom;

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float twinkle = 0.65 + 0.35 * sin(uTime * 2.0 + aScale * 40.0);
  gl_PointSize = uSize * aScale * uPixelRatio * twinkle * (1.0 / -mv.z);
  vMix = aMix;
  vAlpha = smoothstep(14.0, 2.0, r);
}
`;

export const galaxyFragment = /* glsl */ `
uniform vec3 uInner;
uniform vec3 uOuter;
varying float vMix;
varying float vAlpha;

void main(){
  float d = length(gl_PointCoord - 0.5);
  float strength = pow(1.0 - clamp(d * 2.0, 0.0, 1.0), 3.0);
  vec3 col = mix(uInner, uOuter, vMix);
  gl_FragColor = vec4(col * strength, strength * vAlpha);
}
`;
