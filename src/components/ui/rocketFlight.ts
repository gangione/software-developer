// Coordinates are in CSS pixels. The canvas only covers the right edge of the page.
export function createRocketFlight(
  canvas: HTMLCanvasElement,
  button: DOMRect,
  duration: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const bounds = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(bounds.width * dpr);
  canvas.height = Math.round(bounds.height * dpr);
  ctx.scale(dpr, dpr);

  const x0 = button.left + button.width / 2 - bounds.left;
  const y0 = button.top + button.height / 2 - bounds.top;
  const rise = y0 + 100;
  const drift = Math.min(65, rise * 0.068);
  function trajectory(ms: number) {
    const time = Math.max(0, (ms - 85) / (duration * 0.89 - 85));
    const height = time * time;
    return {
      x: x0 - drift * height * height,
      y: y0 - rise * height,
      pitch: -Math.atan((2 * drift * height) / rise),
      scale: (0.65 + 0.35 * Math.min(1, ms / 100)) * (1 - height * 0.3),
    };
  }

  const metal = ctx.createLinearGradient(-7, 0, 7, 0);
  metal.addColorStop(0, "#7899bf");
  metal.addColorStop(0.25, "#fff");
  metal.addColorStop(0.53, "#dbe6f4");
  metal.addColorStop(0.86, "#5c708f");
  metal.addColorStop(1, "#b4d5f6");
  const hull = new Path2D(
    "M0 -29 Q-7 -21 -7 -8 V8 L-5 18 H5 L7 8 V-8 Q7 -21 0 -29Z"
  );
  const fins = new Path2D("M-6 3 L-13 14 V21 L-4 16 M6 3 L13 14 V21 L4 16");
  const cockpit = new Path2D("M-5 -11 Q0 -14 5 -11 L4 -7 Q0 -9 -4 -7Z");
  const engine = new Path2D("M-3 18 H3 L5 22 H-5Z");
  const flame = new Path2D("M-4 0 Q-9 16 0 53 Q9 16 4 0Z");
  const heat = ctx.createLinearGradient(0, 0, 0, 53);
  heat.addColorStop(0, "#f5ffff");
  heat.addColorStop(0.14, "#b4ebff");
  heat.addColorStop(0.4, "#438fffed");
  heat.addColorStop(0.7, "#ffc18588");
  heat.addColorStop(1, "#ff773300");

  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  haze.addColorStop(0, "#e7f2ff");
  haze.addColorStop(0.36, "#98bff3a3");
  haze.addColorStop(1, "#81acff00");

  // Sample the same emission times at any frame rate, including after a slow frame.
  const exhaust = Array.from(
    { length: Math.ceil(duration / 9) },
    (_, index) => {
      const born = index * 9;
      const { x, y, scale } = trajectory(born);
      const nearGround = born < 180;
      return {
        born,
        x,
        y: y + 22 * scale,
        spread: (Math.random() - 0.5) * (nearGround ? 120 : 32),
        fall: nearGround ? 18 : 55 + Math.random() * 55,
        radius: 10 + Math.random() * (nearGround ? 26 : 14),
        lifetime: 220 + Math.random() * 170,
      };
    }
  );

  return (ms: number) => {
    ctx.clearRect(0, 0, bounds.width, bounds.height);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = haze;
    const fade = Math.min(1, (duration - ms) / 120);
    for (const p of exhaust) {
      if (p.born > ms) break;
      const age = (ms - p.born) / p.lifetime;
      if (age >= 1) continue;
      const size = 4 + p.radius * Math.sqrt(age);
      ctx.save();
      ctx.translate(p.x + p.spread * age, p.y + p.fall * age);
      ctx.scale(size, size * 1.45);
      ctx.globalAlpha = 0.22 * (1 - age) ** 2 * fade;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }

    const { x, y, pitch, scale } = trajectory(ms);
    ctx.translate(x, y);
    ctx.rotate(pitch);
    ctx.scale(scale, scale);
    ctx.save();
    ctx.translate(0, 22);
    const thrust = Math.min(1, ms / 115) * (1 + 0.07 * Math.sin(ms / 16));
    ctx.save();
    ctx.scale(22, 36 * thrust);
    ctx.globalAlpha = 0.78 * thrust;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.scale(1, thrust);
    ctx.fillStyle = heat;
    ctx.fill(flame);
    ctx.scale(0.59, 0.58);
    ctx.fill(flame);
    ctx.restore();

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#273a55";
    ctx.strokeStyle = "#a9c9ee";
    ctx.lineWidth = 0.85;
    ctx.fill(fins);
    ctx.stroke(fins);
    ctx.fill(engine);
    ctx.stroke(engine);
    ctx.fillStyle = metal;
    ctx.fill(hull);
    ctx.fillStyle = "#16243b";
    ctx.fill(cockpit);
    ctx.fillRect(-6.7, 9, 13.4, 2);
    ctx.fillStyle = "#9bd7ff";
    ctx.fillRect(-3.8, -11.5, 3, 1);
    ctx.fillRect(-4.8, 21, 9.6, 1.2);
    ctx.restore();
  };
}
