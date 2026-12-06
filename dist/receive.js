// The receiving moment: envelope → tissue unwrap → the bouquet eases open in
// window light → the note writes itself in. The bouquet then lives for a week:
// it opens a little more each day the recipient comes back, drops a few petals,
// and on day 8 is pressed into a keepsake card.
import {ready, getSprite, tintAsset, greenery} from './illustrator.js';
import {arrangements, validate} from './bouquets.js';

const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- the gift ----------
const sample = {...structuredClone(arrangements[0]), v: 1, to: 'Asha', from: 'Mani',
  message: 'I saw these and thought of you.\nThank you for being the calm in my loud weeks. I hope today is gentle with you.'};
function decode(str) {
  if (str.length > 12000) throw Error('Link too long');
  const raw = atob(str.replaceAll('-', '+').replaceAll('_', '/'));
  return validate(JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0)))));
}
let gift, isSample = false;
try { gift = location.hash.startsWith('#gift=') ? decode(location.hash.slice(6)) : null; } catch { gift = null; }
if (!gift) { gift = validate(sample); isSample = true; }

// ---------- the week ----------
const DAY = 864e5;
const key = 'petal-received:' + [...location.hash || 'sample'].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
let firstOpened = null;
try { firstOpened = Number(localStorage.getItem(key)) || null; } catch {}
const realDay = firstOpened ? Math.min(8, Math.floor((Date.now() - firstOpened) / DAY) + 1) : 1;
const week = [ // openness, outward lean, petals on the table, the line the letter greets you with
  [.80, 0, 0, 'Just arrived.'],
  [.88, 0, 0, 'They opened a little more overnight.'],
  [.96, 0, 0, 'Fully open now. Today is their best day.'],
  [1, .01, 1, 'Still going strong.'],
  [1, .025, 3, 'A petal fell this morning. That is how you know they are real.'],
  [.99, .045, 5, 'Softening a little. Still lovely.'],
  [.97, .065, 7, 'Last day fresh. Tomorrow they will be pressed for you to keep.'],
  [1, 0, 0, 'Pressed and kept, so they last.']
];
let day = realDay;

// ---------- text, set as text ----------
const to = gift.to.trim(), from = gift.from.trim();
$('#envTo').textContent = to ? `For ${to}` : 'For you';
$('#dear').textContent = to ? `Dear ${to},` : 'For you,';
$('#sign').textContent = from ? `With love, ${from}` : 'With love';
document.documentElement.style.setProperty('--seal', gift.ribbon || '#b97985');
$('#sample').hidden = !isSample;
const message = gift.message.trim() || 'Some flowers, just because you make the everyday a little lovelier.';
const msg = $('#msg');
msg.replaceChildren(...[...message].map(ch => { const s = document.createElement('span'); s.textContent = ch; return s; }));
const setToday = () => { $('#today').textContent = day === 8 ? week[7][3] : `Day ${day} · ${week[day - 1][3]}`; };

// ---------- sound: made here, nothing downloaded ----------
let audio = null, soundOn = true;
function ac() { if (!audio) { try { audio = new AudioContext(); } catch { soundOn = false; } } return audio; }
function noise(dur, lo, hi, gain, shape) {
  const a = ac(); if (!a || !soundOn) return;
  const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * shape(i / len);
  const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = 'bandpass'; bp.frequency.value = (lo + hi) / 2; bp.Q.value = (lo + hi) / 2 / (hi - lo);
  g.gain.value = gain; src.buffer = buf; src.connect(bp).connect(g).connect(a.destination); src.start();
}
const crack = () => noise(.07, 1800, 6000, .5, t => (1 - t) ** 3);
const rustle = dur => noise(dur, 1200, 5200, .16, t => Math.sin(Math.PI * t) * (.35 + .65 * Math.abs(Math.sin(t * 37 + Math.sin(t * 91) * 2))));
function chime() {
  const a = ac(); if (!a || !soundOn) return;
  [[659.3, 0], [987.8, .12], [1318.5, .26]].forEach(([f, at]) => {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.05, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + 2.7);
  });
}
$('#sound').addEventListener('click', e => {
  soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', soundOn);
  e.currentTarget.textContent = soundOn ? 'Sound on' : 'Sound off';
});

