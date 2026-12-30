// Planner widget module: text (free text / markdown)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('text')) return;
  G.PlannerModules.registerBuiltin({
    id: 'text',
    kind: 'widget',
    name: 'Text',
    icon: 'T',
    category: 'Quick',
    defaults: function () { return { text: '' }; },
    sanitize: function (d, c) { d = d || {}; return { text: c.str(d.text, 10000) }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      if (api.mode === 'view') {
        if (d.text) el.append(h('div', { class: 'md' }, UI.md(d.text)));
        else el.append(h('p', { class: 'hint' }, 'Empty text.'));
        return;
      }
      var area = h('textarea', { class: 'notearea', rows: 5, maxlength: 10000, placeholder: 'Write markdown…', 'aria-label': 'Text' });
      area.value = d.text || '';
      area.addEventListener('input', function () { api.edit('text:' + api.card.id, function () { d.text = area.value; }); });
      el.append(area);
    },
    toMarkdown: function (d) { return d.text || ''; },
    stats: function () { return { total: 0, done: 0 }; },
    size: { w: 320, h: 200, min: [220, 120] }
  });
})(window);
