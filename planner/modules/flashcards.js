// Planner widget module: flashcards (question/answer deck)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('flashcards')) return;
  G.PlannerModules.registerBuiltin({
    id: 'flashcards',
    kind: 'widget',
    name: 'Flashcards',
    icon: '🎴',
    category: 'Review',
    defaults: function () { return { cards: [], at: 0 }; },
    sanitize: function (d, c) {
      d = d || {};
      var cards = c.arr(d.cards, 200).map(function (x) {
        x = x && typeof x === 'object' ? x : {};
        return { id: c.str(x.id, 24) || c.uid(), q: c.str(x.q, 300), a: c.str(x.a, 500) };
      });
      var at = c.num(d.at, 200);
      if (at >= cards.length) at = 0;
      return { cards: cards, at: at };
    },
    stats: function (d) { var n = (d.cards || []).length; return { total: n, done: 0 }; },
    toMarkdown: function (d) {
      return (d.cards || []).map(function (x) { return '- **' + (x.q || '') + '** — ' + (x.a || ''); }).join('\n');
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var n = d.cards.length;
      if (!n) {
        el.append(h('p', { class: 'hint' }, ro ? 'No cards yet.' : 'No cards yet. Add one below.'));
      } else {
        var at = Math.max(0, Math.min(n - 1, d.at || 0));
        var shown = false;
        var stage = h('div', { class: 'fc-card' });
        var pos = h('span', { class: 'fc-pos' }, (at + 1) + ' / ' + n);
        var paint = function () {
          stage.textContent = '';
          stage.append(h('div', { class: 'fc-q' }, d.cards[at].q || '(empty)'));
          if (shown) stage.append(h('div', { class: 'fc-a' }, d.cards[at].a || '(empty)'));
          stage.append(h('button', { class: 'btn sm', type: 'button', onclick: function () { shown = !shown; paint(); } }, shown ? 'Hide answer' : 'Show answer'));
        };
        paint();
        var go = function (dir) {
          api.act(function () { d.at = (at + dir + n) % n; });
          api.rerender();
        };
        el.append(h('div', { class: 'fc-top' }, pos),
          h('div', { class: 'fc-nav' },
            h('button', { class: 'btn sm', type: 'button', onclick: function () { go(-1); } }, '‹ Prev'),
            h('button', { class: 'btn sm', type: 'button', onclick: function () { go(1); } }, 'Next ›')),
          stage);
      }
      if (!ro) {
        var q = h('input', { type: 'text', placeholder: 'Question', maxlength: 300, 'aria-label': 'New question' });
        var a = h('input', { type: 'text', placeholder: 'Answer', maxlength: 500, 'aria-label': 'New answer' });
        var add = function () {
          if (!q.value.trim()) return;
          api.act(function () {
            d.cards.push({ id: api.util.uid(), q: q.value.trim().slice(0, 300), a: a.value.trim().slice(0, 500) });
            if (d.cards.length === 1) d.at = 0;
          });
          api.rerender();
        };
        q.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
        a.addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
        el.append(h('div', { class: 'row' }, q, a, h('button', { class: 'btn sm', type: 'button', onclick: add }, 'Add')));
        (d.cards || []).forEach(function (c, i) {
          var del = h('button', { class: 'ic del', type: 'button', 'aria-label': 'Delete flashcard', onclick: function () {
            api.undoable('Flashcard deleted', function () {
              d.cards.splice(i, 1);
              if (d.at >= d.cards.length) d.at = 0;
            });
          } }, '×');
          el.append(h('div', { class: 'fc-row' }, h('span', null, (i + 1) + '. ' + (c.q || '(empty)')), del));
        });
      }
    },
    size: { w: 340, h: 280, min: [260, 200] }
  });
})(window);
