/* Shared drawing: Two halves, the Why view of the sims with a phase (V20 to V23 in docs/next-gen/orbit-views.md). The body,
   enlarged and seen from above. The Sun lights one half, a pink edge marks the half that faces the learner, and the half that
   is turned away is faded. So the only bright part is the one the learner sees. It needs eye.js. */
"use strict";
Next.draw.halves = (pic, { light, eye, you, sunlight }) => {
  const { ctx, w, h, u, colour } = pic, x = w / 2, y = h / 2, R = Math.min(h / 2 - 54 * u, w * 0.2);
  /** @type {(d: number, r: number) => void} */
  const half = (d, r) => { ctx.beginPath(); ctx.arc(x, y, r, d - Math.PI / 2, d + Math.PI / 2); };
  ctx.lineCap = ctx.lineJoin = "round";

  ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fillStyle = "#39425c"; ctx.fill();
  half(light, R); ctx.fillStyle = "#e3e7f0"; ctx.fill();
  half(eye + Math.PI, R + 1); ctx.fillStyle = "rgba(14,21,45,.74)"; ctx.fill();

  ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.strokeStyle = colour.line; ctx.lineWidth = u; ctx.stroke();

  half(eye, R + 7 * u); ctx.strokeStyle = colour.you; ctx.lineWidth = 5 * u; ctx.stroke();
  const ex = Math.cos(eye), ey = Math.sin(eye);
  ctx.lineWidth = 1.5 * u; ctx.setLineDash([5 * u, 5 * u]);
  ctx.beginPath(); ctx.moveTo(x - R * ey, y + R * ex); ctx.lineTo(x + R * ey, y - R * ex); ctx.stroke(); ctx.setLineDash([]);

  // The eye, and behind it "You". Then two arrows of sunlight on their way to the body. One that would run into the eye fades
  const out = R + 24 * u, word = (/** @type {string} */ text, /** @type {number} */ dx, /** @type {number} */ dy) => (Math.abs(dx) * text.length * 3.9 + Math.abs(dy) * 8) * u;
  const far = out + 14 * u + word(you, ex, ey), sx = Math.cos(light), sy = Math.sin(light), start = R + 46 * u, long = 28 * u, head = 9 * u;
  Next.draw.eye(pic, x + ex * out, y + ey * out, true);
  pic.label(you, x + ex * far, y + ey * far, { colour: "you" });
  ctx.strokeStyle = ctx.fillStyle = colour.result; ctx.lineWidth = 2.5 * u;
  for (const side of [-0.45 * R, 0.45 * R]) {
    /** @type {(along: number, across?: number) => [number, number]} */
    const at = (along, across = 0) => [x + sx * along - sy * (side + across), y + sy * along + sx * (side + across)];
    const [mx, my] = at(start - long / 2), near = Math.min(...[out, far].map(d => Math.hypot((x + ex * d - mx) / 1.4, y + ey * d - my)));
    ctx.globalAlpha = Math.max(0, Math.min(1, (near / u - 17) / 7));
    ctx.beginPath(); ctx.moveTo(...at(start)); ctx.lineTo(...at(start - long + head)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...at(start - long)); ctx.lineTo(...at(start - long + head, head / 2)); ctx.lineTo(...at(start - long + head, -head / 2)); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // "Sunlight" stands beside the arrows, on the side away from the eye, and glides over when that changes
  const side = pic.ease("sunlight", ex * -sy + ey * sx > 0 ? -1 : 1) * (0.45 * R + 10 * u + word(sunlight, sy, sx)), along = Math.max(start - long / 2, 0.9 * R + 6 * u + word(sunlight, sx, 0));
  // In a narrow picture there may be no room for it there. Then it goes above or below the body, clear of the eye, "You" and the arrows
  const wide = word(sunlight, 1, 0), high = 10 * u, px = sx * along - sy * side, py = sy * along + sx * side, lx = Math.max(wide - x, Math.min(w - wide - x, px)), ly = Math.max(high - y, Math.min(h - high - y, py));
  const beside = Math.max(0, Math.abs(lx) - wide), clear = R + 11 * u, away = (ly > 0 ? 1 : -1) * (high + Math.sqrt(Math.max(0, clear ** 2 - beside ** 2))), arrow = start - long / 2;
  const others = [[ex * out, ey * out, 14 * u, 8 * u], [ex * far, ey * far, word(you, 1, 0), high], ...[-0.45 * R, 0.45 * R].map(d => [sx * arrow - sy * d, sy * arrow + sx * d, (Math.abs(sx) * long + head) / 2, (Math.abs(sy) * long + head) / 2])];
  /** How much is under it there: the body counts for more than all the others. @type {(dy: number) => number} */
  const covers = dy => others.filter(([ox, oy, ow, oh]) => Math.abs(ox - lx) < wide + ow && Math.abs(oy - dy) < high + oh).length + (Math.hypot(beside, Math.max(0, Math.abs(dy) - high)) < clear - u ? 9 : 0);
  const best = lx === px && ly === py ? ly : [ly, away, -away].reduce((a, b) => covers(b) < covers(a) ? b : a);
  pic.label(sunlight, x + lx, y + ly + pic.ease("sunlight clear", best - ly), { colour: "result" });
};
