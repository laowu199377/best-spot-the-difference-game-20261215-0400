// Vector painting: backdrops for the sixteen locales (hung in four wings,
// 64 paintings) and 43 prop kinds drawn from primitives — the original cast
// plus nine wing guests (anchor, camera, guitar, snowman, pumpkin, crown,
// gem, rocket, candle) that join from Wing II on. No images, no fonts beyond
// the system stack — everything is canvas.
import { SCENE_W, SCENE_H } from './scenes.js';

const INK = 'rgba(38,26,18,0.85)';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, color, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

// ---- props: each drawn centred on (0,0) in a ~64px box, facing right ----
const PROPS = {
  boat(ctx, p) {
    poly(ctx, [[-28, 8], [28, 8], [18, 24], [-18, 24]], p.color);
    line(ctx, 0, 8, 0, -28, INK, 3);
    poly(ctx, [[2, -28], [2, 4], [24, 4]], p.color2);
    poly(ctx, [[-2, -22], [-2, 4], [-18, 4]], '#f4f1de');
    circle(ctx, 0, -30, 4, p.color);
  },
  lamp(ctx, p) {
    line(ctx, 0, 28, 0, -6, INK, 4);
    poly(ctx, [[-13, -6], [13, -6], [8, -26], [-8, -26]], p.color);
    circle(ctx, 0, -15, 6, '#ffe9a8');
    line(ctx, -12, 28, 12, 28, INK, 4);
  },
  crate(ctx, p) {
    rr(ctx, -24, -20, 48, 44, 4); ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, -24, -20, 24, 24, INK, 3); line(ctx, 24, -20, -24, 24, INK, 3);
  },
  bird(ctx, p) {
    ctx.beginPath(); ctx.ellipse(-2, 2, 20, 13, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    circle(ctx, 15, -9, 9, p.color);
    poly(ctx, [[23, -10], [34, -6], [23, -3]], '#f2a65a');
    circle(ctx, 17, -11, 2.2, INK);
    ctx.beginPath(); ctx.ellipse(-6, 0, 12, 7, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = p.color2; ctx.fill();
    poly(ctx, [[-20, 4], [-33, -4], [-30, 10]], p.color2);
    line(ctx, -2, 14, -2, 24, INK, 2.5); line(ctx, 6, 14, 6, 24, INK, 2.5);
  },
  barrel(ctx, p) {
    rr(ctx, -18, -26, 36, 52, 10); ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, -19, -12, 19, -12, INK, 4); line(ctx, -19, 12, 19, 12, INK, 4);
    circle(ctx, 0, 0, 5, p.color2);
  },
  flag(ctx, p) {
    line(ctx, -16, 28, -16, -28, INK, 4);
    ctx.beginPath();
    ctx.moveTo(-16, -28);
    ctx.quadraticCurveTo(4, -34, 26, -24);
    ctx.quadraticCurveTo(4, -16, -16, -10);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    circle(ctx, 2, -21, 5, p.color2);
    circle(ctx, -16, -30, 4, '#ffd76a');
  },
  fish(ctx, p) {
    ctx.beginPath(); ctx.ellipse(-3, 0, 24, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    poly(ctx, [[18, 0], [32, -13], [32, 13]], p.color2);
    circle(ctx, -15, -3, 3, '#fff'); circle(ctx, -15, -3, 1.6, INK);
    ctx.beginPath(); ctx.arc(-6, 0, 10, -1.1, 1.1); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    poly(ctx, [[-2, -11], [6, -20], [10, -10]], p.color2);
  },
  shell(ctx, p) {
    ctx.beginPath(); ctx.arc(0, 8, 24, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) line(ctx, 0, 10, i * 11, 8 - Math.sqrt(Math.max(0, 576 - (i * 11) ** 2)) + 4, INK, 2);
    rr(ctx, -10, 8, 20, 8, 3); ctx.fillStyle = p.color2; ctx.fill();
  },
  umbrella(ctx, p) {
    ctx.beginPath(); ctx.arc(0, 2, 30, Math.PI, 0);
    for (let i = 0; i < 4; i++) ctx.arc(-22 + i * 15, 2, 7.5, Math.PI, 0, true);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    poly(ctx, [[0, -28], [-13, 2], [13, 2]], p.color2);
    line(ctx, 0, -28, 0, 20, INK, 3.5);
    ctx.beginPath(); ctx.arc(6, 20, 6, Math.PI, Math.PI * 2); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
  },
  apple(ctx, p) {
    circle(ctx, -8, 4, 15, p.color); circle(ctx, 8, 4, 15, p.color);
    circle(ctx, 0, 10, 15, p.color);
    ctx.beginPath(); ctx.quadraticCurveTo(0, -12, 6, -20);
    ctx.strokeStyle = '#5a3d2b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(13, -17, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#4e9a51'; ctx.fill();
    circle(ctx, -8, -2, 4, 'rgba(255,255,255,0.55)');
  },
  bottle(ctx, p) {
    rr(ctx, -11, -6, 22, 34, 6); ctx.fillStyle = p.color; ctx.fill();
    poly(ctx, [[-11, -4], [-5, -20], [5, -20], [11, -4]], p.color);
    rr(ctx, -5, -28, 10, 9, 2); ctx.fillStyle = p.color2; ctx.fill();
    rr(ctx, -8, 4, 16, 14, 2); ctx.fillStyle = '#f4f1de'; ctx.fill();
    circle(ctx, 0, 11, 4, p.color2);
  },
  hat(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 14, 30, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    rr(ctx, -16, -20, 32, 34, 6); ctx.fillStyle = p.color; ctx.fill();
    rr(ctx, -16, 2, 32, 9, 2); ctx.fillStyle = p.color2; ctx.fill();
  },
  flower(ctx, p) {
    line(ctx, 0, 28, 0, 2, '#2f7a3d', 4);
    ctx.beginPath(); ctx.ellipse(-9, 16, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#4e9a51'; ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 13, -12 + Math.sin(a) * 13, 9, p.color);
    }
    circle(ctx, 0, -12, 8, p.color2);
  },
  bread(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 2, 28, 18, 0, Math.PI, 0);
    ctx.lineTo(24, 20); ctx.lineTo(-24, 20); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) line(ctx, i * 14 - 5, -10, i * 14 + 4, -3, 'rgba(90,50,20,0.7)', 3.5);
  },
  cat(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 12, 17, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    circle(ctx, 2, -10, 13, p.color);
    poly(ctx, [[-9, -18], [-11, -30], [-1, -21]], p.color);
    poly(ctx, [[9, -21], [15, -30], [15, -17]], p.color);
    circle(ctx, -3, -11, 2, INK); circle(ctx, 7, -11, 2, INK);
    poly(ctx, [[1, -6], [4, -6], [2.5, -3.5]], '#e86aa8');
    ctx.beginPath(); ctx.moveTo(15, 20); ctx.quadraticCurveTo(32, 16, 28, -2);
    ctx.strokeStyle = p.color; ctx.lineWidth = 6; ctx.stroke();
    circle(ctx, 28, -4, 4, p.color2);
  },
  telescope(ctx, p) {
    ctx.save(); ctx.rotate(-0.6);
    rr(ctx, -30, -8, 52, 16, 6); ctx.fillStyle = p.color; ctx.fill();
    rr(ctx, 16, -11, 14, 22, 4); ctx.fillStyle = p.color2; ctx.fill();
    circle(ctx, 30, 0, 6, '#bfe8ff');
    ctx.restore();
    line(ctx, -2, 8, -16, 28, INK, 4); line(ctx, -2, 8, 12, 28, INK, 4); line(ctx, -2, 8, -2, 28, INK, 4);
  },
  star(ctx, p) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 12 : 27;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, p.color);
    circle(ctx, 0, 0, 5, p.color2);
  },
  moon(ctx, p) {
    ctx.beginPath(); ctx.arc(0, 0, 24, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(16, 0, Math.cos(Math.PI * 0.35) * 24, Math.sin(Math.PI * 0.35) * 24);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    circle(ctx, -8, -8, 4, 'rgba(0,0,0,0.12)'); circle(ctx, -12, 8, 3, 'rgba(0,0,0,0.12)');
  },
  book(ctx, p) {
    rr(ctx, -20, -26, 40, 52, 4); ctx.fillStyle = p.color; ctx.fill();
    rr(ctx, -14, -26, 5, 52, 2); ctx.fillStyle = p.color2; ctx.fill();
    rr(ctx, -4, -16, 18, 12, 2); ctx.fillStyle = '#f4f1de'; ctx.fill();
    line(ctx, -2, 8, 14, 8, '#f4f1de', 3); line(ctx, -2, 16, 14, 16, '#f4f1de', 3);
  },
  gear(ctx, p) {
    ctx.fillStyle = p.color;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      rr(ctx, -6, -30, 12, 14, 3); ctx.fill(); ctx.restore();
    }
    circle(ctx, 0, 0, 20, p.color);
    circle(ctx, 0, 0, 9, '#2b2118'); circle(ctx, 0, 0, 9, p.color2);
    circle(ctx, 0, 0, 4, '#2b2118');
  },
  kite(ctx, p) {
    poly(ctx, [[0, -30], [20, -6], [0, 22], [-20, -6]], p.color);
    poly(ctx, [[0, -30], [20, -6], [0, -6]], p.color2);
    poly(ctx, [[0, 22], [-20, -6], [0, -6]], p.color2);
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(10, 32, -2, 38);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  },
  train(ctx, p) {
    rr(ctx, -30, -16, 46, 30, 6); ctx.fillStyle = p.color; ctx.fill();
    rr(ctx, 8, -26, 18, 40, 5); ctx.fillStyle = p.color2; ctx.fill();
    rr(ctx, 12, -21, 10, 11, 2); ctx.fillStyle = '#bfe8ff'; ctx.fill();
    rr(ctx, -24, -28, 9, 13, 3); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, -18, 18, 8, INK); circle(ctx, 4, 18, 8, INK); circle(ctx, 20, 18, 6, INK);
    circle(ctx, -18, 18, 3, '#f4f1de'); circle(ctx, 4, 18, 3, '#f4f1de');
    circle(ctx, -29, -4, 4, '#ffe9a8');
  },
  clock(ctx, p) {
    circle(ctx, 0, 0, 26, p.color);
    circle(ctx, 0, 0, 20, '#f8f3e3');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 16, Math.sin(a) * 16, 1.6, INK);
    }
    line(ctx, 0, 0, 0, -13, INK, 3.5); line(ctx, 0, 0, 10, 5, INK, 3.5);
    circle(ctx, 0, 0, 3, p.color2);
  },
  key(ctx, p) {
    circle(ctx, -14, 0, 13, p.color);
    circle(ctx, -14, 0, 6.5, 'rgba(30,20,12,0.9)');
    line(ctx, -3, 0, 28, 0, p.color, 7);
    line(ctx, 18, 0, 18, 11, p.color, 6); line(ctx, 27, 0, 27, 14, p.color, 6);
  },
  cup(ctx, p) {
    poly(ctx, [[-18, -14], [16, -14], [12, 20], [-13, 20]], p.color);
    ctx.beginPath(); ctx.arc(20, 0, 9, -1.2, 1.2);
    ctx.strokeStyle = p.color; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-1, -14, 17, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#5a3d2b'; ctx.fill();
    line(ctx, -18, 25, 16, 25, p.color2, 4);
  },
  teapot(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 6, 24, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    poly(ctx, [[20, 0], [36, -12], [24, 10]], p.color);
    ctx.beginPath(); ctx.arc(-24, 2, 10, Math.PI * 0.6, Math.PI * 1.5);
    ctx.strokeStyle = p.color; ctx.lineWidth = 6; ctx.stroke();
    rr(ctx, -9, -17, 18, 7, 3); ctx.fillStyle = p.color2; ctx.fill();
    circle(ctx, 0, -20, 4.5, p.color2);
  },
  tree(ctx, p) {
    poly(ctx, [[-5, 28], [5, 28], [3, 2], [-3, 2]], '#6b4423');
    circle(ctx, 0, -14, 22, p.color); circle(ctx, -16, 0, 15, p.color);
    circle(ctx, 16, 0, 15, p.color); circle(ctx, 0, -2, 17, p.color);
    circle(ctx, -10, -16, 4, p.color2); circle(ctx, 12, -6, 4, p.color2); circle(ctx, 2, -26, 4, p.color2);
  },
  mushroom(ctx, p) {
    poly(ctx, [[-9, 26], [9, 26], [6, 0], [-6, 0]], '#f4f1de');
    ctx.beginPath(); ctx.arc(0, 2, 26, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    circle(ctx, -11, -10, 4.5, '#fff'); circle(ctx, 9, -15, 5.5, '#fff'); circle(ctx, 14, -3, 3.5, '#fff');
  },
  butterfly(ctx, p) {
    ctx.beginPath(); ctx.ellipse(-15, -8, 15, 10, -0.6, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(15, -8, 15, 10, 0.6, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-12, 10, 11, 8, 0.5, 0, Math.PI * 2); ctx.fillStyle = p.color2; ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, 10, 11, 8, -0.5, 0, Math.PI * 2); ctx.fillStyle = p.color2; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 4, 16, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, -15, -9, 3.5, '#fff'); circle(ctx, 15, -9, 3.5, '#fff');
  },
  house(ctx, p) {
    rr(ctx, -22, -4, 44, 32, 3); ctx.fillStyle = p.color; ctx.fill();
    poly(ctx, [[-28, -4], [0, -28], [28, -4]], p.color2);
    rr(ctx, 12, -24, 8, 14, 2); ctx.fillStyle = p.color2; ctx.fill();
    rr(ctx, -7, 6, 14, 22, 3); ctx.fillStyle = '#5a3d2b'; ctx.fill();
    circle(ctx, 3, 17, 2, '#ffd76a');
    rr(ctx, -18, 2, 9, 9, 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
    rr(ctx, 10, 2, 9, 9, 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  },
  globe(ctx, p) {
    circle(ctx, 0, -6, 22, '#3a7bd5');
    ctx.beginPath(); ctx.ellipse(-8, -14, 10, 7, 0.4, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, 2, 9, 6, -0.4, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -6, 25, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = p.color2; ctx.lineWidth = 4; ctx.stroke();
    line(ctx, 0, 19, 0, 26, INK, 4); line(ctx, -13, 27, 13, 27, INK, 4);
  },
  lighthouse(ctx, p) {
    poly(ctx, [[-13, 28], [13, 28], [8, -16], [-8, -16]], '#f4f1de');
    poly(ctx, [[-11, 12], [11, 12], [9.5, -2], [-9.5, -2]], p.color);
    rr(ctx, -10, -28, 20, 13, 3); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, 0, -21, 5.5, '#ffe9a8');
    poly(ctx, [[-13, -28], [0, -38], [13, -28]], p.color2);
    rr(ctx, -4, 16, 8, 12, 3); ctx.fillStyle = '#5a3d2b'; ctx.fill();
  },
  balloon(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, -8, 21, 25, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -8, 9, 25, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color2; ctx.fill();
    poly(ctx, [[-4, 16], [4, 16], [0, 22]], INK);
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(8, 30, 0, 38);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, -8, -20, 4, 'rgba(255,255,255,0.6)');
  },
  // ---- wing guests: recast into the prop pool from Wing II on ----
  anchor(ctx, p) {
    circle(ctx, 0, -24, 7, p.color);
    circle(ctx, 0, -24, 3.4, 'rgba(30,20,12,0.9)');
    line(ctx, 0, -17, 0, 22, p.color, 7);
    line(ctx, -16, -8, 16, -8, p.color, 6);
    ctx.beginPath(); ctx.arc(0, 2, 24, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = p.color; ctx.lineWidth = 7; ctx.stroke();
    poly(ctx, [[-28, 8], [-14, 12], [-22, 24]], p.color2);
    poly(ctx, [[28, 8], [14, 12], [22, 24]], p.color2);
  },
  camera(ctx, p) {
    rr(ctx, -28, -16, 56, 36, 6); ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    rr(ctx, -10, -24, 20, 10, 3); ctx.fillStyle = p.color2; ctx.fill();
    circle(ctx, 4, 2, 13, INK); circle(ctx, 4, 2, 9, '#3a7bd5'); circle(ctx, 1, -1, 3.5, '#dff2ff');
    circle(ctx, -20, -8, 4, '#ffe9a8');
    rr(ctx, 16, -12, 9, 6, 2); ctx.fillStyle = p.color2; ctx.fill();
  },
  guitar(ctx, p) {
    ctx.save(); ctx.rotate(-0.65);
    ctx.beginPath(); ctx.ellipse(-8, 14, 19, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, 2, 13, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    circle(ctx, -3, 8, 6.5, 'rgba(40,22,10,0.9)');
    rr(ctx, 8, -6, 30, 7, 3); ctx.fillStyle = '#6b4423'; ctx.fill();
    rr(ctx, 34, -8, 10, 11, 3); ctx.fillStyle = p.color2; ctx.fill();
    line(ctx, -14, 12, 40, -3, 'rgba(244,241,222,0.85)', 1.6);
    ctx.restore();
  },
  snowman(ctx, p) {
    circle(ctx, 0, 16, 19, '#f6f9fc'); circle(ctx, 0, -8, 13, '#f6f9fc');
    ctx.strokeStyle = 'rgba(90,120,150,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 16, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -8, 13, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[2, -8], [20, -5], [2, -3]], '#f28c28');
    circle(ctx, -4, -12, 2, INK); circle(ctx, 5, -12, 2, INK);
    rr(ctx, -11, -30, 22, 7, 3); ctx.fillStyle = p.color; ctx.fill();
    rr(ctx, -7, -42, 14, 13, 3); ctx.fillStyle = p.color; ctx.fill();
    line(ctx, -13, 6, -28, -6, '#6b4423', 4); line(ctx, 13, 6, 27, -2, '#6b4423', 4);
    circle(ctx, 0, 10, 2.6, p.color2); circle(ctx, 0, 19, 2.6, p.color2);
  },
  pumpkin(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 6, 26, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,10,0.55)'; ctx.lineWidth = 2.5;
    for (const dx of [-15, -7, 7, 15]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, 6, Math.abs(dx), 20, 0, 0, Math.PI * 2); ctx.stroke();
    }
    poly(ctx, [[-3, -14], [5, -14], [8, -26], [0, -24]], '#4e7a3d');
    poly(ctx, [[-13, -2], [-5, -2], [-9, 5]], '#3a2410');
    poly(ctx, [[5, -2], [13, -2], [9, 5]], '#3a2410');
    ctx.beginPath(); ctx.moveTo(-13, 13); ctx.quadraticCurveTo(0, 20, 13, 13);
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3.5; ctx.stroke();
  },
  crown(ctx, p) {
    poly(ctx, [[-24, 16], [-26, -14], [-10, 0], [0, -22], [10, 0], [26, -14], [24, 16]], p.color);
    rr(ctx, -24, 12, 48, 9, 3); ctx.fillStyle = p.color2; ctx.fill();
    circle(ctx, -26, -17, 4.5, p.color); circle(ctx, 0, -25, 5, p.color); circle(ctx, 26, -17, 4.5, p.color);
    circle(ctx, -12, 4, 4, '#e2543e'); circle(ctx, 0, 0, 4.6, '#3a7bd5'); circle(ctx, 12, 4, 4, '#4e9a51');
  },
  gem(ctx, p) {
    poly(ctx, [[-20, -12], [20, -12], [8, 24], [-8, 24]], p.color);
    poly(ctx, [[-20, -12], [-8, -24], [8, -24], [20, -12]], p.color2);
    poly(ctx, [[-8, -24], [0, -12], [8, -24]], 'rgba(255,255,255,0.65)');
    line(ctx, -20, -12, 20, -12, 'rgba(255,255,255,0.7)', 2.5);
    line(ctx, 0, -12, 0, 24, 'rgba(255,255,255,0.45)', 2);
    poly(ctx, [[-24, -20], [-18, -26], [-16, -18]], '#fff6d8');
  },
  rocket(ctx, p) {
    ctx.save(); ctx.rotate(0.6);
    ctx.beginPath(); ctx.ellipse(0, -6, 13, 26, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    poly(ctx, [[-12, 8], [-24, 26], [-8, 20]], p.color2);
    poly(ctx, [[12, 8], [24, 26], [8, 20]], p.color2);
    circle(ctx, 0, -12, 7, '#bfe8ff');
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -12, 7, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[-7, 20], [7, 20], [0, 38]], '#f28c28');
    poly(ctx, [[-4, 20], [4, 20], [0, 31]], '#ffd76a');
    ctx.restore();
  },
  candle(ctx, p) {
    rr(ctx, -11, -4, 22, 32, 4); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -4, 11, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6e0'; ctx.fill();
    poly(ctx, [[-8, -4], [-4, -4], [-5, 8], [-8, 4]], '#fff6e0');
    line(ctx, 0, -5, 0, -12, INK, 2.5);
    ctx.beginPath(); ctx.ellipse(2, -21, 6, 10, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#ffb454'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, -18, 3, 5.5, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9a8'; ctx.fill();
    rr(ctx, -17, 26, 34, 6, 3); ctx.fillStyle = p.color2; ctx.fill();
  },
};

