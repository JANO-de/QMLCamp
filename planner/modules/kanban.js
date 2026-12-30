// Planner widget/block module: kanban (columns of cards; move with arrows, add/remove columns)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('kanban')) return;
  function defCols() {
    return [
      { id: 'todo', name: 'To do', items: [] },
      { id: 'doing', name: 'Doing', items: [] },
      { id: 'done', name: 'Done', items: [] }
    ];
  }
  G.PlannerModules.registerBuiltin({
    id: 'kanban',
    kind: 'both',
    name: 'Kanban',
    icon: '▥',
    category: 'Organise',
    defaults: function () { return { columns: defCols() }; },
    sanitize: function (d, c) {
      d = d || {};
      var cols = c.arr(d.columns, 10).map(function (col) {
        col = col && typeof col === 'object' ? col : {};
        var items = c.arr(col.items, 100).map(function (it) {
          it = it && typeof it === 'object' ? it : {};
          return { id: c.str(it.id, 24) || c.uid(), text: c.str(it.text, 200), done: !!it.done };
        });
        return { id: c.str(col.id, 24) || c.uid(), name: c.str(col.name, 40) || 'Column', items: items };
      });
      if (!cols.length) cols = defCols();
      return { columns: cols };
    },
    stats: function (d) {
      var total = 0, done = 0;
      (d.columns || []).forEach(function (col) {
        (col.items || []).forEach(function (it) { total++; if (it && it.done) done++; });
      });
      return { total: total, done: done };
    },
    nextUp: function (d) {
      var cols = d.columns || [];
      for (var ci = 0; ci < cols.length; ci++) {
        var items = cols[ci].items || [];
        for (var i = 0; i < items.length; i++) if (items[i] && !items[i].done) return items[i].text;
      }
      return null;
    },
    toMarkdown: function (d) {
      return (d.columns || []).map(function (col) {
        return '### ' + col.name + '\n' + (col.items || []).map(function (it) { return '- ' + (it.done ? '[x] ' : '[ ] ') + it.text; }).join('\n');
      }).join('\n\n');
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var wrap = h('div', { class: 'kanban' });
      function moveItem(ci, ii, dir) {
        var to = d.columns[ci + dir];
        if (!to) return;
        api.act(function () {
          var it = d.columns[ci].items.splice(ii, 1)[0];
          if (it) to.items.push(it);
        });
        draw();
      }
      function draw() {
        wrap.textContent = '';
        (d.columns || []).forEach(function (col, ci) {
          var c = h('div', { class: 'kcol' });
          if (ro) c.append(h('div', { class: 'khead' }, col.name + ' (' + col.items.length + ')'));
          else {
            var nh = h('input', { class: 'kname', type: 'text', value: col.name, maxlength: 40, 'aria-label': 'Column name' });
            nh.addEventListener('input', function () { api.edit('kn:' + col.id, function () { col.name = nh.value; }); });
            c.append(h('div', { class: 'khead' }, nh, h('button', {
              class: 'ic del', type: 'button', title: 'Delete column', 'aria-label': 'Delete column',
              onclick: function () { api.undoable('Column deleted', function () { d.columns.splice(ci, 1); }); }
            }, '×')));
          }
          (col.items || []).forEach(function (it, ii) {
            var card = h('div', { class: 'kcard' + (it.done ? ' done' : '') });
            var cb = h('input', { type: 'checkbox', 'aria-label': 'Done: ' + (it.text || 'card'), checked: it.done });
            cb.addEventListener('change', function () {
              api.act(function () { it.done = !!cb.checked; });
              card.classList.toggle('done', it.done);
            });
            if (ro) {
              card.append(cb, h('span', { class: 'ktx' }, it.text || ''));
            } else {
              var tx = h('input', { class: 'ktx-in', type: 'text', value: it.text || '', maxlength: 200, 'aria-label': 'Kanban card text' });
              tx.addEventListener('input', function () { api.edit('ki:' + it.id, function () { it.text = tx.value; }); });
              card.append(cb, tx);
              var btns = h('div', { class: 'kbtns' },
                h('button', { class: 'ic', type: 'button', title: 'Move left', 'aria-label': 'Move left', disabled: ci === 0, onclick: function () { moveItem(ci, ii, -1); } }, '←'),
                h('button', { class: 'ic', type: 'button', title: 'Move right', 'aria-label': 'Move right', disabled: ci === d.columns.length - 1, onclick: function () { moveItem(ci, ii, 1); } }, '→'),
                UI.rowDel(api, col.items, ii, 'Delete card'));
              card.append(btns);
            }
            c.append(card);
          });
          if (!ro) {
            var add = h('input', { type: 'text', class: 'kadd', placeholder: '+ Add card', maxlength: 200, 'aria-label': 'Add card to ' + col.name });
            add.addEventListener('keydown', function (e) {
              if (e.key !== 'Enter' || !add.value.trim()) return;
              api.act(function () { col.items.push({ id: api.util.uid(), text: add.value.trim().slice(0, 200), done: false }); });
              draw();
              var inp = wrap.querySelectorAll('.kcol')[ci].querySelector('.kadd');
              if (inp) inp.focus();
            });
            c.append(add);
          }
          wrap.append(c);
        });
        if (!ro) {
          wrap.append(h('button', {
            class: 'btn sm kaddcol', type: 'button',
            onclick: function () {
              if (d.columns.length >= 10) return api.toast('Too many columns.');
              api.act(function () { d.columns.push({ id: api.util.uid(), name: 'Column ' + (d.columns.length + 1), items: [] }); });
              draw();
            }
          }, '+ Column'));
        }
      }
      draw();
      el.append(wrap);
    },
    size: { w: 460, h: 300, min: [320, 200] }
  });
})(window);
