// Planner widget module: weekly-planner (7 day cells with a note each)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('weekly-planner')) return;
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  G.PlannerModules.registerBuiltin({
    id: 'weekly-planner',
    kind: 'widget',
    name: 'Weekly planner',
    icon: '🗓',
    category: 'Time',
    defaults: function () { return { days: ['', '', '', '', '', '', ''] }; },
    sanitize: function (d, c) {
      d = d || {};
      var days = c.arr(d.days, 7).map(function (x) { return c.str(x, 500); });
      while (days.length < 7) days.push('');
      return { days: days.slice(0, 7) };
    },
    toMarkdown: function (d) {
      return DAYS.map(function (name, i) { return '**' + name + '**: ' + ((d.days || [])[i] || ''); }).join('\n');
    },
    stats: function () { return { total: 0, done: 0 }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var grid = h('div', { class: 'wk' });
      DAYS.forEach(function (name, i) {
        var cell = h('div', { class: 'wk-day' }, h('b', null, name));
        if (ro) cell.append(h('p', { class: 'wk-txt' }, (d.days || [])[i] || ''));
        else {
          var ta = h('textarea', { class: 'wk-in', rows: 2, maxlength: 500, placeholder: 'Plan…', 'aria-label': name });
          ta.value = (d.days || [])[i] || '';
          ta.addEventListener('input', function () { api.edit('wk:' + api.card.id + ':' + i, function () { d.days[i] = ta.value; }); });
          cell.append(ta);
        }
        grid.append(cell);
      });
      el.append(grid);
    },
    size: { w: 420, h: 300, min: [280, 200] }
  });
})(window);
