// GLSL for the arched video carousel (WebGL2).

// card: bends a flat grid onto a cylinder, with a vertical arch and a mirrored reflection
export const CARD_VS = `#version 300 es
in vec2 aPos;                // x in [-.5,.5], y in [-.5,.5]
uniform mat4 uProj, uView;
uniform float uOffset;       // signed slot offset from center (fractional while rotating)
uniform float uStep;         // angle from the center slot to its neighbours
uniform float uStepQ;        // angle between queued (stacked) cards
uniform float uDepth;        // how far each queued card sinks back
uniform float uRadius, uArch, uScale, uMirror;
uniform vec2 uSize;
out vec2 vUv;
out float vMirrorFade;
void main() {
  vec2 p = aPos * uSize * uScale;
  float floorY = -uSize.y * 0.5 * uScale - 0.03;
  if (uMirror > 0.5) p.y = 2.0 * floorY - p.y;     // reflect below the card
  float ao = abs(uOffset);
  float qd = max(ao - 1.0, 0.0);                    // slots past the first neighbour
  float slot = sign(uOffset) * (min(ao, 1.0) * uStep + qd * uStepQ);
  float a = slot + p.x / uRadius;                   // angle on the cylinder
  vec3 w = vec3(sin(a) * uRadius, p.y, cos(a) * uRadius - uRadius);
  w.y -= uArch * (1.0 - cos(slot));                // sides sink -> arch
  w.z -= uDepth * (min(ao, 1.0) * 0.5 + qd);        // queued cards recede into a stack
  vUv = aPos + 0.5;
  vMirrorFade = clamp((floorY - p.y) / (uSize.y * uScale * 0.45), 0.0, 1.0);
  gl_Position = uProj * uView * vec4(w, 1.0);
}`;

export const CARD_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vMirrorFade;
uniform sampler2D uTex;
uniform vec2 uUvScale, uUvOffset;  // object-fit: cover
uniform float uAlpha, uDim, uMirror, uReady;
uniform vec2 uSize;
out vec4 o;
float roundedBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 uv = vUv * uUvScale + uUvOffset;
  vec3 c = mix(vec3(0.06), texture(uTex, vec2(uv.x, 1.0 - uv.y)).rgb, uReady);
  // rounded corners with a 1px-ish soft edge
  vec2 p = (vUv - 0.5) * uSize;
  float d = roundedBox(p, uSize * 0.5, 0.05);
  float edge = 1.0 - smoothstep(-0.006, 0.0, d);
  float a = uAlpha * edge;
  float rim = smoothstep(-0.014, -0.004, d) * edge;   // thin glass-like outline
  c = c + vec3(rim * 0.18) + vec3(0.025) * (1.0 - vUv.y); // faint top sheen keeps dark clips readable
  c *= uDim;
  if (uMirror > 0.5) a *= (1.0 - vMirrorFade) * 0.22;
  o = vec4(c * a, a);   // premultiplied
}`;

// post: horizontal tilt-shift style disc blur that grows toward the edges
export const POST_VS = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const POST_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uMaxBlur;
uniform float uBlurStart;   // screen fraction (0 center, 1 edge) where the blur begins
out vec4 o;
void main() {
  float dx = abs(vUv.x - 0.5) * 2.0;                  // 0 center -> 1 edge
  float amt = smoothstep(uBlurStart, 1.0, dx);
  float r = amt * uMaxBlur;
  vec3 acc = texture(uScene, vUv).rgb; float wsum = 1.0;
  if (r > 0.5) {
    const int N = 48;
    const float GA = 2.39996323;                        // golden angle
    for (int i = 1; i < N; i++) {
      float fi = float(i);
      float rr = sqrt(fi / float(N)) * r;
      vec2 off = vec2(cos(fi * GA), sin(fi * GA)) * rr / uRes;
      acc += texture(uScene, vUv + off).rgb; wsum += 1.0;
    }
  }
  vec3 c = acc / wsum;
  c *= 1.0 - 0.5 * smoothstep(mix(uBlurStart, 1.0, 0.4), 1.0, dx);          // darken the far edges
  o = vec4(c, 1.0);
}`;

