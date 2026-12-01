// 1枚の格子（uv）から、いろいろな形をGPU上で計算し、2つの形を混ぜて形を変える（形の番号は keyframes.ts の SHAPES）。
// 表面は、虹色に光る金属のような質感にする。
// 3Dモデルのファイルは使わないので、読み込むデータはこのシェーダーだけ。

export const vertexShader = /* glsl */ `
#define PI 3.141592653589793
#define TAU 6.283185307179586

uniform float uTime;
uniform float uShapeA; // 混ぜる1つめの形の番号
uniform float uShapeB; // 2つめの形の番号
uniform float uMix;    // 0: 1つめの形, 1: 2つめの形
uniform float uNoise;

varying vec3 vNormal;
varying vec3 vViewPosition;

float spow(float x, float e) {
  return sign(x) * pow(abs(x), e);
}

// 超楕円体：上下の軸が y。e1 は上下の丸み、e2 は周りの丸み（小さいほど角ばる）
vec3 superellipsoid(vec2 p, vec3 size, float e1, float e2) {
  float eta = (p.y - 0.5) * PI;
  float om = (p.x - 0.5) * TAU;
  float ce = spow(cos(eta), e1);
  return vec3(size.x * ce * spow(cos(om), e2), size.y * spow(sin(eta), e1), size.z * ce * spow(sin(om), e2));
}

// 板：正面（xy）の輪郭が角の丸い四角、厚みが z
vec3 slab(vec2 p, vec3 size, float e1, float e2) {
  float eta = (p.y - 0.5) * PI;
  float om = (p.x - 0.5) * TAU;
  float ce = spow(cos(eta), e1);
  return vec3(size.x * ce * spow(cos(om), e2), size.y * ce * spow(sin(om), e2), size.z * spow(sin(eta), e1));
}

vec3 sphere(vec2 p) {
  float th = p.y * PI;
  float ph = p.x * TAU;
  return vec3(sin(th) * cos(ph), cos(th), sin(th) * sin(ph)) * 1.15;
}

vec3 torus(vec2 p) {
  float u = p.x * TAU;
  float v = p.y * TAU;
  return vec3((1.0 + 0.42 * cos(v)) * cos(u), 0.42 * sin(v), (1.0 + 0.42 * cos(v)) * sin(u));
}

vec3 knotCurve(float t) {
  // (2,3) トーラス結び目
  float q = 3.0 * t;
  return vec3((2.0 + cos(q)) * cos(2.0 * t), (2.0 + cos(q)) * sin(2.0 * t), -sin(q)) * 0.42;
}

vec3 knot(vec2 p) {
  float t = p.x * TAU;
  float a = p.y * TAU;
  vec3 c = knotCurve(t);
  vec3 tangent = normalize(knotCurve(t + 0.01) - knotCurve(t - 0.01));
  vec3 normal = normalize(c - dot(c, tangent) * tangent);
  vec3 binormal = cross(tangent, normal);
  return c + 0.17 * (cos(a) * normal + sin(a) * binormal);
}

vec3 mobius(vec2 p) {
  float u = p.x * TAU;
  float v = (p.y - 0.5) * 1.1;
  float k = 1.0 + 0.5 * v * cos(u * 0.5);
  return vec3(k * cos(u), 0.5 * v * sin(u * 0.5), k * sin(u)) * 1.15;
}

vec3 cube(vec2 p) {
  return superellipsoid(p, vec3(0.78), 0.22, 0.22);
}

// 歯車：正面を向いた輪。外側に10本の歯
vec3 gear(vec2 p) {
  float a = p.x * TAU;
  float b = p.y * TAU;
  float teeth = smoothstep(-0.3, 0.3, cos(10.0 * a));
  float outer = 0.84 + 0.18 * teeth;
  float inner = 0.4;
  float rad = (outer + inner) * 0.5 + (outer - inner) * 0.5 * spow(cos(b), 0.3);
  return vec3(rad * cos(a), rad * sin(a), 0.18 * spow(sin(b), 0.3));
}

// 二重らせん：上がるらせんと下がるらせんを、上下の小さな弧でつないだ1本の管
vec3 helixCurve(float t) {
  float turns = 1.5;
  float h = 1.05;
  float r = 0.55;
  t = fract(t);
  if (t < 0.45) {
    float s = t / 0.45;
    float a = s * TAU * turns;
    return vec3(r * cos(a), mix(-h, h, s), r * sin(a));
  }
  if (t < 0.5) {
    float s = (t - 0.45) / 0.05;
    vec3 a0 = vec3(-r, h, 0.0);
    vec3 b0 = vec3(r, h, 0.0);
    vec3 m = vec3(0.0, h + 0.32, 0.0);
    return mix(mix(a0, m, s), mix(m, b0, s), s);
  }
  if (t < 0.95) {
    float s = (t - 0.5) / 0.45;
    float a = (1.0 - s) * TAU * turns + PI;
    return vec3(r * cos(a), mix(h, -h, s), r * sin(a));
  }
  float s = (t - 0.95) / 0.05;
  vec3 a0 = vec3(-r, -h, 0.0);
  vec3 b0 = vec3(r, -h, 0.0);
  vec3 m = vec3(0.0, -h - 0.32, 0.0);
  return mix(mix(a0, m, s), mix(m, b0, s), s);
}

vec3 helix(vec2 p) {
  float t = p.x;
  float a = p.y * TAU;
  vec3 c = helixCurve(t);
  vec3 tangent = normalize(helixCurve(t + 0.002) - helixCurve(t - 0.002));
  vec3 normal = normalize(cross(tangent, vec3(0.0, 1.0, 0.0)) + 1e-4);
  vec3 binormal = cross(tangent, normal);
  return c + 0.13 * (cos(a) * normal + sin(a) * binormal);
}

// 積み重なった3枚の層（上ほど小さい）
vec3 stack(vec2 p) {
  float s = p.y;
  float y = mix(-0.85, 0.85, s);
  float r = 0.3;
  for (int i = 0; i < 3; i++) {
    float c = -0.58 + 0.58 * float(i);
    float big = 1.05 - 0.13 * float(i);
    r = max(r, big * (1.0 - smoothstep(0.16, 0.22, abs(y - c))));
  }
  r *= smoothstep(0.0, 0.035, s) * smoothstep(1.0, 0.965, s);
  float a = p.x * TAU;
  return vec3(r * cos(a), y, r * sin(a));
}

// 1枚の紙（縦長）。少し反らせる
vec3 sheet(vec2 p) {
  vec3 q = slab(p, vec3(0.8, 1.12, 0.035), 0.5, 0.14);
  q.z += 0.22 * q.x * q.x - 0.08 + 0.06 * q.y;
  return q;
}

// メガホン：細い吸い口から、ラッパのように広がる
vec3 horn(vec2 p) {
  float s = p.y;
  float k = clamp((s - 0.04) / 0.89, 0.0, 1.0);
  float x = mix(-1.1, 1.0, k);
  float r = 0.16 + 0.88 * pow(k, 2.2);
  r *= smoothstep(0.0, 0.04, s);           // 吸い口を閉じる
  r *= 1.0 - clamp((s - 0.93) / 0.07, 0.0, 1.0); // 広がった口を平らに閉じる
  r += 0.05 * exp(-pow((k - 1.0) * 24.0, 2.0)) * step(s, 0.93); // 口の縁
  float a = p.x * TAU;
  return vec3(x, r * cos(a), r * sin(a));
}

// 盾：上が平ら、下がとがった、ふくらんだ板
vec3 shield(vec2 p) {
  vec3 q = slab(p, vec3(0.92, 1.12, 0.24), 0.55, 0.35);
  float t = clamp((q.y + 1.12) / 1.4, 0.0, 1.0);
  q.x *= mix(pow(t, 0.75), 1.0, smoothstep(0.08, 0.2, q.y));
  q.y += 0.07 * (1.0 - q.x * q.x) * step(0.0, q.y);
  return q;
}

// きらめき：4つの角がとがった星
vec3 sparkle(vec2 p) {
  return slab(p, vec3(1.25, 1.25, 0.3), 0.6, 2.6);
}

// 3方向に分かれる形（1つの応募を3つの送り先へ）
vec3 spinner(vec2 p) {
  float eta = (p.y - 0.5) * PI;
  float om = p.x * TAU;
  float lobes = 0.32 + 0.82 * pow(0.5 + 0.5 * cos(3.0 * om), 2.0);
  float ce = spow(cos(eta), 0.6);
  return vec3(lobes * ce * cos(om), lobes * ce * sin(om), 0.26 * spow(sin(eta), 0.6));
}

// ブラウザの窓：横長の板に、上のバーを少し盛り上げる
vec3 browserWindow(vec2 p) {
  vec3 q = slab(p, vec3(1.35, 0.9, 0.06), 0.5, 0.15);
  q.z += 0.05 * smoothstep(0.56, 0.62, q.y) * smoothstep(-0.02, 0.02, q.z);
  q.z += 0.08 * q.x * q.x - 0.06;
  return q;
}

// ノートPC：1枚の板を真ん中で折り、手前をキーボード、奥を画面にする
vec3 laptop(vec2 p) {
  vec3 q = slab(p, vec3(1.15, 0.82, 0.04), 0.5, 0.16);
  float angle = 1.309 * smoothstep(-0.03, 0.03, q.y); // 画面を起こす角度（約75度）
  float c = cos(angle);
  float s = sin(angle);
  vec3 bent = vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c);
  // 全体を寝かせて、キーボードを水平にする
  return vec3(bent.x, bent.z - 0.25, -bent.y + 0.1);
}

// 無限のループ（8の字）：交わる所は前後にずらす
vec3 infinityCurve(float t) {
  float a = t * TAU;
  float d = 1.0 + sin(a) * sin(a);
  return vec3(1.4 * cos(a) / d, 1.4 * sin(a) * cos(a) / d, 0.3 * sin(a));
}

vec3 infinityLoop(vec2 p) {
  float t = p.x;
  float a = p.y * TAU;
  vec3 c = infinityCurve(t);
  vec3 tangent = normalize(infinityCurve(t + 0.002) - infinityCurve(t - 0.002));
  vec3 normal = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)) + 1e-4);
  vec3 binormal = cross(tangent, normal);
  return c + 0.2 * (cos(a) * normal + sin(a) * binormal);
}

// ---- 「電話して」の手（親指と小指だけを立てた拳） ----
// 6つの部品（親指・手の甲と手のひら・握った人差し指・中指・薬指・小指）を、uv の横方向で区切って1枚の格子に並べる
// （横の分割数 280 と合わせる）。部品の境目は、どれも1点に集まる「極」にして、手のひらの中や指の陰に隠す。
// 見える極（親指と小指の指先）は部品の最初の列に置き、法線の計算が隣の部品にまたがらないようにする。

// まっすぐな指（親指・小指）。s：0 で指先、1 で根元（根元は手のひらの中に隠れる）。a：周りの角度
vec3 finger(float s, float a, vec3 base, vec3 tip, float rBase, float rTip) {
  vec3 axis = tip - base;
  float len = length(axis);
  vec3 dir = axis / len;
  vec3 side = normalize(cross(dir, vec3(0.0, 0.0, 1.0)) + 1e-4);
  vec3 up = cross(side, dir);
  float th = s * PI;
  float h = spow(cos(th), 0.45); // 1：指先、-1：根元。端は丸く閉じる
  float rad = spow(sin(th), 0.45) * mix(rBase, rTip, h * 0.5 + 0.5);
  return (base + tip) * 0.5 + dir * h * (len * 0.5) + rad * (cos(a) * side + sin(a) * up);
}

// 手の甲と手のひらの塊。極は奥（甲側）と手前（握った指の陰）
vec3 palm(float s, float a) {
  float th = s * PI;
  float st = spow(sin(th), 0.6);
  return vec3(0.44 * st * spow(cos(a), 0.6), 0.02 + 0.55 * st * spow(sin(a), 0.6), -0.12 - 0.24 * spow(cos(th), 0.6));
}

// 握った指：付け根（右奥）から手前を回って、指先（左奥）を手のひらに折り込む弧に沿った管。
// 正面から見ると、横向きの太い棒になる。s：0 で付け根、1 で指先（どちらも手のひらの中）
vec3 curledFinger(float s, float a, float y, float r, float len) {
  float th = s * PI;
  float t = spow(cos(th), 0.45) * 0.5 + 0.5; // 1：付け根、0：指先
  float phi = mix(3.3, -0.16, t);            // 手前（z+）を回る角度
  vec3 c = vec3(0.36 * len * cos(phi), y, 0.26 * sin(phi));
  vec3 n1 = normalize(vec3(cos(phi) / (0.36 * len), 0.0, sin(phi) / 0.26));
  float rad = spow(sin(th), 0.45) * r;
  return c + rad * (cos(a) * n1 + sin(a) * vec3(0.0, 1.0, 0.0));
}

vec3 hand(vec2 p) {
  float col = p.x * 280.0;
  float a = p.y * TAU;
  vec3 pos;
  if (col < 49.5) {
    // 親指：拳の左上から上へ。太く短く
    pos = finger(clamp(col / 49.0, 0.0, 1.0), a, vec3(-0.28, 0.3, 0.0), vec3(-0.34, 1.02, 0.08), 0.2, 0.165);
  } else if (col < 119.5) {
    pos = palm(clamp((col - 50.0) / 69.0, 0.0, 1.0), a);
  } else if (col < 159.5) {
    pos = curledFinger(clamp((col - 120.0) / 39.0, 0.0, 1.0), a, 0.29, 0.15, 1.0); // 人差し指
  } else if (col < 199.5) {
    pos = curledFinger(clamp((col - 160.0) / 39.0, 0.0, 1.0), a, 0.0, 0.155, 1.06); // 中指
  } else if (col < 239.5) {
    pos = curledFinger(clamp((col - 200.0) / 39.0, 0.0, 1.0), a, -0.28, 0.145, 0.96); // 薬指
  } else {
    // 小指：拳の右下から下へ。細く
    pos = finger(clamp((col - 240.0) / 40.0, 0.0, 1.0), a, vec3(0.22, -0.36, 0.0), vec3(0.5, -1.0, 0.1), 0.135, 0.115);
  }
  // 中心をそろえ、親指が左上・小指が右下へ向くように少し傾ける
  pos += vec3(-0.08, -0.02, 0.0);
  float c = cos(0.22);
  float sn = sin(0.22);
  return vec3(c * pos.x - sn * pos.y, sn * pos.x + c * pos.y, pos.z);
}

// ---- 絵筆（デザイン） ----
// 軸の周りに回した形。uv の横方向（分割が多い）を筆の軸に沿わせ、口金の細かな段もなめらかに出す。縦方向は周りの角度。
// s：0 で穂先、1 で柄の端。どちらの端も1点に閉じる
float brushRadius(float s) {
  if (s < 0.36) {
    // 穂先：先がとがり、ふくらんでから、口金の手前で少しすぼまる
    float k = s / 0.36;
    float r = 0.27 * pow(sin(PI * 0.5 * min(k / 0.7, 1.0)), 0.85);
    return mix(r, 0.2, smoothstep(0.7, 1.0, k));
  }
  if (s < 0.52) {
    // 口金：金属の筒。柄の側へわずかに細くなり、穂先の側に2本の締め目がある
    float k = (s - 0.36) / 0.16;
    float crimp = exp(-pow((k - 0.12) * 22.0, 2.0)) + exp(-pow((k - 0.27) * 22.0, 2.0));
    return mix(0.21, 0.192, k) + 0.014 * crimp;
  }
  // 柄：口金の近くで少し太く、端へ向かって細くなり、端は丸く閉じる
  float k = (s - 0.52) / 0.48;
  float r = mix(0.18, 0.082, smoothstep(0.12, 1.0, k)) + 0.022 * sin(PI * clamp(k / 0.32, 0.0, 1.0));
  float cap = clamp((k - 0.95) / 0.05, 0.0, 1.0);
  return r * sqrt(1.0 - cap * cap);
}

vec3 brush(vec2 p) {
  float s = p.x;
  float a = p.y * TAU;
  float r = brushRadius(s);
  vec3 q = vec3(mix(-1.3, 1.3, s), r * cos(a), r * sin(a));
  // 穂先が左下、柄が右上になるように斜めに傾ける
  float c = cos(0.72);
  float sn = sin(0.72);
  return vec3(c * q.x - sn * q.y, sn * q.x + c * q.y, q.z);
}

vec3 shapeById(float id, vec2 p) {
  int i = int(id + 0.5);
  if (i == 0) return sphere(p);
  if (i == 1) return torus(p);
  if (i == 2) return knot(p);
  if (i == 3) return mobius(p);
  if (i == 4) return cube(p);
  if (i == 5) return gear(p);
  if (i == 6) return helix(p);
  if (i == 7) return stack(p);
  if (i == 8) return sheet(p);
  if (i == 9) return horn(p);
  if (i == 10) return shield(p);
  if (i == 11) return sparkle(p);
  if (i == 12) return spinner(p);
  if (i == 13) return browserWindow(p);
  if (i == 14) return laptop(p);
  if (i == 15) return infinityLoop(p);
  if (i == 16) return hand(p);
  return brush(p);
}

vec3 shape(vec2 p) {
  vec3 pos = shapeById(uShapeA, p);
  if (uMix > 0.001) pos = mix(pos, shapeById(uShapeB, p), uMix);
  if (uNoise > 0.001) {
    float n = sin(pos.x * 3.1 + uTime * 0.9) * sin(pos.y * 2.7 + uTime * 0.7) * sin(pos.z * 3.3 + uTime * 0.8);
    pos += normalize(pos + 1e-4) * n * uNoise;
  }
  return pos;
}

void main() {
  vec2 p = uv;
  float e = 0.0025;
  vec3 pos = shape(p);
  vec3 du = shape(p + vec2(e, 0.0)) - pos;
  vec3 dv = shape(p + vec2(0.0, e)) - pos;
  vec3 n = normalize(cross(du, dv) + 1e-6);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPosition = mvPosition.xyz;
  vNormal = normalize(normalMatrix * n);
  gl_Position = projectionMatrix * mvPosition;
}
`;

