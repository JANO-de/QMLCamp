// Planner widget/block module: todo (items with done + due date; checkbox works in both modes)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('todo')) return;
  G.PlannerModules.registerBuiltin({
    id: 'todo',
    kind: 'both',
    name: 'Todo',
    icon: '☑',
    category: 'Organise',
    defaults: function () { return { items: [] }; },
    sanitize: function (d, c) {
      d = d || {};
      var items = c.arr(d.items, 200).map(function (it) {
        it = it && typeof it === 'object' ? it : {};
        return { id: c.str(it.id, 24) || c.uid(), text: c.str(it.text, 200), done: !!it.done, due: c.str(it.due, 10) };
      });
      return { items: items };
    },
    reset: function (d) { return { items: d.items.map(function (it) { return { id: it.id, text: it.text, done: false, due: it.due }; }) }; },
    stats: function (d) {
      var items = Array.isArray(d.items) ? d.items : [];
      return { total: items.length, done: items.filter(function (x) { return x && x.done; }).length };
    },
    nextUp: function (d) {
      var items = Array.isArray(d.items) ? d.items : [];
      for (var i = 0; i < items.length; i++) if (items[i] && !items[i].done && items[i].text) return items[i].text;
      return null;
    },
    toMarkdown: function (d) {
      return (d.items || []).map(function (it) {
        return '- [' + (it.done ? 'x' : ' ') + '] ' + (it.text || '') + (it.due ? ' (' + it.due + ')' : '');
      }).join('\n');
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      var ro = api.mode === 'view';
      var list = h('div', { class: 'tlist' });
      (d.items || []).forEach(function (it, j) {
        var row = h('div', { class: 'trow' + (it.done ? ' done' : '') });
        var cb = h('input', { type: 'checkbox', 'aria-label': 'Done: ' + (it.text || 'item'), checked: it.done });
        cb.addEventListener('change', function () {
          api.act(function () { it.done = !!cb.checked; });
          row.classList.toggle('done', it.done);
        });
        if (ro) {
          row.append(cb, h('span', { class: 'ttx' }, it.text || ''), it.due ? h('span', { class: 'tdue' }, it.due) : null);
        } else {
          var tx = h('input', { type: 'text', class: 'ttx-in', value: it.text || '', maxlength: 200, placeholder: 'Todo…', 'aria-label': 'Todo text' });
          tx.addEventListener('input', function () { api.edit('todo:' + it.id, function () { it.text = tx.value; }); });
          var due = h('input', { type: 'date', class: 'tdue-in', value: it.due || '', 'aria-label': 'Due date' });
          due.addEventListener('change', function () { api.edit('todue:' + it.id, function () { it.due = due.value; }); });
          row.append(cb, tx, due, UI.rowDel(api, d.items, j, 'Delete todo'));
        }
        list.append(row);
      });
      el.append(list);
      if (!ro) {
        var id = 'todo-add-' + (api.block ? api.block.id : api.card.id);
        el.append(UI.adder(api, 'Add todo, press Enter', id, function (v) {
          d.items.push({ id: api.util.uid(), text: v, done: false, due: '' });
        }));
      }
    },
    size: { w: 320, h: 240, min: [220, 140] }
  });
})(window);
