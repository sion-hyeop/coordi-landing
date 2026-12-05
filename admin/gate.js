// Sign-in guard for the design-mockup pages (current/, a/, b/, c/). The admin console itself
// (admin/index.html) does its own sign-in; this keeps the mockup pages behind the same Google
// sign-in + admin check. GitHub Pages is static hosting, so the files stay reachable by URL —
// nothing secret lives here.
//   ?embed=1   page shown inside the console: no page header, reports its height to the parent
//   ?preview=1 skip the check (localhost only), for local screenshots
(function () {
  var script = document.currentScript;
  var params = new URLSearchParams(location.search);
  var embed = params.get('embed') === '1';
  var local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var root = document.documentElement;
  if (embed) root.classList.add('embed');

  if (embed && window.parent !== window) {
    var post = function () {
      var h = Math.ceil(document.body.getBoundingClientRect().height);
      window.parent.postMessage({ type: 'coordi-frame', height: h }, location.origin);
    };
    window.addEventListener('load', function () { post(); new ResizeObserver(post).observe(document.body); });
  }
  if (local && params.get('preview')) return;

  var trusted = false; // inside the console, which already checked the account
  try { trusted = embed && window.parent !== window && window.parent.__coordiAdminOK === true; } catch (e) { /* other origin */ }
  if (trusted) return;

  root.style.visibility = 'hidden';
  var adminHome = new URL('./', script.src).href + '#/designs';
  import(new URL('app/fb.js', script.src).href).then(function (fbm) {
    return fbm.fb().then(function (m) {
      return fbm.firstUser(m).then(function (user) {
        if (!user) throw new Error('signed out');
        return fbm.checkAdmin(m);
      });
    });
  }).then(function (ok) {
    if (!ok) throw new Error('not admin');
    root.style.visibility = '';
  }).catch(function () {
    if (embed) return; // stay blank inside a frame
    location.replace(adminHome);
  });
})();
