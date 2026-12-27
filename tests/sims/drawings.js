/* Stand-ins for the shared drawings, for the test sims only. The finished ones go in assets/js/next/drawings/, one file
   each, and the first sim that needs one makes it (V28 in docs/next-gen/orbit-views.md). */
"use strict";
(() => {
  const TAU = Math.PI * 2, { colour, photo } = /** @type {any} */ (Next)._, { EARTH } = /** @type {any} */ (globalThis);
  /** @typedef {CanvasRenderingContext2D} Ctx */
  /** @type {(ctx: Ctx, x: number, y: number, r: number, c: string | CanvasGradient) => void} */
  const disc = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  /** The half that faces away from the light. @type {(ctx: Ctx, x: number, y: number, r: number, light: number, c: string) => void} */
  const night = (ctx, x, y, r, light, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, light + Math.PI / 2, light + Math.PI * 1.5); ctx.fill(); };
  /** @type {(ctx: Ctx, x: number, y: number, r: number, c: string, w: number) => void} */
  const rim = (ctx, x, y, r, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };

  /* The Moon's surface. `x` and `r` say where the disc is in the picture, as parts of its width: both have a black edge. */
  /** The photograph from Earth. */
  const near = () => { const image = photo("assets/img/sims/lunar-phases-moon.jpg"); return image && { image, x: 0.496, r: 0.434 }; };
  /** The Moon from anywhere else: 59 pictures, each turned a little further west. The first has 90° east in the middle, so the
   *  face Earth sees is a quarter of the way. Until the right one has loaded, the nearest one stands in. @type {(west: number) => any} */
  const turned = west => {
    const n = Next.mod(west / TAU + 0.25, 1) * 59, off = (/** @type {number} */ i) => Math.abs(Next.mod(i - n + 29.5, 59) - 29.5);
    let best = null, far = 59;
    for (let i = 0; i < 59; i++) { const image = photo(`assets/img/sims/moon-seq/${String(i).padStart(2, "0")}.jpg`); if (image && off(i) < far) { best = image; far = off(i); } }
    return best && { image: best, x: 0.5, r: 0.462 };
  };

  /** @type {typeof Next.draw} */
  const drawings = {
    sun({ ctx }, x, y, r) {
      const glow = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 2.3);
      glow.addColorStop(0, "rgba(255,219,92,.45)"); glow.addColorStop(1, "rgba(255,219,92,0)");
      disc(ctx, x, y, r * 2.3, glow);
      disc(ctx, x, y, r, colour.result);
    },
    earth({ ctx, u }, x, y, r, { light, spin = 0 }) {
      const c = Math.cos(spin), s = Math.sin(spin);
      disc(ctx, x, y, r, "#3f86d0");
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      ctx.beginPath();
      EARTH.landPath(ctx, (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ z) => ({ x: x + r * (a * c - b * s), y: y - r * (a * s + b * c), z }), r, x, y);
      ctx.fillStyle = "#a4dc96"; ctx.fill("evenodd");
      night(ctx, x, y, r + 1, light, "rgba(6,10,26,.74)");
      ctx.restore();
      rim(ctx, x, y, r, "rgba(170,200,240,.75)", u);
    },
    moon({ ctx, u }, x, y, r, { light }) {
      disc(ctx, x, y, r, "#e3e7f0");
      night(ctx, x, y, r, light, "#39425c");
      rim(ctx, x, y, r, "rgba(200,208,228,.9)", u);
    },
    lit({ ctx }, x, y, r, { angle, moon, dark = 0.74 }) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      disc(ctx, x, y, r, "#e3e7f0");
      const face = moon === undefined ? null : moon === "near" ? near() : turned(moon);
      if (face) {
        const w = r / face.r, h = w * face.image.naturalHeight / face.image.naturalWidth;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(face.image, x - face.x * w, y - 0.5 * h, w, h);
      }
      const a = Next.mod(-angle, TAU), side = a < Math.PI ? -1 : 1, q = r * Math.cos(a);
      ctx.fillStyle = `rgba(4,7,16,${dark})`;
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, side < 0);
      ctx.ellipse(x, y, Math.abs(q), r, 0, Math.PI / 2, -Math.PI / 2, side * q > 0);
      ctx.fill();
      ctx.restore();
    },
    eye({ ctx, u }, x, y) {
      disc(ctx, x, y, 14 * u, colour.you);
      ctx.save();
      ctx.translate(x, y); ctx.scale(0.75 * u, 0.75 * u);
      ctx.strokeStyle = colour.page; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-9.5, 0); ctx.quadraticCurveTo(0, -11.5, 9.5, 0); ctx.quadraticCurveTo(0, 11.5, -9.5, 0); ctx.stroke();
      disc(ctx, 0, 0, 3.2, colour.page);
      ctx.restore();
    },
    gaze({ ctx, u }, x1, y1, x2, y2, gap, from = 0) {
      const far = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / far, dy = (y2 - y1) / far, tip = far - gap, head = Math.min(9 * u, (tip - from) / 2);
      if (tip <= from + 4 * u) return;
      const at = (/** @type {number} */ along, across = 0) => /** @type {const} */ ([x1 + dx * along - dy * across, y1 + dy * along + dx * across]);
      ctx.lineCap = ctx.lineJoin = "round";
      for (const [c, w] of /** @type {[string, number][]} */ ([[colour.page, 5.5], [colour.you, 2.5]])) {
        ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w * u;
        ctx.beginPath(); ctx.moveTo(...at(from)); ctx.lineTo(...at(tip - head)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(...at(tip)); ctx.lineTo(...at(tip - head, head / 2)); ctx.lineTo(...at(tip - head, -head / 2)); ctx.closePath(); ctx.fill();
        if (w > 3) ctx.stroke();
        if (!from) disc(ctx, x1, y1, w * 1.15 * u, c);
      }
    }
  };
  Object.assign(Next.draw, drawings);
})();
