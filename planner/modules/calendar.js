// Planner widget module: calendar (month view; events list; prev/next month)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('calendar')) return;
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var offsetByCard = {};
  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  G.PlannerModules.registerBuiltin({
    id: 'calendar',
    kind: 'widget',
    name: 'Calendar',
    icon: '📅',
    category: 'Time',
    defaults: function () { return { events: [] }; },
    sanitize: function (d, c) {
      d = d || {};
      var events = c.arr(d.events, 200).map(function (ev) {
        ev = ev && typeof ev === 'object' ? ev : {};
        var date = c.str(ev.date, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = '';
        return { id: c.str(ev.id, 24) || c.uid(), title: c.str(ev.title, 80), date: date };
      });
      return { events: events };
    },
    toMarkdown: function (d) {
      return (d.events || []).slice().sort(function (a, b) { return (a.date || '') < (b.date || '') ? -1 : 1; })
        .map(function (e) { return '- ' + (e.date || '') + ' ' + (e.title || ''); }).join('\n');
    },
    stats: function () { return { total: 0, done: 0 }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var key = api.card ? api.card.id : 'w';
      var now = new Date();
      var off = offsetByCard[key] || 0;
      var base = new Date(now.getFullYear(), now.getMonth() + off, 1);
      var y = base.getFullYear(), m = base.getMonth();
      var today = ymd(now);
      var head = h('div', { class: 'calhead' },
        h('button', { class: 'ic', type: 'button', 'aria-label': 'Previous month', onclick: function () { offsetByCard[key] = off - 1; api.rerender(); } }, '‹'),
        h('b', { class: 'calmonth' }, MONTHS[m] + ' ' + y),
        h('button', { class: 'ic', type: 'button', 'aria-label': 'Next month', onclick: function () { offsetByCard[key] = off + 1; api.rerender(); } }, '›'));
      var grid = h('div', { class: 'cal' });
      DAYS.forEach(function (x) { grid.append(h('div', { class: 'calwd' }, x.slice(0, 2))); });
      var firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
      for (var i = 0; i < firstDow; i++) grid.append(h('div', { class: 'cday empty' }));
      var dim = new Date(y, m + 1, 0).getDate();
      for (var dd = 1; dd <= dim; dd++) {
        (function (day) {
          var date = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
          var evs = (d.events || []).filter(function (e) { return e.date === date; });
          var cell = h('div', { class: 'cday' + (date === today ? ' today' : '') + (evs.length ? ' has' : ''), title: evs.map(function (e) { return e.title; }).join(', ') },
            h('span', null, String(day)));
          if (evs.length) cell.append(h('i', { class: 'caldot', 'aria-hidden': 'true' }));
          grid.append(cell);
        })(dd);
      }
      el.append(head, grid);
      var monthEvents = (d.events || []).filter(function (e) { return e.date && e.date.slice(0, 7) === y + '-' + String(m + 1).padStart(2, '0'); })
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (monthEvents.length) {
        el.append(h('ul', { class: 'cal-list' },
          monthEvents.map(function (e) {
            return h('li', null, h('b', null, e.date.slice(8) + ' '), e.title || '(no title)',
              ro ? null : h('button', { class: 'ic del', type: 'button', 'aria-label': 'Delete event', onclick: function () {
                api.undoable('Event deleted', function () { d.events = d.events.filter(function (x) { return x !== e; }); });
              } }, '×'));
          })));
      } else el.append(h('p', { class: 'hint' }, 'No events this month.'));
      if (!ro) {
        var t = h('input', { type: 'text', placeholder: 'Event', maxlength: 80, 'aria-label': 'Event title' });
        var dt = h('input', { type: 'date', value: today, 'aria-label': 'Event date' });
        var add = function () {
          if (!t.value.trim() || !dt.value) return;
          api.act(function () { d.events.push({ id: api.util.uid(), title: t.value.trim().slice(0, 80), date: dt.value }); });
          api.rerender();
        };
        t.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
        el.append(h('div', { class: 'row caladd' }, t, dt, h('button', { class: 'btn sm', type: 'button', onclick: add }, 'Add')));
      }
    },
    size: { w: 340, h: 320, min: [280, 260] }
  });
})(window);
