/* PROPIA · Derecho inmobiliario — movimiento e interacción
   Lenis (scroll suave) + GSAP / ScrollTrigger / SplitText.
   Si alguna librería no carga, todo queda visible y usable: el movimiento solo suma. */
(() => {
  'use strict';
  const d = document;
  const root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  const SPLIT = window.SplitText;
  const conGsap = !!(G && ST);
  // Con "menos movimiento" (Nacho lo tiene así en Windows) no se apaga todo: se acortan los tiempos,
  // se sacan desplazamientos grandes y el parallax, y quedan fundidos, la cerradura y las líneas.
  const M = reduce
    ? { linea: 0.55, stagger: 0.04, ease: 'power2.out', entraX: 0, entraDur: 0.5, subeY: 8, abre: 0.6, cuenta: 0.9 }
    : { linea: 0.95, stagger: 0.085, ease: 'expo.out', entraX: 120, entraDur: 0.75, subeY: 26, abre: 1.1, cuenta: 1.5 };
  if (conGsap) G.registerPlugin(ST, ...(SPLIT ? [SPLIT] : []));

  const hdrAlto = () => parseFloat(getComputedStyle(root).getPropertyValue('--hdr-h')) || 72;
  const mostrar = el => { if (el) el.style.visibility = 'visible'; };

  /* ---------------------------------------------------------- scroll suave (WhatsApp, paneles y formulario: ../comun/comun.js) */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: reduce ? 0.16 : 0.1, wheelMultiplier: 0.95 });
    if (conGsap) {
      lenis.on('scroll', ST.update);
      G.ticker.add(t => lenis.raf(t * 1000));
      G.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* anclas dentro de la misma página, con el scroll suave */
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const destino = d.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!destino) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(destino, { offset: -hdrAlto() + 1, duration: 1.2 });
    else destino.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', url.hash);
  });

  /* ---------------------------------------------------------- header: transparente sobre el hero, grafito después */
  const hdr = d.querySelector('.hdr');
  const hero = d.querySelector('.hero');
  // (se crea después del pin del hero, para que ScrollTrigger cuente el espacio que agrega el pin)
  const cabecera = () => {
  if (hdr && hero && !hdr.classList.contains('fija')) {
    const caja = hero.parentElement.classList.contains('pin-spacer') ? hero.parentElement : hero;
    const sig = caja.nextElementSibling;
    if (conGsap && sig) {
      ST.create({ trigger: sig, start: () => 'top top+=' + hdrAlto(), onEnter: () => hdr.classList.add('solida'), onLeaveBack: () => hdr.classList.remove('solida') });
    } else {
      const chequear = () => hdr.classList.toggle('solida', scrollY > hero.offsetHeight - hdrAlto());
      addEventListener('scroll', chequear, { passive: true }); chequear();
    }
  }
  };

  /* ---------------------------------------------------------- HERO: la cerradura de la P se abre con el scroll */
  if (hero) heroCerradura();
  cabecera();

  function heroCerradura() {
    const svg = hero.querySelector('.hero-cerr');
    const tapa = hero.querySelector('.hero-cerr .tapa');
    const foto = hero.querySelector('.hero-foto img');
    const velo = hero.querySelector('.hero-velo');
    const blanco = hero.querySelector('.hero-blanco');
    const marca = hero.querySelector('.hero-marca');
    const texto = hero.querySelector('.hero-texto');
    const h1 = hero.querySelector('h1');
    const pista = hero.querySelector('.hero-pista');
    if (!svg || !tapa) { mostrar(h1); return; }

    // la cerradura en sus propias unidades: círculo de radio 38 en (0,0); la caña baja hasta y = 148
    const K = { radio: 38, alto: 186, medio: 55 };
    const e = { s: 1, abre: 0 };
    let W = 0, H = 0, cx = 0, cy = 0, s0 = 1, sFin = 20;

    // un solo trazado: la pantalla entera menos el agujero (evenodd). Antes era una máscara, que el navegador
    // redibujaba completa en cada cuadro y hacía que el arranque del scroll tironeara.
    const pintar = () => {
      const s = Math.max(e.s * e.abre, 0.0001);
      const X = v => (cx + v * s).toFixed(1), Y = v => (cy + v * s).toFixed(1), R = (K.radio * s).toFixed(1);
      tapa.setAttribute('d', `M0 0H${W}V${H}H0Z M${X(17.7)} ${Y(33.6)}A${R} ${R} 0 1 0 ${X(-17.7)} ${Y(33.6)}L${X(-40)} ${Y(148)}H${X(40)}Z`);
    };
    const medir = () => {
      W = hero.clientWidth; H = hero.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const movil = W < 760 || H > W;   // celu y tablet parada: la cerradura va arriba del texto (blanca, no puede quedar detrás)
      s0 = (movil ? H * 0.26 : H * 0.6) / K.alto;
      cx = movil ? W * 0.42 : W * 0.70;
      const centroY = movil ? H * 0.27 : H * 0.537;
      cy = centroY - K.medio * s0;
      const dx = Math.max(cx, W - cx), dy = Math.max(cy, H - cy);
      sFin = (Math.hypot(dx, dy) / K.radio) * 1.06;
      if (!conGsap) { e.s = s0; e.abre = 1; }
      pintar();
    };
    medir();

    if (!conGsap) { addEventListener('resize', medir); mostrar(h1); return; }
    e.s = s0;

    // entrada corta (sin intro): la cerradura se abre desde un punto y el título entra por líneas
    G.to(e, { abre: 1, duration: M.abre, ease: 'expo.out', delay: 0.15, onUpdate: pintar });
    revelarLineas(h1, { alCargar: true, demora: 0.25 });
    G.from(texto.querySelectorAll('.txt, .btn'), { y: reduce ? 0 : 18, autoAlpha: 0, duration: reduce ? 0.5 : 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.55 });

    ST.addEventListener('refreshInit', medir);
    const tl = G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: () => '+=' + Math.round(hero.clientHeight * 1.4),
        pin: true,
        scrub: true,   // Lenis ya suaviza el scroll: un segundo suavizado acá lo hacía sentir pesado
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });
    tl.fromTo(e, { s: () => s0 }, { s: () => sFin, duration: 1, ease: 'power3.in', onUpdate: pintar, immediateRender: false }, 0)
      .to(texto, { y: -40, autoAlpha: 0, duration: 0.32, ease: 'power1.in' }, 0)
      .fromTo(foto, { scale: () => parseFloat(getComputedStyle(hero).getPropertyValue('--zoom')) || 1.14 }, { scale: 1, duration: 1 }, 0)
      // la cerradura arranca blanca; la foto aparece cuando el agujero ya es grande y se entiende el apretón de manos
      .fromTo(blanco, { opacity: 1 }, { opacity: 0, duration: 0.22 }, 0.42)
      .to(velo, { opacity: 0.4, duration: 0.25 }, 0.72)
      .fromTo(marca, { autoAlpha: 0, y: reduce ? 0 : 70 }, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.74)
      .to({}, { duration: 0.18 });
  }

  /* ---------------------------------------------------------- texto que entra por línea */
  function revelarLineas(el, { alCargar = false, demora = 0 } = {}) {
    if (!el) return;
    if (!conGsap || !SPLIT) { mostrar(el); return; }
    const correr = () => {
      SPLIT.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          mostrar(el);
          // la máscara de cada línea cortaba las colas de la g y la j: un poco más de aire abajo, sin mover el texto
          self.masks.forEach(m => { m.style.paddingBottom = '.16em'; m.style.marginBottom = '-.16em'; });
          return G.from(self.lines, {
            yPercent: 130,
            duration: M.linea,
            ease: M.ease,
            stagger: M.stagger,
            delay: alCargar ? demora : 0,
            scrollTrigger: alCargar ? undefined : { trigger: el, start: 'top 88%', once: true },
          });
        },
      });
    };
    // esperar las fuentes para cortar bien las líneas (con un tope para no trabar nada)
    let listo = false;
    const una = () => { if (!listo) { listo = true; correr(); } };
    if (d.fonts && d.fonts.status !== 'loaded') { d.fonts.ready.then(una); setTimeout(una, 1400); } else una();
  }

  d.querySelectorAll('[data-lineas]').forEach(el => { if (!hero || !hero.contains(el)) revelarLineas(el); });

  if (conGsap) {
    /* columnas que entran desde lados opuestos (Employers lawyer: ±150px y fundido, 0.6s ease-out) */
    d.querySelectorAll('[data-entra]').forEach(el => {
      const lado = el.dataset.entra === 'der' ? 1 : -1;
      G.from(el, { x: M.entraX * lado, autoAlpha: 0, duration: M.entraDur, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    /* grupos que suben de a uno */
    d.querySelectorAll('[data-sube]').forEach(grupo => {
      const hijos = grupo.dataset.sube === 'hijos' ? grupo.children : [grupo];
      G.from(hijos, { y: M.subeY, autoAlpha: 0, duration: reduce ? 0.5 : 0.7, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: grupo, start: 'top 88%', once: true } });
    });
    /* foto de Nosotros con un poco de profundidad */
    const nosFoto = d.querySelector('.nos-foto');
    if (nosFoto && !reduce) G.fromTo(nosFoto, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.nos', start: 'top bottom', end: 'bottom top', scrub: true } });
    /* fotos grandes que se descubren de abajo hacia arriba */
    d.querySelectorAll('[data-descubre]').forEach(el => {
      G.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? 0.7 : 1.1, ease: M.ease, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
  }

  /* ---------------------------------------------------------- servicios: el visor cambia la foto (hover o scroll) */
  const lista = d.querySelector('.srv-lista[data-visor]');
  const visor = d.querySelector('.srv-visor');
  if (lista && visor) {
    const fotos = [...visor.querySelectorAll('.foto')];
    const filas = [...lista.querySelectorAll('.srv-fila')];
    const pie = visor.querySelector('[data-pie]');
    const num = visor.querySelector('[data-pie-num]');
    let actual = -1;
    /* la foto cambia recién cuando la nueva está cargada: mientras tanto queda la anterior, nunca un recuadro vacío */
    const mostrar = i => {
      const im = fotos[i].querySelector('img');
      if (!im || (im.complete && im.naturalWidth)) { fotos.forEach((f, k) => f.classList.toggle('is-on', k === i)); return; }
      im.loading = 'eager';
      im.addEventListener('load', () => { if (actual === i) mostrar(i); }, { once: true });
    };
    const activar = i => {
      if (i === actual) return;
      actual = i;
      mostrar(i);
      filas.forEach((f, k) => f.classList.toggle('is-on', k === i));
      if (pie) pie.textContent = filas[i].dataset.pie || '';
      if (num) num.textContent = String(i + 1).padStart(2, '0');
    };
    activar(0);
    /* las seis se piden apenas termina de cargar la página, no al llegar a la sección (en el celular el visor no se ve) */
    const pedir = () => { if (getComputedStyle(visor).display !== 'none') fotos.forEach(f => { const im = f.querySelector('img'); if (im) im.loading = 'eager'; }); };
    if (d.readyState === 'complete') pedir(); else addEventListener('load', pedir, { once: true });
    filas.forEach((f, i) => {
      f.addEventListener('mouseenter', () => activar(i));
      f.addEventListener('focus', () => activar(i));
      if (conGsap) ST.create({ trigger: f, start: 'top 58%', end: 'bottom 58%', onToggle: s => { if (s.isActive) activar(i); } });
    });
  }

  /* ---------------------------------------------------------- sedes: pestañas del mapa */
  d.querySelectorAll('[data-sedes]').forEach(caja => {
    const tabs = [...caja.querySelectorAll('.tab')];
    const ifr = caja.querySelector('iframe');
    const datos = [...caja.querySelectorAll('[data-sede-datos]')];
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.setAttribute('aria-selected', String(x === t)));
      if (ifr && ifr.src !== t.dataset.mapa) { ifr.src = t.dataset.mapa; ifr.title = 'Mapa: ' + t.textContent.trim(); }
      datos.forEach(x => { x.hidden = x.dataset.sedeDatos !== t.dataset.sede; });
    }));
  });

  /* recalcular cuando terminan de cargar fuentes e imágenes */
  if (conGsap) {
    if (d.fonts) d.fonts.ready.then(() => ST.refresh());
    addEventListener('load', () => ST.refresh());
  }
})();
