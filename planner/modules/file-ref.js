// Planner block module: file-ref
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('file-ref')) return;
  G.PlannerModules.registerBuiltin({
    id: 'file-ref',
    kind: 'block',
    name: 'File ref',
    icon: '📎',
    category: 'Links',
    defaults: function () { return { name: '', url: '' }; },
    sanitize: function (d, c) { d = d || {}; return { name: c.str(d.name, 80), url: c.str(d.url, 500) }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      if (api.mode === 'view') {
        var u = api.util.safeUrl(d.url);
        el.append(h('p', { class: 'fileref' }, '📎 ',
          u ? h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, d.name || u) : (d.name || d.url || 'File')));
        return;
      }
      var n = h('input', { type: 'text', placeholder: 'Name', value: d.name || '', maxlength: 80, 'aria-label': 'File name' });
      var u2 = h('input', { type: 'text', placeholder: 'https://… or a path', value: d.url || '', maxlength: 500, 'aria-label': 'File URL or path' });
      n.addEventListener('input', function () { api.edit('frn:' + api.block.id, function () { d.name = n.value; }); });
      u2.addEventListener('input', function () { api.edit('fru:' + api.block.id, function () { d.url = u2.value; }); });
      el.append(h('div', { class: 'row' }, n, u2));
    },
    toMarkdown: function (d) { return d.url ? '[' + (d.name || d.url) + '](' + d.url + ')' : (d.name || ''); },
    stats: function () { return { total: 0, done: 0 }; }
  });
})(window);
