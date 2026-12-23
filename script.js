(function () {
  var html = document.documentElement;
  html.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var secs = [].slice.call(document.querySelectorAll('.reveal'));

  if (reduce || !('IntersectionObserver' in window)) {
    secs.forEach(function (el) { el.classList.add('show'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('show');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    secs.forEach(function (el) { io.observe(el); });
  }

  var links = [].slice.call(document.querySelectorAll('.menu a'));
  var offset = 64;

  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.classList.add('show');
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset + 1;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  var maps = ['#hero', '#about', '#courses', '#stats', '#contact']
    .map(function (id) {
      var el = document.querySelector(id);
      return el ? { id: id, el: el } : null;
    })
    .filter(Boolean);

  function sync() {
    var y = window.pageYOffset + offset + 8;
    var current = maps[0];
    maps.forEach(function (m) {
      if (m.el.offsetTop <= y) current = m;
    });
    links.forEach(function (l) {
      l.classList.toggle('on', l.getAttribute('href') === current.id);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      sync();
      ticking = false;
    });
  }, { passive: true });
  sync();

  var toast = document.getElementById('toast');
  var timer = null;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('on'); }, 2000);
  }

  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          say('已复制 ' + text);
        }).catch(function () { fallback(text); });
      } else {
        fallback(text);
      }
    });
  });

  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    say(ok ? '已复制 ' + text : '复制失败，请手动选中邮箱');
  }
})();
