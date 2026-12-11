"use client";

import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/lib/projects";
import { CARD_FS, CARD_VS, POST_FS, POST_VS } from "@/lib/carousel-shaders";

const MIN_SLOTS = 8;              // repeat the set so the arc stays full
const CARD_W = 1.9, CARD_H = 1.0; // card size in world units (~1.9:1, suits the wide project banners)
const RADIUS = 4.4;               // radius of the arc the cards sit on
const ARCH = 0.9;                 // how far side cards drop (vertical arch)
const ROTATE_MS = 1400;           // carousel rotation duration
const MAX_BLUR_PX = 22;           // blur radius at the far edges (CSS px)
const SEG = 48;                   // horizontal segments per card (for curvature)

type Caption = { n: string; k: string; c: string; p: string; out: boolean };
const pad = (n: number) => String(n).padStart(2, "0");
const captionFor = (vi: number, out = false): Caption => {
  const v = PROJECTS[vi];
  return { n: `${pad(vi + 1)}/${pad(PROJECTS.length)}`, k: v.type, c: v.client, p: v.project, out };
};

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

/** WebGL2 arched carousel: videos on bent cards with reflections and an edge blur. Click or ←/→ to rotate. */
export default function Carousel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const capRef = useRef<HTMLParagraphElement>(null);
  const [cap, setCap] = useState<Caption>(() => captionFor(0));
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!, capEl = capRef.current!;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) { setNoGL(true); return; }

    // ------------------------------------------------------------ programs
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const shaders: WebGLShader[] = [];
    const program = (vs: string, fs: string): Prog => {
      const p = gl.createProgram()!;
      const a = shader(gl.VERTEX_SHADER, vs), b = shader(gl.FRAGMENT_SHADER, fs);
      shaders.push(a, b);
      gl.attachShader(p, a); gl.attachShader(p, b);
      gl.bindAttribLocation(p, 0, "aPos");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
      const u: Prog["u"] = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i)!.name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    const cardProg = program(CARD_VS, CARD_FS);
    const postProg = program(POST_VS, POST_FS);

    // ------------------------------------------------------------ geometry
    const buffers: WebGLBuffer[] = [];
    const vaos: WebGLVertexArrayObject[] = [];
    const gridMesh = (sx: number, sy: number) => {
      const v: number[] = [], idx: number[] = [];
      for (let j = 0; j <= sy; j++) for (let i = 0; i <= sx; i++) v.push(i / sx - 0.5, j / sy - 0.5);
      for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
        const a = j * (sx + 1) + i, b = a + 1, c = a + sx + 1, d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
      const vao = gl.createVertexArray()!; gl.bindVertexArray(vao); vaos.push(vao);
      const vb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, vb); buffers.push(vb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const ib = gl.createBuffer()!; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); buffers.push(ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, count: idx.length };
    };
    const card = gridMesh(SEG, 1);
    const quadVao = gl.createVertexArray()!; gl.bindVertexArray(quadVao); vaos.push(quadVao);
    const qb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, qb); buffers.push(qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // ------------------------------------------------------------ offscreen target for the blur pass
    let fbo: WebGLFramebuffer | null = null, fboTex: WebGLTexture | null = null, W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr);
      canvas.width = W; canvas.height = H;
      if (fboTex) gl.deleteTexture(fboTex);
      fboTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (!fbo) fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    addEventListener("resize", resize); resize();

    // ------------------------------------------------------------ videos
    const slots: { src: string; vi: number }[] = [];
    while (slots.length < MIN_SLOTS) PROJECTS.forEach((v, vi) => slots.push({ src: v.src, vi }));
    const timers = new Set<number>();
    const items = slots.map((v, i) => {
      const el = document.createElement("video");
      el.src = v.src; el.muted = true; el.playsInline = true; el.preload = "auto";
      el.crossOrigin = "anonymous"; el.setAttribute("muted", ""); el.setAttribute("playsinline", "");
      const tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 10, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const it = { ...v, i, el, tex, ready: 0, dirty: false, aspect: 1920 / 823 };
      // Non-active cards show a still frame: seek a little in and upload once.
      el.addEventListener("loadeddata", () => {
        it.aspect = el.videoWidth / el.videoHeight;
        if (el.paused && el.currentTime === 0) el.currentTime = Math.min(0.6, el.duration * 0.2);
        it.dirty = true;
      });
      el.addEventListener("seeked", () => { it.dirty = true; });
      return it;
    });
    const N = items.length;

    const upload = (it: (typeof items)[number]) => {
      if (it.el.readyState < 2) return;
      gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, it.el);
      it.ready = 1; it.dirty = false;
    };

    // ------------------------------------------------------------ carousel state
    let current = 0;   // index of the video in the center
    let pos = 0;       // continuous carousel position (animates)
    let anim: { from: number; to: number; t0: number } | null = null;
    let glVisible = true;
    let capY = -1;

    const playCurrent = () => {
      if (!glVisible) return;
      const it = items[current];
      it.el.currentTime = 0;
      it.el.play().catch(() => {});
    };
    const goTo = (next: number) => {
      setCap((c) => ({ ...c, out: true }));
      const prev = items[current];
      prev.el.pause();
      const d = (((next - current) % N) + N) % N; // always rotate the short way
      const delta = d > N / 2 ? d - N : d;
      anim = { from: pos, to: pos + delta, t0: performance.now() };
      current = ((next % N) + N) % N;
      // park the previous one back on its still frame once it's off-center
      const t = window.setTimeout(() => {
        timers.delete(t);
        if (items.indexOf(prev) !== current) prev.el.currentTime = Math.min(0.6, prev.el.duration * 0.2 || 0);
      }, ROTATE_MS);
      timers.add(t);
    };
    items.forEach((it) => it.el.addEventListener("ended", () => {
      if (it.i !== current || anim) return;
      goTo(current + 1);
    }));

    const onKey = (e: KeyboardEvent) => {
      if (anim) return;
      if (e.key === "ArrowRight") goTo(current + 1);
      if (e.key === "ArrowLeft") goTo(current - 1);
    };
    const onClick = (e: MouseEvent) => {
      if (anim) return;
      goTo(current + (e.clientX > innerWidth / 2 ? 1 : -1));
    };
    addEventListener("keydown", onKey);
    canvas.addEventListener("click", onClick);

    // start once the first clip can play
    items[0].el.addEventListener("canplay", playCurrent, { once: true });

    // ------------------------------------------------------------ math
    const perspective = (fovy: number, aspect: number, near: number, far: number) => {
      const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
      return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
    };
    const translate = (x: number, y: number, z: number) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

    // ------------------------------------------------------------ render
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!glVisible && !anim) return;

      if (anim) {
        const t = Math.min(1, (now - anim.t0) / ROTATE_MS);
        pos = anim.from + (anim.to - anim.from) * ease(t);
        if (t >= 1) { pos = anim.to; anim = null; playCurrent(); setCap(captionFor(items[current].vi)); }
      }

      // textures: the active video streams every frame, others only when a new still is ready
      for (const it of items) if ((it.i === current && !it.el.paused) || it.dirty) upload(it);

      // camera framing: the playing card (scaled 1.1x) fills a share of the viewport on any aspect ratio
      const aspect = W / H;
      const fov = (32 * Math.PI) / 180;
      const visH = 2 * Math.tan(fov / 2);
      const fillW = aspect < 1 ? 0.92 : aspect < 1.4 ? 0.88 : 0.84;
      const fillH = aspect < 1 ? 0.78 : 0.82;
      const cw = CARD_W * 1.1, ch = CARD_H * 1.1;
      const dist = Math.max(ch / (visH * fillH), cw / (visH * aspect * fillW));
      const cardFrac = cw / (dist * visH * aspect); // card width as a share of the screen
      const proj = perspective(fov, aspect, 0.1, 50);
      const view = translate(0, 0.02, -dist);
      // pin the caption just under the centre card
      const ndcY = (-ch / 2 + 0.02) / (dist * Math.tan(fov / 2));
      const y = Math.round(((1 - ndcY) / 2) * canvas.clientHeight + 18);
      if (y !== capY) { capY = y; capEl.style.top = y + "px"; }

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(cardProg.p);
      const u = cardProg.u;
      gl.uniformMatrix4fv(u.uProj, false, proj);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniform1f(u.uRadius, RADIUS);
      gl.uniform1f(u.uStep, (CARD_W * 0.78) / RADIUS);
      gl.uniform1f(u.uStepQ, (CARD_W * 0.24) / RADIUS);
      gl.uniform1f(u.uDepth, 0.35);
      gl.uniform1f(u.uArch, ARCH);
      gl.uniform2f(u.uSize, CARD_W, CARD_H);
      gl.uniform1i(u.uTex, 0);
      gl.bindVertexArray(card.vao);

      // slot offset of each card relative to the center, wrapped to [-N/2, N/2), drawn back to front
      const draws = items
        .map((it) => { let off = (((it.i - pos) % N) + N) % N; if (off >= N / 2) off -= N; return { it, off }; })
        .sort((a, b) => Math.abs(b.off) - Math.abs(a.off));

      for (const mirror of [1, 0]) {
        for (const { it, off } of draws) {
          const ao = Math.abs(off);
          const alpha = 1 - smooth(2.9, 3.8, ao);
          if (alpha <= 0.001) continue;
          const focus = 1 - smooth(0, 1, ao);
          // cover-fit the video into the card
          const ca = CARD_W / CARD_H, va = it.aspect;
          let sx = 1, sy = 1; if (va > ca) sx = ca / va; else sy = va / ca;
          gl.uniform2f(u.uUvScale, sx, sy);
          gl.uniform2f(u.uUvOffset, (1 - sx) / 2, (1 - sy) / 2);
          gl.uniform1f(u.uOffset, off);
          gl.uniform1f(u.uScale, 1 + 0.1 * focus);
          gl.uniform1f(u.uAlpha, alpha);
          gl.uniform1f(u.uDim, 0.55 + 0.45 * focus);
          gl.uniform1f(u.uMirror, mirror);
          gl.uniform1f(u.uReady, it.ready);
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex);
          gl.drawElements(gl.TRIANGLES, card.count, gl.UNSIGNED_SHORT, 0);
        }
      }

      // post pass to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, W, H);
      gl.useProgram(postProg.p);
      gl.uniform2f(postProg.u.uRes, W, H);
      gl.uniform1f(postProg.u.uMaxBlur, MAX_BLUR_PX * dpr);
      gl.uniform1f(postProg.u.uBlurStart, Math.min(cardFrac + 0.04, 0.97));
      gl.uniform1i(postProg.u.uScene, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.bindVertexArray(quadVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);

    // pause the carousel while it's scrolled out of view
    const io = new IntersectionObserver(([e]) => {
      glVisible = e.isIntersecting;
      const it = items[current];
      if (!glVisible) it.el.pause();
      else if (it.el.paused && !anim) it.el.play().catch(() => {});
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      timers.forEach(clearTimeout);
      removeEventListener("resize", resize);
      removeEventListener("keydown", onKey);
      canvas.removeEventListener("click", onClick);
      for (const it of items) {
        it.el.pause(); it.el.removeAttribute("src"); it.el.load();
        gl.deleteTexture(it.tex);
      }
      if (fboTex) gl.deleteTexture(fboTex);
      if (fbo) gl.deleteFramebuffer(fbo);
      buffers.forEach((b) => gl.deleteBuffer(b));
      vaos.forEach((v) => gl.deleteVertexArray(v));
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(cardProg.p); gl.deleteProgram(postProg.p);
    };
  }, []);

  return (
    <>
      <canvas className="gl" ref={canvasRef} aria-label="Project reel: click or use the arrow keys to browse" />
      {noGL && <p className="car-cap" style={{ top: "50%" }}>WebGL2 isn&rsquo;t available in this browser.</p>}
      <p ref={capRef} className={`car-cap${cap.out ? " out" : ""}`} aria-live="polite" hidden={noGL}>
        <span className="car-cap-n">{cap.n}</span>
        <span className="car-cap-k">{cap.k}</span>
        <b className="car-cap-c">{cap.c}</b>
        <span className="car-cap-p">{cap.p}</span>
      </p>
    </>
  );
}
