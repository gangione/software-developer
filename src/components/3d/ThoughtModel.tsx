"use client";

import { useEffect, useRef } from "react";

type Model = "systems" | "ddd" | "ai" | "buildLearn";
type Vertex = [number, number, number];

const tau = Math.PI * 2;
const { sin, cos } = Math;

// Sample the surfaces once. Only the camera changes between frames.
function contours(model: Model) {
  const rows = 54;
  return Array.from({ length: rows }, (_, index) => {
    const v = index / rows;
    const a = tau * v;
    return Array.from({ length: 125 }, (_, j): Vertex => {
      const u = j / 124;
      const b = tau * u;
      if (model === "ddd") {
        // Three curved sheets
        const x = (u - 0.5) * 2.55,
          z = (((v * 3) % 1) - 0.5) * 1.85;
        return [x, Math.floor(v * 3) * 0.59 - 0.59 + sin(x * 2 + z) * 0.19, z];
      }
      if (model === "ai") {
        const r = 1.11 + 0.12 * sin(b * 4 + a * 3);
        return [r * cos(a) * cos(b), r * sin(b), r * sin(a) * cos(b)];
      }
      if (model === "buildLearn") {
        const r = 0.32 + v * 0.86;
        const angle = b * 1.85 + a * 0.17;
        return [r * cos(angle), (u - 0.5) * 1.58, r * sin(angle)];
      }
      // A trefoil tube woven from closed curves.
      const radius = 0.85 + 0.34 * cos(3 * b) + 0.21 * cos(a + 3 * b);
      return [
        radius * cos(2 * b),
        radius * sin(2 * b),
        0.44 * sin(3 * b) + 0.21 * sin(a + 3 * b),
      ];
    });
  });
}

export default function ThoughtModel({ model }: { model: Model }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const curves = contours(model);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pitch = model === "systems" ? 0.34 : -0.37;
    let angle = model === "systems" ? -0.15 : 0.62;
    let frame = 0,
      last = 0;
    let visible = false;

    const draw = () => {
      const width = canvas.width,
        height = canvas.height;
      const unit = Math.min(width * 0.283, height * 0.315);
      const c = cos(angle),
        s = sin(angle),
        tilt = cos(pitch),
        lift = sin(pitch);
      ctx.clearRect(0, 0, width, height);
      const gradient = ctx.createLinearGradient(
        width * 0.18,
        height * 0.19,
        width * 0.85,
        height * 0.84
      );
      gradient.addColorStop(0, "#4486f5");
      gradient.addColorStop(0.45, "#c3ebff");
      gradient.addColorStop(1, "#4071e9");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = Math.max(0.8, width / 690);
      ctx.fillStyle = "#e3f5ff";
      curves.forEach((curve, i) => {
        ctx.globalAlpha = 0.32 + 0.26 * (0.5 + 0.5 * cos(i * 0.55));
        ctx.beginPath();
        curve.forEach(([x, y, z], j) => {
          const side = x * c - z * s,
            depth = x * s + z * c;
          const k = (unit * 7) / (7 + depth * tilt - y * lift);
          const px = width / 2 + side * k;
          const py = height / 2 + (y * tilt + depth * lift) * k;
          ctx.lineTo(px, py);
          if (i % 5 === 0 && (j + i * 7) % 47 === 0) {
            const size = width / 190;
            ctx.fillRect(px - size / 2, py - size / 2, size, size);
          }
        });
        ctx.stroke();
      });
    };
    function tick(now: number) {
      if (now - last >= 1000 / 24) {
        angle += Math.min(80, now - last) * 0.00012;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    const refresh = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches && !document.hidden)
        frame = requestAnimationFrame(tick);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw();
    });
    resize.observe(canvas);
    visibility.observe(canvas);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [model]);

  return <canvas className="thought-model" key={model} ref={ref} aria-hidden />;
}