// ---------- the bouquet's layout (900 × 1110 units, ground at y 1065) ----------
let seed = 20261206;
const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const n = gift.stems.length;
const heads = gift.stems.map((s, i) => {
  const a = i * 2.399963, r = n === 1 ? 0 : Math.sqrt((i + .3) / n), radius = 195 + Math.min(35, n * 2);
  const tall = s.kind === 'lily' ? -34 : s.kind === 'lavender' ? -50 : s.kind === 'daisy' ? -16 : 0;
  const x = 450 + Math.cos(a) * r * radius + (rand() - .5) * 26, y = 330 + Math.sin(a) * r * 145 + tall + (rand() - .5) * 30;
  const base = (s.kind === 'lily' ? 260 : s.kind === 'sunflower' ? 250 : s.kind === 'lavender' ? 235 : 218) * s.size * Math.min(1, Math.sqrt(10 / n));
  return {...s, x, y, base, tilt: Math.sin(i * 7) * .22 + (rand() - .5) * .12, phase: rand() * 6.3, delay: rand()};
}).sort((a, b) => a.y - b.y);
const ys = heads.map(h => h.y), yMin = Math.min(...ys), ySpan = Math.max(1, Math.max(...ys) - yMin);
heads.forEach(h => { h.depth = (h.y - yMin) / ySpan; });
heads.forEach((h, i) => { h.order = i; });
const bloomOrder = [...heads].sort((a, b) => b.depth - a.depth || a.delay - b.delay); // front flowers open first
bloomOrder.forEach((h, i) => { h.start = i * 150 + h.delay * 120; });
const leaves = [[252, 390, -.49, 1], [657, 420, .5, -1], [348, 295, -.25, 1], [575, 290, .28, -1], [267, 535, -.62, 1], [653, 550, .58, -1]];
const sprigs = gift.foliage === 'bare' ? 0 : gift.foliage === 'lush' ? 8 : 5;

// Back flowers are softly out of focus, like a real photo; pressed ones fade to sepia. Both baked once.
function variant(src, filter, pad = 14) {
  const c = document.createElement('canvas'); c.width = src.width + pad * 2; c.height = src.height + pad * 2;
  const x = c.getContext('2d'); x.filter = filter; x.drawImage(src, pad, pad); c.pad = pad; return c;
}
function look(h) {
  if (!h.sharp) {
    h.sharp = getSprite(h.kind, h.color);
    h.soft = h.depth < .34 ? variant(h.sharp, `blur(${(3.2 - h.depth * 7).toFixed(1)}px) brightness(.95)`) : null;
    h.pressed = variant(h.sharp, 'sepia(.38) saturate(.72) contrast(.93) brightness(1.04)', 2);
  }
  return h;
}

// ---------- drawing ----------
const cv = $('#bloom'), ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
let W = 0, H = 0, dpr = 1, S = 1, OX = 0, OY = 0;
function fit() {
  const box = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
  W = cv.width = off.width = Math.round(box.width * dpr); H = cv.height = off.height = Math.round(box.height * dpr);
  const ground = H * (1 - .22) + H * .06;
  S = Math.min((ground - H * .035) / (1065 - 70), W * .94 / 900);
  OX = W / 2 - 450 * S; OY = ground - 1065 * S;
}
function art(c, img, x, y, w, h, a = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= alpha; c.drawImage(img, -w / 2, -h / 2, w, h); c.restore();
}
const ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const motes = Array.from({length: 28}, () => ({x: rand(), y: rand() * .8, r: .6 + rand() * 1.5, v: .2 + rand() * .6, p: rand() * 6.3}));
let fallen = [];   // petals on the table: {x, y, a, color}
let falling = null;
const tissue = Array.from({length: 7}, () => [rand(), rand(), rand(), rand()]);

// state of the show
let unwrap = 1, bloomAt = -1, fromOpen = 0, targetOpen = week[day - 1][0], lean = week[day - 1][1];
function openness(h, now) {
  if (bloomAt < 0) return 0;
  const e = still ? 1 : ease((now - bloomAt - h.start) / 1900);
  return fromOpen + (targetOpen - fromOpen) * e;
}
function petalsFor(count) {
  let s = 99; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  return Array.from({length: count}, (_, i) => ({x: (i % 2 ? 560 + r() * 150 : 230 + r() * 140), y: 1040 + r() * 38, a: r() * 6.3, color: gift.stems[i % n].color}));
}
function petal(c, p, s = 1) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(s, s);
  const g = c.createRadialGradient(-4, -3, 1, 0, 0, 16); g.addColorStop(0, '#fff8f2'); g.addColorStop(.35, p.color); g.addColorStop(1, p.color);
  c.fillStyle = g; c.globalAlpha = .92; c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2); c.fill();
  c.globalAlpha = .16; c.fillStyle = '#4a2d22'; c.beginPath(); c.ellipse(3, 6, 14, 3, 0, 0, Math.PI * 2); c.fill(); c.restore();
}

