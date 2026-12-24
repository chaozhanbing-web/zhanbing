// Feed 场景：首页选难度，单击一档进详情开测（只用独立单击）
import { state, bg, header, levelCards, startBgm, toggleMusic, sfx, musicRect, drawMusicBtn, music } from './shared.js';

export function createScene() {
  let app = null, press = null, rects = [];
  return {
    mount(host) { app = host; press = null; startBgm(); },
    unmount() { press = null; app = null; },
    onLayout() { press = null; },
    cancelPress() { press = null; },
    update() { return false; },
    onPointer(type, p, e) {
      if (!app) return;
      if (type === 'pointerdown') {
        const mr = app.box ? musicRect(app.box) : null;
        if (mr && p.x >= mr.x && p.x <= mr.x + mr.w && p.y >= mr.y && p.y <= mr.y + mr.h) {
          press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, idx: -1 }; app.invalidate(); return;
        }
        const hit = rects.find(r => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
        if (hit) { press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, idx: hit.i }; app.invalidate(); }
        return;
      }
      if (!press || e.pointerId !== press.id) return;
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 22) press.moved = true;
      let action;
      if (type === 'pointerup' && !press.moved && e.timeStamp - press.time <= 750 && press.idx === -1) {
        toggleMusic(); if (music.on) sfx('click');
      } else if (type === 'pointerup' && !press.moved && e.timeStamp - press.time <= 750) {
        sfx('click');
        state.level = press.idx; state.started = true;
        app.vibrate();
        action = 'enter-detail';
      }
      if (type === 'pointerup' || type === 'pointercancel') { press = null; app.invalidate(); }
      return action;
    },
    render(ctx) {
      if (!app) return;
      bg(ctx, app);
      if (!app.box) return;
      const top = header(ctx, app, app.box);
      rects = levelCards(ctx, app, app.box, top + 10, press ? press.idx : -1);
      drawMusicBtn(ctx, app, app.box);
    },
  };
}
