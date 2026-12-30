// Planner widget module: inspiration (quote card)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('inspiration')) return;
  G.PlannerModules.registerBuiltin({
    id: 'inspiration',
    kind: 'widget',
    name: 'Inspiration',
    icon: '❝',
    category: 'Quick',
    defaults: function () { return { text: 'Keep going.', author: '' }; },
    sanitize: function (d, c) { d = d || {}; return { text: c.str(d.text, 2000), author: c.str(d.author, 80) }; },
    render: function (el, api) {
      var d = api.get();
      var h = G.PlannerUI.h;
      el.append(h('blockquote', { class: 'bq big' }, d.text || '', d.author ? h('cite', null, '— ' + d.author) : null));
      if (api.mode === 'edit') {
        var ta = h('textarea', { class: 'notearea', rows: 3, maxlength: 2000, placeholder: 'Quote…', 'aria-label': 'Quote text' });
        ta.value = d.text || '';
        var au = h('input', { type: 'text', placeholder: 'Author', maxlength: 80, value: d.author || '', 'aria-label': 'Author' });
        ta.addEventListener('input', function () { api.edit('insp:' + api.card.id, function () { d.text = ta.value; }); });
        au.addEventListener('input', function () { api.edit('inspa:' + api.card.id, function () { d.author = au.value; }); });
        el.append(ta, h('div', { class: 'row' }, au));
      }
    },
    toMarkdown: function (d) { return '> ' + (d.text || '') + (d.author ? '\n> — ' + d.author : ''); },
    stats: function () { return { total: 0, done: 0 }; },
    size: { w: 280, h: 200, min: [200, 140] }
  });
})(window);