function drawBouquet(c, now) {
  const t = now / 1000, breeze = Math.sin(t * .7) * .6 + Math.sin(t * 1.3 + 1) * .4;
  const sway = (k, ph) => still ? 0 : (breeze * .006 + Math.sin(t * 1.1 + ph) * .0035) * k;
  // shadows on the table: soft under the base, longer to the right (light comes from the left)
  for (const [x, rx, ry, a] of [[470, 175, 15, .26], [600, 300, 26, .10]]) {
    const g = c.createRadialGradient(x, 1063, 0, x, 1063, rx); g.addColorStop(0, `rgba(70,48,30,${a})`); g.addColorStop(1, 'rgba(70,48,30,0)');
    c.save(); c.translate(0, 1063 - 1063 * ry / rx); c.scale(1, ry / rx); c.fillStyle = g; c.beginPath(); c.arc(x, 1063, rx, 0, 7); c.fill(); c.restore();
  }
  for (const p of fallen) petal(c, p);
  const paper = tintAsset('paper', gift.wrap), bow = tintAsset('bow', gift.ribbon || '#b97985');
  const pivot = (k, ph, fn) => { c.save(); c.translate(450, 905); c.rotate(sway(k, ph)); c.translate(-450, -905); fn(); c.restore(); };
  pivot(.4, 0, () => art(c, paper, 450, 687, 680, 597, -.025));
  if (sprigs) {
    const leaf = greenery('eucalyptus'), sprig = greenery('breath');
    leaves.forEach(([x, y, a, flip], i) => pivot(.9, i, () => { c.save(); c.translate(x, y); c.rotate(a + lean * Math.sign(x - 450)); c.scale(flip, 1); c.drawImage(leaf, -85, -205, 170, 410); c.restore(); }));
    for (let i = 0; i < sprigs; i++) { const a = i / sprigs * Math.PI * 2; pivot(1.2, i * 2, () => art(c, sprig, 450 + Math.cos(a) * 228, 365 + Math.sin(a) * 155, 138, 230, Math.cos(a) * .55)); }
  }
  // stems, then heads back to front
  c.strokeStyle = '#556a3e'; c.lineCap = 'round';
  for (const h of heads) {
    const o = openness(h, now); if (o <= 0) continue;
    pivot(.7 + h.depth, h.phase, () => { c.globalAlpha = Math.min(.8, o * 4); c.lineWidth = 3.2 + h.depth; c.beginPath(); c.moveTo(h.x, h.y + 20); c.quadraticCurveTo(h.x * .5 + 225, h.y * .4 + 520, 450 + (h.x - 450) * .12, 880); c.stroke(); c.globalAlpha = 1; });
  }
  for (const h of heads) {
    const o = openness(h, now); if (o <= 0) continue;
    look(h);
    const img = h.soft || h.sharp, pad = img.pad || 0, k = .42 + .58 * Math.min(1, o / Math.max(.01, targetOpen || 1)) * (.86 + .14 * o);
    const w = (h.kind === 'lavender' ? h.base * .55 : h.base) * k, ratio = h.sharp.height / h.sharp.width, hh = w * ratio;
    const pw = w * (img.width / h.sharp.width), ph = hh * (img.height / h.sharp.height);
    pivot(.7 + h.depth, h.phase, () => {
      c.save(); c.shadowColor = 'rgba(72,47,41,.12)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.shadowOffsetX = 3;
      art(c, img, h.x, h.y + (1 - o) * 40, pw, ph, h.tilt + lean * Math.sign(h.x - 450) + (still ? 0 : Math.sin(t * 1.7 + h.phase) * .012), Math.min(1, o * 3));
      c.restore();
    });
  }
  // front paper covers the stem bases, tissue-thin so a hint of stems shows through
  pivot(.4, 0, () => { c.save(); c.beginPath(); c.moveTo(80, 625); c.bezierCurveTo(260, 560, 360, 622, 450, 640); c.bezierCurveTo(570, 614, 665, 590, 820, 600); c.lineTo(850, 1050); c.lineTo(50, 1050); c.closePath(); c.clip(); art(c, paper, 450, 687, 680, 597, -.025, .96); c.restore(); });
  pivot(.3, 1, () => art(c, bow, 453, 889, 286, 343, .025));
  // the tissue that covers it all until it parts
  if (unwrap < 1) for (const side of [-1, 1]) {
    const u = ease(unwrap);
    c.save(); c.translate(450, 700); c.rotate(side * u * .42); c.translate(side * u * 460, -u * 60); c.translate(-450, -700); c.globalAlpha = 1 - u * .9;
    const g = c.createLinearGradient(450 + side * 380, 80, 450, 700); g.addColorStop(0, 'rgba(244,237,227,.97)'); g.addColorStop(1, 'rgba(253,250,245,.95)');
    c.fillStyle = g; c.beginPath(); c.moveTo(450, 40);
    c.bezierCurveTo(450 + side * 160, 20, 450 + side * 330, 70, 450 + side * 395, 210);
    c.bezierCurveTo(450 + side * 430, 380, 450 + side * 360, 560, 450 + side * 300, 720);
    c.lineTo(450 - side * 12, 735); c.bezierCurveTo(450 + side * 18, 520, 450 - side * 22, 300, 450, 40); c.fill();
    c.strokeStyle = 'rgba(150,128,110,.20)'; c.lineWidth = 2;
    for (const [a, b, d, e] of tissue) { c.beginPath(); c.moveTo(450 + side * (20 + a * 300), 90 + b * 520); c.quadraticCurveTo(450 + side * (60 + d * 260), 150 + e * 420, 450 + side * (40 + b * 330), 160 + a * 520); c.stroke(); }
    c.restore();
  }
  if (falling) { falling.y += 1.3; falling.x += Math.sin(t * 2 + falling.p) * 1.2; falling.a += .02; petal(c, falling); if (falling.y >= falling.land) { fallen.push({...falling, y: falling.land}); falling = null; } }
}

