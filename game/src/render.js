// The gallery wall: HUD, framed paintings, magnifier, blink-compare, menus.
import { SCENES, SCENE_W, SCENE_H, makeLevel, diffCountFor, LIE_KINDS, LIE_LABEL,
  WINGS, LOCALES_PER_WING, LEVEL_COUNT, STAR_TOTAL, TOTAL_LIES, paintingLabel } from './scenes.js';
import { MODES, RESTORER_PERIOD, STAMPS, earnedStamps } from './engine.js';
import { drawPainting } from './paint.js';
import { sfx } from './audio.js';

export const W = 1280;
export const H = 800;
export const PANELS = [
  { x: 36, y: 138, label: 'THE ORIGINAL' },
  { x: 684, y: 138, label: 'THE FORGERY' },
];
const GOLD = '#d9a441';
const CREAM = '#f4ead2';
const INK = '#241a10';

const previewCache = new Map();
function scenePreview(index) {
  if (!previewCache.has(index)) {
    const c = document.createElement('canvas');
    c.width = SCENE_W; c.height = SCENE_H;
    drawPainting(c.getContext('2d'), makeLevel(index, 4242 + index * 131, 0), 'original');
    previewCache.set(index, c);
  }
  return previewCache.get(index);
}

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, str, x, y, size, color = CREAM, align = 'left', font = 'Georgia, serif', weight = '') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
const sans = 'system-ui, sans-serif';

function wall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2a1c');
  g.addColorStop(0.55, '#2c1f14');
  g.addColorStop(1, '#1d140d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // damask stripes + picture-light glow
  ctx.fillStyle = 'rgba(255,220,160,0.035)';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 30, H);
  for (const cx of [316, 964]) {
    const glow = ctx.createRadialGradient(cx, 120, 30, cx, 380, 460);
    glow.addColorStop(0, 'rgba(255,214,140,0.20)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 470, 0, 940, 760);
  }
  ctx.fillStyle = '#140d08';
  ctx.fillRect(0, H - 26, W, 26);
}

function frame(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#e8c268'); g.addColorStop(0.5, '#a87c2a'); g.addColorStop(1, '#e0b855');
  ctx.fillStyle = g;
  rr(ctx, x - 13, y - 13, w + 26, h + 26, 8); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,38,8,0.9)'; ctx.lineWidth = 3;
  rr(ctx, x - 5, y - 5, w + 10, h + 10, 4); ctx.stroke();
  ctx.fillStyle = '#f8f3e3';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
}

function plaque(ctx, cx, y, label, sub) {
  const w = 252;
  const g = ctx.createLinearGradient(cx - w / 2, y, cx + w / 2, y + 34);
  g.addColorStop(0, '#c9a24d'); g.addColorStop(0.5, '#e8cc7e'); g.addColorStop(1, '#b08a34');
  ctx.fillStyle = g;
  rr(ctx, cx - w / 2, y, w, 34, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(70,48,10,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, label, cx, y + 12, 15, '#3a2a08', 'center', sans, '700');
  text(ctx, sub, cx, y + 26, 10.5, '#5a4310', 'center', sans);
}

function drawBrushIcon(ctx, x, y, s, angle = -0.7) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  ctx.fillStyle = '#8c5a2b';
  rr(ctx, -3.5, -26, 7, 30, 3); ctx.fill();
  ctx.fillStyle = '#c8ccd2'; ctx.fillRect(-5, 3, 10, 7);
  ctx.beginPath();
  ctx.moveTo(-5, 10); ctx.quadraticCurveTo(-6, 24, 0, 30);
  ctx.quadraticCurveTo(6, 24, 5, 10); ctx.closePath();
  ctx.fillStyle = '#e2543e'; ctx.fill();
  ctx.restore();
}

