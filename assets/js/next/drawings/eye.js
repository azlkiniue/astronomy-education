/* Shared drawings: the learner's eye, and the pink arrow from whoever looks to what they look at. */
"use strict";
Next.draw.eye = ({ ctx, u, colour }, x, y, plain = false) => {
  ctx.save();
  ctx.translate(x, y); ctx.scale(u, u);
  // a badge, with a dark edge that keeps it clear of the lines behind it. The plain one is only the eye itself
  if (!plain) for (const [c, r] of /** @type {const} */ ([[colour.page, 16], [colour.you, 14]])) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = ctx.fillStyle = plain ? colour.you : colour.page; ctx.lineWidth = 1.8; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.bezierCurveTo(-5.6, -6.2, 5.6, -6.2, 9, 0); ctx.bezierCurveTo(5.6, 6.2, -5.6, 6.2, -9, 0); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, 7); ctx.fill();
  ctx.restore();
};
Next.draw.gaze = ({ ctx, u, colour }, x1, y1, x2, y2, gap, from = 0) => {
  const far = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / far, dy = (y2 - y1) / far, tip = far - gap, head = Math.min(9 * u, (tip - from) / 2);
  if (!(tip > from + 4 * u)) return;                                       // too close to draw, or in the same place
  /** @type {(along: number, across?: number) => [number, number]} */
  const at = (along, across = 0) => [x1 + dx * along - dy * across, y1 + dy * along + dx * across];
  ctx.lineCap = ctx.lineJoin = "round";
  // first a wider one in the page's colour, which keeps it clear of the lines behind it
  for (const [c, w] of /** @type {const} */ ([[colour.page, 5.5], [colour.you, 2.5]])) {
    ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w * u;
    ctx.beginPath(); ctx.moveTo(...at(from)); ctx.lineTo(...at(tip - head)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...at(tip)); ctx.lineTo(...at(tip - head, head / 2)); ctx.lineTo(...at(tip - head, -head / 2)); ctx.closePath(); ctx.fill();
    if (w > 3) ctx.stroke();
    if (!from) { ctx.beginPath(); ctx.arc(x1, y1, w * 1.15 * u, 0, 7); ctx.fill(); }
  }
};
