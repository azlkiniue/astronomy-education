/* PROTOTYPE. The shared drawings the pilot needs, rough. In the real framework each is a file of its own, so a page loads only its own. */
"use strict";
(() => {
  const TAU = Math.PI * 2, C = Next.colour, disc = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const night = (ctx, x, y, r, light, c) => { const away = light + Math.PI; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, away - Math.PI / 2, away + Math.PI / 2); ctx.fill(); };
  const rim = (ctx, x, y, r, c, u) => { ctx.strokeStyle = c; ctx.lineWidth = u; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };
  const photos = {}, photo = src => { if (!photos[src]) { const i = photos[src] = new Image(); i.onload = () => Next._.redraw && Next._.redraw(); i.src = src; } return photos[src]; };
  Object.assign(Next.draw, {
    sun({ ctx }, x, y, r) { const g = ctx.createRadialGradient(x, y, r * .85, x, y, r * 2.3); g.addColorStop(0, "rgba(255,219,92,.45)"); g.addColorStop(1, "rgba(255,219,92,0)"); disc(ctx, x, y, r * 2.3, g); disc(ctx, x, y, r, C.result); },
    earth({ ctx, u }, x, y, r, { light, spin = 0 }) {
      disc(ctx, x, y, r, "#3f86d0"); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const c = Math.cos(spin), s = Math.sin(spin);
      ctx.beginPath(); EARTH.landPath(ctx, (a, b, z) => ({ x: x + r * (a * c - b * s), y: y - r * (a * s + b * c), z }), r, x, y); ctx.fillStyle = "#a4dc96"; ctx.fill("evenodd");
      night(ctx, x, y, r + 1, light, "rgba(6,10,26,.74)"); ctx.restore(); rim(ctx, x, y, r, "rgba(170,200,240,.75)", u);
    },
    moon({ ctx, u }, x, y, r, { light }) { disc(ctx, x, y, r, "#e3e7f0"); night(ctx, x, y, r, light, "#39425c"); rim(ctx, x, y, r, "rgba(200,208,228,.9)", u); },
    lit({ ctx }, x, y, r, { angle, photo: src, dark = .74, fill = .434, cx = .496, cy = .5 }) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); disc(ctx, x, y, r, "#e3e7f0");
      if (src) { const im = photo(src); if (im.complete && im.naturalWidth) { const W = r / fill; ctx.imageSmoothingQuality = "high"; const H = W * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x - cx * W, y - cy * H, W, H); } }
      const a = Next._.mod(-angle, TAU), sg = a < Math.PI ? -1 : 1, q = r * Math.cos(a); ctx.fillStyle = `rgba(4,7,16,${dark})`; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, sg < 0); ctx.ellipse(x, y, Math.abs(q), r, 0, Math.PI / 2, -Math.PI / 2, sg * q > 0); ctx.fill(); ctx.restore();
    },
    eye({ ctx, u }, x, y) { disc(ctx, x, y, 14 * u, C.you); ctx.save(); ctx.translate(x, y); ctx.scale(.75 * u, .75 * u); ctx.strokeStyle = ctx.fillStyle = C.page; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-9.5, 0); ctx.quadraticCurveTo(0, -11.500, 9.5, 0); ctx.quadraticCurveTo(0, 11.500, -9.5, 0); ctx.stroke(); disc(ctx, 0, 0, 3.2, C.page); ctx.restore(); },
    gaze({ ctx, u }, x1, y1, x2, y2, gap, from = 0) {
      const d = Math.hypot(x2 - x1, y2 - y1), vx = (x2 - x1) / d, vy = (y2 - y1) / d, a1 = d - gap, hd = Math.min(9 * u, (a1 - from) * .5); if (a1 <= from + 4 * u) return;
      for (const [c, w] of [[C.page, 5.5], [C.you, 2.5]]) {
        ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w * u; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x1 + vx * from, y1 + vy * from); ctx.lineTo(x1 + vx * (a1 - hd), y1 + vy * (a1 - hd)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1 + vx * a1, y1 + vy * a1); for (const q of [1, -1]) ctx.lineTo(x1 + vx * (a1 - hd) - q * vy * hd * .5, y1 + vy * (a1 - hd) + q * vx * hd * .5); ctx.closePath(); ctx.fill(); if (w > 3) ctx.stroke(); if (!from) disc(ctx, x1, y1, w * 1.15 * u, c);
      }
    }
  });
})();
