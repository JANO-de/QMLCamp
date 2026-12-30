// Planner block module: habit-row (one habit, 7 days; toggle works in both modes)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('habit-row')) return;
  var NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  G.PlannerModules.registerBuiltin({
    id: 'habit-row',
    kind: 'block',
    name: 'Habit',
    icon: '✓',
    category: 'Organise',
    defaults: function () { return { habit: '', days: [false, false, false, false, false, false, false] }; },
    sanitize: function (d, c) {
      d = d || {};
      var days = Array.isArray(d.days) ? d.days.slice(0, 7).map(function (x) { return !!x; }) : [];
      while (days.length < 7) days.push(false);
      return { habit: c.str(d.habit, 80), days: days };
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      if (api.mode === 'view') el.append(h('div', { class: 'habit-name' }, d.habit || 'Habit'));
      else {
        var inp = h('input', { type: 'text', value: d.habit || '', placeholder: 'Habit name', maxlength: 80, 'aria-label': 'Habit name' });
        inp.addEventListener('input', function () { api.edit('habit:' + api.block.id, function () { d.habit = inp.value; }); });
        el.append(inp);
      }
      var row = h('div', { class: 'hrow', role: 'group', 'aria-label': 'Days' });
      NAMES.forEach(function (lab, i) {
        var b = h('button', { type: 'button', class: d.days[i] ? 'on' : '', 'aria-label': lab, 'aria-pressed': String(!!d.days[i]) }, lab.slice(0, 1));
        b.addEventListener('click', function () {
          api.act(function () { d.days[i] = !d.days[i]; });
          b.classList.toggle('on', !!d.days[i]);
          b.setAttribute('aria-pressed', String(!!d.days[i]));
        });
        row.append(b);
      });
      el.append(row);
    },
    stats: function (d) {
      d = d || {};
      var days = Array.isArray(d.days) ? d.days : [];
      return { total: days.length || 7, done: days.filter(function (x) { return x; }).length };
    },
    toMarkdown: function (d) {
      return (d.habit || 'Habit') + ' [' + (Array.isArray(d.days) ? d.days.map(function (x) { return x ? 'x' : '.'; }).join('') : '.......') + ']';
    }
  });
})(window);
