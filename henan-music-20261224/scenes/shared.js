// 河南话听力测试共享状态与绘制工具（Feed/详情共用）
export const LEVELS = [
  { name: '入门', desc: '中不中、可中、怪香', points: 10, replays: 0, color: '#16a34a', meta: '不限重听' },
  { name: '简单', desc: '夜儿个、衣裳、睡得可美', points: 20, replays: 0, color: '#ca8a04', meta: '不限重听' },
  { name: '中等', desc: '主贵、镇些、俺嘞乖乖', points: 30, replays: 4, color: '#ea580c', meta: '最多听 4 遍' },
  { name: '困难', desc: '装迷瞪、镇大个人、屋里', points: 40, replays: 3, color: '#dc2626', meta: '最多听 3 遍' },
  { name: '地狱', desc: '镇能、镇主贵、奏是', points: 50, replays: 2, color: '#450a0a', meta: '最多听 2 遍' },
];
export const state = { level: 0, started: false };

export function bg(ctx, app) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cw = app.canvas.width, ch = app.canvas.height;
  const bands = ['#8f1111', '#a81616', '#b91c1c', '#7a0d0d'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, Math.floor(ch * i / 4), cw, Math.ceil(ch / 4) + 1);
  }
  app.applyDesignTransform(ctx);
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function wrapText(ctx, text, cx, y, maxW, lineH, maxLines) {
  const lines = [];
  let line = '';
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; }
    else line += ch;
  }
  if (line) lines.push(line);
  const shown = lines.slice(0, maxLines || 4);
  shown.forEach((l, i) => ctx.fillText(l, cx, y + i * lineH));
  return shown.length;
}
export function header(ctx, app, box) {
  const cx = (box.left + box.right) / 2;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // badge
  ctx.fillStyle = '#2b1608'; rr(ctx, cx - 170, box.top + 6, 340, 46, 23); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; rr(ctx, cx - 170, box.top + 6, 340, 46, 23); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 26px ' + app.font;
  ctx.fillText('80 道题库 · 五档难度', cx, box.top + 30);
  ctx.fillStyle = '#fff7e0'; ctx.font = '900 84px ' + app.font;
  ctx.fillText('河南话', cx, box.top + 108);
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('听力测试', cx, box.top + 196);
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 30px ' + app.font;
  ctx.fillText('听一句河南话，选出它的意思', cx, box.top + 262);
  return box.top + 300;
}
export function levelCards(ctx, app, box, top, pressedIdx) {
  const w = Math.min(box.right - box.left, 620);
  const x = (box.left + box.right) / 2 - w / 2;
  const avail = box.bottom - top - 70;
  const gap = 16;
  const h = Math.min(150, (avail - gap * 4) / 5);
  const rects = [];
  LEVELS.forEach((m, i) => {
    const y = top + i * (h + gap);
    rects.push({ x, y, w, h, i });
    ctx.fillStyle = 'rgba(43,22,8,0.85)'; rr(ctx, x, y + 7, w, h, 26); ctx.fill();
    ctx.fillStyle = pressedIdx === i ? '#ffe9b8' : '#fff7e0'; rr(ctx, x, y, w, h, 26); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 26); ctx.stroke();
    ctx.fillStyle = m.color; rr(ctx, x + 22, y + h / 2 - 44, 92, 88, 20); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 3; rr(ctx, x + 22, y + h / 2 - 44, 92, 88, 20); ctx.stroke();
    ctx.fillStyle = '#fff7e0'; ctx.font = '900 34px ' + app.font; ctx.textAlign = 'center';
    ctx.fillText(m.name, x + 68, y + h / 2 + 2);
    ctx.textAlign = 'left'; ctx.fillStyle = '#2b1608'; ctx.font = '900 33px ' + app.font;
    ctx.fillText(m.name + '级 · 随机 10 题', x + 136, y + h / 2 - 34);
    ctx.fillStyle = '#7a4a12'; ctx.font = 'bold 25px ' + app.font;
    ctx.fillText(m.desc, x + 136, y + h / 2 + 4);
    ctx.fillStyle = '#b91c1c'; ctx.font = 'bold 24px ' + app.font;
    ctx.fillText(m.meta + ' · 每题 ' + m.points + ' 分', x + 136, y + h / 2 + 40);
    ctx.fillStyle = '#b91c1c'; ctx.font = '900 52px ' + app.font; ctx.textAlign = 'center';
    ctx.fillText('›', x + w - 36, y + h / 2);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,233,184,0.9)'; ctx.font = 'bold 25px ' + app.font;
  ctx.fillText('点一档，直接开测 · 答对 6 题解锁下一档', (box.left + box.right) / 2, top + 5 * (h + gap) + 26);
  return rects;
}

// 背景音乐与音效：预制 mp3 包内播放（抖音包禁止运行时合成音频）
export const music = { on: true, bgm: null, ducked: false };
export function startBgm() {
  try {
    if (!music.bgm) {
      music.bgm = dy.createInnerAudioContext();
      music.bgm.src = 'assets/bgm.mp3';
      music.bgm.loop = true;
      music.bgm.volume = music.ducked ? 0.04 : 0.4;
      music.bgm.onError(function () {});
    }
    if (music.on) music.bgm.play();
  } catch (e) {}
}
export function duckBgm(on) {
  music.ducked = !!on;
  if (music.bgm) { try { music.bgm.volume = on ? 0.04 : 0.4; } catch (e) {} }
}
export function toggleMusic() {
  music.on = !music.on;
  try {
    if (music.on) startBgm();
    else if (music.bgm) music.bgm.pause();
  } catch (e) {}
  return music.on;
}
export function sfx(name) {
  if (!music.on) return;
  try {
    const a = dy.createInnerAudioContext();
    a.src = 'assets/sfx-' + name + '.mp3';
    a.volume = 1;
    a.onEnded(function () { try { a.destroy(); } catch (e) {} });
    a.onError(function () { try { a.destroy(); } catch (e) {} });
    a.play();
  } catch (e) {}
}
export function musicRect(box) {
  return { x: box.right - 96, y: box.top + 2, w: 92, h: 92 };
}
export function drawMusicBtn(ctx, app, box) {
  const r = musicRect(box);
  const cx = r.x + r.w / 2, cy = r.y + 36;
  ctx.fillStyle = 'rgba(43,22,8,0.85)';
  ctx.beginPath(); ctx.arc(cx, cy + 4, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = music.on ? '#ffd23f' : '#c9b896';
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 3.5; ctx.stroke();
  // 音符（手绘，避免字体缺字）
  ctx.strokeStyle = '#2b1608'; ctx.fillStyle = '#2b1608'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 16); ctx.lineTo(cx + 8, cy + 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 16); ctx.quadraticCurveTo(cx + 20, cy - 12, cx + 18, cy - 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + 1, cy + 12, 8, 6, -0.4, 0, Math.PI * 2); ctx.fill();
  if (!music.on) {
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx - 24, cy + 24); ctx.lineTo(cx + 24, cy - 24); ctx.stroke();
  }
  ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 22px ' + app.font;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(music.on ? '音开' : '音关', cx, r.y + 82);
  return r;
}
