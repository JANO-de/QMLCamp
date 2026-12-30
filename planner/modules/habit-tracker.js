// Planner widget module: habit-tracker (weekly grid)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('habit-tracker')) return;
  var DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  function cleanDays(arr) {
    var out = Array.isArray(arr) ? arr.slice(0, 7).map(function (x) { return !!x; }) : [];
    while (out.length < 7) out.push(false);
    return out;
  }
  G.PlannerModules.registerBuiltin({
    id: 'habit-tracker',
    kind: 'widget',
    name: 'Habit tracker',
    icon: '✓',
    category: 'Organise',
    defaults: function () {
      return { habits: [{ id: 'h1', name: 'Habit', days: [false, false, false, false, false, false, false] }] };
    },
    sanitize: function (d, c) {
      d = d || {};
      var habits = c.arr(d.habits, 20).map(function (hb) {
        hb = hb && typeof hb === 'object' ? hb : {};
        return { id: c.str(hb.id, 24) || c.uid(), name: c.str(hb.name, 60), days: cleanDays(hb.days) };
      });
      return { habits: habits };
    },
    stats: function (d) {
      var total = 0, done = 0;
      (d.habits || []).forEach(function (hb) {
        total += 7;
        done += (hb.days || []).filter(function (x) { return x; }).length;
      });
      return { total: total, done: done };
    },
    toMarkdown: function (d) {
      return (d.habits || []).map(function (hb) {
        return '- ' + (hb.name || 'Habit') + ' [' + (hb.days || []).map(function (x) { return x ? 'x' : '.'; }).join('') + ']';
      }).join('\n');
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var tbl = h('div', { class: 'htab' });
      tbl.append(h('div', { class: 'hrow hhead' }, h('span', { class: 'hname' }, ''), DAYS.map(function (x) { return h('span', null, x); }), h('span', null, '')));
      (d.habits || []).forEach(function (hb, i) {
        var row = h('div', { class: 'hrow' });
        if (ro) row.append(h('span', { class: 'hname' }, hb.name || 'Habit'));
        else {
          var inp = h('input', { class: 'hname-in', type: 'text', value: hb.name || '', maxlength: 60, placeholder: 'Habit', 'aria-label': 'Habit name' });
          inp.addEventListener('input', function () { api.edit('htn:' + hb.id, function () { hb.name = inp.value; }); });
          row.append(inp);
        }
        hb.days.forEach(function (on, di) {
          var b = h('button', { type: 'button', class: 'hcell' + (on ? ' on' : ''), 'aria-label': (hb.name || 'Habit') + ' ' + DAYS[di], 'aria-pressed': String(!!on) }, on ? '•' : '');
          b.addEventListener('click', function () {
            api.act(function () { hb.days[di] = !hb.days[di]; });
            b.classList.toggle('on', !!hb.days[di]);
            b.setAttribute('aria-pressed', String(!!hb.days[di]));
            b.textContent = hb.days[di] ? '•' : '';
          });
          row.append(b);
        });
        if (!ro) row.append(h('button', { class: 'ic del', type: 'button', 'aria-label': 'Delete habit', onclick: function () {
          api.undoable('Habit deleted', function () { d.habits.splice(i, 1); });
        } }, '×'));
        tbl.append(row);
      });
      el.append(tbl);
      if (!ro) {
        var add = h('input', { type: 'text', class: 'add', placeholder: 'Add habit, press Enter', 'aria-label': 'Add habit' });
        add.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' || !add.value.trim()) return;
          if (d.habits.length >= 20) return api.toast('Too many habits.');
          api.act(function () { d.habits.push({ id: api.util.uid(), name: add.value.trim().slice(0, 60), days: [false, false, false, false, false, false, false] }); });
          api.rerender();
        });
        el.append(add);
      }
    },
    size: { w: 360, h: 240, min: [280, 160] }
  });
})(window);