function drawPressed(c) {
  // a card propped on the table: the same flowers, flattened and faded
  c.save(); c.translate(450, 1062); c.rotate(-.025); c.translate(-450, -1062);
  c.fillStyle = 'rgba(70,48,30,.18)'; c.fillRect(176, 160, 580, 905);
  const g = c.createLinearGradient(150, 140, 750, 1060); g.addColorStop(0, '#fbf6ec'); g.addColorStop(1, '#efe4d2');
  c.fillStyle = g; c.fillRect(160, 140, 580, 920);
  c.strokeStyle = 'rgba(120,96,70,.18)'; c.lineWidth = 2; c.strokeRect(186, 166, 528, 868);
  c.strokeStyle = '#8a7a55'; c.lineWidth = 3;
  heads.forEach((h, i) => { const a = -.9 + 1.8 * (i + .5) / n, x = 450 + Math.sin(a) * 210, y = 560 - Math.cos(a) * 230 + (h.depth - .5) * 60; h.px = x; h.py = y;
    c.beginPath(); c.moveTo(x, y + 30); c.quadraticCurveTo((x + 450) / 2, (y + 820) / 2 + 20, 450, 820); c.stroke(); });
  for (const h of heads) { look(h); const w = h.base * .62, hh = w * h.sharp.height / h.sharp.width; art(c, h.pressed, h.px, h.py, w * 1.02, hh * .97, h.tilt * .6, .93); }
  c.strokeStyle = '#a58a62'; c.lineWidth = 4; c.beginPath(); c.moveTo(418, 815); c.quadraticCurveTo(450, 840, 482, 815); c.moveTo(450, 828); c.lineTo(430, 880); c.moveTo(450, 828); c.lineTo(472, 884); c.stroke();
  c.fillStyle = 'rgba(214,196,160,.55)'; for (const [x, a] of [[210, -.6], [690, .6]]) { c.save(); c.translate(x, 150); c.rotate(a); c.fillRect(-58, -16, 116, 32); c.restore(); }
  c.fillStyle = '#5c5545'; c.textAlign = 'center'; c.font = 'italic 34px "Instrument Serif", Georgia, serif';
  c.fillText(to ? `Pressed for ${to}` : 'Pressed for you', 450, 955);
  c.font = '20px Instrument, sans-serif'; c.fillStyle = '#8b8372';
  c.fillText(new Date(firstOpened ? firstOpened + 7 * DAY : Date.now()).toLocaleDateString(undefined, {day: 'numeric', month: 'long', year: 'numeric'}), 450, 992);
  c.restore();
}

