/* PROPIA · lo común a las 3 versiones
   ▸ WhatsApp: todos los botones [data-wa] abren el chat con el mensaje escrito (como en U.Dent).
     data-wa="" → mensaje general; data-wa="una sucesión" → "Hola, quiero consultar por una sucesión."
   ▸ Botón flotante de WhatsApp en el celular: aparece cuando no hay otro WhatsApp a la vista.
   ▸ Paneles que se abren en el lugar ([data-abre]) en vez de llevar a otra página.
   ▸ Formulario: por ahora arma un mail a info@ con los datos (falta el envío real). */
(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '5491154001606',      // el celular de Mariano (29-dic): 54 9 + característica + número
    telefono: '',                   // el 0800 va a estar en marzo de 2027: acá va lo que marca, todo junto ('0800…')
    telefonoTexto: '',              // y acá cómo se lee en el pie. Vacíos = no se ven "Llamar" ni el número (después, correr generar.pl)
    mail: 'info@propiaderechoinmobiliario.com',
    hola: 'Hola, quiero hacer una consulta.',
    por: t => 'Hola, quiero consultar por ' + t + '.'
  };

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqCel = matchMedia('(max-width: 760px)');
  root.classList.add('js');

  /* ---------- WhatsApp y teléfono ---------- */
  const waUrl = t => 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(t);
  $$('[data-wa]').forEach(a => {
    a.href = waUrl(a.dataset.wa ? CONFIG.por(a.dataset.wa) : CONFIG.hola);
    a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-tel]').forEach(a => { a.hidden = !CONFIG.telefono; if (CONFIG.telefono) a.href = 'tel:' + CONFIG.telefono; });
  $$('[data-sin-tel]').forEach(a => { a.hidden = !!CONFIG.telefono; });   // el WhatsApp del pie le deja su lugar al número

  /* ---------- paneles que se abren en el lugar ---------- */
  function abrir(btn, si) {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', si ? 'true' : 'false');
    if (panel) {
      panel.inert = !si;
      const item = btn.closest('[data-item]');
      if (item) item.classList.toggle('abierto', si);
    }
    clearTimeout(abrir.t);
    abrir.t = setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 650);
  }
  $$('[data-abre]').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (panel) panel.inert = btn.getAttribute('aria-expanded') !== 'true';
    btn.addEventListener('click', () => {
      const si = btn.getAttribute('aria-expanded') !== 'true';
      const grupo = btn.dataset.abre;                       // data-abre="srv" → uno abierto por vez
      if (si && grupo) $$('[data-abre="' + grupo + '"][aria-expanded="true"]').forEach(o => o !== btn && abrir(o, false));
      abrir(btn, si);
      document.dispatchEvent(new CustomEvent('propia:abre', { detail: { btn, si } }));
    });
  });

  /* ---------- formulario → mail (provisorio) ---------- */
  $$('form[data-mail]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const cuerpo = [
      'Nombre: ' + (d.get('nombre') || ''),
      'Correo: ' + (d.get('correo') || ''),
      'Teléfono: ' + (d.get('telefono') || ''),
      ...(d.has('zona') ? ['Zona y horario para la entrevista: ' + d.get('zona')] : []),
      '', d.get('consulta') || ''
    ].join('\n');
    location.href = 'mailto:' + CONFIG.mail + '?subject=' + encodeURIComponent('Consulta desde la web') + '&body=' + encodeURIComponent(cuerpo);
  }));

  /* ---------- WhatsApp flotante en el celular ---------- */
  const fab = $('.fab');
  const aLaVista = new Set();
  let pasoHero = false;
  function fabOn() {
    if (!fab) return;
    const si = mqCel.matches && pasoHero && aLaVista.size === 0;
    fab.classList.toggle('on', si);
    fab.setAttribute('aria-hidden', si ? 'false' : 'true');
    fab.tabIndex = si ? 0 : -1;
  }
  if (fab && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(en => (en.isIntersecting ? aLaVista.add(en.target) : aLaVista.delete(en.target)));
      fabOn();
    }, { threshold: .4 });
    $$('[data-wa]:not(.fab):not(.hdr [data-wa])').forEach(el => io.observe(el));
    const hero = $('[data-hero]');
    if (hero) new IntersectionObserver(([en]) => { pasoHero = !en.isIntersecting; fabOn(); }, { threshold: .15 }).observe(hero);
    else pasoHero = true;
    mqCel.addEventListener && mqCel.addEventListener('change', fabOn);
  }

  /* ---------- scroll suave + utilidades de movimiento para cada versión ---------- */
  const GS = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;
  if (GS) gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText && GS) gsap.registerPlugin(SplitText);
  if (window.Lenis && !document.body.hasAttribute('data-sin-lenis')) {   // la versión original trae su propio Lenis
    lenis = new Lenis({ lerp: reduce ? .16 : .1, anchors: { offset: -64 } });
    if (GS) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }

  // Movimiento: con "menos movimiento" en Windows queda una versión más corta y suave, no se apaga.
  const M = reduce
    ? { dur: .55, stagger: .04, ease: 'power2.out', y: 10, linea: .55 }
    : { dur: 1, stagger: .08, ease: 'expo.out', y: 28, linea: .95 };

  // Títulos por líneas (máscara): solo los que tienen data-lineas
  function lineas(ctx) {
    $$('[data-lineas]', ctx).forEach(el => {
      if (!GS || !window.SplitText) { el.style.visibility = 'visible'; return; }
      const st = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
      gsap.set(el, { visibility: 'visible' });
      gsap.from(st.lines, {
        yPercent: 105, duration: M.linea, ease: M.ease, stagger: M.stagger,
        scrollTrigger: el.hasAttribute('data-ya') ? null : { trigger: el, start: 'top 88%', once: true },
        delay: el.hasAttribute('data-ya') ? .15 : 0
      });
    });
  }
  // Aparición suave de bloques
  function sube(sel, opt) {
    if (!GS) return;
    $$(sel).forEach(el => gsap.from(el, Object.assign({
      y: M.y, autoAlpha: 0, duration: M.dur, ease: M.ease,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    }, opt || {})));
  }
  // Fotos que se destapan (recorte) al entrar
  function destapa(sel, desde) {
    if (!GS) return;
    const ini = { abajo: 'inset(100% 0% 0% 0%)', izq: 'inset(0% 100% 0% 0%)', der: 'inset(0% 0% 0% 100%)' }[desde || 'abajo'];
    $$(sel).forEach(el => {
      const img = el.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.fromTo(el, { clipPath: ini }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? .6 : 1.3, ease: reduce ? 'power2.out' : 'expo.inOut' });
      if (img) tl.from(img, { scale: reduce ? 1.04 : 1.18, duration: reduce ? .8 : 1.8, ease: 'expo.out' }, 0);
    });
  }

  window.PROPIA = { CONFIG, $, $$, reduce, GS, lenis, M, lineas, sube, destapa, mqCel };
})();
