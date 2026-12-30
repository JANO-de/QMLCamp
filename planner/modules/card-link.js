// Planner block module: card-link (jumps to a card of any category)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('card-link')) return;
  function findCard(cat, id) {
    var out = [];
    cat.cards.forEach(function (k) { if (k.id === id) out.push(k); });
    return out[0] || null;
  }
  G.PlannerModules.registerBuiltin({
    id: 'card-link',
    kind: 'block',
    name: 'Card link',
    icon: '→',
    category: 'Links',
    defaults: function () { return { cardId: '', label: '' }; },
    sanitize: function (d, c) { d = d || {}; return { cardId: c.str(d.cardId, 20), label: c.str(d.label, 80) }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      var app = G.PlannerApp;
      var cats = app && app.store ? app.store.categories : [];
      var target = null, targetCat = null;
      cats.forEach(function (cat) {
        var c = findCard(cat, d.cardId);
        if (c) { target = c; targetCat = cat; }
      });
      var jump = function () {
        if (!target || !app) return;
        var id = target.id;
        app.store.current = targetCat.id;
        app.selected = null;
        app.multi = [];
        app.editing = false;
        app.mode = 'canvas';
        app.save(true);
        app.render();
        if (app.canvas) { app.canvas.select(id); app.canvas.centerOn(id, 1); app.canvas.flashCard(id); }
      };
      if (api.mode === 'view') {
        if (target) el.append(h('button', { class: 'btn sm linkjump', type: 'button', onclick: jump }, '→ ' + (d.label || target.title || 'Untitled') + (targetCat ? '  (' + targetCat.name + ')' : '')));
        else el.append(h('p', { class: 'hint' }, d.cardId ? 'Linked card not found.' : 'No card selected.'));
        return;
      }
      var sel = h('select', { 'aria-label': 'Linked card' });
      sel.append(h('option', { value: '' }, 'Select card…'));
      cats.forEach(function (cat) {
        cat.cards.forEach(function (card) {
          if (cat.id === (app && app.cat() ? app.cat().id : '') && card.id === (api.card ? api.card.id : '')) return;
          var o = h('option', { value: card.id }, (cat.name ? cat.name + ': ' : '') + (card.title || card.id));
          if (card.id === d.cardId) o.selected = true;
          sel.append(o);
        });
      });
      sel.addEventListener('change', function () {
        api.act(function () { d.cardId = sel.value; });
        api.rerender();
      });
      el.append(h('div', { class: 'row' }, sel,
        h('input', { type: 'text', class: 'linklbl', placeholder: 'Label (optional)', maxlength: 80, value: d.label || '', 'aria-label': 'Link label',
          oninput: function (e) { api.edit('cl:' + api.block.id, function () { d.label = e.target.value; }); } })));
      if (target) el.append(h('button', { class: 'btn sm linkjump', type: 'button', onclick: jump }, 'Jump to ' + (target.title || 'Untitled')));
    },
    toMarkdown: function (d) { return d.cardId ? '[card:' + d.cardId + ']' : ''; },
    stats: function () { return { total: 0, done: 0 }; }
  });
})(window);
