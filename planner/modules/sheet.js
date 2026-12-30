// Planner widget module: sheet (small spreadsheet with a sum row)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('sheet')) return;
  function cleanRows(rows, c) {
    var out = c.arr(rows, 80).map(function (r) { return c.arr(r, 12).map(function (x) { return c.str(x, 100); }); }).filter(function (r) { return r.length; });
    if (!out.length) out = [['', ''], ['', '']];
    var w = Math.max.apply(null, out.map(function (r) { return r.length; }));
    out.forEach(function (r) { while (r.length < w) r.push(''); });
    return out;
  }
  function cellNum(x) {
    var n = Number(String(x || '').replace(',', '.'));
    return isFinite(n) && String(x || '').trim() !== '' ? n : 0;
  }
  G.PlannerModules.registerBuiltin({
    id: 'sheet',
    kind: 'widget',
    name: 'Sheet',
    icon: '▦',
    category: 'Organise',
    defaults: function () { return { rows: cleanRows([], G.PlannerModules.util) }; },
    sanitize: function (d, c) { d = d || {}; return { rows: cleanRows(d.rows, c) }; },
    toMarkdown: function (d) {
      var rows = d.rows || [];
      if (!rows.length) return '';
      var lines = rows.map(function (r) { return '| ' + r.map(function (x) { return String(x || '').replace(/\|/g, '\\|'); }).join(' | ') + ' |'; });
      lines.splice(1, 0, '| ' + rows[0].map(function () { return '---'; }).join(' | ') + ' |');
      return lines.join('\n');
    },
    stats: function () { return { total: 0, done: 0 }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var tbl = h('table', { class: 'ptbl sheet' });
      var sumTds = [];
      d.rows.forEach(function (row, ri) {
        var tr = h('tr');
        row.forEach(function (cell, ci) {
          if (ro) tr.append(h('td', { class: ci > 0 && cell !== '' ? 'num' : '' }, cell));
          else {
            var inp = h('input', { value: cell, 'aria-label': 'Cell ' + (ri + 1) + ',' + (ci + 1) });
            inp.addEventListener('input', function () { api.edit('sh:' + api.card.id + ':' + ri + ':' + ci, function () { d.rows[ri][ci] = inp.value; }); });
            tr.append(h('td', null, inp));
          }
        });
        tbl.append(tr);
      });
      var sumTr = h('tr', { class: 'sumrow' });
      d.rows[0].forEach(function (_, ci) {
        var td = h('td');
        sumTds[ci] = td;
        sumTr.append(td);
      });
      var paintSum = function () {
        var n = d.rows[0].length;
        for (var ci = 0; ci < n; ci++) {
          var s = 0, any = false;
          d.rows.forEach(function (r) {
            var raw = String(r[ci] == null ? '' : r[ci]).trim();
            if (raw === '' || !isFinite(Number(raw.replace(',', '.')))) return;
            any = true;
            s += cellNum(raw);
          });
          sumTds[ci].textContent = any ? (Math.round(s * 1e6) / 1e6).toString() : '';
        }
      };
      paintSum();
      el.append(tbl, sumTr);
      if (!ro) {
        var bar = h('div', { class: 'row tblbar' });
        bar.append(h('button', { class: 'btn sm', type: 'button', onclick: function () {
          if (d.rows.length >= 80) return;
          api.act(function () { d.rows.push(d.rows[0].map(function () { return ''; })); });
          api.rerender();
        } }, '+ Row'));
        bar.append(h('button', { class: 'btn sm', type: 'button', onclick: function () {
          if (d.rows[0].length >= 12) return;
          api.act(function () { d.rows.forEach(function (r) { r.push(''); }); });
          api.rerender();
        } }, '+ Column'));
        el.append(bar);
      }
    },
    size: { w: 380, h: 260, min: [280, 180] }
  });
})(window);
