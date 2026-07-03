import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(join(__dirname, '..', 'fonts', 'NotoSansKR.ttf'), 'NotoKR');

const W = 1080;
const H = 1080;

const BG_TOP = '#3A2F29';
const BG_BOTTOM = '#1C1613';
const CREAM = '#F0E6DA';
const MUTED = '#B89B84';

// One accent per card position in a 3-card set — same family, enough
// variation that a set of cards posted together reads as a series.
const ACCENTS = ['#C98A5E', '#D9A55F', '#B87351'];

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

// Deterministic pseudo-random generator so a given card index always
// renders identical grain — keeps the output reproducible for tests.
function makeRand(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  // Korean often has no spaces — fall back to char wrapping if a single "word" overflows
  if (lines.length === 1 && ctx.measureText(lines[0]).width > maxWidth) {
    return charWrap(ctx, text, maxWidth, maxLines);
  }
  return lines;
}

function charWrap(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let line = '';
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, accent, seed) {
  const grad = ctx.createLinearGradient(0, 0, W * 0.3, H);
  grad.addColorStop(0, BG_TOP);
  grad.addColorStop(1, BG_BOTTOM);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // soft accent glow, top-left
  const glow = ctx.createRadialGradient(150, 130, 0, 150, 130, 620);
  glow.addColorStop(0, hexToRgba(accent, 0.16));
  glow.addColorStop(1, hexToRgba(accent, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // fine grain for a printed-paper feel
  const rand = makeRand(seed);
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let i = 0; i < 220; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = rand() * 1.6 + 0.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Stylized coffee bean: rounded shell + curved center crack.
function drawBean(ctx, x, y, size, rotation, accent, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.58, size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BG_BOTTOM;
  ctx.lineWidth = Math.max(2, size * 0.1);
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.82);
  ctx.quadraticCurveTo(size * 0.32, 0, 0, size * 0.82);
  ctx.stroke();
  ctx.restore();
}

export function renderCard({ title, source, index, cardIndex = 0 }) {
  const accent = ACCENTS[cardIndex % ACCENTS.length];
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  drawBackground(ctx, accent, 1000 + cardIndex * 97);

  // top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 10);

  // brand label with letter tracking
  ctx.fillStyle = MUTED;
  ctx.font = '600 30px NotoKR';
  ctx.textBaseline = 'alphabetic';
  {
    let cx = 80;
    for (const ch of 'COFFEE DIGEST') {
      ctx.fillText(ch, cx, 128);
      cx += ctx.measureText(ch).width + 3;
    }
  }

  // week number pill
  const pillText = `WEEK #${index}`;
  ctx.font = '600 26px NotoKR';
  const pw = ctx.measureText(pillText).width + 48;
  ctx.fillStyle = accent;
  roundRect(ctx, W - 80 - pw, 100, pw, 46, 23);
  ctx.fill();
  ctx.fillStyle = BG_BOTTOM;
  ctx.fillText(pillText, W - 80 - pw + 24, 132);

  // decorative bean pair
  drawBean(ctx, 130, 300, 46, -0.4, accent, 0.9);
  drawBean(ctx, 190, 340, 34, 0.5, accent, 0.55);

  // source tag badge
  ctx.font = '500 26px NotoKR';
  const tagText = (source || 'Coffee Digest').toUpperCase();
  const tw = ctx.measureText(tagText).width + 44;
  const tagY = 410;
  ctx.strokeStyle = hexToRgba(accent, 0.7);
  ctx.lineWidth = 2;
  roundRect(ctx, 80, tagY, tw, 44, 22);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillText(tagText, 80 + 22, tagY + 30);

  // title (big), with a soft drop shadow for depth
  ctx.fillStyle = CREAM;
  ctx.font = '600 66px NotoKR';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  const lines = wrapLines(ctx, title, W - 160, 5);
  let y = 540;
  for (const ln of lines) {
    ctx.fillText(ln, 80, y);
    y += 84;
  }
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // accent underline beneath the title block
  ctx.fillStyle = accent;
  ctx.fillRect(80, y - 46, 90, 6);

  // bottom brand mark: small bean glyph + wordmark
  drawBean(ctx, 96, H - 78, 16, -0.3, accent, 1);
  ctx.fillStyle = CREAM;
  ctx.font = '600 30px NotoKR';
  ctx.fillText('Note My Coffee', 126, H - 68);

  return canvas.toBuffer('image/png');
}
