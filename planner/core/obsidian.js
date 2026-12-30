// PlannerObsidian: JSON Canvas (.canvas, obsidian.md/canvas) import/export. Pure functions, lossy by nature.
//   toJSONCanvas(cards, edges, opts) -> {nodes, edges}   opts.md(card) + opts.text(card) optional
//   fromJSONCanvas(obj) -> {cards, edges}                raw v2-shaped cards; caller cleans with PlannerModel
// Nodes: plan cards -> text nodes (markdown), widgets -> text nodes, frames -> group nodes.
(function (G) {
  'use strict';
  if (G.PlannerObsidian) return;
  const HEX = { rose: '#d9482b', butter: '#b7791f', sage: '#0f766e', sky: '#2457a6', lav: '#6b4aa0', peach: '#c2610f' };
  const NAME = {};
  Object.keys(HEX).forEach((k) => (NAME[HEX[k]] = k));
  const SIDES = ['top', 'right', 'bottom', 'left'];
  const str = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
  const hex = (c) => NAME[String(c || '').toLowerCase()] || '';

  function cardText(c, opts) {
    opts = opts || {};
    if (c.kind === 'plan') return typeof opts.md === 'function' ? opts.md(c) : (c.title || '');
    if (c.kind === 'widget' && c.widget) {
      const body = typeof opts.text === 'function' ? opts.text(c) : '';
      return (c.title || '') + (body ? '\n\n' + body : '');
    }
    return c.title || '';
  }

  function toJSONCanvas(cards, edges, opts) {
    opts = opts || {};
    const nodes = (cards || []).map((c) => {
      const n = { id: c.id, x: Math.round(c.x), y: Math.round(c.y), width: Math.round(c.w), height: Math.round(c.h != null ? c.h : 240) };
      if (c.color && HEX[c.color]) n.color = HEX[c.color];
      if (c.kind === 'frame') {
        n.type = 'group';
        n.label = c.title || 'Group';
      } else {
        n.type = 'text';
        n.text = cardText(c, opts);
      }
      return n;
    });
    const ids = {};
    nodes.forEach((n) => (ids[n.id] = 1));
    const out = [];
    (edges || []).forEach((e) => {
      if (!e || !ids[e.from.card] || !ids[e.to.card]) return;
      const o = { id: e.id, fromNode: e.from.card, toNode: e.to.card };
      if (SIDES.indexOf(e.from.side) >= 0) o.fromSide = e.from.side;
      if (SIDES.indexOf(e.to.side) >= 0) o.toSide = e.to.side;
      o.fromEnd = e.arrow === 'both' ? 'arrow' : 'none';
      o.toEnd = e.arrow === 'none' ? 'none' : 'arrow';
      if (e.label) o.label = e.label;
      if (e.color && HEX[e.color]) o.color = HEX[e.color];
      out.push(o);
    });
    return { nodes: nodes, edges: out };
  }

  function titleOf(text, fallback) {
    const line = String(text || '').split(/\r?\n/).map((l) => l.replace(/^#+\s*/, '').trim()).filter(Boolean)[0];
    return (line || fallback).slice(0, 80);
  }

  function fromJSONCanvas(obj) {
    const nodes = obj && Array.isArray(obj.nodes) ? obj.nodes.slice(0, 300) : [];
    const cards = [],
      map = {};
    let z = 1;
    nodes.forEach((n) => {
      if (!n || typeof n !== 'object' || !n.id) return;
      const id = str(n.id, 20);
      if (!id || map[id]) return;
      map[id] = 1;
      const x = Math.round(num(n.x, 0)), y = Math.round(num(n.y, 0));
      const w = Math.max(120, Math.min(4000, Math.round(num(n.width, 340))));
      const color = hex(n.color) || 'lav';
      if (n.type === 'group') {
        cards.push({
          id: id, kind: 'frame', x: x, y: y, w: w, h: Math.max(80, Math.min(4000, Math.round(num(n.height, 320)))),
          z: 0, color: color, icon: '', collapsed: false, title: str(n.label, 80) || 'Group', tags: [], blocks: [], widget: null,
        });
        return;
      }
      if (n.type === 'text') {
        const text = str(n.text, 10000);
        cards.push({
          id: id, kind: 'plan', x: x, y: y, w: w, h: null, z: z++, color: color, icon: '', collapsed: false,
          title: titleOf(text, 'Untitled'), tags: [],
          blocks: text ? [{ id: 'b' + id, type: 'markdown-note', label: '', title: '', exam: false, tags: [], data: { text: text } }] : [],
          widget: null,
        });
        return;
      }
      if (n.type === 'link' || n.type === 'file') {
        const url = str(n.type === 'link' ? n.url : n.file, 500);
        cards.push({
          id: id, kind: 'plan', x: x, y: y, w: w, h: null, z: z++, color: color, icon: '', collapsed: false,
          title: titleOf(n.url || n.file || '', 'Link'), tags: [],
          blocks: url ? [{ id: 'b' + id, type: 'links', label: '', title: '', exam: false, tags: [], data: { links: [{ id: 'l' + id, title: titleOf(url, url), url: url }] } }] : [],
          widget: null,
        });
      }
    });
    const edges = [];
    const es = obj && Array.isArray(obj.edges) ? obj.edges.slice(0, 1000) : [];
    es.forEach((e, i) => {
      if (!e || typeof e !== 'object' || !map[e.fromNode] || !map[e.toNode]) return;
      const from = { card: str(e.fromNode, 20), side: SIDES.indexOf(e.fromSide) >= 0 ? e.fromSide : 'auto' };
      const to = { card: str(e.toNode, 20), side: SIDES.indexOf(e.toSide) >= 0 ? e.toSide : 'auto' };
      if (from.card === to.card) return;
      edges.push({
        id: str(e.id, 20) || 'e' + i, from: from, to: to,
        label: str(e.label, 80), color: hex(e.color) || 'sage', style: 'curve',
        arrow: e.fromEnd === 'arrow' && e.toEnd !== 'none' ? 'both' : e.toEnd === 'none' ? 'none' : 'end',
      });
    });
    return { cards: cards, edges: edges };
  }

  G.PlannerObsidian = { COLORS: HEX, toJSONCanvas, fromJSONCanvas };
})(window);