export function getButtons(game) {
  if (game.screen === 'menu') {
    const btns = MODES.map((m, i) => ({
      id: `mode:${m.id}`, x: 56 + i * 238, y: 196, w: 222, h: 76, label: m.name, sub: m.blurb,
    }));
    // Wing tabs: the 64 campaign paintings hang sixteen to a wing.
    WINGS.forEach((wing, i) => {
      btns.push({
        id: `wing:${i}`, x: 700 + i * 126, y: 284, w: 118, h: 36,
        label: wing.name, sub: wing.title, wing: i,
      });
    });
    const first = game.menuWing * LOCALES_PER_WING;
    for (let i = 0; i < LOCALES_PER_WING; i++) {
      const scene = first + i;
      btns.push({
        id: `scene:${scene}`, x: 56 + (i % 8) * 147, y: 334 + Math.floor(i / 8) * 186,
        w: 136, h: 175, label: SCENES[scene].shortName, scene,
      });
    }
    return btns;
  }
  if (game.screen === 'play') {
    return [
      { id: 'hint', x: 36, y: 742, w: 190, h: 40, label: 'Hint  (H)  −300' },
      { id: 'blink', x: 238, y: 742, w: 252, h: 40, label: 'Hold to Blink  (Space)' },
      { id: 'menu', x: 1018, y: 742, w: 110, h: 40, label: 'Gallery (Esc)' },
      { id: 'mute', x: 1140, y: 742, w: 104, h: 40, label: sfx.muted ? 'Unmute (M)' : 'Mute (M)' },
    ];
  }
  return [
    { id: 'next', x: 440, y: 648, w: 190, h: 48, label: game.mode !== 'campaign' ? 'Play again'
        : game.sceneIndex === LEVEL_COUNT - 1 ? '↺ Painting 1' : 'Next painting →' },
    { id: 'replay', x: 646, y: 648, w: 140, h: 48, label: 'Replay' },
    { id: 'menu', x: 802, y: 648, w: 140, h: 48, label: 'Gallery' },
  ];
}