// 明るい撮影スタジオを、式だけで表した背景。映り込みに使う（画像ファイルは読み込まない）
// tint：映り込む空の色（セクションごとに変わる）。地面の色は、その色を暗くしたもの
const STUDIO = /* glsl */ `
vec3 studio(vec3 r, vec3 tint) {
  float y = r.y;
  vec3 top = vec3(0.98, 0.985, 1.0);
  vec3 mid = tint;
  vec3 low = tint * vec3(0.32, 0.34, 0.47);
  vec3 c = mix(mid, top, smoothstep(0.0, 0.75, y));
  c = mix(low, c, smoothstep(-0.6, 0.02, y));
  // 地平線の暗い帯。金属らしい締まりが出る
  c *= 1.0 - 0.6 * exp(-pow((y + 0.05) * 8.0, 2.0));
  // 縦長の照明2本と、上からの強い光
  float s1 = smoothstep(0.12, 0.0, abs(r.x + 0.55)) * smoothstep(-0.15, 0.35, y);
  float s2 = smoothstep(0.08, 0.0, abs(r.x - 0.72)) * smoothstep(0.0, 0.55, y);
  float key = pow(max(dot(r, normalize(vec3(0.35, 0.8, 0.5))), 0.0), 48.0);
  return c + vec3(1.0) * (s1 * 0.5 + s2 * 0.4 + key * 1.1);
}

// 薄い膜に光が当たったときのような虹色。見る角度と時間で色が回る
vec3 film(float ndv, vec3 r, float time, float hue) {
  vec3 c = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + hue + ndv * 1.3 + r.y * 0.4 + time * 0.03));
  return mix(vec3(1.0), c, 0.8);
}
`;

