// 详情场景：答题 / 结果 / 选难度。80 题题库随机抽 10，选项洗牌，河南腔音频。
import { LEVELS, state, bg, header, levelCards, rr, wrapText, startBgm, toggleMusic, sfx, duckBgm, musicRect, drawMusicBtn } from './shared.js';
import { BANK } from './bank.js';

const NAMES = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  return arr;
}
function grade(levelIdx, correct) {
  const m = LEVELS[levelIdx];
  if (correct >= 10) {
    if (levelIdx === 4) return { title: '中原活字典', comment: '地狱级十题全中！奏是、多咱、圪蹴都难不住恁，这河南话，胡辣汤都得给你多盛一勺。' };
    if (levelIdx === 3) return { title: '老乡本乡', comment: '困难级满分！屋里、现眼这些弯弯绕都门儿清，回老家赶集，摊主一听就知道是自己人。' };
    return { title: m.name + '级满分', comment: m.name + '级十题全中，底子扎实。敢不敢往上一档挑战挑战？' };
  }
  if (correct >= 8) return { title: levelIdx === 4 ? '地狱级老乡' : '地道河南人', comment: m.name + '级答对 ' + correct + ' 题，就差一口气满分。走在郑州街头没人敢拿你当外地人，恁这水平，中！' };
  if (correct >= 6) return { title: '半个老乡', comment: m.name + '级大半都听懂了，日常唠嗑没问题。再回老家住半个月，保准更得劲。' };
  if (correct >= 4) return { title: '听懂胡辣汤', comment: '入门了入门了。至少点胡辣汤、说句「中」不成问题，继续练，俺看好恁。' };
  return { title: '中原过客', comment: '没事儿，谁还不是从「弄啥嘞」学起的。换个低一档的练练，再测一次，恁肯定中！' };
}

