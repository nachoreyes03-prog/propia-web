/* Versión C · índice de servicios + movimiento (bloques que se destapan de izquierda a derecha)
   En compu el índice funciona como pestañas (siempre hay uno elegido); en el celular, como acordeón. */
(() => {
  const P = window.PROPIA;
  if (!P) return;
  const { $$, reduce, GS, M, mqCel } = P;

  /* ---------- índice de servicios ---------- */
  const tabs = $$('.tab'), pans = $$('.pan');
  function mostrar(i, anim) {
    tabs.forEach((t, j) => { const on = j === i; t.setAttribute('aria-expanded', on ? 'true' : 'false'); pans[j].classList.toggle('on', on); });
    if (i < 0) return;
    if (anim && GS) {
      const p = pans[i];
      gsap.fromTo(p.querySelector('.pan-foto'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: reduce ? .45 : .8, ease: reduce ? 'power2.out' : 'expo.out' });
      gsap.from(p.querySelectorAll('.pan-tx > *'), { y: reduce ? 6 : 16, autoAlpha: 0, duration: reduce ? .4 : .6, ease: M.ease, stagger: .04 });
    }
    if (GS) ScrollTrigger.refresh();
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    const abierto = t.getAttribute('aria-expanded') === 'true';
    if (mqCel.matches) mostrar(abierto ? -1 : i, !abierto);   // acordeón: se puede cerrar
    else if (!abierto) mostrar(i, true);                       // pestañas: siempre uno elegido
  }));
  function segunPantalla() {
    const hay = tabs.some(t => t.getAttribute('aria-expanded') === 'true');
    if (mqCel.matches) mostrar(-1, false);
    else if (!hay) mostrar(0, false);
  }
  if (mqCel.matches) mostrar(-1, false);
  mqCel.addEventListener && mqCel.addEventListener('change', segunPantalla);

  P.lineas();
  if (!GS) return;

  /* ---------- entrada: el encabezado se arma y las fotos se destapan en fila ---------- */
  const izq = 'inset(0% 100% 0% 0%)', todo = 'inset(0% 0% 0% 0%)';
  gsap.timeline({ defaults: { ease: reduce ? 'power2.out' : 'expo.inOut' } })
    .fromTo('.hdr-logo', { clipPath: izq }, { clipPath: todo, duration: reduce ? .5 : 1 }, 0)
    .fromTo('.hdr-wa', { clipPath: izq }, { clipPath: todo, duration: reduce ? .5 : 1 }, reduce ? .1 : .2)
    .fromTo('.hf', { clipPath: izq }, { clipPath: todo, duration: reduce ? .6 : 1.3, stagger: reduce ? .06 : .14 }, reduce ? .1 : .25)
    .from('.hf img', { scale: reduce ? 1.04 : 1.2, duration: reduce ? .8 : 2, ease: 'expo.out', stagger: reduce ? .06 : .14 }, reduce ? .1 : .25)
    .from('.hero-a, .hdr-nav', { y: M.y, autoAlpha: 0, duration: M.dur, ease: M.ease }, reduce ? .2 : .8);

  /* ---------- estudio: foto y bloques, de izquierda a derecha ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '.est-foto', start: 'top 80%', once: true }, defaults: { ease: reduce ? 'power2.out' : 'expo.inOut' } })
    .fromTo('.est-foto, .tile', { clipPath: izq }, { clipPath: todo, duration: reduce ? .6 : 1.2, stagger: reduce ? .06 : .15 })
    .from('.tile p', { y: M.y, autoAlpha: 0, duration: M.dur, ease: M.ease, stagger: .06 }, reduce ? .3 : .7);

  /* ---------- índice, director, otras ---------- */
  ScrollTrigger.batch('.tab', { start: 'top 92%', once: true, onEnter: els => gsap.from(els, { x: reduce ? 0 : -30, autoAlpha: 0, duration: M.dur, ease: M.ease, stagger: M.stagger * .6 }) });
  P.destapa('.pan.on .pan-foto', 'izq');
  P.destapa('.dir-cara', 'izq');
  P.sube('.dir-l li, .otras-l li');

  /* ---------- contacto: los tres bloques ---------- */
  gsap.fromTo('.cto-tile', { clipPath: izq }, { clipPath: todo, duration: reduce ? .6 : 1.1, ease: reduce ? 'power2.out' : 'expo.inOut', stagger: reduce ? .06 : .12, scrollTrigger: { trigger: '.ct-wa', start: 'top 85%', once: true } });
  P.sube('.cto-sedes, .cto-datos');
})();
