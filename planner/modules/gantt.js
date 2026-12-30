// Planner widget module: gantt (timeline lite: start date + length in days)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('gantt')) return;
  function parseDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return null;
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function dayDiff(a, b) { return Math.round((b.getTime() - a.getTime()) / 864e5); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  G.PlannerModules.registerBuiltin({
    id: 'gantt',
    kind: 'widget',
    name: 'Timeline',
    icon: '▤',
    category: 'Time',
    defaults: function () { return { tasks: [] }; },
    sanitize: function (d, c) {
      d = d || {};
      var tasks = c.arr(d.tasks, 60).map(function (t) {
        t = t && typeof t === 'object' ? t : {};
        var start = c.str(t.start, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) start = '';
        var days = c.num(t.days, 120);
        if (days < 1) days = 1;
        return { id: c.str(t.id, 24) || c.uid(), title: c.str(t.title, 80), start: start, days: days };
      });
      return { tasks: tasks };
    },
    stats: function () { return { total: 0, done: 0 }; },
    toMarkdown: function (d) {
      return (d.tasks || []).map(function (t) { return '- ' + (t.start || '?') + ' (' + t.days + 'd) ' + (t.title || ''); }).join('\n');
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var valid = (d.tasks || []).map(function (t) {
        var s = parseDate(t.start);
        return s ? { t: t, s: s, e: addDays(s, Math.max(1, t.days) - 1) } : null;
      }).filter(Boolean);
      if (!valid.length) {
        el.append(h('p', { class: 'hint' }, 'Add tasks with a start date (YYYY-MM-DD).'));
      } else {
        var lo = valid.reduce(function (m, x) { return x.s < m ? x.s : m; }, valid[0].s);
        var hi = valid.reduce(function (m, x) { return x.e > m ? x.e : m; }, valid[0].e);
        var total = Math.min(120, Math.max(1, dayDiff(lo, hi) + 1));
        var wrap = h('div', { class: 'gantt' });
        (d.tasks || []).forEach(function (t) {
          var s = parseDate(t.start);
          var bar = h('i');
          if (s) {
            var off = dayDiff(lo, s);
            var span = Math.max(1, Math.min(total - off, t.days));
            if (off < total && span > 0) {
              bar.style.left = (off / total * 100) + '%';
              bar.style.width = Math.max(2, (span / total * 100)) + '%';
            }
          }
          var row = h('div', { class: 'g-row' }, h('span', { class: 'g-name' }, t.title || '(task)'), h('div', { class: 'g-track' }, bar));
          if (!ro) row.append(h('button', { class: 'ic del', type: 'button', 'aria-label': 'Delete task', onclick: function () {
            api.undoable('Task deleted', function () { d.tasks = d.tasks.filter(function (x) { return x !== t; }); });
          } }, '×'));
          wrap.append(row);
        });
        wrap.append(h('div', { class: 'g-axis' }, h('span', null, iso(lo)), h('span', null, total + ' days'), h('span', null, iso(addDays(lo, total - 1)))));
        el.append(wrap);
      }
      if (!ro) {
        var now = new Date();
        var title = h('input', { type: 'text', placeholder: 'Task', maxlength: 80, 'aria-label': 'Timeline task title' });
        var start = h('input', { type: 'date', value: iso(now), 'aria-label': 'Start date' });
        var days = h('input', { type: 'number', min: 1, max: 120, value: 3, 'aria-label': 'Days' });
        var add = function () {
          if (!title.value.trim() || !start.value) return;
          api.act(function () {
            d.tasks.push({ id: api.util.uid(), title: title.value.trim().slice(0, 80), start: start.value, days: Math.max(1, Math.min(120, Math.round(Number(days.value)) || 1)) });
          });
          api.rerender();
        };
        title.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
        el.append(h('div', { class: 'row gadd' }, title, start, days, h('button', { class: 'btn sm', type: 'button', onclick: add }, 'Add')));
      }
    },
    size: { w: 420, h: 280, min: [300, 180] }
  });
})(window);
