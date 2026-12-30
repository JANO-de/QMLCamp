// Planner block module: table
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('table')) return;
  function cleanRows(rows, c) {
    var out = c.arr(rows, 50).map(function (r) {
      return c.arr(r, 20).map(function (x) { return c.str(x, 200); });
    }).filter(function (r) { return r.length; });
    if (!out.length) out = [['']];
    return out;
  }
  G.PlannerModules.registerBuiltin({
    id: 'table',
    kind: 'block',
    name: 'Table',
    icon: '▦',
    category: 'Organise',
    defaults: function () { return { rows: [['', ''], ['', '']] }; },
    sanitize: function (d, c) { d = d || {}; return { rows: cleanRows(d.rows, c) }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      function draw() {
        var tbl = h('table', { class: 'ptbl' });
        d.rows.forEach(function (row, ri) {
          var tr = h('tr');
          row.forEach(function (cell, ci) {
            if (api.mode === 'view') tr.append(h('td', null, cell));
            else {
              var inp = h('input', { value: cell, 'aria-label': 'Cell ' + (ri + 1) + ',' + (ci + 1) });
              inp.addEventListener('input', function () { api.edit('tbl:' + api.block.id + ':' + ri + ':' + ci, function () { d.rows[ri][ci] = inp.value; }); });
              tr.append(h('td', null, inp));
            }
          });
          tbl.append(tr);
        });
        el.textContent = '';
        el.append(tbl);
        if (api.mode !== 'edit') return;
        var bar = h('div', { class: 'row tblbar' });
        bar.append(h('button', { class: 'btn sm', type: 'button', onclick: function () {
          api.act(function () { d.rows.push(d.rows[0].map(function () { return ''; })); });
          draw();
        } }, '+ Row'));
        bar.append(h('button', { class: 'btn sm', type: 'button', onclick: function () {
          api.act(function () { d.rows.forEach(function (r) { r.push(''); }); });
          draw();
        } }, '+ Column'));
        el.append(bar);
      }
      draw();
    },
    toMarkdown: function (d) {
      if (!d.rows || !d.rows.length) return '';
      var lines = [];
      d.rows.forEach(function (r, i) {
        lines.push('| ' + r.map(function (x) { return String(x || '').replace(/\|/g, '\\|'); }).join(' | ') + ' |');
        if (i === 0) lines.push('| ' + r.map(function () { return '---'; }).join(' | ') + ' |');
      });
      return lines.join('\n');
    },
    stats: function () { return { total: 0, done: 0 }; }
  });
})(window);
