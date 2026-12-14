"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { WorkItem } from "@/lib/content";
import { CARD_ASPECT, CARD_CORNER, cardFrame } from "@/lib/card-frame";
import { CARD_FS, CARD_VS, POST_FS, POST_VS } from "@/lib/carousel-shaders";
import { REEL_SOUND_EVENT } from "@/components/ReelButton";

const MIN_SLOTS = 8;              // repeat the set so the stack stays full
const CARD_W = CARD_ASPECT, CARD_H = 1.0; // card size in world units
const CORNER = CARD_CORNER;       // corner radius (world units)
const ROTATE_MS = 1300;           // time to index to the next card
const MAX_BLUR_PX = 16;           // blur over the stacked queue (CSS px)
const FLOOR_BLUR_PX = 7;          // blur over the reflection sliver (CSS px)
const SLIVER = 0.08;              // reflection length, as a share of the card height
// the queue: upcoming cards wait below and behind the playing card, and rise into place, like an index
const PEEK1 = 0.26, PEEKQ = 0.14; // how far the next card / each later card sits below
const DEPTH1 = 0.38, DEPTHQ = 0.3; // how far they sit back
const TILT1 = 0.1;                // the next card leans back slightly
const VIMEO = "https://player.vimeo.com";
// the reel's scroll path, as shares of its pinned scroll: grows to full screen, holds, shrinks into the index
// after landing, the index stays pinned for the rest of the scroll, so the work can't be skipped past in one flick
const GROW_END = 0.2, FULL_AT = 0.3, SHRINK_START = 0.42, LAND_AT = 0.62;
const HANDOFF_MS = 700;           // pause on the landed reel before the index moves on
const STILL_MS = 5000;            // how long a card with a still (no loop yet) holds before the index moves on

/** The reel opens the index: it plays full screen, shrinks into the front card, and hands over to the work when it ends. */
export type ReelSlot = { vimeo: string; poster: string; aspect: number; title: string; note: string; href?: string };

type Caption = { n: string; k: string; c: string; p: string; r: string; href?: string; reel: boolean; out: boolean };
const pad = (n: number) => String(n).padStart(2, "0");
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const captionFor = (work: WorkItem[], reel: ReelSlot, vi: number, out = false): Caption => {
  if (vi < 0) return { n: "Reel", k: reel.note, c: reel.title, p: "", r: "", href: reel.href, reel: true, out };
  const v = work[vi];
  return { n: `${pad(vi + 1)}/${pad(work.length)}`, k: v.type, c: v.client, p: v.title, r: v.roles.join(" · "), href: v.href, reel: false, out };
};

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };

/** Sound toggle for the reel: the nav's Contact pill, with a speaker that fills in when the sound is on. */
function SoundButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="reel-btn sound-btn" aria-pressed={on} onClick={onToggle}>
      {on ? "Sound off" : "Sound on"}
      <b aria-hidden="true">
        <svg viewBox="0 0 16 16" width="15" height="15"><path d="M2 6h3l4-3v10l-4-3H2z" fill="currentColor" />
          {on ? <path d="M11 5.5c1.2 1.4 1.2 3.6 0 5M12.8 3.8c2.1 2.4 2.1 6 0 8.4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
              : <path d="M11 6l4 4M15 6l-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
        </svg>
      </b>
    </button>
  );
}

/**
 * WebGL2 index of the work, opened by the reel. The reel (a Vimeo player in the page) starts full screen and shrinks
 * onto the front card as you scroll; when it ends the index moves on to the work. Click the stack or use ←/→ to browse.
 */
