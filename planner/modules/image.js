// Planner block/widget module: image (data URL max 200 KB or http(s) URL)
(function (G) {
  'use strict';
  if (G.PlannerModules && G.PlannerModules.has('image')) return;
  G.PlannerModules.registerBuiltin({
    id: 'image',
    kind: 'both',
    name: 'Image',
    icon: '🖼',
    category: 'Media',
    defaults: function () { return { src: '', caption: '' }; },
    sanitize: function (d, c) {
      d = d || {};
      var src = c.str(d.src, 300000);
      if (src && !/^data:image\//i.test(src) && !/^https?:\/\//i.test(src)) src = '';
      return { src: src, caption: c.str(d.caption, 200) };
    },
    render: function (el, api) {
      var d = api.get();
      var UI = G.PlannerUI, h = UI.h;
      if (d.src) el.append(h('img', { class: 'pimg', src: d.src, alt: d.caption || '' }));
      else if (api.mode === 'view') el.append(h('p', { class: 'hint' }, 'No image.'));
      if (api.mode === 'view') {
        if (d.caption) el.append(h('p', { class: 'imgcap' }, d.caption));
        return;
      }
      var file = h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose image' });
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (!f) return;
        if (f.size > 200 * 1024) { api.toast('Image too large (max 200 KB).'); return; }
        var fr = new FileReader();
        fr.onload = function () {
          api.act(function () { d.src = String(fr.result); });
          api.rerender();
        };
        fr.readAsDataURL(f);
      });
      var cap = h('input', { type: 'text', placeholder: 'Caption', value: d.caption || '', maxlength: 200, 'aria-label': 'Image caption' });
      cap.addEventListener('input', function () { api.edit('imgc:' + (api.block ? api.block.id : api.card.id), function () { d.caption = cap.value; }); });
      var clear = h('button', { class: 'btn sm', type: 'button', onclick: function () { api.act(function () { d.src = ''; }); api.rerender(); } }, 'Remove');
      el.append(h('div', { class: 'row' }, file, clear), cap);
    },
    toMarkdown: function (d) { return d.src ? '![' + (d.caption || '') + '](' + d.src + ')' : ''; },
    stats: function () { return { total: 0, done: 0 }; },
    size: { w: 320, h: 240, min: [220, 160] }
  });
})(window);
