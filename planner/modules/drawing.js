// Planner widget module: drawing (freehand pen on a canvas; strokes stored as integer points)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('drawing')) return;
  var W = 560, H = 320;
  var COLORS = ['#1b2a41', '#d9482b', '#0f766e', '#2457a6', '#b7791f'];
  var colorByCard = {};
  G.PlannerModules.registerBuiltin({
    id: 'drawing',
    kind: 'widget',
    name: 'Drawing',
    icon: '✏',
    category: 'Creative',
    defaults: function () { return { strokes: [] }; },
    sanitize: function (d, c) {
      d = d || {};
      var strokes = c.arr(d.strokes, 500).map(function (st) {
        st = st && typeof st === 'object' ? st : {};
        var pts = c.arr(st.pts, 2000).map(function (p) {
          if (Array.isArray(p)) return [Math.min(W, c.num(p[0], 2000)), Math.min(H, c.num(p[1], 2000))];
          if (p && typeof p === 'object') return [Math.min(W, c.num(p.x, 2000)), Math.min(H, c.num(p.y, 2000))];
          return [0, 0];
        });
        var col = c.str(st.color, 9);
        if (COLORS.indexOf(col) < 0) col = COLORS[0];
        return { id: c.str(st.id, 24) || c.uid(), pts: pts, color: col, w: c.num(st.w, 8) || 2 };
      });
      return { strokes: strokes };
    },
    toMarkdown: function (d) { return '[' + ((d.strokes || []).length) + ' strokes]'; },
    stats: function () { return { total: 0, done: 0 }; },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h, ro = api.mode === 'view';
      var canvas = h('canvas', { class: 'draw', 'aria-label': 'Drawing canvas', role: 'img' });
      canvas.width = W;
      canvas.height = H;
      var ck = api.card ? api.card.id : 'w';
      var color = colorByCard[ck] || COLORS[0];
      var ctx = canvas.getContext('2d');
      function drawAll(cur) {
        ctx.clearRect(0, 0, W, H);
        var all = (d.strokes || []).concat(cur ? [cur] : []);
        all.forEach(function (st) {
          if (!st.pts || st.pts.length < 1) return;
          ctx.beginPath();
          ctx.strokeStyle = st.color || COLORS[0];
          ctx.lineWidth = st.w || 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.moveTo(st.pts[0][0], st.pts[0][1]);
          for (var i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i][0], st.pts[i][1]);
          if (st.pts.length === 1) ctx.lineTo(st.pts[0][0] + 0.1, st.pts[0][1] + 0.1);
          ctx.stroke();
        });
      }
      drawAll();
      var cur = null;
      function pos(e) {
        var r = canvas.getBoundingClientRect();
        return [Math.max(0, Math.min(W, Math.round((e.clientX - r.left) * (W / r.width)))), Math.max(0, Math.min(H, Math.round((e.clientY - r.top) * (H / r.height))))];
      }
      if (!ro) {
        canvas.classList.add('edit');
        canvas.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
          cur = { id: 'tmp', pts: [pos(e)], color: color, w: 3 };
          drawAll(cur);
        });
        canvas.addEventListener('pointermove', function (e) {
          if (!cur) return;
          var p = pos(e), last = cur.pts[cur.pts.length - 1];
          if (Math.abs(p[0] - last[0]) < 3 && Math.abs(p[1] - last[1]) < 3) return;
          cur.pts.push(p);
          if (cur.pts.length > 2000) return;
          drawAll(cur);
        });
        var finish = function (e) {
          if (!cur) return;
          try { canvas.releasePointerCapture(e.pointerId); } catch (x) {}
          var st = { id: api.util.uid(), pts: cur.pts, color: cur.color, w: cur.w };
          cur = null;
          if (st.pts.length >= 1 && (d.strokes || []).length < 500) api.act(function () { d.strokes.push(st); });
          drawAll();
        };
        canvas.addEventListener('pointerup', finish);
        canvas.addEventListener('pointercancel', finish);
      }
      el.append(canvas);
      if (!ro) {
        var bar = h('div', { class: 'drawbar' });
        COLORS.forEach(function (c) {
          var b = h('button', { type: 'button', class: 'dcol' + (c === color ? ' on' : ''), style: 'background:' + c, 'aria-label': 'Pen colour ' + c, 'aria-pressed': String(c === color) });
          b.addEventListener('click', function () { colorByCard[ck] = c; api.rerender(); });
          bar.append(b);
        });
        bar.append(h('button', { class: 'btn sm', type: 'button', onclick: function () {
          if (!(d.strokes || []).length) return;
          api.undoable('Stroke removed', function () { d.strokes.pop(); });
        } }, 'Undo'));
        bar.append(h('button', { class: 'btn sm', type: 'button', onclick: function () {
          if (!(d.strokes || []).length) return;
          api.undoable('Drawing cleared', function () { d.strokes = []; });
        } }, 'Clear'));
        el.append(bar);
      }
    },
    size: { w: 420, h: 320, min: [300, 220] }
  });
})(window);
