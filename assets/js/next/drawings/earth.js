/* Shared drawing: Earth from above its north pole, with its day and its night side. It needs the coastlines in
   assets/js/sims/_earth.js. */
"use strict";
Next.draw.earth = ({ ctx, u }, x, y, r, { light, spin = 0 }) => {
  const c = Math.cos(spin), s = Math.sin(spin);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = "#3f86d0"; ctx.fill(); ctx.clip();
  ctx.beginPath();
  EARTH.landPath(ctx, (a, b, z) => ({ x: x + r * (a * c - b * s), y: y - r * (a * s + b * c), z }), r, x, y);
  ctx.fillStyle = "#a4dc96"; ctx.fill("evenodd");
  ctx.beginPath(); ctx.arc(x, y, r + 1, light + Math.PI / 2, light + Math.PI * 1.5);
  ctx.fillStyle = "rgba(6,10,26,.74)"; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.strokeStyle = "rgba(170,200,240,.75)"; ctx.lineWidth = u; ctx.stroke();
};
