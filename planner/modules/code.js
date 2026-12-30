// Planner block module: code
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('code')) return;
  G.PlannerModules.registerBuiltin({
    id: 'code',
    kind: 'block',
    name: 'Code',
    icon: '</>',
    category: 'Text',
    defaults: function () { return { text: '', lang: '' }; },
    sanitize: function (d, c) { d = d || {}; return { text: c.str(d.text, 10000), lang: c.str(d.lang, 20) }; },
    render: function (el, api) {
      var d = api.get();
      var h = G.PlannerUI.h;
      if (api.mode === 'view') {
        el.append(h('pre', { class: 'code-read' }, h('code', null, d.text || '')));
        return;
      }
      var lang = h('input', { class: 'lang', type: 'text', placeholder: 'lang', maxlength: 20, value: d.lang || '', 'aria-label': 'Language' });
      lang.addEventListener('input', function () { api.edit('codel:' + api.block.id, function () { d.lang = lang.value; }); });
      var area = h('textarea', { class: 'codearea', rows: 6, maxlength: 10000, placeholder: 'Code\u2026', 'aria-label': 'Code', spellcheck: 'false' });
      area.value = d.text || '';
      area.addEventListener('input', function () { api.edit('code:' + api.block.id, function () { d.text = area.value; }); });
      el.append(lang, area);
    },
    toMarkdown: function (d) { return '```' + (d.lang || '') + '\n' + (d.text || '') + '\n```'; },
    stats: function () { return { total: 0, done: 0 }; }
  });
})(window);
