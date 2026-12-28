/* Shared drawing: the Sun, a yellow disc with a soft glow. */
"use strict";
Next.draw.sun = ({ ctx, colour }, x, y, r) => {
  const glow = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 2.3), face = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, "rgba(255,219,92,.42)"); glow.addColorStop(0.35, "rgba(255,210,92,.15)"); glow.addColorStop(1, "rgba(255,205,92,0)");
  face.addColorStop(0, "#fff0b0"); face.addColorStop(0.6, colour.result); face.addColorStop(1, "#ffc93c");
  for (const [c, size] of /** @type {const} */ ([[glow, r * 2.3], [face, r]])) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, size, 0, 7); ctx.fill(); }
};
