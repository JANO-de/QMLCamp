// Planner widget module: goal (objective + key results with % progress)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('goal')) return;
  G.PlannerModules.registerBuiltin({
    id: 'goal',
    kind: 'widget',
    name: 'Goal (OKR)',
    icon: '🎯',
    category: 'Organise',
    defaults: function () { return { objective: 'Objective', krs: [] }; },
    sanitize: function (d, c) {
      d = d || {};
      var krs = c.arr(d.krs, 20).map(function (k) {
        k = k && typeof k === 'object' ? k : {};
        return { id: c.str(k.id, 24) || c.uid(), text: c.str(k.text, 120), progress: Math.min(100, c.num(k.progress, 100)) };
      });
      return { objective: c.str(d.objective, 120) || 'Objective', krs: krs };
    },
    stats: function (d) {
      var krs = d.krs || [];
      return { total: krs.length, done: krs.filter(function (k) { return k.progress >= 100; }).length };
    },
    toMarkdown: function (d) {
      return '**' + (d.objective || 'Objective') + '**\n' + (d.krs || []).map(function (k) { return '- ' + k.text + ' — ' + k.progress + '%'; }).join('\n');
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      if (ro) el.append(h('h3', { class: 'goal-obj' }, d.objective || 'Objective'));
      else {
        var obj = h('input', { class: 'goal-obj-in', type: 'text', value: d.objective || '', maxlength: 120, 'aria-label': 'Objective' });
        obj.addEventListener('input', function () { api.edit('go:' + api.card.id, function () { d.objective = obj.value; }); });
        el.append(obj);
      }
      (d.krs || []).forEach(function (k, i) {
        var row = h('div', { class: 'kr' });
        if (ro) row.append(h('span', { class: 'kr-t' }, k.text || '(key result)'));
        else {
          var t = h('input', { class: 'kr-in', type: 'text', value: k.text || '', maxlength: 120, placeholder: 'Key result', 'aria-label': 'Key result' });
          t.addEventListener('input', function () { api.edit('gk:' + k.id, function () { k.text = t.value; }); });
          row.append(t);
          var p = h('input', { class: 'kr-num', type: 'number', min: 0, max: 100, value: k.progress, 'aria-label': 'Progress percent' });
          p.addEventListener('input', function () {
            api.edit('gkp:' + k.id, function () { k.progress = Math.max(0, Math.min(100, Math.round(Number(p.value)) || 0)); });
            bar.firstChild.style.width = k.progress + '%';
            row.querySelector('.bar').firstChild.style.width = k.progress + '%';
          });
          row.append(p, h('button', { class: 'ic del', type: 'button', 'aria-label': 'Delete key result', onclick: function () {
            api.undoable('Key result deleted', function () { d.krs.splice(i, 1); });
          } }, '×'));
        }
        var bar = h('div', { class: 'bar' }, h('i', { style: 'width:' + k.progress + '%' }));
        var meta = h('div', { class: 'kr-bar' }, bar, h('span', { class: 'kr-pct' }, k.progress + '%'));
        el.append(row, meta);
      });
      if (!ro) {
        var add = h('input', { type: 'text', class: 'add', placeholder: 'Add key result, press Enter', 'aria-label': 'Add key result' });
        add.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' || !add.value.trim()) return;
          if (d.krs.length >= 20) return api.toast('Too many key results.');
          api.act(function () { d.krs.push({ id: api.util.uid(), text: add.value.trim().slice(0, 120), progress: 0 }); });
          api.rerender();
        });
        el.append(add);
      }
    },
    size: { w: 340, h: 260, min: [260, 180] }
  });
})(window);
