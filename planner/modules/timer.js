// Planner widget module: timer (pomodoro-style countdown; config persisted, clock is runtime only)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('timer')) return;
  var timers = {};
  G.PlannerModules.registerBuiltin({
    id: 'timer',
    kind: 'widget',
    name: 'Timer',
    icon: '⏱',
    category: 'Time',
    defaults: function () { return { label: 'Focus', minutes: 25 }; },
    sanitize: function (d, c) {
      d = d || {};
      var m = c.num(d.minutes, 600);
      if (m < 1) m = 25;
      return { label: c.str(d.label, 40) || 'Timer', minutes: m };
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var key = api.card ? api.card.id : 'w';
      var st = timers[key];
      if (!st) st = timers[key] = { left: d.minutes * 60, running: false, endAt: 0, iv: 0 };
      if (!st.running && st.left > d.minutes * 60) st.left = d.minutes * 60;
      var disp = h('div', { class: 'tm-disp', role: 'timer' });
      var fmt = function (s) {
        s = Math.max(0, Math.round(s));
        return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      };
      var paint = function () {
        disp.textContent = fmt(st.left);
        if (!el.isConnected && st.running) { clearInterval(st.iv); st.running = false; }
      };
      var stop = function () { clearInterval(st.iv); st.iv = 0; st.running = false; };
      var start = function () {
        if (st.running) return;
        if (st.left <= 0) st.left = d.minutes * 60;
        st.running = true;
        st.endAt = Date.now() + st.left * 1000;
        st.iv = setInterval(function () {
          st.left = (st.endAt - Date.now()) / 1000;
          paint();
          if (st.left <= 0) { stop(); st.left = 0; paint(); api.toast((d.label || 'Timer') + ' finished!'); }
        }, 250);
      };
      var reset = function () { stop(); st.left = d.minutes * 60; paint(); };
      paint();
      el.append(h('div', { class: 'tm-label' }, d.label || 'Timer'), disp,
        h('div', { class: 'tm-ctl' },
          h('button', { class: 'btn sm', type: 'button', onclick: start }, 'Start'),
          h('button', { class: 'btn sm', type: 'button', onclick: function () { stop(); } }, 'Pause'),
          h('button', { class: 'btn sm', type: 'button', onclick: reset }, 'Reset')));
      if (!ro) {
        var lab = h('input', { type: 'text', value: d.label || '', maxlength: 40, placeholder: 'Label', 'aria-label': 'Timer label' });
        var min = h('input', { type: 'number', min: 1, max: 600, value: d.minutes, 'aria-label': 'Minutes' });
        lab.addEventListener('input', function () { api.edit('tml:' + key, function () { d.label = lab.value; }); });
        min.addEventListener('change', function () {
          api.edit('tmm:' + key, function () { d.minutes = Math.max(1, Math.min(600, Math.round(Number(min.value)) || 25)); });
          reset();
        });
        el.append(h('div', { class: 'row' }, lab, min));
      }
    },
    toMarkdown: function (d) { return d.label + ': ' + d.minutes + ' min'; },
    stats: function () { return { total: 0, done: 0 }; },
    size: { w: 240, h: 200, min: [200, 150] }
  });
})(window);
