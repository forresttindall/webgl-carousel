// GLSL for the vertical "index" carousel (WebGL2).

// card: a flat card placed and tilted in 3D, plus a short mirrored sliver below it
export const CARD_VS = `#version 300 es
in vec2 aPos;                // x in [-.5,.5], y in [-.5,.5]
uniform mat4 uProj, uView;
uniform vec3 uPos;           // card centre (world)
uniform float uTilt;         // rotation about the x axis: positive leans the top away
uniform float uScale, uMirror;
uniform float uSliver;       // reflection length, as a share of the card height
uniform vec2 uSize;
out vec2 vUv;
out float vMirrorFade;
void main() {
  vec2 p = aPos * uSize * uScale;
  float floorY = -uSize.y * 0.5 * uScale - 0.02;
  if (uMirror > 0.5) p.y = 2.0 * floorY - p.y;     // reflect below the card
  float c = cos(uTilt), s = sin(uTilt);
  vec3 w = uPos + vec3(p.x, p.y * c, -p.y * s);
  vUv = aPos + 0.5;
  // unclamped so it interpolates linearly across the card; the fragment shader clamps it
  vMirrorFade = (floorY - p.y) / (uSize.y * uScale * uSliver);
  gl_Position = uProj * uView * vec4(w, 1.0);
}`;

export const CARD_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vMirrorFade;
uniform sampler2D uTex;
uniform vec2 uUvScale, uUvOffset;  // object-fit: cover
uniform float uAlpha, uDim, uMirror, uReady, uRadius;
uniform vec2 uSize;
out vec4 o;
float roundedBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  if (uMirror > 0.5 && vMirrorFade >= 1.0) discard;
  vec2 uv = vUv * uUvScale + uUvOffset;
  vec3 c = mix(vec3(0.06), texture(uTex, vec2(uv.x, 1.0 - uv.y)).rgb, uReady);
  // straight edges, small rounded corners, crisp 1px-ish edge
  vec2 p = (vUv - 0.5) * uSize;
  float d = roundedBox(p, uSize * 0.5, uRadius);
  float aa = fwidth(d);
  float edge = 1.0 - smoothstep(-aa, aa, d);
  float rim = (1.0 - smoothstep(0.0, aa * 1.5, abs(d + aa * 1.5))) * edge;   // hairline border
  c = c + vec3(rim * 0.22);
  c *= uDim;
  float a = uAlpha * edge;
  if (uMirror > 0.5) { float f = 1.0 - clamp(vMirrorFade, 0.0, 1.0); a *= f * f * 0.42; }
  o = vec4(c * a, a);   // premultiplied
}`;

// post: blur that grows below the playing card, over the queue
export const POST_VS = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const POST_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uMaxBlur;      // blur radius over the stack (px)
uniform float uFloorBlur;    // blur radius over the reflection (px)
uniform float uCardTop;      // playing card's top edge, in uv y (0 bottom, 1 top)
uniform float uCardBot;      // playing card's bottom edge, in uv y
out vec4 o;
void main() {
  // the queue waits below the playing card: blur grows down from its bottom edge, and it fades into the dark
  float below = 1.0 - smoothstep(uCardBot - 0.16, uCardBot - 0.004, vUv.y);
  float r = below * uMaxBlur;
  vec3 acc = texture(uScene, vUv).rgb; float wsum = 1.0;
  if (r > 0.5) {
    const int N = 40;
    const float GA = 2.39996323;                        // golden angle
    for (int i = 1; i < N; i++) {
      float fi = float(i);
      float rr = sqrt(fi / float(N)) * r;
      vec2 off = vec2(cos(fi * GA), sin(fi * GA)) * rr / uRes;
      acc += texture(uScene, vUv + off).rgb; wsum += 1.0;
    }
  }
  vec3 c = acc / wsum;
  c *= 1.0 - 0.55 * (1.0 - smoothstep(0.0, uCardBot - 0.06, vUv.y));
  o = vec4(c, 1.0);
}`;
