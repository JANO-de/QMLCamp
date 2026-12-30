// Planner widget module: mind-map (centre idea + branches, drawn as SVG)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('mind-map')) return;
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  G.PlannerModules.registerBuiltin({
    id: 'mind-map',
    kind: 'widget',
    name: 'Mind map',
    icon: '✺',
    category: 'Creative',
    defaults: function () { return { center: 'Idea', branches: [] }; },
    sanitize: function (d, c) {
      d = d || {};
      var branches = c.arr(d.branches, 12).map(function (b) {
        b = b && typeof b === 'object' ? b : {};
        return { id: c.str(b.id, 24) || c.uid(), text: c.str(b.text, 60) };
      });
      return { center: c.str(d.center, 80) || 'Idea', branches: branches };
    },
    toMarkdown: function (d) {
      return '# ' + (d.center || 'Idea') + '\n' + (d.branches || []).map(function (b) { return '- ' + b.text; }).join('\n');
    },
    stats: function () { return { total: 0, done: 0 }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var W = 340, H = 260, cx = W / 2, cy = H / 2;
      var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'mmap', role: 'img', 'aria-label': 'Mind map' });
      var n = Math.max(1, d.branches.length);
      d.branches.forEach(function (b, i) {
        var ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
        var x = cx + Math.cos(ang) * 105, y = cy + Math.sin(ang) * 88;
        s.append(svg('line', { x1: cx, y1: cy, x2: x, y2: y, class: 'mm-line' }));
        var g = svg('g', { class: 'mm-node' });
        var rect = svg('rect', { x: x - 48, y: y - 14, width: 96, height: 28, rx: 8 });
        var txt = svg('text', { x: x, y: y + 4, 'text-anchor': 'middle' });
        txt.textContent = (b.text || '').slice(0, 14);
        g.append(rect, txt);
        s.append(g);
      });
      var c = svg('rect', { x: cx - 52, y: cy - 18, width: 104, height: 36, rx: 10, class: 'mm-center' });
      var ct = svg('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', class: 'mm-ctext' });
      ct.textContent = (d.center || 'Idea').slice(0, 16);
      s.append(c, ct);
      el.append(s);
      if (!ro) {
        var cen = h('input', { type: 'text', value: d.center || '', maxlength: 80, placeholder: 'Centre idea', 'aria-label': 'Centre idea' });
        cen.addEventListener('input', function () { api.edit('mmc:' + api.card.id, function () { d.center = cen.value; }); });
        el.append(cen);
        (d.branches || []).forEach(function (b, i) {
          var inp = h('input', { class: 'mm-b', type: 'text', value: b.text || '', maxlength: 60, 'aria-label': 'Branch ' + (i + 1) });
          inp.addEventListener('input', function () { api.edit('mmb:' + b.id, function () { b.text = inp.value; }); });
          el.append(h('div', { class: 'row' }, inp, h('button', { class: 'ic del', type: 'button', 'aria-label': 'Delete branch', onclick: function () {
            api.undoable('Branch deleted', function () { d.branches.splice(i, 1); });
          } }, '×')));
        });
        var add = h('input', { type: 'text', class: 'add', placeholder: 'Add branch, press Enter', 'aria-label': 'Add branch' });
        add.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' || !add.value.trim()) return;
          if (d.branches.length >= 12) return api.toast('Too many branches.');
          api.act(function () { d.branches.push({ id: api.util.uid(), text: add.value.trim().slice(0, 60) }); });
          api.rerender();
        });
        el.append(add);
      }
    },
    size: { w: 360, h: 340, min: [280, 220] }
  });
})(window);
