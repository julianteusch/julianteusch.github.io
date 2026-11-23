// RouteNAM case study: accessible step tabs (WAI-ARIA tabs pattern, automatic activation).
// Language-neutral: all visible text lives in the HTML.
(function () {
  var root = document.querySelector('[data-steps]');
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var bar = root.querySelector('.progress span');
  // Nodes of the computation path; each panel names the nodes it explains in data-trace.
  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-trace-node]'));
  var current = 0;

  function select(i, opts) {
    opts = opts || {};
    i = (i + tabs.length) % tabs.length;
    current = i;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('done', k < i);
      panels[k].classList.toggle('is-hidden', !on);
      panels[k].setAttribute('aria-hidden', on ? 'false' : 'true');
      if ('inert' in panels[k]) panels[k].inert = !on;
    });
    var active = (panels[i].getAttribute('data-trace') || '').split(' ');
    nodes.forEach(function (n) {
      n.classList.toggle('is-active', active.indexOf(n.getAttribute('data-trace-node')) >= 0);
    });
    if (bar) bar.style.width = ((i + 1) / tabs.length * 100) + '%';
    if (opts.focus) {
      tabs[i].focus({ preventScroll: true });
      var r = root.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) {
        root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }
    if (opts.hash !== false && history.replaceState) {
      history.replaceState(null, '', '#' + panels[i].id);
    }
  }

  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { select(k); });
    t.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = k + 1;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = k - 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      select(next, { focus: true });
    });
  });

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]');
    if (!b) return;
    select(current + (b.getAttribute('data-go') === 'next' ? 1 : -1), { focus: true });
  });

  // Links elsewhere on the page (e.g. the method map) can open a step: href="#nyc-step-2".
  function fromHash(focus) {
    var idx = panels.findIndex(function (p) { return '#' + p.id === location.hash; });
    if (idx >= 0) { select(idx, { focus: focus, hash: false }); return true; }
    return false;
  }
  window.addEventListener('hashchange', function () { fromHash(true); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#nyc-step-"]');
    if (!a) return;
    var idx = panels.findIndex(function (p) { return '#' + p.id === a.getAttribute('href'); });
    if (idx < 0) return;
    e.preventDefault();
    select(idx, { focus: true });
    root.scrollIntoView({ block: 'start' });
  });

  if (!fromHash(false)) select(0, { hash: false });
})();