export const fragmentShader = /* glsl */ `
uniform float uTime;
uniform float uIrid; // 虹色の強さ
uniform vec3 uTint;  // 映り込む空の色
uniform float uHue;  // 虹色をずらす量

varying vec3 vNormal;
varying vec3 vViewPosition;

${STUDIO}

void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(-vViewPosition);
  vec3 r = reflect(-v, n);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 3.0);

  vec3 color = studio(r, uTint) * mix(vec3(1.0), film(ndv, r, uTime, uHue), uIrid * (0.3 + 0.7 * fres));
  color += fres * 0.22 * vec3(0.86, 0.9, 1.0);
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

// ---------------------------------------------------------------------------
// 実績の帯。くしゃっとした質感のすりガラスの筒に、事例名を印刷したもの。
// 正面は外側から、奥はガラス越しに内側から見えるので、奥の文字は鏡文字になる。

export const bandVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPosition = mvPosition.xyz;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const bandFragmentShader = /* glsl */ `
uniform sampler2D uText;  // 白い文字・黒い背景の画像（文字の形だけを使う）
uniform float uCopies;    // 1周に文字の画像が何回入るか
uniform float uAlpha;
uniform float uFocus;     // マウスやフォーカスが乗っているとき 1
uniform float uTime;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPosition;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}

