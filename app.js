(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var cl = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var eo = function (t) { return 1 - Math.pow(1 - t, 3); };
  var eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  var burger = $('.burger'), menu = $('#menu');
  if (burger) burger.addEventListener('click', function () {
    var a = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!a)); menu.classList.toggle('abierto', !a);
  });
  var cab = $('.cab');
  function onCab() { cab.classList.toggle('sol', scrollY > 30); }
  addEventListener('scroll', onCab, { passive: true }); onCab();

  function prog(el) { var r = el.getBoundingClientRect(); return cl(-r.top / ((el.offsetHeight - innerHeight) || 1), 0, 1); }
  var tareas = [];

  // PORTADA abanico / flotante
  var rm = $('[data-rm]');
  if (rm) {
    var modo = rm.dataset.modo || 'abanico';
    var cartas = $$('.rc', rm), tit = $('.rm-t', rm), lazo = $('.rm-lazo', rm);
    var SD = [[-37, -18, -12, .6], [-18, -27, 7, .5], [-40, 22, 9, .56], [-20, 31, -6, .5], [0, 34, 3, .46], [19, -28, -8, .5], [37, -15, 11, .6], [21, 31, 8, .5], [40, 24, -9, .56]];
    var SM = [null, [-29, -26, -10, .42], [-31, 22, 8, .44], [-12, 34, -5, .4], [2, -36, 3, .36], [28, -25, 9, .42], [31, 21, -8, .44], [14, 35, 6, .4], null];
    requestAnimationFrame(function () { rm.classList.add('listo'); });
    tareas.push(function () {
      var r0 = rm.getBoundingClientRect(); if (r0.bottom < 0) return;
      var p = reduce ? 1 : prog(rm), w = innerWidth, h = innerHeight, mov = w < 760;
      var cw = mov ? Math.min(h * .3, w * .46) : Math.min(h * .345, w * .2), ch = cw / .75;
      rm.style.setProperty('--cw', cw + 'px'); rm.style.setProperty('--ch', ch + 'px');
      var vis = cartas.filter(function (c) { var i = +c.dataset.i; return mov ? (i > 0 && i < 8) : true; }), m = vis.length, mid = (m - 1) / 2;
      var paso = mov ? 21 : Math.min(17, 136 / (m - 1));
      var alto = mov ? Math.min(h * .4, w * .82) : h * .68, fsc = alto / ch, piv = alto - h * (mov ? .23 : .17);
      vis.forEach(function (c, j) {
        var i = +c.dataset.i, S = (mov ? SM : SD)[i] || [0, 0, 0, .5];
        var sx = S[0] * w / 100, sy = S[1] * h / 100 + ch * S[3] / 2, sr = S[2], ss = S[3];
        if (modo === 'flotante') {
          // las fotos se separan hacia fuera a distinta velocidad, como si flotasen
          var t = eo(cl(p / .7, 0, 1)), prof = .55 + (i % 3) * .3;
          c.style.setProperty('--x', (sx * (1 + t * .32 * prof)).toFixed(1) + 'px');
          c.style.setProperty('--y', (sy - t * h * (sy < 0 ? .1 : .3) * prof).toFixed(1) + 'px');
          c.style.setProperty('--r', (sr * (1 + t * .6)).toFixed(2) + 'deg');
          c.style.setProperty('--s', (ss * (1 + t * .18 * prof)).toFixed(3));
          c.style.zIndex = String(j);
        } else {
          var d = mid ? Math.abs(j - mid) / mid : 0, tt = eio(cl((p - .04 - (1 - d) * .12) / .5, 0, 1));
          var fr = (j - mid) * paso;
          c.style.setProperty('--x', (sx * (1 - tt)).toFixed(1) + 'px');
          c.style.setProperty('--y', (sy + (piv - sy) * tt).toFixed(1) + 'px');
          c.style.setProperty('--r', (sr + (fr - sr) * tt).toFixed(2) + 'deg');
          c.style.setProperty('--s', (ss + (fsc - ss) * tt).toFixed(3));
          c.style.zIndex = tt > .5 ? String(20 - Math.round(Math.abs(j - mid) * 2)) : String(j);
        }
      });
      var k = eio(cl(p / .5, 0, 1));
      if (modo === 'flotante') { tit.style.setProperty('--ty', (-k * h * .1).toFixed(1) + 'px'); tit.style.setProperty('--ts', (1 - k * .14).toFixed(3)); }
      else { tit.style.setProperty('--ty', (-k * h * (mov ? .3 : .315)).toFixed(1) + 'px'); tit.style.setProperty('--ts', (1 - k * (mov ? .42 : .52)).toFixed(3)); }
      var q = eo(cl((p - (modo === 'flotante' ? .3 : .62)) / .25, 0, 1));
      lazo.style.setProperty('--lo', q.toFixed(3)); lazo.style.setProperty('--pe', q > .5 ? 'auto' : 'none');
    });
  }

  // PORTADA marco: el nombre partido y la foto que se abre a pantalla completa
  var mk = $('[data-mk]');
  if (mk) {
    // Solo transform y opacity: la foto se escala en vez de recortarse en cada fotograma (va fluido en móvil)
    var mf = $('.mk-f', mk), mi = $('img', mf), ms = $$('.mk-t span', mk), mc = $('.mk-c', mk), mv = $('.mk-v', mk), ult = -1;
    if (reduce) { mc.style.opacity = 1; mc.style.transform = 'none'; mc.style.pointerEvents = 'auto'; mv.style.opacity = 1; mf.classList.add('lleno'); }
    else tareas.push(function () {
      var r0 = mk.getBoundingClientRect(); if (r0.bottom < 0) return;
      var p = prog(mk); if (Math.abs(p - ult) < .0005) return; ult = p;
      var k = 1 - Math.pow(1 - cl(p / .62, 0, 1), 2), mov = innerWidth < 760;
      var sx = 1 - (mov ? .16 : .54) * (1 - k), sy = 1 - (mov ? .6 : .62) * (1 - k), fs = 1.12 - .12 * k;
      mf.style.transform = 'scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      mi.style.transform = 'scale(' + (fs / sx).toFixed(4) + ',' + (fs / sy).toFixed(4) + ')';
      mf.classList.toggle('lleno', k > .995);
      ms[0].style.transform = 'translate3d(' + (-k * 30).toFixed(2) + 'vw,0,0)'; ms[1].style.transform = 'translate3d(' + (k * 30).toFixed(2) + 'vw,0,0)';
      ms[0].style.opacity = ms[1].style.opacity = (1 - k).toFixed(3);
      var q = cl((p - .55) / .3, 0, 1);
      mv.style.opacity = q.toFixed(3); mc.style.opacity = q.toFixed(3); mc.style.transform = 'translate3d(0,' + (30 * (1 - q)).toFixed(1) + 'px,0)'; mc.style.pointerEvents = q > .5 ? 'auto' : 'none';
    });
  }

  // Escenas fijadas: las fotos suben una sobre otra mientras cambia la lista
  $$('[data-es]').forEach(function (es) {
    var fs = $$('.es-f', es), li = $$('.es-l li', es), num = $('[data-es-num]', es), n = fs.length;
    if (reduce || !n) { if (li[0]) li[0].classList.add('on'); return; }
    tareas.push(function () {
      var r0 = es.getBoundingClientRect(); if (r0.bottom < 0 || r0.top > innerHeight) return;
      var p = prog(es) * (n - .35), act = 0;
      fs.forEach(function (f, k) {
        var t = k === 0 ? 1 : eio(cl(p - k + .5, 0, 1)); if (t > .5) act = k;
        if (k > 0) f.style.transform = 'translate3d(0,' + ((1 - t) * 100).toFixed(2) + '%,0)';
        if (f.firstElementChild) f.firstElementChild.style.transform = 'scale(' + (1.14 - .1 * Math.min(1, cl(p - k + .5, 0, 2))).toFixed(3) + ')';
      });
      if (act !== es._act) { es._act = act; li.forEach(function (l, k) { l.classList.toggle('on', k === act); }); if (num) num.textContent = act + 1; }
    });
  });

  $$('[data-parallax]').forEach(function (el) {
    if (reduce) return;
    tareas.push(function () { var r = el.parentNode.getBoundingClientRect(); if (r.bottom < 0) return; el.style.transform = 'translate3d(0,' + (-r.top * .15).toFixed(1) + 'px,0)'; });
  });

  // Tarjetas de la cabecera: se abren en abanico al cargar y se inclinan con el ratón
  var tj = $('[data-tj]');
  if (tj) {
    if (reduce) tj.classList.add('listo');
    else {
      setTimeout(function () { tj.classList.add('listo'); }, 250);
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
        var zona = tj.closest('section') || tj, raf = 0, mx = 0, my = 0;
        zona.addEventListener('pointermove', function (e) {
          var r = tj.getBoundingClientRect(); mx = cl((e.clientX - r.left) / r.width - .5, -.8, .8); my = cl((e.clientY - r.top) / r.height - .5, -.8, .8);
          if (!raf) raf = requestAnimationFrame(function () { raf = 0; tj.style.transform = 'perspective(1100px) rotateY(' + (mx * 8).toFixed(2) + 'deg) rotateX(' + (-my * 8).toFixed(2) + 'deg)'; });
        });
        zona.addEventListener('pointerleave', function () { tj.style.transform = ''; });
      }
    }
  }

  var pend = false;
  function tick() { pend = false; tareas.forEach(function (f) { f(); }); }
  function pedir() { if (!pend) { pend = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); addEventListener('load', pedir); tick();

  // Galería con filtros y foto ampliada
  var gal = $('[data-gal]');
  if (gal) {
    var bs = $$('.filtros button'), fig = $$('.gf', gal);
    var filtra = function (k) { bs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === k)); }); fig.forEach(function (f) { f.hidden = !(k === 'todo' || f.dataset.c === k); }); };
    bs.forEach(function (b) { b.addEventListener('click', function () { filtra(b.dataset.f); }); });
    var h0 = location.hash.slice(1); if (bs.some(function (b) { return b.dataset.f === h0; })) filtra(h0);
    var dlg = $('[data-caja]'), di = $('[data-caja-img]'), dt = $('[data-caja-t]');
    fig.forEach(function (f) {
      $('.gf-b', f).addEventListener('click', function () { var im = $('img', f); di.src = im.currentSrc.replace('-800.webp', '-1600.webp'); di.alt = im.alt; dt.textContent = im.alt; if (dlg.showModal) dlg.showModal(); });
    });
    $('[data-caja-x]').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // Horario: día de hoy y abierto/cerrado
  var H = {}; try { H = JSON.parse($('#hor-datos').textContent); } catch (e) {}
  var ahora = new Date(), dia = ahora.getDay(), min = ahora.getHours() * 60 + ahora.getMinutes();
  $$('.hor li').forEach(function (li) { if (+li.dataset.dia === dia) li.classList.add('hoy'); });
  var hhmm = function (m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
  $$('[data-estado]').forEach(function (e) {
    var tr = H[dia] || [], ab = tr.filter(function (x) { return min >= x[0] && min < x[1]; })[0], b = $('b', e), txt;
    if (ab) { e.classList.add('abierto'); txt = 'Abierto ahora · hasta las ' + hhmm(ab[1]); }
    else {
      e.classList.add('cerrado');
      var luego = tr.filter(function (x) { return x[0] > min; })[0];
      if (luego) txt = 'Cerrado · abrimos hoy a las ' + hhmm(luego[0]);
      else { var nom = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
        for (var k = 1; k <= 7; k++) { var dd = (dia + k) % 7; if ((H[dd] || []).length) { txt = 'Cerrado · abrimos ' + (k === 1 ? 'mañana' : nom[dd]) + ' a las ' + hhmm(H[dd][0][0]); break; } } }
    }
    if (b && txt) b.textContent = txt;
  });

  // Pedido o cita: el ticket se rellena mientras se escribe y se envía por WhatsApp. No se paga nada en la web.
  var form = $('[data-form]');
  if (form) {
    var C = JSON.parse($('#pedido-datos').textContent);
    var q = new URLSearchParams(location.search);
    C.campos.forEach(function (c) { var v = q.get(c.id); if (!v) return; var r = form.querySelector('input[name="' + c.id + '"][value="' + v.replace(/"/g, '') + '"]'); if (r) r.checked = true; });
    var inDia = $('[data-dia]', form);
    var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    var hoy = new Date(); inDia.min = iso(hoy);
    var fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    $('[data-r=ahora]').textContent = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(hoy) + ' ' + ('0' + hoy.getHours()).slice(-2) + ':' + ('0' + hoy.getMinutes()).slice(-2);
    var val = function (n) { var c = form.querySelector('input[type=radio][name="' + n + '"]:checked'); if (c) return c.value; var el = form.elements[n]; return el && el.value ? String(el.value).trim() : ''; };
    var fecha = function () { if (!inDia.value) return null; var p = inDia.value.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
    var franja = form.elements.franja;
    function pinta() {
      C.campos.concat([{ id: 'nombre' }, { id: 'tel' }, { id: 'franja' }]).forEach(function (c) {
        var e = $('[data-r="' + c.id + '"]'); if (!e) return; var v = val(c.id);
        e.textContent = v || (c.id === 'nombre' || c.id === 'tel' ? '—' : '');
        var fila = $('[data-rf="' + c.id + '"]'); if (fila) fila.hidden = !v;
      });
      var f = fecha(); $('[data-r=dia]').textContent = f ? fmt.format(f) : 'Elige día';
      if (f && franja && franja.tagName === 'SELECT') {
        var tr = H[f.getDay()] || [];
        $$('option', franja).forEach(function (o, i) { o.disabled = !tr[i]; });
        if (franja.selectedOptions[0] && franja.selectedOptions[0].disabled) { var ok = $$('option', franja).filter(function (o) { return !o.disabled; })[0]; if (ok) franja.value = ok.value; }
      }
    }
    form.addEventListener('input', pinta); form.addEventListener('change', pinta); pinta();
    var err = $('[data-error]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = fecha(), m = '';
      if (!f) m = 'Elige el día.';
      else if (inDia.value < inDia.min) m = 'Elige un día a partir de hoy.';
      else if (!(H[f.getDay()] || []).length) m = 'Ese día está cerrado. Elige otro.';
      C.campos.forEach(function (c) { if (!m && !c.opcional && !val(c.id)) m = 'Falta: ' + c.etiqueta.toLowerCase() + '.'; });
      if (!m && !val('nombre')) m = 'Escribe tu nombre.';
      if (!m && val('tel').replace(/\D/g, '').length < 9) m = 'Escribe un teléfono para poder llamarte.';
      if (m) { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      err.hidden = true;
      var L = [C.saludo];
      C.campos.forEach(function (c) { var v = val(c.id); if (v) L.push('• ' + c.etiqueta + ': ' + (c.tipo === 'lineas' ? '\n' + v : v)); });
      L.push('• ' + C.rotulo + ': ' + fmt.format(f) + (val('franja') ? ', ' + val('franja').toLowerCase() : ''));
      L.push('• Nombre: ' + val('nombre') + ' · Tel.: ' + val('tel'));
      window.open('https://wa.me/' + C.wa + '?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener');
    });
  }
})();