export function createScene() {
  let app = null, press = null, hits = [];
  let screen = 'home';
  let levelIdx = 0, questions = [], idx = 0, score = 0, correct = 0, combo = 0, bestCombo = 0;
  let answered = false, playsUsed = 0, results = [], order = [], chosen = -1, hint = '';
  let audio = null, playing = false;

  function ensureAudio() {
    if (audio) return audio;
    audio = dy.createInnerAudioContext();
    audio.onEnded(() => { playing = false; duckBgm(false); if (app) app.invalidate(); });
    audio.onPause(() => { playing = false; duckBgm(false); if (app) app.invalidate(); });
    audio.onPlay(() => { playing = true; duckBgm(true); if (app) app.invalidate(); });
    audio.onError(() => { playing = false; duckBgm(false); hint = '语音加载失败，再点一次试试'; if (app) app.invalidate(); });
    return audio;
  }
  function playsLeft() {
    const limit = LEVELS[levelIdx].replays;
    return limit === 0 ? Infinity : limit - playsUsed;
  }
  function loadQuestion() {
    answered = false; playsUsed = 0; chosen = -1; playing = false;
    hint = '点大按钮，听一句河南话';
    order = shuffle([0, 1, 2, 3]);
    const a = ensureAudio();
    a.stop();
    a.src = 'detail/assets/audio/' + questions[idx].audio;
  }
  function start(li) {
    levelIdx = li;
    questions = shuffle(BANK[li]).slice(0, 10);
    idx = 0; score = 0; correct = 0; combo = 0; bestCombo = 0; results = [];
    screen = 'quiz';
    loadQuestion();
  }
  function play() {
    const a = ensureAudio();
    if (playing) { a.pause(); return; }
    if (!answered && playsLeft() <= 0) { sfx('denied'); hint = '这一档就给听这么多遍，凭印象选一个吧'; return; }
    if (!answered) playsUsed++;
    a.seek(0);
    a.play();
    if (!answered) hint = playsLeft() > 0 ? '听清了吗？可以再点一次重听' : '最后一遍听完了，选答案吧';
    else hint = '原句揭晓，点大按钮可再听一遍';
  }
  function choose(optIdx) {
    if (answered) return;
    if (playsUsed === 0) { sfx('denied'); hint = '先点大按钮听一句，再选答案'; return; }
    answered = true; chosen = optIdx;
    ensureAudio().pause(); playing = false;
    const q = questions[idx];
    const right = optIdx === q.answer;
    results.push(right);
    if (right) { correct++; combo++; bestCombo = Math.max(bestCombo, combo); score += LEVELS[levelIdx].points; }
    else combo = 0;
    hint = '原句揭晓，点大按钮可再听一遍';
    sfx(right ? 'correct' : 'wrong');
    app.vibrate();
  }
  function act(id) {
    if (id === 'music') { toggleMusic(); return; }
    if (id.startsWith('level:')) { sfx('click'); start(Number(id.slice(6))); }
    else if (id === 'play') { sfx('click'); play(); }
    else if (id.startsWith('opt:')) choose(Number(id.slice(4)));
    else if (id === 'next') {
      sfx('click'); idx++;
      if (idx < questions.length) loadQuestion();
      else { screen = 'result'; sfx(correct >= 6 ? 'pass' : 'finish'); }
    }
    else if (id === 'quit' || id === 'change') { sfx('click'); ensureAudio().stop(); playing = false; duckBgm(false); screen = 'home'; }
    else if (id === 'again') { sfx('click'); start(levelIdx); }
    else if (id === 'nextlevel') { sfx('click'); start(levelIdx + 1); }
  }
  function button(ctx, x, y, w, h, label, id, fill, fg, fontSize) {
    hits.push({ x, y, w, h, id });
    ctx.fillStyle = 'rgba(43,22,8,0.85)'; rr(ctx, x, y + 6, w, h, 24); ctx.fill();
    ctx.fillStyle = press && press.id2 === id ? '#ffe9b8' : fill; rr(ctx, x, y, w, h, 24); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 24); ctx.stroke();
    ctx.fillStyle = fg; ctx.font = '900 ' + (fontSize || 34) + 'px ' + app.font;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 2);
  }
  function renderHome(ctx, box) {
    const top = header(ctx, app, box);
    const rects = levelCards(ctx, app, box, top + 10, -1);
    rects.forEach(r => hits.push({ x: r.x, y: r.y, w: r.w, h: r.h, id: 'level:' + r.i }));
  }
  function renderQuiz(ctx, box) {
    const cx = (box.left + box.right) / 2;
    const w = Math.min(box.right - box.left, 620);
    const x = cx - w / 2;
    const m = LEVELS[levelIdx];
    const q = questions[idx];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = m.color; rr(ctx, x, box.top + 4, 150, 54, 27); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 3; rr(ctx, x, box.top + 4, 150, 54, 27); ctx.stroke();
    ctx.fillStyle = '#fff7e0'; ctx.font = '900 30px ' + app.font;
    ctx.fillText(m.name + '级', x + 75, box.top + 33);
    ctx.fillStyle = 'rgba(43,22,8,0.45)'; rr(ctx, cx - 120, box.top + 4, 240, 54, 27); ctx.fill();
    ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 28px ' + app.font;
    ctx.fillText('得分 ' + score + (combo >= 2 ? ' · 连对' + combo : ''), cx, box.top + 33);
    hits.push({ x: x + w - 230, y: box.top, w: 120, h: 62, id: 'quit' });
    ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 28px ' + app.font;
    ctx.fillText('退出', x + w - 170, box.top + 33);
    const segY = box.top + 78, segW = (w - 45) / 10;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i < results.length ? (results[i] ? '#ffd23f' : '#3f3f46') : (i === idx ? '#fff7e0' : 'rgba(255,247,224,0.25)');
      rr(ctx, x + i * (segW + 5), segY, segW, 14, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 28px ' + app.font; ctx.textAlign = 'left';
    ctx.fillText('第 ' + (idx + 1) + ' / 10 题', x, segY + 44);
    ctx.textAlign = 'right';
    if (m.replays > 0 && !answered) ctx.fillText(playsLeft() > 0 ? '还能听 ' + playsLeft() + ' 遍' : '听的次数用完了', x + w, segY + 44);
    ctx.textAlign = 'center';
    const cardY = segY + 74;
    const cardH = answered ? 460 : 420;
    ctx.fillStyle = 'rgba(43,22,8,0.85)'; rr(ctx, x, cardY + 8, w, cardH, 34); ctx.fill();
    ctx.fillStyle = '#fff7e0'; rr(ctx, x, cardY, w, cardH, 34); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4; rr(ctx, x, cardY, w, cardH, 34); ctx.stroke();
    const pr = 80, pcx = cx, pcy = cardY + 122;
    hits.push({ x: pcx - pr, y: pcy - pr, w: pr * 2, h: pr * 2, id: 'play' });
    ctx.fillStyle = (!answered && playsLeft() <= 0) ? '#9a8f85' : '#e63946';
    ctx.beginPath(); ctx.arc(pcx, pcy, pr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#fff7e0';
    if (playing) { ctx.fillRect(pcx - 26, pcy - 34, 18, 68); ctx.fillRect(pcx + 10, pcy - 34, 18, 68); }
    else { ctx.beginPath(); ctx.moveTo(pcx - 22, pcy - 38); ctx.lineTo(pcx - 22, pcy + 38); ctx.lineTo(pcx + 42, pcy); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#2b1608'; ctx.font = '900 ' + (answered ? 38 : 44) + 'px ' + app.font;
    if (answered) wrapText(ctx, '「' + q.phrase + '」', cx, pcy + 132, w - 70, 50, 2);
    else ctx.fillText('？？？', cx, pcy + 132);
    ctx.fillStyle = '#7a4a12'; ctx.font = 'bold 27px ' + app.font;
    wrapText(ctx, hint, cx, cardY + cardH - 40, w - 60, 36, 1);
    let oy = cardY + cardH + 22;
    const letters = ['A', 'B', 'C', 'D'];
    order.forEach((optIdx, pos) => {
      const label = q.options[optIdx];
      ctx.font = 'bold 30px ' + app.font;
      const lines = Math.max(1, Math.ceil(ctx.measureText(label).width / (w - 150)));
      const oh = Math.max(88, lines * 42 + 32);
      hits.push({ x, y: oy, w, h: oh, id: 'opt:' + optIdx });
      let fill = '#fff7e0', fg = '#2b1608';
      if (answered) {
        if (optIdx === q.answer) { fill = '#16a34a'; fg = '#ffffff'; }
        else if (optIdx === chosen) { fill = '#dc2626'; fg = '#ffffff'; }
        else { fill = 'rgba(255,247,224,0.55)'; fg = 'rgba(43,22,8,0.55)'; }
      }
      ctx.fillStyle = 'rgba(43,22,8,0.85)'; rr(ctx, x, oy + 5, w, oh, 22); ctx.fill();
      ctx.fillStyle = press && press.id2 === 'opt:' + optIdx && !answered ? '#ffe9b8' : fill;
      rr(ctx, x, oy, w, oh, 22); ctx.fill();
      ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 3.5; rr(ctx, x, oy, w, oh, 22); ctx.stroke();
      ctx.fillStyle = answered && (optIdx === q.answer || optIdx === chosen) ? '#ffffff' : '#b91c1c';
      ctx.font = '900 32px ' + app.font; ctx.textAlign = 'center';
      ctx.fillText(letters[pos], x + 48, oy + oh / 2 + 2);
      ctx.fillStyle = fg; ctx.font = 'bold 30px ' + app.font; ctx.textAlign = 'left';
      let line = '', ly = oy + oh / 2 - (lines - 1) * 21;
      for (const ch of label) {
        if (ctx.measureText(line + ch).width > w - 150 && line) { ctx.fillText(line, x + 92, ly); ly += 42; line = ch; }
        else line += ch;
      }
      if (line) ctx.fillText(line, x + 92, ly);
      oy += oh + 14;
    });
    ctx.textAlign = 'center';
    if (answered) {
      const right = chosen === q.answer;
      ctx.fillStyle = right ? '#ffd23f' : '#ffb3ab'; ctx.font = '900 36px ' + app.font;
      ctx.fillText(right ? (combo >= 3 ? '中！连对 ' + combo + ' 题，+' + m.points + ' 分' : '中！答对了，+' + m.points + ' 分') : '哎呀，听岔了', cx, oy + 24);
      ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 27px ' + app.font;
      const n = wrapText(ctx, q.explain, cx, oy + 74, w - 30, 38, 3);
      const by = Math.min(box.bottom - 100, oy + 74 + n * 38 + 14);
      button(ctx, x, by, w, 92, idx === 9 ? '看我的河南话等级' : '下一题', 'next', '#ffd23f', '#2b1608', 38);
    }
  }
  function renderResult(ctx, box) {
    const cx = (box.left + box.right) / 2;
    const w = Math.min(box.right - box.left, 620);
    const x = cx - w / 2;
    const m = LEVELS[levelIdx];
    const g = grade(levelIdx, correct);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const cardY = box.top + 24, cardH = 740;
    ctx.fillStyle = 'rgba(43,22,8,0.85)'; rr(ctx, x, cardY + 8, w, cardH, 36); ctx.fill();
    ctx.fillStyle = '#fff7e0'; rr(ctx, x, cardY, w, cardH, 36); ctx.fill();
    ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 4; rr(ctx, x, cardY, w, cardH, 36); ctx.stroke();
    ctx.fillStyle = '#b91c1c'; ctx.font = 'bold 30px ' + app.font;
    ctx.fillText(m.name + '级 · 河南话等级鉴定', cx, cardY + 64);
    ctx.fillStyle = '#2b1608'; ctx.font = '900 150px ' + app.font;
    ctx.fillText(NAMES[Math.max(0, correct - 1)] + '级', cx, cardY + 214);
    ctx.fillStyle = '#e63946'; ctx.font = '900 56px ' + app.font;
    ctx.fillText(g.title, cx, cardY + 332);
    ctx.fillStyle = '#5b3a16'; ctx.font = 'bold 29px ' + app.font;
    wrapText(ctx, g.comment, cx, cardY + 410, w - 90, 42, 4);
    const stats = [['得分', String(score)], ['答对', correct + '/10'], ['最高连对', String(bestCombo)]];
    stats.forEach((s, i) => {
      const sx = x + w * (i + 0.5) / 3;
      ctx.fillStyle = '#2b1608'; ctx.font = '900 46px ' + app.font;
      ctx.fillText(s[1], sx, cardY + 622);
      ctx.fillStyle = '#7a4a12'; ctx.font = 'bold 26px ' + app.font;
      ctx.fillText(s[0], sx, cardY + 674);
    });
    let by = cardY + cardH + 32;
    if (levelIdx < 4 && correct >= 6) {
      button(ctx, x, by, w, 98, '挑战下一档：' + LEVELS[levelIdx + 1].name + '级', 'nextlevel', '#ffd23f', '#2b1608', 38);
      by += 122;
    }
    const half = (w - 20) / 2;
    button(ctx, x, by, half, 94, '再测一次', 'again', '#fff7e0', '#2b1608', 34);
    button(ctx, x + half + 20, by, half, 94, '换个难度', 'change', '#fff7e0', '#2b1608', 34);
    ctx.fillStyle = 'rgba(255,233,184,0.9)'; ctx.font = 'bold 26px ' + app.font;
    ctx.fillText('在评论区晒出你的等级，看看谁是老乡本乡', cx, by + 146);
  }
  return {
    mount(host) {
      app = host; press = null; startBgm();
      if (state.started) { state.started = false; start(state.level); }
    },
    unmount() { press = null; if (audio) audio.pause(); playing = false; duckBgm(false); app = null; },
    onLayout() { press = null; },
    cancelPress() { press = null; },
    update() { return false; },
    onPointer(type, p, e) {
      if (!app) return;
      if (type === 'pointerdown') {
        const hit = hits.find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
        if (hit) { press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, id2: hit.id }; app.invalidate(); }
        return;
      }
      if (!press || e.pointerId !== press.id) return;
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 26) press.moved = true;
      if (type === 'pointerup' && !press.moved && e.timeStamp - press.time <= 900) act(press.id2);
      if (type === 'pointerup' || type === 'pointercancel') { press = null; app.invalidate(); }
    },
    render(ctx) {
      if (!app) return;
      bg(ctx, app);
      if (!app.box) return;
      hits = [];
      const mr = musicRect(app.box);
      hits.push({ x: mr.x, y: mr.y, w: mr.w, h: mr.h, id: 'music' });
      if (screen === 'quiz') renderQuiz(ctx, app.box);
      else if (screen === 'result') renderResult(ctx, app.box);
      else renderHome(ctx, app.box);
      drawMusicBtn(ctx, app, app.box);
    },
  };
}