function drawButton(ctx, b, view, primary = false) {
  const hover = view.mouse.x >= b.x && view.mouse.x <= b.x + b.w && view.mouse.y >= b.y && view.mouse.y <= b.y + b.h;
  ctx.fillStyle = primary ? (hover ? '#e8b84d' : GOLD) : hover ? 'rgba(244,234,210,0.22)' : 'rgba(244,234,210,0.10)';
  rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
  ctx.strokeStyle = primary ? '#8a6420' : 'rgba(217,164,65,0.65)';
  ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 - (b.sub ? 12 : 0), 16,
    primary ? '#33230a' : CREAM, 'center', sans, '700');
  if (b.sub) text(ctx, b.sub, b.x + b.w / 2, b.y + b.h / 2 + 15, 12, 'rgba(244,234,210,0.72)', 'center', sans);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function header(ctx, game) {
  text(ctx, 'FORGED!', 36, 40, 40, GOLD, 'left', 'Georgia, serif', '700');
  text(ctx, 'The forgery repaints itself every 20 seconds.', 232, 30, 16.5, CREAM, 'left', 'Georgia, serif', 'italic');
  text(ctx, `${LEVEL_COUNT} paintings · ${TOTAL_LIES} lies · ${STAMPS.length} stamps`, 232, 54, 13, 'rgba(244,234,210,0.66)', 'left', sans);

  if (game.screen === 'menu') {
    const totalStars = Object.values(game.save.stars).reduce((a, b) => a + b, 0);
    text(ctx, `★ ${totalStars} / ${STAR_TOTAL}`, W - 36, 38, 22, GOLD, 'right', sans, '700');
    if (game.save.best.blitz) text(ctx, `Blitz best ${game.save.best.blitz}`, W - 36, 66, 13, 'rgba(244,234,210,0.7)', 'right', sans);
    return;
  }
  // score block, right
  text(ctx, `${game.score}`, W - 36, 34, 30, CREAM, 'right', sans, '800');
  text(ctx, game.combo > 1 ? `COMBO ×${game.combo}` : 'SCORE', W - 36, 62, 12.5,
    game.combo > 1 ? '#ffb454' : 'rgba(244,234,210,0.6)', 'right', sans, '700');
  // centre: remaining counter + restorer bar
  const cx = W / 2;
  text(ctx, `${game.remaining} ${game.remaining === 1 ? 'lie' : 'lies'} left`, cx, 30, 25, CREAM, 'center', 'Georgia, serif', '700');
  text(ctx, `${game.foundCount} of ${game.totalDiffs} found · ${paintingLabel(game.sceneIndex)}`, cx, 56, 13, 'rgba(244,234,210,0.7)', 'center', sans);
  if (game.restorerActive) {
    const bw = 340; const bx = cx - bw / 2; const by = 74;
    const frac = Math.max(0, game.restorerIn / RESTORER_PERIOD);
    // brush parked clear of the bar so it never covers the countdown text
    drawBrushIcon(ctx, bx - 34, by + 10, 0.8, -0.7 + Math.sin(performance.now() / 300) * 0.08);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, bx, by, bw, 20, 10); ctx.fill();
    const urgent = game.restorerIn < 5;
    ctx.fillStyle = urgent ? '#e2543e' : '#f2a65a';
    if (frac > 0.01) { rr(ctx, bx + 2, by + 2, (bw - 4) * frac, 16, 8); ctx.fill(); }
    // dark outline keeps the label readable over the orange fill
    ctx.font = `800 12px ${sans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(43,22,4,0.9)';
    const label = `RESTORER REPAINTS IN ${Math.ceil(game.restorerIn)}s`;
    ctx.strokeText(label, cx, by + 10.5);
    ctx.fillStyle = '#fff6e0';
    ctx.fillText(label, cx, by + 10.5);
  } else if (game.mode === 'zen') {
    text(ctx, 'Zen: the restorer is on holiday', cx, 84, 13, 'rgba(168,230,180,0.9)', 'center', sans, 'italic');
  }
  // clock, left under title
  const clock = game.mode === 'blitz' ? `⏱ ${fmtTime(game.timeLeft)}` : fmtTime(game.elapsed);
  text(ctx, clock, 36, 78, 20, game.mode === 'blitz' && game.timeLeft < 11 ? '#e2543e' : CREAM, 'left', sans, '700');
  if (game.mode === 'blitz') text(ctx, `exposed ×${game.chain}`, 128, 78, 14, 'rgba(244,234,210,0.75)', 'left', sans);
  if (game.mode === 'mirror') text(ctx, 'MIRROR ROOM', 36, 104, 13, '#9fd8ef', 'left', sans, '800');
  if (game.mode === 'daily') text(ctx, 'DAILY FORGERY', 36, 104, 13, '#9fd8ef', 'left', sans, '800');
}

function drawMenu(ctx, game, view) {
  text(ctx, 'You are the gallery authenticator. The right-hand painting is a forgery —', W / 2, 118, 18, CREAM, 'center');
  text(ctx, 'and every 20 seconds the restorer repaints one lie you have not caught yet. It moves. Hurry.', W / 2, 144, 18, CREAM, 'center');
  text(ctx, 'Click a difference · hold SPACE to blink-compare · H hint · arrows + Enter also mark · M mute', W / 2, 172, 13.5, 'rgba(244,234,210,0.62)', 'center', sans);
  const buttons = getButtons(game);
  for (const b of buttons.slice(0, 5)) drawButton(ctx, b, view);
  const wing = WINGS[game.menuWing];
  text(ctx, `THE CAMPAIGN — ${LEVEL_COUNT} paintings, four wings`, 56, 292, 14, GOLD, 'left', sans, '800');
  text(ctx, `${wing.name}: ${wing.title} · paintings ${game.menuWing * LOCALES_PER_WING + 1}–${(game.menuWing + 1) * LOCALES_PER_WING} of ${LEVEL_COUNT} · ← → switch wing`,
    56, 312, 12.5, 'rgba(244,234,210,0.62)', 'left', sans);
  for (const b of buttons.slice(5, 9)) {
    const active = b.wing === game.menuWing;
    const hover = view.mouse.x >= b.x && view.mouse.x <= b.x + b.w && view.mouse.y >= b.y && view.mouse.y <= b.y + b.h;
    ctx.fillStyle = active ? GOLD : hover ? 'rgba(244,234,210,0.22)' : 'rgba(244,234,210,0.10)';
    rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = active ? '#8a6420' : 'rgba(217,164,65,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + 11, 13.5, active ? '#33230a' : CREAM, 'center', sans, '800');
    let subSize = 10.5;
    ctx.font = `${subSize}px ${sans}`;
    while (ctx.measureText(b.sub).width > b.w - 8 && subSize > 8) { subSize -= 0.5; ctx.font = `${subSize}px ${sans}`; }
    text(ctx, b.sub, b.x + b.w / 2, b.y + 26, subSize,
      active ? 'rgba(51,35,10,0.8)' : 'rgba(244,234,210,0.66)', 'center', sans);
  }
  for (const b of buttons.slice(9)) {
    const hover = view.mouse.x >= b.x && view.mouse.x <= b.x + b.w && view.mouse.y >= b.y && view.mouse.y <= b.y + b.h;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = hover ? 22 : 12; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#a87c2a';
    rr(ctx, b.x - 4, b.y - 4, b.w + 8, 129, 6); ctx.fill();
    ctx.restore();
    ctx.drawImage(scenePreview(b.scene), b.x, b.y, b.w, 121);
    if (hover) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; rr(ctx, b.x - 4, b.y - 4, b.w + 8, 129, 6); ctx.stroke(); }
    const cardLabel = `${b.scene + 1}. ${b.label.replace(/^The /, '')}`;
    let cardSize = 13;
    ctx.font = `700 ${cardSize}px Georgia, serif`;
    while (ctx.measureText(cardLabel).width > b.w - 4 && cardSize > 10) {
      cardSize -= 0.5;
      ctx.font = `700 ${cardSize}px Georgia, serif`;
    }
    text(ctx, cardLabel, b.x + 2, b.y + 141, cardSize, CREAM, 'left', 'Georgia, serif', '700');
    const stars = game.save.stars[b.scene] || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), b.x + b.w - 2, b.y + 161, 14, GOLD, 'right', sans);
    text(ctx, `${diffCountFor(b.scene, 'campaign')} lies`, b.x + 2, b.y + 161, 12, 'rgba(244,234,210,0.62)', 'left', sans);
  }
  drawStampStrip(ctx, game);
}

// The authenticator's stamp row along the gallery floor: twelve stamps,
// gold once earned, dim outlines still to chase.
function drawStampStrip(ctx, game) {
  const earned = new Set(earnedStamps(game.save).map((s) => s.id));
  text(ctx, `AUTHENTICATOR STAMPS  ${earned.size} / ${STAMPS.length}`, 56, 722, 13, GOLD, 'left', sans, '800');
  text(ctx, `${game.save.stats?.lies || 0} lies caught lifetime`, W - 56, 722, 12.5, 'rgba(244,234,210,0.62)', 'right', sans);
  STAMPS.forEach((stamp, i) => {
    const x = 92 + i * 100;
    const y = 754;
    const got = earned.has(stamp.id);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i % 3 - 1) * 0.06);
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fillStyle = got ? 'rgba(217,164,65,0.92)' : 'rgba(244,234,210,0.07)';
    ctx.fill();
    ctx.strokeStyle = got ? '#8a6420' : 'rgba(217,164,65,0.35)';
    ctx.lineWidth = got ? 2.4 : 1.4;
    ctx.setLineDash(got ? [] : [4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, got ? '✓' : '·', 0, 1, 16, got ? '#33230a' : 'rgba(244,234,210,0.4)', 'center', sans, '800');
    ctx.restore();
    let size = 10;
    ctx.font = `${size}px ${sans}`;
    while (ctx.measureText(stamp.name).width > 96 && size > 8) { size -= 0.5; ctx.font = `${size}px ${sans}`; }
    text(ctx, stamp.name, x, 782, size, got ? '#f2d492' : 'rgba(244,234,210,0.45)', 'center', sans, got ? '700' : '');
  });
}

function panelTransform(ctx, panel, mirror) {
  ctx.translate(panel.x, panel.y);
  if (mirror) { ctx.translate(SCENE_W, 0); ctx.scale(-1, 1); }
}

function drawFoundRings(ctx, game, panel, mirror) {
  ctx.save();
  panelTransform(ctx, panel, mirror);
  for (const d of game.level.diffs) {
    if (!d.found) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = '#37d67a'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, 39, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    // tick badge
    ctx.beginPath(); ctx.arc(d.x + 27, d.y - 27, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#37d67a'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(d.x + 21.5, d.y - 27); ctx.lineTo(d.x + 25.5, d.y - 22.5);
    ctx.lineTo(d.x + 33, d.y - 32); ctx.stroke();
  }
  if (game.hintMark) {
    const pulse = 62 + Math.sin(game.hintMark.t * 7) * 7;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(game.hintMark.x, game.hintMark.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// The evidence column: eight chips in the 88px gap between the paintings, one
// per kind of lie, showing caught/total for this canvas. A kind fully caught
// turns green with a tick; a kind this painting does not contain sits dimmed.
function drawEvidenceColumn(ctx, game) {
  const cx = W / 2;
  const chipW = 76;
  const chipH = 54;
  const gap = 7;
  const top = PANELS[0].y + 8;
  text(ctx, 'EVIDENCE', cx, PANELS[0].y - 5, 10.5, GOLD, 'center', sans, '800');
  LIE_KINDS.forEach((kind, i) => {
    const diffs = game.level.diffs.filter((d) => d.type === kind);
    const total = diffs.length;
    const found = diffs.filter((d) => d.found).length;
    const done = total > 0 && found === total;
    const x = cx - chipW / 2;
    const y = top + i * (chipH + gap);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = done ? 'rgba(22,74,43,0.94)' : total ? 'rgba(26,18,10,0.9)' : 'rgba(26,18,10,0.45)';
    rr(ctx, x, y, chipW, chipH, 9); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = done ? '#37d67a' : total ? 'rgba(217,164,65,0.6)' : 'rgba(217,164,65,0.25)';
    ctx.lineWidth = done ? 2 : 1.4;
    rr(ctx, x, y, chipW, chipH, 9); ctx.stroke();
    // shrink the label to fit the chip ('re-patterned' is the long one)
    let size = 11;
    ctx.font = `600 ${size}px ${sans}`;
    while (ctx.measureText(LIE_LABEL[kind]).width > chipW - 8 && size > 8) {
      size -= 0.5;
      ctx.font = `600 ${size}px ${sans}`;
    }
    text(ctx, LIE_LABEL[kind], cx, y + 16, size,
      done ? '#b8f4cd' : total ? 'rgba(244,234,210,0.85)' : 'rgba(244,234,210,0.4)',
      'center', sans, '600');
    if (total === 0) {
      text(ctx, '—', cx, y + 38, 16, 'rgba(244,234,210,0.35)', 'center', sans, '700');
    } else {
      text(ctx, done ? `✓ ${found}/${total}` : `${found}/${total}`, cx, y + 38, 17,
        done ? '#7df0a8' : found ? '#ffb454' : CREAM, 'center', sans, '800');
    }
  });
}

function drawPlay(ctx, game, view) {
  const mirror = game.mode === 'mirror';
  PANELS.forEach((panel, i) => {
    frame(ctx, panel.x, panel.y, SCENE_W, SCENE_H);
    ctx.save();
    ctx.beginPath(); ctx.rect(panel.x, panel.y, SCENE_W, SCENE_H); ctx.clip();
    panelTransform(ctx, panel, i === 1 && mirror);
    drawPainting(ctx, game.level, i === 1 ? 'forgery' : 'original');
    ctx.restore();
    drawFoundRings(ctx, game, panel, i === 1 && mirror);
    plaque(ctx, panel.x + SCENE_W / 2, panel.y + SCENE_H + 22, panel.label,
      i === 0 ? game.level.scene.name : mirror ? 'mirrored — left is right' : 'spot the lies');
  });
  drawEvidenceColumn(ctx, game);

  // brush animation sweeping the spot where a lie used to be (forgery only)
  if (game.brushAnim) {
    const p = PANELS[1];
    const t = game.brushAnim.t;
    const bx = p.x + (mirror ? SCENE_W - game.brushAnim.x : game.brushAnim.x);
    const by = p.y + game.brushAnim.y;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t / 1.15);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + t * 3;
      const r = 12 + t * 58 + (i % 4) * 7;
      ctx.beginPath(); ctx.arc(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.7, 4.5 - t * 2, 0, Math.PI * 2);
      ctx.fillStyle = ['#e2543e', '#ffd76a', '#3a7bd5', '#f4f1de'][i % 4];
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(bx, by, 26 + t * 44, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3.5; ctx.stroke();
    drawBrushIcon(ctx, bx + Math.sin(t * 9) * 26, by - 18 + Math.cos(t * 7) * 8, 1.5, -0.7 + Math.sin(t * 9) * 0.35);
    ctx.restore();
  }

  // ripples + floating score text
  for (const r of game.ripples) {
    const panel = PANELS[r.panel];
    const x = panel.x + (r.panel === 1 && mirror ? SCENE_W - r.x : r.x);
    const y = panel.y + r.y;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - r.t / 0.7);
    ctx.beginPath(); ctx.arc(x, y, 14 + r.t * 46, 0, Math.PI * 2);
    ctx.strokeStyle = r.good ? '#37d67a' : '#e2543e'; ctx.lineWidth = 4; ctx.stroke();
    if (!r.good) {
      ctx.strokeStyle = '#e2543e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
      ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
      ctx.stroke();
    }
    text(ctx, r.text, x, y - 34 - r.t * 34, 21, r.good ? '#7df0a8' : '#ff9a8a', 'center', sans, '800');
    ctx.restore();
  }

  if (game.blinkHeld) drawBlink(ctx, game);
  else drawMagnifier(ctx, game, view);

  if (game.toastT > 0 && game.toast && !game.blinkHeld) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, game.toastT / 0.5);
    const w = Math.min(880, 30 + game.toast.length * 9.2);
    ctx.fillStyle = 'rgba(20,13,7,0.88)';
    rr(ctx, W / 2 - w / 2, 700, w, 34, 17); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, game.toast, W / 2, 717, 16, CREAM, 'center', sans, '600');
    ctx.restore();
  }
  for (const b of getButtons(game)) drawButton(ctx, b, view, b.id === 'blink' && game.blinkHeld);
  text(ctx, 'lens follows mouse · click a painting', 640, 762, 12.5, 'rgba(244,234,210,0.55)', 'center', sans);
}

function drawBlink(ctx, game) {
  // Both paintings in one frame, flashing: lies jump out at you.
  const showForgery = Math.floor(game.blinkPhase / 0.38) % 2 === 1;
  const w = 640; const h = Math.round(w * SCENE_H / SCENE_W);
  const x = W / 2 - w / 2; const y = 128;
  ctx.fillStyle = 'rgba(12,8,4,0.72)';
  ctx.fillRect(0, 104, W, 592);
  frame(ctx, x, y, w, h);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x, y); ctx.scale(w / SCENE_W, h / SCENE_H);
  drawPainting(ctx, game.level, showForgery ? 'forgery' : 'original');
  ctx.restore();
  ctx.fillStyle = showForgery ? '#e2543e' : '#2a9d8f';
  rr(ctx, W / 2 - 150, y + h + 22, 300, 36, 18); ctx.fill();
  text(ctx, showForgery ? 'BLINK — THE FORGERY' : 'BLINK — THE ORIGINAL', W / 2, y + h + 40, 16, '#fff', 'center', sans, '800');
}

function drawMagnifier(ctx, game, view) {
  const { mouse } = view;
  const panelIndex = PANELS.findIndex((p) => mouse.x >= p.x && mouse.x <= p.x + SCENE_W
    && mouse.y >= p.y && mouse.y <= p.y + SCENE_H);
  if (panelIndex < 0 || game.screen !== 'play') {
    if (mouse.inside) { // small brass cursor off-painting
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 7, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = GOLD; ctx.fill();
    }
    return;
  }
  const panel = PANELS[panelIndex];
  const mirror = game.mode === 'mirror' && panelIndex === 1;
  const lx = mirror ? SCENE_W - (mouse.x - panel.x) : mouse.x - panel.x;
  const ly = mouse.y - panel.y;
  const R = 76; const zoom = 2.0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
  ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(mouse.x, mouse.y);
  // In the Mirror Room the lens shows the painting flipped, centred on lx.
  ctx.scale(mirror ? -zoom : zoom, zoom);
  ctx.translate(-lx, -ly);
  drawPainting(ctx, game.level, panelIndex === 1 ? 'forgery' : 'original');
  // found rings inside the lens too
  for (const d of game.level.diffs) {
    if (!d.found) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = '#37d67a'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
  // brass rim + handle + crosshair
  ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R - 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,220,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save();
  ctx.translate(mouse.x + R * 0.72, mouse.y + R * 0.72);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#6b4423';
  rr(ctx, -9, 0, 18, 64, 8); ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(-9, 0, 18, 10);
  ctx.restore();
  ctx.strokeStyle = 'rgba(226,84,62,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mouse.x - 13, mouse.y); ctx.lineTo(mouse.x + 13, mouse.y);
  ctx.moveTo(mouse.x, mouse.y - 13); ctx.lineTo(mouse.x, mouse.y + 13);
  ctx.stroke();
}

function drawResults(ctx, game, view) {
  drawPlayBackdrop(ctx, game);
  ctx.fillStyle = 'rgba(14,9,5,0.66)';
  ctx.fillRect(0, 104, W, 696);
  const cx = W / 2;
  ctx.fillStyle = '#f6ecd4';
  rr(ctx, cx - 330, 150, 660, 470, 16); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
  const title = game.mode === 'blitz'
    ? (game.chain > 0 ? 'Time! The gallery closes.' : 'Time! No painting exposed.')
    : game.won ? 'Forgery exposed!' : 'The restorer wins…';
  text(ctx, title, cx, 202, 38, INK, 'center', 'Georgia, serif', '700');
  text(ctx, `${game.level.scene.name} · ${MODES.find((m) => m.id === game.mode).name}`, cx, 238, 16, '#7a5c34', 'center', sans);
  // stars
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 92;
    const earned = i < game.stars;
    text(ctx, earned ? '★' : '☆', x, 296, 74, earned ? GOLD : '#c9b896', 'center', sans);
  }
  const rows = [
    ['Score', `${game.score}`],
    ['Lies caught', game.mode === 'blitz' ? `${game.chain} paintings` : `${game.foundCount} / ${game.totalDiffs}`],
    ['Time', fmtTime(game.elapsed)],
    ['Best combo', `×${Math.max(1, game.bestCombo)}`],
    ['Mistakes', `${game.mistakes}`],
    ['Hints used', `${game.hintsUsed}`],
    ['Times repainted', `${game.restorations}`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 356 + i * 33;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(217,164,65,0.14)'; rr(ctx, cx - 250, y - 15, 500, 30, 6); ctx.fill(); }
    text(ctx, k, cx - 230, y, 16.5, '#5a4630', 'left', sans);
    text(ctx, v, cx + 230, y, 16.5, INK, 'right', sans, '700');
  });
  if (game.foundLog.length) {
    const kinds = [...new Set(game.foundLog)].map((t) => LIE_LABEL[t]).join(' · ');
    text(ctx, `Lies you caught: ${kinds}`, cx, 584, 13.5, '#7a5c34', 'center', sans, 'italic');
  }
  text(ctx, `Authenticator stamps: ${earnedStamps(game.save).length} / ${STAMPS.length} · ${game.save.stats?.lies || 0} lies caught lifetime`,
    cx, 604, 12.5, '#7a5c34', 'center', sans);
  for (const b of getButtons(game)) drawButton(ctx, b, view, b.id === 'next');
}

function drawPlayBackdrop(ctx, game) {
  const mirror = game.mode === 'mirror';
  PANELS.forEach((panel, i) => {
    frame(ctx, panel.x, panel.y, SCENE_W, SCENE_H);
    ctx.save();
    ctx.beginPath(); ctx.rect(panel.x, panel.y, SCENE_W, SCENE_H); ctx.clip();
    panelTransform(ctx, panel, i === 1 && mirror);
    drawPainting(ctx, game.level, i === 1 ? 'forgery' : 'original');
    ctx.restore();
    drawFoundRings(ctx, game, panel, i === 1 && mirror);
  });
}

export function draw(ctx, game, view) {
  wall(ctx);
  header(ctx, game);
  if (game.screen === 'menu') drawMenu(ctx, game, view);
  else if (game.screen === 'play') drawPlay(ctx, game, view);
  else drawResults(ctx, game, view);
  if (view.keyboardCursor && game.screen === 'play') {
    const { x, y } = view.keyboardCursor;
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 28, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 28, y);
    ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 28);
    ctx.stroke();
  }
}
