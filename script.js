(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });

  const html = document.documentElement;
  const supporta = CSS.supports('animation-timeline: view()');
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)');
  const casella = document.getElementById('riduci-movimento');

  if (casella) casella.checked = ridotto.matches;
  function aggiornaMoto() {
    html.classList.toggle('moto', supporta && !(casella ? casella.checked : ridotto.matches));
  }
  if (casella) casella.addEventListener('change', aggiornaMoto);
  ridotto.addEventListener('change', () => { if (casella) casella.checked = ridotto.matches; aggiornaMoto(); });
  aggiornaMoto();

  const CHIAVE = 'sapere-sale-visitate';
  let visitate = [];
  try { visitate = JSON.parse(localStorage.getItem(CHIAVE)) || []; } catch (e) { visitate = []; }

  function segna(id) {
    const porta = document.querySelector('.apertura[data-sala="' + id + '"]');
    if (porta) {
      porta.setAttribute('data-visitata', '');
      const scansione = porta.querySelector('.icona-scritta');
      const nome = scansione ? scansione.alt : porta.querySelector('.manoscritto').textContent;
      porta.setAttribute('aria-label', nome + ', già visitata');
    }
  }
  visitate.forEach(segna);

  const osserva = new IntersectionObserver((voci) => {
    voci.forEach((v) => {
      if (!v.isIntersecting) return;
      const id = v.target.id;
      segna(id);
      try { sessionStorage.setItem('sapere-entrata', '1'); } catch (e) {}
      if (!visitate.includes(id)) {
        visitate.push(id);
        try { localStorage.setItem(CHIAVE, JSON.stringify(visitate)); } catch (e) {}
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.sala').forEach((s) => osserva.observe(s));

  html.classList.add('js');
  const sale = [...document.querySelectorAll('.sala')];
  let aperta = null, vista = false;

  function chiudi() {
    if (!aperta) return;
    const sopra = aperta.getBoundingClientRect().bottom <= 0;
    const ancora = document.getElementById('uscita');
    const prima = ancora.getBoundingClientRect().top;
    aperta.classList.remove('aperta');
    const dopo = ancora.getBoundingClientRect().top;
    if (sopra && Math.abs(dopo - prima) > 1) window.scrollBy({ top: dopo - prima, behavior: 'instant' });
    aperta = null; vista = false;
    if (/^#sala-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  }

  function apri(id) {
    const s = document.getElementById(id);
    if (!s || s === aperta) return;
    if (aperta) { aperta.classList.remove('aperta'); aperta = null; }
    s.classList.add('aperta');
    aperta = s; vista = false;
    s.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  function daIndirizzo() {
    const id = location.hash.slice(1);
    if (/^sala-\d$/.test(id)) apri(id);
    else if (aperta) { aperta.classList.remove('aperta'); aperta = null; vista = false; }
  }
  window.addEventListener('hashchange', daIndirizzo);
  daIndirizzo();

  const osservaUscita = new IntersectionObserver((voci) => {
    voci.forEach((v) => {
      if (v.target !== aperta) return;
      if (v.isIntersecting) vista = true;
      else if (vista) chiudi();
    });
  });
  sale.forEach((s) => osservaUscita.observe(s));

  const atrio = document.getElementById('atrio');
  let blocco = 0, ultimaRotella = 0, ultimoDelta = 0, inerzia = false, cimaPrima = atrio.getBoundingClientRect().top;

  function passo(destinazione) {
    blocco = performance.now() + 650;
    inerzia = true;
    window.scrollTo({ top: window.scrollY + atrio.getBoundingClientRect().top + destinazione, behavior: 'smooth' });
  }

  window.addEventListener('wheel', (e) => {
    if (!html.classList.contains('moto') || e.ctrlKey || document.querySelector('dialog[open]')) return;
    const ora = performance.now(), delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1), forza = Math.abs(delta);
    const nuovo = ora - ultimaRotella > 150 || (forza >= 50 && forza >= ultimoDelta);
    ultimaRotella = ora; ultimoDelta = forza;
    if (delta <= 0) { inerzia = false; return; }
    if (ora < blocco) { e.preventDefault(); return; }
    if (inerzia && !nuovo) { e.preventDefault(); return; }
    inerzia = false;
    const dentro = -atrio.getBoundingClientRect().top, corsa = atrio.offsetHeight - window.innerHeight;
    if (dentro < -Math.max(forza, window.innerHeight * .2) || dentro >= corsa * .95) return;
    e.preventDefault();
    passo(dentro < -4 ? 0 : dentro < corsa / 2 - 4 ? corsa / 2 : corsa);
  }, { passive: false });

  window.addEventListener('scroll', () => {
    const cima = atrio.getBoundingClientRect().top, ora = performance.now();
    if (cimaPrima > 4 && cima < -4 && cimaPrima - cima < window.innerHeight && ora > blocco && ora - ultimaRotella < 600
        && html.classList.contains('moto')) passo(0);
    cimaPrima = cima;
  }, { passive: true });

  const entrata = () => { try { return sessionStorage.getItem('sapere-entrata') === '1'; } catch (e) { return true; } };
  const fondoAtrio = () => window.scrollY + atrio.getBoundingClientRect().bottom - window.innerHeight;
  let ultimoChiamo = 0, ultimoGesto = 0, sopraFondo = true;
  const misuraFondo = () => { sopraFondo = window.scrollY <= fondoAtrio() + 1; };
  misuraFondo(); window.addEventListener('load', misuraFondo);
  function chiama() {
    const ora = performance.now();
    if (ora - ultimoChiamo < 1200) return;
    ultimoChiamo = ora;
    atrio.classList.remove('chiama'); void atrio.offsetWidth; atrio.classList.add('chiama');
  }
  function ferma(e) {
    if (entrata() || document.querySelector('dialog[open]') || !sopraFondo) return false;
    if (window.scrollY < fondoAtrio() - 2) return false;
    if (e.cancelable) e.preventDefault();
    chiama();
    return true;
  }
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.deltaY <= 0) return;
    ultimoGesto = performance.now();
    ferma(e);
  }, { passive: false });
  let ditoY = null;
  window.addEventListener('touchstart', (e) => { ditoY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (ditoY === null) return;
    const y = e.touches[0].clientY;
    if (y < ditoY) { ultimoGesto = performance.now(); ferma(e); }
    ditoY = y;
  }, { passive: false });
  window.addEventListener('scroll', () => {
    const fondo = fondoAtrio();
    if (!entrata() && sopraFondo && window.scrollY > fondo + 1 && performance.now() - ultimoGesto < 900) {
      window.scrollTo({ top: fondo, behavior: 'instant' });
      chiama();
      return;
    }
    sopraFondo = window.scrollY <= fondo + 1;
  }, { passive: true });

  function casuale(seme) {
    let s = seme >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  function strappa(el, seme) {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const r = casuale(seme);
    const punti = [];
    let onda = 0;
    function lato(x0, y0, x1, y1, nx, ny, strappato) {
      const L = Math.hypot(x1 - x0, y1 - y0), n = strappato ? Math.max(2, Math.round(L / 6)) : 1;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        let d = 0;
        if (strappato) {
          onda += (r() - 0.5) * 2.4; onda *= 0.9;
          d = 5 + onda + r() * 4.5 + (r() < 0.06 ? 4 + r() * 6 : 0);
        }
        punti.push(`${(x0 + (x1 - x0) * t + nx * d).toFixed(1)}px ${(y0 + (y1 - y0) * t + ny * d).toFixed(1)}px`);
      }
    }
    const tutti = el.dataset.strappo === 'tutti';
    lato(0, 0, w, 0, 0, 1, tutti); lato(w, 0, w, h, -1, 0, tutti);
    lato(w, h, 0, h, 0, -1, tutti); lato(0, h, 0, 0, 1, 0, true);
    el.style.clipPath = `polygon(${punti.join(',')})`;
  }
  const carte = [...document.querySelectorAll('[data-strappo]')];
  const misura = new ResizeObserver((voci) => voci.forEach((v) => strappa(v.target, 7 + carte.indexOf(v.target) * 31)));
  carte.forEach((c) => misura.observe(c));

  const TRACCIA = 'M4 31 C60 24 95 37 150 30 S245 23 310 32 S420 36 480 28 S590 25 650 33 S760 35 820 27 S930 29 996 32';
  const minuti = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const figure = [...document.querySelectorAll('.audio')];

  figure.forEach((fig) => {
    const audio = fig.querySelector('audio');
    const nome = [...fig.querySelectorAll('.voce, .titolo-voce')].map((e) => e.textContent.trim() || e.querySelector('img')?.alt || '').join(', ');

    const ascolta = document.createElement('button');
    ascolta.type = 'button';
    ascolta.className = 'ascolta';
    ascolta.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      '<g class="via"><path stroke-width="9" d="M47 24 C43 75 49 128 44 180 C88 157 133 131 178 101 C136 73 91 47 42 21"/>' +
      '<path stroke-width="6" d="M57 52 L70 43 M57 74 L92 53 M56 97 L113 64 M58 119 L134 75 M56 142 L151 88 M58 161 L155 104"/></g>' +
      '<g class="pausa"><path stroke-width="24" d="M66 30 C62 76 69 124 64 171 M136 27 C140 78 132 122 137 174"/></g></svg>';

    const traccia = document.createElement('div');
    traccia.className = 'traccia';
    traccia.innerHTML = '<svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="filo" d="' + TRACCIA + '"/><path class="detto" d="' + TRACCIA + '"/></svg>' +
      '<input type="range" min="0" max="1" step="1" value="0" disabled>';
    const barra = traccia.querySelector('input');
    barra.setAttribute('aria-label', 'Posizione nell\'audio: ' + nome);

    const tempo = document.createElement('p');
    tempo.className = 'tempo';

    function aggiorna() {
      const tot = audio.duration;
      ascolta.setAttribute('aria-label', (audio.paused ? 'Ascolta: ' : 'Pausa: ') + nome);
      fig.classList.toggle('in-ascolto', !audio.paused);
      if (!isFinite(tot) || !tot) return;
      barra.disabled = false;
      barra.max = Math.floor(tot);
      barra.value = audio.currentTime;
      barra.setAttribute('aria-valuetext', minuti(audio.currentTime) + ' di ' + minuti(tot));
      traccia.style.setProperty('--p', audio.currentTime / tot);
      tempo.textContent = minuti(audio.currentTime) + ' / ' + minuti(tot);
    }

    ascolta.addEventListener('click', () => {
      if (!audio.currentSrc && !audio.querySelector('source') && !audio.hasAttribute('src')) return;
      if (audio.paused) audio.play().catch(aggiorna);
      else audio.pause();
    });
    barra.addEventListener('input', () => { audio.currentTime = +barra.value; aggiorna(); });
    audio.addEventListener('play', () => {
      figure.forEach((f) => { if (f !== fig) f.querySelector('audio').pause(); });
    });
    ['play', 'pause', 'ended', 'timeupdate', 'seeked', 'loadedmetadata', 'durationchange'].forEach((ev) => audio.addEventListener(ev, aggiorna));

    if (!audio.querySelector('source') && !audio.hasAttribute('src')) ascolta.setAttribute('aria-disabled', 'true');
    audio.before(ascolta);
    audio.after(traccia, tempo);
    audio.controls = false;
    fig.classList.add('con-lettore');
    aggiorna();
  });

  const dialogo = document.getElementById('zoom');
  const img = document.getElementById('zoom-img');
  const livello = document.getElementById('zoom-livello');
  const area = dialogo.querySelector('.zoom-area');
  let z = 1;

  function imposta(nuovo) {
    z = Math.min(4, Math.max(1, nuovo));
    dialogo.style.setProperty('--z', z);
    livello.textContent = Math.round(z * 100) + '%';
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.foglio-btn');
    if (!btn) return;
    const sorgente = btn.querySelector('img');
    img.src = btn.dataset.grande || sorgente.src;
    img.alt = sorgente.alt;
    const w = +sorgente.getAttribute('width'), h = +sorgente.getAttribute('height');
    dialogo.style.setProperty('--ar-zoom', w && h ? w / h : .707);
    imposta(1);
    dialogo.showModal();
    area.focus();
  });

  dialogo.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-chiudi')) return dialogo.close();
    const azione = b.dataset.zoom;
    if (azione === '+') imposta(z + 0.5);
    if (azione === '-') imposta(z - 0.5);
  });

  dialogo.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') imposta(z + 0.5);
    if (e.key === '-') imposta(z - 0.5);
    if (e.key === '0') imposta(1);
  });

  document.querySelectorAll('.sala-scorrimento').forEach((scorr) => {
    const voci = [...scorr.querySelectorAll('.foglio-btn')];
    voci.forEach((btn, i) => {
      btn.addEventListener('focus', () => {
        if (!html.classList.contains('moto')) return;
        const r = scorr.getBoundingClientRect();
        const inizio = window.scrollY + r.top;
        const corsa = scorr.offsetHeight - window.innerHeight;
        const frazione = voci.length > 1 ? i / (voci.length - 1) : 0;
        window.scrollTo({ top: inizio + corsa * frazione, behavior: 'instant' });
      });
    });
  });
})();
