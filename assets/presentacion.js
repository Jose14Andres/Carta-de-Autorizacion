/* Carta de Autorización — Equipo 1 · motor de la presentación web
   Navegación: flechas, espacio, Re Pág/Av Pág, Inicio/Fin, clic, deslizar.
   F = pantalla completa · N = notas del expositor. */
(function () {
  'use strict';

  var stage = document.getElementById('stage');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total = slides.length;
  var barra = document.getElementById('barra');
  var contador = document.getElementById('contador');
  var notas = document.getElementById('notas');
  var notasTexto = document.getElementById('notas-texto');
  var btnNotas = document.getElementById('btn-notas');
  var btnPantalla = document.getElementById('btn-pantalla');

  var hasGsap = typeof window.gsap !== 'undefined';
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var animar = function () { return hasGsap && !reduceMq.matches; };

  var actual = -1;
  var tl = null;

  /* ---------- Escala del escenario ---------- */
  function ajustar() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--s', s);
  }
  window.addEventListener('resize', ajustar);
  ajustar();

  /* ---------- Dividir texto en palabras y letras ---------- */
  function dividir(el, modo) {
    var recorrer = function (nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            if (modo === 'chars') {
              p.split('').forEach(function (ch) {
                var cs = document.createElement('span');
                cs.className = 'c';
                cs.textContent = ch;
                w.appendChild(cs);
              });
            } else {
              var wi = document.createElement('span');
              wi.className = 'wi';
              wi.textContent = p;
              w.appendChild(wi);
            }
            frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1) {
          recorrer(c);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    recorrer(el);
  }
  document.querySelectorAll('[data-split]').forEach(function (el) { dividir(el, el.dataset.split); });

  /* Trazos SVG que se dibujan */
  document.querySelectorAll('.draw').forEach(function (p) {
    var len = Math.ceil(p.getTotalLength());
    p.style.strokeDasharray = len;
    p.dataset.len = len;
  });

  /* ---------- Utilidades ---------- */
  function $$(s, sel) { return s.querySelectorAll(sel); }
  var E = 'power3.out';

  function miles(n) {
    n = Math.round(n);
    if (n < 1000) return String(n);
    var r = String(n % 1000);
    while (r.length < 3) r = '0' + r;
    return Math.floor(n / 1000) + '.' + r;
  }

  function dibujar(t, els, vars, pos) {
    Array.prototype.forEach.call(els, function (p, i) {
      t.from(p, Object.assign({ strokeDashoffset: p.dataset.len, duration: 0.6, ease: 'power2.inOut' }, vars || {}),
        typeof pos === 'function' ? pos(i) : pos);
    });
  }

  function encabezado(s, t) {
    t.from($$(s, '.eyebrow'), { autoAlpha: 0, x: -24, duration: 0.5, ease: E })
     .from($$(s, 'h2 .wi'), { yPercent: 110, duration: 0.7, stagger: 0.04, ease: 'power4.out' }, '-=0.3');
    return t;
  }

  function pie(s, t) {
    t.from($$(s, '.foot'), { autoAlpha: 0, duration: 0.6 }, '-=0.2');
  }

  /* ---------- Coreografía por diapositiva ---------- */
  var escenas = {
    cover: function (s, t) {
      t.from($$(s, '.eyebrow'), { autoAlpha: 0, y: 16, duration: 0.5, ease: E })
       .from($$(s, 'h1 .c'), { yPercent: 115, duration: 0.8, stagger: 0.028, ease: 'power4.out' }, '-=0.25')
       .from($$(s, '.lead .wi'), { yPercent: 110, duration: 0.6, stagger: 0.025, ease: E }, '-=0.5')
       .from($$(s, '.doc-page'), { y: 90, autoAlpha: 0, rotation: 3, transformOrigin: '50% 100%', duration: 0.9, ease: E }, 0.25)
       .from($$(s, '.doc-line'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.45, stagger: 0.045, ease: 'power2.out' }, 0.7)
       .from($$(s, '.stamp'), { scale: 2.8, autoAlpha: 0, rotation: -35, transformOrigin: '50% 50%', duration: 0.42, ease: 'back.out(2.2)' }, '-=0.05')
       .to($$(s, '.doc'), { x: 5, duration: 0.05, repeat: 5, yoyo: true, ease: 'none' })
       .from($$(s, '.authors p'), { autoAlpha: 0, y: 18, stagger: 0.12, duration: 0.5, ease: E }, '-=0.5');
    },

    porque: function (s, t) {
      var mark = s.querySelector('.mark');
      t.from($$(s, '.eyebrow'), { autoAlpha: 0, y: 14, duration: 0.45, ease: E })
       .from($$(s, '.statement .wi'), { yPercent: 110, duration: 0.65, stagger: 0.035, ease: 'power4.out' }, '-=0.2')
       .fromTo(mark, { backgroundSize: '0% 0.14em' }, { backgroundSize: '100% 0.14em', duration: 0.8, ease: 'power2.inOut' }, '-=0.1')
       .from($$(s, '.txt .wi'), { yPercent: 110, duration: 0.5, stagger: 0.02, ease: E }, '-=0.3');
    },

    caso: function (s, t) {
      var cuenta = s.querySelector('.count');
      var o = { v: 0 };
      encabezado(s, t)
        .from($$(s, '.card'), { autoAlpha: 0, y: 60, duration: 0.7, stagger: 0.14, ease: E }, '-=0.3')
        .to(o, { v: 1200, duration: 1.4, ease: 'power2.out', onUpdate: function () { cuenta.textContent = miles(o.v); } }, '-=0.5')
        .fromTo(s.querySelector('.card.alert'), { borderColor: '#DDD8CB' }, { borderColor: '#A3541A', duration: 0.25, repeat: 3, yoyo: true }, '-=0.6')
        .from($$(s, '.note'), { autoAlpha: 0, y: 20, duration: 0.5, ease: E }, '-=0.4');
      pie(s, t);
    },

    partes: function (s, t) {
      encabezado(s, t)
        .from($$(s, '.from-left'), { autoAlpha: 0, x: -120, duration: 0.8, ease: E }, '-=0.3')
        .from($$(s, '.from-right'), { autoAlpha: 0, x: 120, duration: 0.8, ease: E }, '<0.1');
      dibujar(t, $$(s, '.link .draw'), { duration: 0.45 }, function (i) { return i === 0 ? '-=0.3' : '-=0.15'; });
      t.from($$(s, '.note'), { autoAlpha: 0, y: 20, duration: 0.5, ease: E });
      pie(s, t);
    },

    alcance: function (s, t) {
      encabezado(s, t)
        .from($$(s, '.tbl thead tr'), { autoAlpha: 0, duration: 0.4 }, '-=0.3')
        .from($$(s, '.tbl tbody tr'), { autoAlpha: 0, x: -40, duration: 0.5, stagger: 0.1, ease: E }, '-=0.1')
        .from($$(s, '.out-label'), { autoAlpha: 0, y: 12, duration: 0.4 }, '+=0.1')
        .from($$(s, '.chips li'), { autoAlpha: 0, scale: 0.85, duration: 0.4, stagger: 0.08, ease: 'back.out(1.8)' }, '-=0.1')
        .from($$(s, '.strike'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.3, stagger: 0.08, ease: 'power2.inOut' }, '+=0.05')
        .to($$(s, '.chips li'), { color: '#9AA0AA', duration: 0.3, stagger: 0.08 }, '<');
      pie(s, t);
    },

    ventana: function (s, t) {
      encabezado(s, t)
        .from($$(s, '.calendar li'), { autoAlpha: 0, rotationX: -90, y: 20, transformPerspective: 600, transformOrigin: '50% 0%', duration: 0.5, stagger: 0.07, ease: 'back.out(1.6)' }, '-=0.3')
        .from($$(s, '.calendar i'), { autoAlpha: 0, y: -6, duration: 0.3 }, '-=0.1')
        .from($$(s, '.cards.two .card'), { autoAlpha: 0, y: 40, duration: 0.6, stagger: 0.12, ease: E }, '-=0.1')
        .from($$(s, '.method .rule'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.6, stagger: 0.12, ease: 'power2.inOut' }, '-=0.2')
        .from($$(s, '.method p'), { autoAlpha: 0, y: 14, duration: 0.45, stagger: 0.12, ease: E }, '<0.15');
      pie(s, t);
    },

    prohibido: function (s, t) {
      encabezado(s, t)
        .from($$(s, '.tbl thead tr'), { autoAlpha: 0, duration: 0.4 }, '-=0.3')
        .from($$(s, '.tbl tbody tr'), { autoAlpha: 0, y: 24, duration: 0.45, stagger: 0.12, ease: E }, '-=0.1');
      dibujar(t, $$(s, '.x .draw'), { duration: 0.4 }, function (i) { return i === 0 ? '-=0.5' : '-=0.3'; });
      pie(s, t);
    },

    evidencia: function (s, t) {
      var hash = s.querySelector('.hash');
      var final = hash.dataset.final;
      var abc = '0123456789abcdef';
      var o = { p: 0 };
      encabezado(s, t)
        .from($$(s, '.card'), { autoAlpha: 0, y: 60, duration: 0.7, stagger: 0.14, ease: E }, '-=0.3')
        .to(o, {
          p: 1, duration: 1.4, ease: 'none',
          onUpdate: function () {
            var fijos = Math.floor(o.p * final.length);
            var out = '';
            for (var i = 0; i < final.length; i++) {
              var ch = final[i];
              out += (i < fijos || ch === ' ' || ch === '…') ? ch : abc[Math.floor(Math.random() * 16)];
            }
            hash.textContent = out;
          }
        }, '-=0.3');
      dibujar(t, $$(s, '.ring'), { duration: 1.2, ease: 'power1.inOut' }, '<');
      pie(s, t);
    },

    legal: function (s, t) {
      encabezado(s, t)
        .from($$(s, '.tbl thead tr'), { autoAlpha: 0, duration: 0.4 }, '-=0.3')
        .from($$(s, '.tbl tbody tr'), { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)', duration: 0.55, stagger: 0.1, ease: 'power2.out' }, '-=0.1')
        .fromTo($$(s, 'tr.key td'), { backgroundColor: 'rgba(243,230,214,0)' }, { backgroundColor: 'rgba(243,230,214,1)', duration: 0.5 }, '+=0.1');
      pie(s, t);
    },

    cierre: function (s, t) {
      t.from($$(s, '.eyebrow'), { autoAlpha: 0, y: 14, duration: 0.45, ease: E })
       .from($$(s, 'h2 .wi'), { yPercent: 110, duration: 0.7, stagger: 0.05, ease: 'power4.out' }, '-=0.2')
       .from($$(s, '.closing p'), { autoAlpha: 0, x: -30, duration: 0.5, stagger: 0.15, ease: E }, '-=0.2')
       .from($$(s, '.sig'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.6, stagger: 0.15, ease: 'power2.inOut' }, '+=0.1')
       .from($$(s, '.signers p'), { autoAlpha: 0, y: 10, duration: 0.4, stagger: 0.15 }, '<0.2');
    }
  };

  /* ---------- Restablecer contenido animado ---------- */
  function restablecer(s) {
    $$(s, '[data-final]').forEach(function (el) { el.textContent = el.dataset.final; });
  }

  /* ---------- Navegación ---------- */
  function ir(i, desdeHash) {
    i = Math.max(0, Math.min(total - 1, i));
    if (i === actual) return;
    var dir = i > actual ? 1 : -1;
    var anterior = slides[actual];
    var siguiente = slides[i];

    if (tl) { tl.revert(); tl = null; }
    if (hasGsap) {
      gsap.killTweensOf(slides);
      slides.forEach(function (s) { if (s !== anterior) gsap.set(s, { clearProps: 'transform,opacity,visibility' }); });
    }
    if (anterior) restablecer(anterior);

    slides.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle('active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      s.setAttribute('aria-label', (k + 1) + ' de ' + total);
      if ('inert' in s) s.inert = !on;
    });

    if (animar()) {
      if (anterior) {
        gsap.fromTo(anterior, { autoAlpha: 1, x: 0 }, {
          autoAlpha: 0, x: -80 * dir, duration: 0.45, ease: 'power2.in',
          onComplete: function () { gsap.set(anterior, { clearProps: 'all' }); }
        });
      }
      gsap.fromTo(siguiente, { autoAlpha: 0, x: 80 * dir }, {
        autoAlpha: 1, x: 0, duration: 0.55, ease: E, delay: anterior ? 0.15 : 0,
        onComplete: function () { gsap.set(siguiente, { clearProps: 'transform,opacity,visibility' }); }
      });
      tl = gsap.timeline({ delay: anterior ? 0.3 : 0.1 });
      var escena = escenas[siguiente.dataset.id];
      if (escena) escena(siguiente, tl);
    }

    actual = i;
    contador.textContent = (i + 1) + ' / ' + total;
    barra.style.transform = 'scaleX(' + ((i + 1) / total) + ')';
    var aside = siguiente.querySelector('aside');
    notasTexto.textContent = aside ? aside.textContent : '';
    if (!desdeHash) history.replaceState(null, '', '#' + (i + 1));
  }

  function siguiente() { ir(actual + 1); }
  function anterior() { ir(actual - 1); }

  document.getElementById('siguiente').addEventListener('click', siguiente);
  document.getElementById('anterior').addEventListener('click', anterior);

  function alternarNotas() {
    var abrir = notas.hidden;
    notas.hidden = !abrir;
    btnNotas.setAttribute('aria-pressed', abrir ? 'true' : 'false');
  }
  btnNotas.addEventListener('click', alternarNotas);

  function alternarPantalla() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
  btnPantalla.addEventListener('click', alternarPantalla);
  document.addEventListener('fullscreenchange', function () {
    btnPantalla.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
  });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    var enControl = t && t.closest && t.closest('button, a, summary, input, textarea');
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown':
        e.preventDefault(); siguiente(); break;
      case ' ':
        if (enControl) return; e.preventDefault(); siguiente(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp':
        e.preventDefault(); anterior(); break;
      case 'Home': e.preventDefault(); ir(0); break;
      case 'End': e.preventDefault(); ir(total - 1); break;
      case 'f': case 'F': alternarPantalla(); break;
      case 'n': case 'N': alternarNotas(); break;
    }
  });

  /* Clic en la diapositiva: mitad izquierda retrocede, mitad derecha avanza */
  stage.addEventListener('click', function (e) {
    if (e.target.closest('a, button, summary')) return;
    var r = stage.getBoundingClientRect();
    if (e.clientX < r.left + r.width * 0.3) anterior(); else siguiente();
  });

  /* Deslizar en pantallas táctiles */
  var x0 = null, y0 = null;
  window.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    var dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) siguiente(); else anterior(); }
    x0 = y0 = null;
  });

  /* Controles discretos cuando no se mueve el ratón */
  var reposo;
  function despertar() {
    document.body.classList.remove('idle');
    clearTimeout(reposo);
    reposo = setTimeout(function () { document.body.classList.add('idle'); }, 2500);
  }
  ['mousemove', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, despertar, { passive: true }); });
  despertar();

  /* Cerrar el menú de descargas al hacer clic fuera */
  var descargas = document.querySelector('.downloads');
  document.addEventListener('click', function (e) {
    if (descargas.open && !descargas.contains(e.target)) descargas.open = false;
  });

  /* Enlace directo a una diapositiva: #3 */
  function desdeHash() {
    var n = parseInt(location.hash.replace('#', ''), 10);
    return isNaN(n) ? 0 : n - 1;
  }
  window.addEventListener('hashchange', function () { ir(desdeHash(), true); });

  /* Esperar a las fuentes para que las letras divididas midan bien */
  var iniciar = function () { ir(desdeHash(), true); };
  if (document.fonts && document.fonts.ready) {
    var listo = false;
    document.fonts.ready.then(function () { if (!listo) { listo = true; iniciar(); } });
    setTimeout(function () { if (!listo) { listo = true; iniciar(); } }, 1500);
  } else {
    iniciar();
  }
})();