function drawPattern(ctx, p) {
  if (!p.pattern) return;
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.26;
  if (p.pattern === 1) { // stripes
    ctx.fillStyle = '#ffffff';
    for (let x = -26; x < 28; x += 12) ctx.fillRect(x, -28, 5, 56);
  } else if (p.pattern === 2) { // dots
    ctx.fillStyle = '#1c1410';
    for (let y = -18; y <= 18; y += 12) {
      for (let x = -18; x <= 18; x += 12) circle(ctx, x + ((y / 12) % 2 ? 6 : 0), y, 2.6, '#1c1410');
    }
  } else { // chequer
    ctx.fillStyle = '#ffffff';
    for (let y = -24; y < 24; y += 12) {
      for (let x = -24; x < 24; x += 12) if (((x + y) / 12) % 2 === 0) ctx.fillRect(x, y, 12, 12);
    }
  }
  ctx.restore();
}

function drawPips(ctx, p) {
  // The count lie lives in these little brass studs under every prop.
  for (let i = 0; i < p.pips; i++) {
    const x = (i - (p.pips - 1) / 2) * 11;
    circle(ctx, x, 34, 3.6, '#ffd76a');
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, 34, 3.6, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawProp(ctx, p) {
  if (p.hidden) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  // soft contact shadow grounds the prop in the painting
  ctx.beginPath(); ctx.ellipse(2, 30 * p.s, 24 * p.s, 6 * p.s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,12,6,0.22)'; ctx.fill();
  ctx.scale(p.flip * p.s, p.s);
  (PROPS[p.kind] || PROPS.star)(ctx, p);
  drawPattern(ctx, p);
  ctx.restore();
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.s, p.s);
  drawPips(ctx, p);
  ctx.restore();
}

// ---- backdrops ----
function skyGradient(ctx, scene) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, scene.sky[0]);
  g.addColorStop(0.62, scene.sky[1]);
  g.addColorStop(1, scene.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function clouds(ctx, decor, tint) {
  ctx.fillStyle = tint;
  for (const c of decor.clouds) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 44 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - 26 * c.s, c.y + 5 * c.s, 28 * c.s, 10 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + 28 * c.s, c.y + 5 * c.s, 30 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function skyline(ctx, decor, baseY, color, windows) {
  for (const b of decor.skyline) {
    ctx.fillStyle = color;
    ctx.fillRect(b.x, baseY - b.h, b.w, b.h);
    if (b.roof === 0) poly(ctx, [[b.x - 3, baseY - b.h], [b.x + b.w / 2, baseY - b.h - 24], [b.x + b.w + 3, baseY - b.h]], color);
    else if (b.roof === 1) ctx.fillRect(b.x + b.w * 0.3, baseY - b.h - 16, b.w * 0.4, 16);
    if (windows) {
      ctx.fillStyle = 'rgba(255,224,150,0.85)';
      for (let wy = baseY - b.h + 14; wy < baseY - 16; wy += 24) {
        for (let wx = b.x + 9; wx < b.x + b.w - 8; wx += 18) {
          if ((Math.sin(wx * 12.9898 + wy * 78.233) * 43758.5453) % 1 > 0.35) ctx.fillRect(wx, wy, 7, 10);
        }
      }
    }
  }
}

const BACKDROPS = {
  harbor(ctx, s, d) {
    circle(ctx, 452, 92, 40, '#ffd9a0'); circle(ctx, 452, 92, 56, 'rgba(255,190,120,0.25)');
    clouds(ctx, d, 'rgba(255,220,210,0.5)');
    skyline(ctx, d, 318, 'rgba(26,38,66,0.94)', true);
    ctx.fillStyle = 'rgba(24,70,96,0.9)'; ctx.fillRect(0, 318, SCENE_W, SCENE_H - 318);
    ctx.strokeStyle = 'rgba(255,210,160,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 22; i++) {
      const y = 336 + i * 8; const x = (i * 137) % SCENE_W;
      line(ctx, x, y, x + 34 + (i % 4) * 12, y, 'rgba(255,210,160,0.4)', 3);
    }
  },
  market(ctx, s, d) {
    circle(ctx, 84, 76, 36, '#fff3c4');
    clouds(ctx, d, 'rgba(255,255,255,0.75)');
    skyline(ctx, d, 300, 'rgba(176,110,74,0.55)', false);
    for (let i = 0; i < 5; i++) { // stall awnings
      const x = i * 118 - 8;
      for (let j = 0; j < 6; j++) {
        ctx.fillStyle = j % 2 ? '#f4f1de' : s.accent;
        poly(ctx, [[x + j * 20, 268], [x + j * 20 + 20, 268], [x + j * 20 + 26, 300], [x + j * 20 - 6, 300]], ctx.fillStyle);
      }
      ctx.fillStyle = 'rgba(90,55,30,0.85)'; ctx.fillRect(x + 4, 300, 8, 90); ctx.fillRect(x + 104, 300, 8, 90);
    }
    ctx.fillStyle = 'rgba(150,92,54,0.9)'; ctx.fillRect(0, 400, SCENE_W, 100);
  },
  observatory(ctx, s, d) {
    for (const st of d.stars) circle(ctx, st.x, st.y, st.r, 'rgba(255,246,200,0.9)');
    circle(ctx, 472, 78, 30, '#f6ecd2'); circle(ctx, 460, 70, 26, s.sky[0]);
    ctx.fillStyle = 'rgba(18,24,52,0.95)';
    ctx.beginPath(); ctx.arc(150, 330, 120, Math.PI, 0); ctx.fill();
    ctx.fillRect(30, 330, 240, 170);
    ctx.save(); ctx.translate(196, 238); ctx.rotate(-0.7);
    ctx.fillStyle = '#0e1430'; ctx.fillRect(-14, -70, 28, 84); ctx.restore();
    skyline(ctx, d, SCENE_H, 'rgba(12,16,38,0.9)', true);
  },
  station(ctx, s, d) {
    clouds(ctx, d, 'rgba(255,255,255,0.8)');
    ctx.fillStyle = 'rgba(70,88,92,0.9)'; ctx.fillRect(0, 120, SCENE_W, 210);
    for (let i = 0; i < 4; i++) { // arched windows
      const x = 60 + i * 138;
      ctx.beginPath(); ctx.arc(x, 196, 44, Math.PI, 0); ctx.lineTo(x + 44, 330); ctx.lineTo(x - 44, 330); ctx.closePath();
      ctx.fillStyle = 'rgba(190,226,238,0.95)'; ctx.fill();
      line(ctx, x, 152, x, 330, 'rgba(70,88,92,0.9)', 5);
    }
    ctx.fillStyle = '#46545a'; ctx.fillRect(0, 104, SCENE_W, 18);
    ctx.fillStyle = 'rgba(52,60,58,0.95)'; ctx.fillRect(0, 404, SCENE_W, 96);
    line(ctx, 0, 436, SCENE_W, 436, '#c8cfd2', 5); line(ctx, 0, 462, SCENE_W, 462, '#c8cfd2', 5);
    for (let x = 8; x < SCENE_W; x += 34) line(ctx, x, 428, x, 470, '#3a2e22', 7);
  },
  bakery(ctx, s, d) {
    ctx.fillStyle = 'rgba(255,244,220,0.55)';
    for (let x = 0; x < SCENE_W; x += 56) ctx.fillRect(x, 0, 26, SCENE_H);
    for (const y of [150, 268, 386]) {
      ctx.fillStyle = '#7a4a2a'; ctx.fillRect(18, y, SCENE_W - 36, 12);
      ctx.fillStyle = 'rgba(90,50,24,0.5)'; ctx.fillRect(18, y + 12, SCENE_W - 36, 6);
    }
    circle(ctx, 492, 70, 34, 'rgba(255,233,168,0.9)');
    ctx.strokeStyle = '#8c4a2f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(492, 70, 34, 0, Math.PI * 2); ctx.stroke();
  },
  garden(ctx, s, d) {
    circle(ctx, 486, 70, 34, '#fff3c4');
    clouds(ctx, d, 'rgba(255,255,255,0.9)');
    ctx.fillStyle = 'rgba(66,138,74,0.9)';
    ctx.beginPath(); ctx.ellipse(90, 470, 260, 130, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(480, 486, 300, 150, 0, Math.PI, 0); ctx.fill();
    for (let i = 0; i < 9; i++) { // hedge row
      circle(ctx, 34 + i * 62, 356 + (i % 2) * 8, 34, i % 2 ? '#357a3e' : '#2f6e38');
    }
    ctx.strokeStyle = 'rgba(244,241,222,0.8)'; ctx.lineWidth = 5;
    for (let x = 16; x < SCENE_W; x += 36) line(ctx, x, 300, x, 340, 'rgba(244,241,222,0.85)', 6);
    line(ctx, 0, 312, SCENE_W, 312, 'rgba(244,241,222,0.85)', 5);
  },
  library(ctx, s, d) {
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = 66 + shelf * 148;
      ctx.fillStyle = 'rgba(46,30,18,0.92)'; ctx.fillRect(14, y, SCENE_W - 28, 128);
      let x = 24;
      let i = shelf * 31;
      while (x < SCENE_W - 44) {
        const w = 13 + ((i * 37) % 12); const h = 84 + ((i * 53) % 34);
        ctx.fillStyle = ['#8c3b34', '#35507a', '#4e7a51', '#b07a2e', '#6b4a7a', '#2a7a8c'][i % 6];
        ctx.fillRect(x, y + 122 - h, w, h);
        x += w + 3; i++;
      }
      ctx.fillStyle = '#6b4423'; ctx.fillRect(10, y + 122, SCENE_W - 20, 10);
    }
  },
  lighthouse(ctx, s, d) {
    circle(ctx, 96, 88, 34, '#ffe2b0');
    clouds(ctx, d, 'rgba(255,224,200,0.55)');
    poly(ctx, [[330, 500], [430, 300], [560, 340], [560, 500]], 'rgba(58,66,84,0.95)');
    ctx.fillStyle = 'rgba(26,84,110,0.92)'; ctx.fillRect(0, 372, 400, 128);
    ctx.strokeStyle = 'rgba(220,245,255,0.65)'; ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const y = 390 + i * 9; const x = (i * 113) % 380;
      ctx.beginPath(); ctx.arc(x, y, 16, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    }
  },
  festival(ctx, s, d) {
    for (const st of d.stars.slice(0, 34)) circle(ctx, st.x, st.y * 0.6, st.r, 'rgba(255,240,210,0.85)');
    skyline(ctx, d, 392, 'rgba(52,34,72,0.9)', true);
    for (let row = 0; row < 3; row++) { // bunting strings
      const y0 = 44 + row * 62;
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(SCENE_W / 2, y0 + 64, SCENE_W + 6, y0 - 8);
      ctx.strokeStyle = 'rgba(30,18,36,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = 0; i < 13; i++) {
        const t = (i + 0.5) / 13;
        const x = -6 + t * (SCENE_W + 12);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 64) + t * t * (y0 - 8);
        poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], d.bunting[(row * 13 + i) % d.bunting.length]);
      }
    }
    ctx.fillStyle = 'rgba(70,44,92,0.95)'; ctx.fillRect(0, 420, SCENE_W, 80);
  },
  workshop(ctx, s, d) {
    ctx.fillStyle = 'rgba(255,230,190,0.14)';
    for (let y = 26; y < SCENE_H; y += 34) {
      for (let x = 26; x < SCENE_W; x += 34) circle(ctx, x, y, 2.4, 'rgba(255,230,190,0.16)');
    }
    circle(ctx, 280, 120, 92, 'rgba(255,214,130,0.16)');
    circle(ctx, 280, 120, 58, 'rgba(255,214,130,0.14)');
    ctx.fillStyle = 'rgba(40,30,20,0.95)'; ctx.fillRect(0, 418, SCENE_W, 82);
    ctx.fillStyle = '#6b4a2c'; ctx.fillRect(0, 406, SCENE_W, 14);
  },
  aquarium(ctx, s, d) {
    for (let i = 0; i < 5; i++) { // light rays
      poly(ctx, [[60 + i * 116, 0], [104 + i * 116, 0], [150 + i * 116, 500], [40 + i * 116, 500]],
        'rgba(160,230,255,0.10)');
    }
    for (const st of d.stars) circle(ctx, st.x, (st.y * 1.6) % SCENE_H, st.r * 0.9, 'rgba(200,240,255,0.5)');
    ctx.fillStyle = 'rgba(8,44,66,0.9)';
    ctx.beginPath(); ctx.ellipse(120, 530, 280, 90, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(470, 540, 260, 100, 0, Math.PI, 0); ctx.fill();
    for (let i = 0; i < 7; i++) { // seaweed
      const x = 36 + i * 82;
      ctx.beginPath(); ctx.moveTo(x, 500);
      ctx.quadraticCurveTo(x + 22, 430, x - 6, 372 - (i % 3) * 26);
      ctx.strokeStyle = 'rgba(46,160,110,0.75)'; ctx.lineWidth = 9; ctx.stroke();
    }
  },
  rooftops(ctx, s, d) {
    circle(ctx, 118, 96, 38, '#ffe9b8');
    clouds(ctx, d, 'rgba(255,236,214,0.8)');
    skyline(ctx, d, 430, 'rgba(104,62,72,0.92)', true);
    ctx.fillStyle = 'rgba(74,44,56,0.98)'; ctx.fillRect(0, 430, SCENE_W, 70);
    for (let x = 0; x < SCENE_W; x += 44) line(ctx, x, 430, x + 22, 500, 'rgba(255,210,170,0.18)', 4);
  },
};

