/* Shared drawing: the Moon from above, half of it lit. How it looks from Earth or from anywhere else is in lit.js. */
"use strict";
Next.draw.moon = ({ ctx, u }, x, y, r, { light }) => {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = "#e3e7f0"; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, light + Math.PI / 2, light + Math.PI * 1.5); ctx.fillStyle = "#39425c"; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.strokeStyle = "rgba(200,208,228,.9)"; ctx.lineWidth = u; ctx.stroke();
};
