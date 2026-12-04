/* Versión A · movimiento
   La grilla se dibuja al entrar, el logotipo sube letra por letra, las fotos se destapan.
   Con "menos movimiento" queda todo más corto y suave. */
(() => {
  const P = window.PROPIA;
  if (!P) return;
  const { $, $$, reduce, GS, M } = P;
  const hdr = $('.hdr');
  const hero = $('.hero');

  P.lineas();

  if (!GS) { hdr.classList.add('solido'); return; }

  // entrada: la grilla, la foto y el logotipo
  const tl = gsap.timeline({ defaults: { ease: M.ease } });
  tl.from('.lineas i', { scaleY: 0, transformOrigin: '50% 0%', duration: reduce ? .5 : 1.2, stagger: reduce ? .02 : .05 }, 0)
    .from('.hero-foto img', { scale: reduce ? 1.04 : 1.14, duration: reduce ? 1 : 2.2, ease: 'expo.out' }, 0)
    .from('.marca-xl path', { yPercent: 110, duration: reduce ? .6 : 1.1, stagger: reduce ? .03 : .07 }, reduce ? .1 : .35)
    .from('.hero-a, .hero-b, .hero-c, .hdr > *', { y: M.y, autoAlpha: 0, duration: M.dur, stagger: .06 }, reduce ? .2 : .7);

  // el encabezado toma fondo cuando termina la foto
  ScrollTrigger.create({ trigger: hero, start: 'bottom top+=72', onEnter: () => hdr.classList.add('solido'), onLeaveBack: () => hdr.classList.remove('solido') });

  // la foto del hero se queda un poco atrás al bajar
  if (!reduce) gsap.to('.hero-foto img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  P.destapa('.est-foto, .dir-foto', 'abajo');
  P.sube('.est-p1, .est-p2, .dir-pan');

  // servicios: de a una fila
  ScrollTrigger.batch('.card', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.from(els, { y: M.y * 1.5, autoAlpha: 0, duration: M.dur, ease: M.ease, stagger: M.stagger })
  });

  // otras áreas: la línea se dibuja y el texto entra de costado
  $$('.otras-l li').forEach(li => gsap.from(li, {
    x: reduce ? 0 : -40, autoAlpha: 0, duration: M.dur, ease: M.ease,
    scrollTrigger: { trigger: li, start: 'top 92%', once: true }
  }));

  P.sube('.cto-acc, .cto-sedes, .cto-datos');
  if (!reduce) gsap.fromTo('.cto-foto img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.cto', start: 'top bottom', end: 'bottom bottom', scrub: true } });
})();
