// Planner widget module: embed-progress (read-only summary of QMLCamp / GENLearn progress in this browser)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('embed-progress')) return;
  function read(k) {
    try { return JSON.parse(G.localStorage.getItem(k)) || {}; } catch (e) { return {}; }
  }
  G.PlannerModules.registerBuiltin({
    id: 'embed-progress',
    kind: 'widget',
    name: 'Course progress',
    icon: '📊',
    category: 'Review',
    defaults: function () { return {}; },
    sanitize: function () { return {}; },
    toMarkdown: function () { return '(QMLCamp / GENLearn progress summary)'; },
    stats: function () { return { total: 0, done: 0 }; },
    render: function (el, api) {
      var h = G.PlannerUI.h;
      var q = read('qmlcamp.v1'), g = read('genlearn.v1');
      var doneQ = Object.keys(q.done || {}).length;
      var quizQ = Object.keys(q.q || {}).filter(function (k) { return !!q.q[k]; }).length;
      var doneG = Object.keys(g.done || {}).length;
      el.append(h('div', { class: 'embedp' },
        h('div', { class: 'embedp-row' }, h('b', null, 'QMLCamp'), h('span', null, doneQ + ' blocks done' + (quizQ ? ' · ' + quizQ + ' quizzes passed' : ''))),
        h('div', { class: 'embedp-row' }, h('b', null, 'GENLearn'), h('span', null, doneG + ' lessons done · ' + (g.xp || 0) + ' XP' + (g.streak ? ' · ' + g.streak + ' day streak' : ''))),
        h('p', { class: 'hint' }, 'Updates when this card re-renders.')));
    },
    size: { w: 300, h: 160, min: [220, 120] }
  });
})(window);
