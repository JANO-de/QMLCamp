// Planner block module: date/countdown
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('date-countdown')) return;
  function daysLeft(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return null;
    var p = date.split('-');
    var t = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
    if (!isFinite(t)) return null;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return Math.round((t - today) / 864e5);
  }
  G.PlannerModules.registerBuiltin({
    id: 'date-countdown',
    kind: 'block',
    name: 'Date / Countdown',
    icon: '⏲',
    category: 'Time',
    defaults: function () { return { label: '', date: '' }; },
    sanitize: function (d, c) { d = d || {}; return { label: c.str(d.label, 80), date: c.str(d.date, 10) }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      if (api.mode === 'view') {
        var n = daysLeft(d.date);
        var txt = n === null ? '' : n === 0 ? 'today' : n > 0 ? 'in ' + n + ' day' + (n === 1 ? '' : 's') : n === -1 ? 'yesterday' : Math.abs(n) + ' days ago';
        el.append(h('div', { class: 'cd-row' },
          h('span', { class: 'cd-label' }, d.label || (d.date || 'No date')),
          h('span', { class: 'cd-date' }, d.date || ''),
          txt ? h('span', { class: 'cd-days' + (n > 0 && n <= 7 ? ' soon' : '') }, txt) : null));
        return;
      }
      var l = h('input', { type: 'text', placeholder: 'Label', value: d.label || '', maxlength: 80, 'aria-label': 'Countdown label' });
      var dt = h('input', { type: 'date', value: d.date || '', 'aria-label': 'Date' });
      l.addEventListener('input', function () { api.edit('dcl:' + api.block.id, function () { d.label = l.value; }); });
      dt.addEventListener('change', function () { api.edit('dcd:' + api.block.id, function () { d.date = dt.value; }); });
      el.append(h('div', { class: 'row' }, l, dt));
    },
    toMarkdown: function (d) { return d.label ? d.label + (d.date ? ': ' + d.date : '') : d.date || ''; },
    stats: function () { return { total: 0, done: 0 }; }
  });
})(window);