export default function Carousel({ work, reel }: { work: WorkItem[]; reel: ReelSlot }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const reelSrc = `${VIMEO}/video/${reel.vimeo}?api=1&player_id=reel&muted=0&autoplay=0&loop=0&controls=0&title=0&byline=0&portrait=0&dnt=1&autopause=0&playsinline=1`;
  const soundRef = useRef<(on: boolean) => void>(() => {});
  const [cap, setCap] = useState<Caption>(() => captionFor(work, reel, -1));
  const [sound, setSound] = useState(true);
  const [noGL, setNoGL] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!, capEl = capRef.current!;
    const pin = pinRef.current!, sticky = stickyRef.current!, frameEl = frameRef.current!, titleEl = titleRef.current!;
    const iframe = iframeRef.current!;
    const capFor = (vi: number) => captionFor(work, reel, vi);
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
    const card = gridMesh(1, 1);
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

    // ------------------------------------------------------------ cards
    // slot 0 is the reel (vi -1): the Vimeo player on the page plays it, the card shows its poster while it's in the stack.
    // The work follows, repeated so the stack stays full. Work with no loop yet shows its still.
    const slots: { src: string; vi: number }[] = [{ src: reel.poster, vi: -1 }];
    while (slots.length < MIN_SLOTS) work.forEach((v, vi) => slots.push({ src: (v.video ?? v.poster)!, vi }));
    const timers = new Set<number>();
    const newTex = () => {
      const tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 10, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    };
    type Item = { src: string; vi: number; i: number; el: HTMLVideoElement | null; img: HTMLImageElement | null;
                  tex: WebGLTexture; ready: number; dirty: boolean; aspect: number };
    const items: Item[] = slots.map((v, i) => {
      const it: Item = { ...v, i, el: null, img: null, tex: newTex(), ready: 0, dirty: false, aspect: 1920 / 823 };
      if (v.vi < 0 || !work[v.vi].video) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => { it.aspect = img.naturalWidth / img.naturalHeight; it.dirty = true; };
        img.src = v.src;
        it.img = img; it.aspect = v.vi < 0 ? reel.aspect : 16 / 9;
        return it;
      }
      const el = document.createElement("video");
      el.muted = true; el.playsInline = true; el.preload = "auto"; // the file itself is attached by wake(), below
      el.crossOrigin = "anonymous"; el.setAttribute("muted", ""); el.setAttribute("playsinline", "");
      // Non-active cards show a still frame: seek a little in and upload once.
      el.addEventListener("loadeddata", () => {
        it.aspect = el.videoWidth / el.videoHeight;
        if (el.paused && el.currentTime === 0) el.currentTime = Math.min(0.6, el.duration * 0.2);
        it.dirty = true;
      });
      el.addEventListener("seeked", () => { it.dirty = true; });
      it.el = el;
      return it;
    });
    const N = items.length;

    const upload = (it: Item) => {
      const src = it.el ?? it.img;
      if (!src || (it.el && it.el.readyState < 2) || (it.img && !it.img.complete)) return;
      gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); it.ready = 1; } catch { /* still loading */ }
      it.dirty = false;
    };

    // ------------------------------------------------------------ the reel player (Vimeo, driven over postMessage)
    let muted = false;          // the reel plays with sound unless the browser refuses
    let reelT = 0, reelDur = 0; // playhead and length, from the player's timeupdate events
    let lastTick = 0;           // when the playhead last moved
    let wantPlay = false;
    let soundCheck = 0;
    const vcall = (method: string, value?: unknown) =>
      iframe.contentWindow?.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), VIMEO);
    const subscribe = () => { for (const ev of ["ready", "timeupdate", "playProgress", "play", "pause", "ended", "finish"]) vcall("addEventListener", ev); };
    const applySound = () => { vcall("setMuted", muted); vcall("setVolume", muted ? 0 : 1); };
    const reel0 = {
      play: (fromStart = false) => {
        wantPlay = true;
        applySound();
        if (fromStart) { vcall("setCurrentTime", 0); reelT = 0; }
        vcall("play");
        // browsers refuse sound without a click first: if the playhead doesn't move, play muted and offer "Sound on"
        clearTimeout(soundCheck);
        if (!muted) soundCheck = window.setTimeout(() => {
          if (wantPlay && performance.now() - lastTick > 900) { muted = true; setSound(false); applySound(); vcall("play"); }
        }, 1200);
      },
      pause: () => { wantPlay = false; clearTimeout(soundCheck); vcall("pause"); },
    };

    // ------------------------------------------------------------ carousel state
    let current = 0;   // index of the card in front
    let pos = 0;       // continuous carousel position (animates)
    let anim: { from: number; to: number; t0: number } | null = null;
    let glVisible = true;
    let capY = -1;
    let landed = false;   // the reel has shrunk back into the index
    let handedOff = false; // the index has moved on from the reel since it landed

    // a still card holds for STILL_MS, then counts as ended
    let stillTimer = 0;
    const holdStill = (it: Item) => {
      clearTimeout(stillTimer);
      stillTimer = window.setTimeout(() => onEnded(it), STILL_MS);
    };
    const playCurrent = () => {
      if (!glVisible) return;
      const it = items[current];
      if (it.vi < 0) { reel0.play(true); return; }
      if (!it.el) { holdStill(it); return; }
      it.el.currentTime = 0;
      it.el.play().catch(() => {});
    };
    const pauseItem = (it: Item) => {
      if (it.el) it.el.pause();
      else if (it.vi < 0) reel0.pause();
      else clearTimeout(stillTimer);
    };
    const park = (it: Item) => { if (it.el && items.indexOf(it) !== current) it.el.currentTime = Math.min(0.6, it.el.duration * 0.2 || 0); };
    const goTo = (next: number) => {
      setCap((c) => ({ ...c, out: true }));
      const prev = items[current];
      pauseItem(prev);
      const d = (((next - current) % N) + N) % N; // always rotate the short way
      const delta = d > N / 2 ? d - N : d;
      anim = { from: pos, to: pos + delta, t0: performance.now() };
      current = ((next % N) + N) % N;
      layoutReel();
      // park the previous one back on its still frame once it's off-center
      const t = window.setTimeout(() => { timers.delete(t); park(prev); }, ROTATE_MS);
      timers.add(t);
    };
    // jump straight back to the reel (no indexing) when scrolling back up into it, or from "Watch the reel"
    const toReel = (fromStart: boolean) => {
      if (current !== 0 || anim) {
        const prev = items[current];
        pauseItem(prev); anim = null; current = 0; pos = 0; park(prev);
        setCap(capFor(-1));
      }
      layoutReel();
      reel0.play(fromStart);
    };
    const onEnded = (it: Item) => {
      if (it.i !== current || anim) return;
      // the reel loops while it's the feature; once it's in the index, the index moves on
      if (it.vi < 0 && !landed) { reel0.play(true); return; }
      goTo(current + 1);
    };
    items.forEach((it) => it.el?.addEventListener("ended", () => onEnded(it)));

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== VIMEO || e.source !== iframe.contentWindow) return;
      let d: { event?: string; data?: { seconds?: number; duration?: number } };
      try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (d.event === "ready") { subscribe(); applySound(); if (wantPlay) vcall("play"); }
      else if ((d.event === "timeupdate" || d.event === "playProgress") && d.data) {
        const t = d.data.seconds ?? 0;
        if (t !== reelT) lastTick = performance.now();
        reelT = t; reelDur = d.data.duration ?? reelDur;
        frameEl.classList.toggle("playing", t > 0.05);
        // leave just before the end, so Vimeo's end screen never shows
        if (reelDur && t > reelDur - 0.35) { frameEl.classList.remove("playing"); onEnded(items[0]); }
      } else if (d.event === "ended" || d.event === "finish") onEnded(items[0]);
    };
    addEventListener("message", onMessage);
    iframe.addEventListener("load", subscribe);
    subscribe();

    soundRef.current = (on: boolean) => {
      muted = !on; setSound(on);
      applySound();
      if (current === 0 && !anim) reel0.play();
    };
    // "Watch the reel": a click, so sound is allowed. Scroll to where the reel is full screen and play it from the top.
    const onReelSound = () => {
      muted = false; setSound(true);
      const r = pin.getBoundingClientRect(), vh = sticky.clientHeight;
      scrollTo({ top: r.top + scrollY + FULL_AT * (pin.offsetHeight - vh), behavior: "smooth" });
      toReel(true);
    };
    addEventListener(REEL_SOUND_EVENT, onReelSound);

    // ------------------------------------------------------------ the reel's scroll path:
    // card (under the hero) → full screen, playing with sound → back down to a card in the index → the index moves on
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0, stack = 0; // size: 0 card .. 1 full screen; stack: how far the index has appeared around the reel
    const layoutReel = () => {
      const vw = sticky.clientWidth, vh = sticky.clientHeight, a = size;
      const { w: cw, h: ch, cy } = cardFrame(vw, vh);
      // full screen on wide screens; on tall ones, full width so nothing of the reel is cropped
      const fw = vw, fh = vw < vh ? Math.min(vh, vw / reel.aspect) : vh;
      const w = lerp(cw, fw, a), h = lerp(ch, fh, a);
      const show = current === 0 && !anim;
      frameEl.style.cssText =
        `visibility:${show ? "visible" : "hidden"};width:${w}px;height:${h}px;top:${lerp(cy - ch / 2, (vh - fh) / 2, a)}px;` +
        `left:${(vw - w) / 2}px;border-radius:${lerp(ch * CARD_CORNER, 0, a)}px;`;
      // cover-fit the 16:9 player into the frame
      const iw = Math.max(w, h * reel.aspect), ih = iw / reel.aspect;
      iframe.style.cssText = `width:${iw}px;height:${ih}px;left:${(w - iw) / 2}px;top:${(h - ih) / 2}px;`;
      const t = show ? clamp01((a - 0.6) / 0.4) : 0;
      titleEl.style.opacity = String(t);
      titleEl.style.visibility = t > 0 ? "visible" : "hidden";
      canvas.style.opacity = String(stack);
    };
    let introRaf = 0;
    const updateIntro = () => {
      introRaf = 0;
      const vh = sticky.clientHeight;
      const r = pin.getBoundingClientRect();
      // p runs 0..1 while the reel is pinned; before that (r.top > 0) the card is still rising into view
      const p = clamp01(-r.top / Math.max(1, r.height - vh));
      const grow = ease(clamp01(p / GROW_END)), shrink = ease(clamp01((p - SHRINK_START) / (LAND_AT - SHRINK_START)));
      size = reduce ? 0 : grow * (1 - shrink);
      stack = reduce ? 1 : shrink;
      const wasLanded = landed;
      landed = reduce || p >= LAND_AT;
      // the caption labels the reel while it is a card (before it grows, and once it lands); hidden while it fills the screen
      sticky.classList.toggle("intro", !landed && size > 0.12);

      const inView = r.top < vh && r.bottom > 0;
      if (!landed) {
        // back up in the reel: bring it back to the front and keep it playing
        if (current !== 0 || anim) { if (stack < 0.5) toReel(false); }
        else if (inView && !wantPlay) reel0.play();
        if (p < SHRINK_START) handedOff = false;
      } else if (!wasLanded && !handedOff && current === 0) {
        // landed in the index: move on to the first piece of work
        handedOff = true;
        const t = window.setTimeout(() => { timers.delete(t); if (landed && current === 0 && !anim) goTo(1); }, HANDOFF_MS);
        timers.add(t);
      }
      if (!inView && wantPlay && current === 0) reel0.pause();
      layoutReel();
    };
    const onScroll = () => { if (!introRaf) introRaf = requestAnimationFrame(updateIntro); };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);

    const onKey = (e: KeyboardEvent) => {
      if (anim || !glVisible || !landed) return;
      if (e.key === "ArrowRight") goTo(current + 1);
      if (e.key === "ArrowLeft") goTo(current - 1);
    };
    // click the queue (lower half) for the next card, the upper half to go back
    const onClick = (e: MouseEvent) => {
      if (anim || !landed) return;
      const r = canvas.getBoundingClientRect();
      goTo(current + (e.clientY - r.top > r.height * 0.5 ? 1 : -1));
    };
    addEventListener("keydown", onKey);
    canvas.addEventListener("click", onClick);

    // ------------------------------------------------------------ math
    const perspective = (fovy: number, aspect: number, near: number, far: number) => {
      const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
      return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
    };
    const translate = (x: number, y: number, z: number) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

    // where a card sits for a signed slot offset: 0 plays, >0 waits in the stack, <0 has just played
    const layout = (off: number) => {
      if (off >= 0) {
        const n = Math.min(off, 1), q = Math.max(off - 1, 0);
        return {
          y: -(n * PEEK1 + q * PEEKQ), z: -(n * DEPTH1 + q * DEPTHQ), tilt: -n * TILT1,
          scale: 1 - n * 0.04 - q * 0.02, dim: 1 - n * 0.5 - q * 0.08, alpha: 1 - smooth(3.4, 4.4, off),
        };
      }
      const b = -off; // the played card lifts up and forward, out of the way
      return { y: b * CARD_H * 1.05, z: b * 0.3, tilt: b * 0.35, scale: 1, dim: 1 - b * 0.4, alpha: 1 - smooth(0.1, 0.8, b) };
    };

    // ------------------------------------------------------------ render
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!glVisible && !anim) return;

      if (anim) {
        const t = Math.min(1, (now - anim.t0) / ROTATE_MS);
        pos = anim.from + (anim.to - anim.from) * ease(t);
        if (t >= 1) { pos = anim.to; anim = null; playCurrent(); setCap(capFor(items[current].vi)); layoutReel(); }
      }

      // textures: the active video streams every frame, others only when a new still is ready
      for (const it of items) if ((it.i === current && it.el && !it.el.paused) || it.dirty) upload(it);

      // camera framing: the playing card fills a share of the viewport, sitting a little low so the stack shows above
      const aspect = W / H;
      const fov = (32 * Math.PI) / 180;
      const tanH = Math.tan(fov / 2), visH = 2 * tanH;
      // size and place the card from the shared frame (lib/card-frame.ts), which the reel section also uses
      const f = cardFrame(W, H);
      const dist = CARD_H / (visH * (f.h / H));
      const ty = (0.5 - f.cy / H) * 2 * dist * tanH;
      const proj = perspective(fov, aspect, 0.1, 50);
      const view = translate(0, ty, -dist);
      const ndc = (y: number) => (y + ty) / (dist * tanH);
      const topUv = ndc(CARD_H / 2) * 0.5 + 0.5, botUv = ndc(-CARD_H / 2) * 0.5 + 0.5;
      // pin the caption under the reflection, as wide as the card
      const cssH = canvas.clientHeight, cssW = canvas.clientWidth;
      // the caption sits just above the card; the queue rises from below it
      const capTop = Math.round((1 - topUv) * cssH - 12);
      const capW = Math.round((CARD_W / (dist * visH * aspect)) * cssW);
      const capKey = capTop * 10000 + capW;
      if (capKey !== capY) { capY = capKey; capEl.style.top = capTop + "px"; capEl.style.width = capW + "px"; }

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(cardProg.p);
      const u = cardProg.u;
      gl.uniformMatrix4fv(u.uProj, false, proj);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniform2f(u.uSize, CARD_W, CARD_H);
      gl.uniform1f(u.uRadius, CORNER);
      gl.uniform1f(u.uSliver, SLIVER);
      gl.uniform1i(u.uTex, 0);
      gl.bindVertexArray(card.vao);

      // slot offset of each card relative to the playing one, wrapped to [-N/2, N/2); drawn back to front
      const draws = items
        .map((it) => { let off = (((it.i - pos) % N) + N) % N; if (off >= N / 2) off -= N; return { it, off, l: layout(off) }; })
        .filter((d) => d.l.alpha > 0.001)
        .sort((a, b) => a.l.z - b.l.z);

      for (const mirror of [0]) {           // no reflection: the queue occupies the space below
        for (const { it, off, l } of draws) {
          const focus = 1 - smooth(0, 1, Math.abs(off));
          if (mirror && focus < 0.01) continue;           // only the playing card reflects
          const ca = CARD_W / CARD_H, va = it.aspect;     // cover-fit the video into the card
          let sx = 1, sy = 1; if (va > ca) sx = ca / va; else sy = va / ca;
          gl.uniform2f(u.uUvScale, sx, sy);
          gl.uniform2f(u.uUvOffset, (1 - sx) / 2, (1 - sy) / 2);
          gl.uniform3f(u.uPos, 0, l.y, l.z);
          gl.uniform1f(u.uTilt, l.tilt);
          gl.uniform1f(u.uScale, l.scale);
          gl.uniform1f(u.uAlpha, l.alpha * (mirror ? focus : 1));
          gl.uniform1f(u.uDim, Math.max(0.2, l.dim));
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
      gl.uniform1f(postProg.u.uFloorBlur, FLOOR_BLUR_PX * dpr);
      gl.uniform1f(postProg.u.uCardTop, topUv);
      gl.uniform1f(postProg.u.uCardBot, botUv);
      gl.uniform1i(postProg.u.uScene, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.bindVertexArray(quadVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);
    updateIntro();

    // pause while the index is scrolled out of view
    const io = new IntersectionObserver(([e]) => {
      glVisible = e.isIntersecting;
      const it = items[current];
      if (!glVisible) pauseItem(it);
      else if (!anim && it.el && it.el.paused) it.el.play().catch(() => {});
      else if (!anim && !it.el && it.vi >= 0) holdStill(it);
    });
    io.observe(canvas);

    // nothing heavy loads with the page: the card loops and the Vimeo player (its script, and its cookie) wait for the
    // visitor's first scroll, tap or key, or for the index itself to come into view (a #work link). The index sits a
    // screen below the hero, so it's ready well before anyone reaches it; until then the reel shows its poster.
    const WAKE_ON = ["scroll", "pointerdown", "touchstart", "keydown", "wheel"] as const;
    let woken = false;
    const wakeUp = () => {
      if (woken) return;
      woken = true;
      wake.disconnect();
      WAKE_ON.forEach((ev) => removeEventListener(ev, wakeUp));
      iframe.src = reelSrc;
      for (const it of items) if (it.el && !it.el.getAttribute("src")) it.el.src = it.src;
    };
    const wake = new IntersectionObserver(([e]) => { if (e.isIntersecting) wakeUp(); });
    wake.observe(pin);
    WAKE_ON.forEach((ev) => addEventListener(ev, wakeUp, { passive: true, once: true }));

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(introRaf);
      io.disconnect();
      wake.disconnect();
      WAKE_ON.forEach((ev) => removeEventListener(ev, wakeUp));
      timers.forEach(clearTimeout);
      clearTimeout(stillTimer);
      removeEventListener("resize", resize);
      removeEventListener("resize", onScroll);
      removeEventListener("scroll", onScroll);
      removeEventListener("keydown", onKey);
      removeEventListener("message", onMessage);
      removeEventListener(REEL_SOUND_EVENT, onReelSound);
      canvas.removeEventListener("click", onClick);
      for (const it of items) {
        if (it.el) { it.el.pause(); it.el.removeAttribute("src"); it.el.load(); }
        gl.deleteTexture(it.tex);
      }
      if (fboTex) gl.deleteTexture(fboTex);
      if (fbo) gl.deleteFramebuffer(fbo);
      buffers.forEach((b) => gl.deleteBuffer(b));
      vaos.forEach((v) => gl.deleteVertexArray(v));
      shaders.forEach((s) => gl.deleteShader(s));
      gl.deleteProgram(cardProg.p); gl.deleteProgram(postProg.p);
    };
    // the work list and reel come from the server and never change while the page is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSound = () => soundRef.current(!sound);

  return (
    <div className="work-pin" ref={pinRef}>
      <div className="work-sticky intro" ref={stickyRef}>
        <canvas className="gl" ref={canvasRef} aria-label="Work index: click the stack or use the arrow keys to browse" />
        {/* the reel: full screen at first, then laid exactly over the front card */}
        <div className="reel-frame" ref={frameRef}>
          <iframe ref={iframeRef} title={reel.title} allow="autoplay; fullscreen; picture-in-picture" tabIndex={-1} />
          {/* covers Vimeo's own UI before it plays and at the end, so the reel reads as one seamless video */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="reel-poster" src={reel.poster} alt="" />
        </div>
        {/* full screen the reel speaks for itself: just the sound control */}
        <div className="reel-title" ref={titleRef}>
          <SoundButton on={sound} onToggle={toggleSound} />
        </div>
        {noGL && <p className="car-cap" style={{ top: "50%" }}>WebGL2 isn&rsquo;t available in this browser.</p>}
        <div ref={capRef} className={`car-cap${cap.reel ? " car-cap--reel" : ""}${cap.out ? " out" : ""}`} aria-live="polite" hidden={noGL}>
          <span className="car-cap-meta">
            <span className="car-cap-n">{cap.n}</span><span className="car-cap-k">{cap.k}</span>{cap.r && <span className="car-cap-r">{cap.r}</span>}
            {cap.href && <Link className="car-cap-link" href={cap.href} tabIndex={cap.out ? -1 : 0} aria-label={cap.reel ? `About the reel: ${cap.k}` : `View project: ${cap.c}, ${cap.p}`}>{cap.reel ? "About the reel" : "View project"} <span aria-hidden="true">→</span></Link>}
          </span>
          <span className="car-cap-name">
            <b className="car-cap-c">{cap.c}</b>
            {cap.reel ? <SoundButton on={sound} onToggle={toggleSound} /> : <span className="car-cap-p">{cap.p}</span>}
          </span>
        </div>
      </div>
    </div>
  );
}
