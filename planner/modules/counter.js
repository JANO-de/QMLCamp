// Planner widget module: counter (+/- tally)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('counter')) return;
  G.PlannerModules.registerBuiltin({
    id: 'counter',
    kind: 'widget',
    name: 'Counter',
    icon: '#',
    category: 'Organise',
    defaults: function () { return { label: 'Counter', value: 0, step: 1 }; },
    sanitize: function (d, c) {
      d = d || {};
      var step = c.num(d.step, 1000) || 1;
      if (step < 1) step = 1;
      return { label: c.str(d.label, 80) || 'Counter', value: c.num(d.value, 1000000), step: step };
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var val = h('b', { class: 'cnt-val', 'aria-live': 'polite' }, String(d.value));
      var bump = function (sign) {
        api.act(function () { d.value = Math.max(0, Math.min(1000000, d.value + sign * d.step)); });
        val.textContent = String(d.value);
      };
      el.append(h('div', { class: 'counter' },
        h('button', { class: 'btn sm', type: 'button', 'aria-label': 'Decrease', onclick: function () { bump(-1); } }, '−'),
        val,
        h('button', { class: 'btn sm', type: 'button', 'aria-label': 'Increase', onclick: function () { bump(1); } }, '+')));
      if (!ro) {
        var lab = h('input', { type: 'text', value: d.label, maxlength: 80, placeholder: 'Label', 'aria-label': 'Counter label' });
        lab.addEventListener('input', function () { api.edit('cntl:' + api.card.id, function () { d.label = lab.value; }); });
        var st = h('input', { type: 'number', min: 1, max: 1000, value: d.step, 'aria-label': 'Step' });
        st.addEventListener('input', function () { api.edit('cnts:' + api.card.id, function () { d.step = Math.max(1, Math.min(1000, Math.round(Number(st.value)) || 1)); }); });
        el.append(h('div', { class: 'row' }, lab, st));
      }
    },
    toMarkdown: function (d) { return (d.label || 'Counter') + ': ' + d.value; },
    stats: function () { return { total: 0, done: 0 }; },
    size: { w: 220, h: 160, min: [180, 120] }
  });
})(window);