void main() {
  bool front = gl_FrontFacing;
  vec3 n = normalize(vNormal);
  if (!front) n = -n;
  vec3 v = normalize(-vViewPosition);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 2.0);

  float ink = texture2D(uText, vec2(vUv.x * uCopies, vUv.y)).r;

  // くしゃっとしたすりガラス：明るい地に、細かい濃淡とごく控えめな粒（粒が強いと汚れに見えるため）
  float crumple = fbm(vUv * vec2(70.0, 8.0));
  float speck = smoothstep(0.68, 0.84, fbm(vUv * vec2(220.0, 26.0) + 3.7));
  vec3 glass = vec3(0.975, 0.98, 1.0) * (0.86 + 0.14 * crumple) - speck * 0.1;
  // 縦に入る光の筋
  vec3 r = reflect(-v, n);
  float sheen = pow(max(dot(r, normalize(vec3(-0.4, 0.2, 0.9))), 0.0), 18.0);
  glass += sheen * 0.5;

  float alpha = 0.22 + 0.4 * fres + 0.1 * crumple + speck * 0.06;
  vec3 color;
  if (front) {
    color = mix(glass, vec3(0.045, 0.05, 0.07), ink);
    alpha = max(alpha, ink * 0.96);
  } else {
    // ガラス越しに見える奥の文字は、ごく薄く鏡文字で見える（手前の事例名の読みやすさを優先する）
    color = mix(glass * 0.95, vec3(0.38, 0.4, 0.5), ink * 0.7);
    alpha = max(alpha * 0.8, ink * 0.26);
  }

  // 上下の縁は白く光る
  float rim = 1.0 - smoothstep(0.0, 0.03, vUv.y) + smoothstep(0.97, 1.0, vUv.y);
  color = mix(color, vec3(1.0), rim * 0.85);
  alpha = max(alpha, rim * 0.9);

  color += uFocus * 0.03;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), clamp(alpha, 0.0, 1.0) * uAlpha);
}
`;