function frame(now) {
  if (!W) fit();
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.setTransform(S, 0, 0, S, OX, OY);
  day === 8 ? drawPressed(octx) : drawBouquet(octx, now);
  // window light from the upper left, only where there is bouquet
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalCompositeOperation = 'source-atop';
  const g = octx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,232,190,.22)'); g.addColorStop(.5, 'rgba(255,240,220,0)'); g.addColorStop(1, 'rgba(60,40,55,.17)');
  octx.fillStyle = g; octx.fillRect(0, 0, W, H); octx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H); ctx.drawImage(off, 0, 0);
  // dust in the light
  if (!still) for (const m of motes) {
    m.y -= m.v * .0004; m.x += Math.sin(now / 2400 + m.p) * .0003; if (m.y < -.02) { m.y = .85; m.x = rand(); }
    const a = .5 * Math.max(0, 1 - Math.hypot(m.x - .3, (m.y - .25) * .8) / .55);
    if (a > .01) { ctx.fillStyle = `rgba(255,250,236,${a})`; ctx.beginPath(); ctx.arc(m.x * W, m.y * H, m.r * dpr, 0, 7); ctx.fill(); }
  }
  requestAnimationFrame(frame);
}

// ---------- the sequence ----------
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
function writeNote() {
  const spans = [...msg.children], step = Math.min(30, 3600 / Math.max(1, spans.length));
  $('#letter').classList.add('on');
  spans.forEach((s, i) => still ? s.classList.add('in') : setTimeout(() => s.classList.add('in'), 700 + i * step));
  setTimeout(() => $('#sign').classList.add('on'), still ? 0 : 900 + spans.length * step);
}
function bloomTo(d, animate = true) {
  const now = performance.now();
  fromOpen = animate && bloomAt >= 0 && day !== 8 ? Math.min(...heads.map(h => openness(h, now))) : animate ? 0 : week[d - 1][0];
  day = d; targetOpen = week[d - 1][0]; lean = week[d - 1][1]; fallen = petalsFor(week[d - 1][2]);
  bloomAt = now; setToday(); paintWeek();
}
function scheduleFall() {
  setTimeout(() => {
    if (day === 8 || still) return;
    const h = heads[heads.length - 1];
    falling = {x: h.x, y: h.y + 30, a: 0, p: rand() * 6, color: h.color, land: 1046 + rand() * 30};
  }, 9000);
}
async function open() {
  if (!firstOpened) { firstOpened = Date.now(); try { localStorage.setItem(key, String(firstOpened)); } catch {} }
  ac(); audio?.resume?.();
  $('#env').classList.add('open'); crack(); await wait(250); rustle(.9);
  await wait(1500); $('#door').classList.add('gone');
  unwrap = 0; bloomAt = -1; day = Math.min(day, 7);
  await wait(900); rustle(1.5);
  const t0 = performance.now();
  await new Promise(done => { const tick = () => { unwrap = still ? 1 : Math.min(1, (performance.now() - t0) / 1500); unwrap < 1 ? requestAnimationFrame(tick) : done(); }; tick(); });
  bloomTo(day); await wait(2200); chime(); writeNote(); $('#week').classList.add('on'); scheduleFall();
}
function paintWeek() {
  for (const b of $('#week').querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.day) === day));
}
$('#week').append(...[1, 2, 3, 4, 5, 6, 7, 8].map(d => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.day = d; b.textContent = d === 8 ? 'Pressed' : d;
  b.setAttribute('aria-label', d === 8 ? 'Pressed keepsake' : `Day ${d}`);
  b.addEventListener('click', () => { bloomTo(d, d !== 8); }); return b;
}));
$('#seal').addEventListener('click', open, {once: false});
$('#replay').addEventListener('click', () => {
  $('#letter').classList.remove('on'); $('#sign').classList.remove('on'); for (const s of msg.children) s.classList.remove('in');
  $('#week').classList.remove('on'); $('#env').classList.remove('open'); $('#door').classList.remove('gone'); unwrap = 1; bloomAt = -1; falling = null; fallen = [];
});
new ResizeObserver(() => { W = 0; }).observe(cv);

await Promise.all([ready, document.fonts.load('italic 30px "Instrument Serif"').catch(() => {})]);
requestAnimationFrame(frame);
setToday();
if (firstOpened) {
  // coming back: no envelope, just the flowers as they are today
  $('#door').classList.add('gone'); unwrap = 1; bloomTo(day, false); writeNote(); $('#week').classList.add('on');
  if (day < 8) scheduleFall();
}
