// Adapted from Glyph Background by Elliot Sutton (animate-ui.com), see ./LICENSE.
// Uses requestAnimationFrame instead of motion, and listens on window because it sits behind the page.
import { useEffect, useRef } from "react";
import {
  ACTIVITY_DECAY, DRIFT, MAX_WAVES, TRAIL, TRAIL_LIFE, WAVE_GAP, WAVE_LIFE, WAVE_SLOWDOWN, WAVE_SPEED,
  createRenderer, drawAtlas, toRgb,
} from "./renderer";

const FONT_SIZE = 11;

export default function GlyphBackground({ glowColor = "#7cc0ff", shapeColor = "#3b9eff" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    const renderer = gl && createRenderer(gl);
    if (!renderer) return; // no WebGL: the plain page colour stays

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const color = toRgb(glowColor);
    const accent = toRgb(shapeColor);
    const waves = new Float32Array(MAX_WAVES * 8);
    const trail = new Float32Array(TRAIL * 4);
    let dpr = 1;
    let cell = [7, 14];
    let time = 0;
    let last = 0;
    let request = 0;
    let ripples = [];
    let points = [];
    let energy = { value: 0, at: 0 };
    const decayed = () => energy.value * Math.exp(-Math.max(0, time - energy.at) / ACTIVITY_DECAY);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      const font = `${FONT_SIZE * dpr}px Menlo, ui-monospace, Consolas, monospace`;
      const measure = document.createElement("canvas").getContext("2d");
      measure.font = font;
      cell = [Math.round(measure.measureText("0").width), Math.round(FONT_SIZE * 1.25 * dpr)];
      renderer.atlas(drawAtlas(cell[0], cell[1], font));
    };

    const draw = () => {
      waves.fill(0);
      ripples = ripples.filter((w) => (time - w.start) / 1000 < WAVE_LIFE);
      ripples.forEach((w, i) => {
        const age = (time - w.start) / 1000;
        if (age <= 0) return;
        const fade = Math.min(1, age / 0.05) * Math.exp(-Math.max(0, age - 0.4) / 1.3) * Math.min(1, (WAVE_LIFE - age) / 0.5);
        waves.set([
          w.x, w.y, (WAVE_SPEED * age) / (1 + WAVE_SLOWDOWN * age), fade * w.strength,
          w.kind, 0.12 + 0.5 * Math.min(1, age / 2.2), w.phase, age * 3,
        ], i * 8);
      });
      trail.fill(0);
      points.forEach((p, i) => {
        const age = (time - p.t) / TRAIL_LIFE;
        if (age >= 0 && age < 1) trail.set([p.x, p.y, 40 + 25 * age, 0.3 * (1 - age) ** 2], i * 4);
      });
      const seconds = time / 1000;
      renderer.draw({
        width: canvas.width, height: canvas.height, dpr, cell, time: seconds,
        activity: decayed(), drift: [DRIFT[0] * seconds, DRIFT[1] * seconds],
        color, accent, waves, trail,
      });
    };

    const tick = (now) => {
      time += last ? Math.min(now - last, 64) : 0;
      last = now;
      draw();
      request = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(request);
      last = 0;
      if (!reduce.matches) request = requestAnimationFrame(tick);
      else draw();
    };

    const onMove = ({ clientX: x, clientY: y }) => {
      if (reduce.matches) return;
      const previous = points[points.length - 1];
      const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
      energy = { value: Math.min(1, decayed() + distance / 600), at: time };
      if (previous && distance < 18) return;
      points = [...points.filter((p) => time - p.t < TRAIL_LIFE).slice(1 - TRAIL), { x, y, t: time }];
    };

    const onDown = ({ clientX: x, clientY: y, target }) => {
      // No ripple while the user is operating a control.
      if (reduce.matches || target.closest?.("a, button, input, textarea, select, label")) return;
      const wave = { x, y, kind: 1 + Math.floor(Math.random() * 2), phase: Math.random() * Math.PI * 2 };
      ripples = [...ripples, { ...wave, start: time, strength: 1 }, { ...wave, start: time + WAVE_GAP * 1000, strength: 0.55 }].slice(-MAX_WAVES);
    };

    const onResize = () => {
      resize();
      draw();
    };

    resize();
    start();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      reduce.removeEventListener("change", start);
    };
  }, [glowColor, shapeColor]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