// Wing atmosphere, identical in original and forgery (it is the hanging, not
// a lie): Wing II rains, Wing III glows by lamplight, Wing IV bleeds oxblood
// at the edges. Wing I hangs plain, as first painted.
function wingAtmosphere(ctx, scene, decor) {
  if (scene.wing === 1) {
    ctx.strokeStyle = 'rgba(200,228,248,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const sp of decor.speckles.slice(0, 90)) {
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x - 7, sp.y + 22);
    }
    ctx.stroke();
  } else if (scene.wing === 2) {
    for (const [x, y] of [[120, 130], [440, 110], [280, 330]]) {
      const glow = ctx.createRadialGradient(x, y, 8, x, y, 190);
      glow.addColorStop(0, 'rgba(255,196,96,0.30)');
      glow.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 190, y - 190, 380, 380);
    }
  } else if (scene.wing === 3) {
    const edge = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.3, SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.78);
    edge.addColorStop(0, 'rgba(110,20,35,0)');
    edge.addColorStop(1, 'rgba(110,20,35,0.34)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  }
}

export function drawPainting(ctx, level, which) {
  const { scene, decor } = level;
  skyGradient(ctx, scene);
  (BACKDROPS[scene.back] || BACKDROPS.harbor)(ctx, scene, decor);
  wingAtmosphere(ctx, scene, decor);
  // canvas grain, identical in both copies
  ctx.fillStyle = 'rgba(255,250,235,0.10)';
  for (const sp of decor.speckles) ctx.fillRect(sp.x, sp.y, sp.r, sp.r);
  const props = which === 'forgery' ? level.forgery : level.original;
  const sorted = props.slice().sort((a, b) => a.y - b.y);
  for (const p of sorted) drawProp(ctx, p);
  // vignette
  const v = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.42, SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.86);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(24,12,4,0.30)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}
