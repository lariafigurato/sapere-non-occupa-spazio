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
  let misureCocci = '';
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
  const rotte = [];
  if (!html.classList.contains('moto')) visitate.forEach(segna);
  function visita(id) {
    segna(id);
    if (!rotte.includes(id)) {
      rotte.push(id);
      misureCocci = '';
      if (typeof disegnaBrecce === 'function') disegnaBrecce();
    }
    if (!visitate.includes(id)) {
      visitate.push(id);
      try { localStorage.setItem(CHIAVE, JSON.stringify(visitate)); } catch (e) {}
    }
  }

  const osserva = new IntersectionObserver((voci) => {
    voci.forEach((v) => {
      if (v.isIntersecting && !html.classList.contains('moto')) visita(v.target.id);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.sala').forEach((s) => osserva.observe(s));

  html.classList.add('js');
  const atrio = document.getElementById('atrio');
  const nav = atrio.querySelector('.aperture');
  const camera = atrio.querySelector('.atrio-camera');
  const sale = [...atrio.querySelectorAll('.sala')];
  const porte = sale.map((s) => atrio.querySelector('.apertura[data-sala="' + s.id + '"]'));
  const passi = () => { const H = window.innerHeight; return { H, Z: .8 * H, O: .55 * H, R: .3 * H, Ou: .9 * H, Zu: 1.3 * H }; };
  const lisce = (x) => x * x * (3 - 2 * x);
  const fra = (x) => Math.min(1, Math.max(0, x));
  let centri = [];

  function misuraPorte() {
    centri = porte.map((p) => {
      const img = p.querySelector('.icona-scritta');
      return { x: p.offsetLeft + p.offsetWidth / 2, y: p.offsetTop + img.offsetHeight * .4, w: p.offsetWidth };
    });
  }

  const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let cocci = null;
  function frastaglia(a, b, seme, ruvido) {
    let pt = [a, b];
    for (let liv = 0; liv < 4; liv++) {
      const nuovo = [pt[0]];
      for (let k = 0; k < pt.length - 1; k++) {
        const [x0, y0] = pt[k], [x1, y1] = pt[k + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
        const d = (caso(seme + liv * 101 + k * 7.3) - .5) * ruvido * l;
        nuovo.push([(x0 + x1) / 2 - dy / l * d, (y0 + y1) / 2 + dx / l * d], pt[k + 1]);
      }
      pt = nuovo;
    }
    return pt;
  }
  const tratto = (pt) => 'M' + pt.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  function costruisciCocci() {
    const W = nav.clientWidth, H = nav.clientHeight, chiave = W + 'x' + H;
    if (cocci && misureCocci === chiave) return;
    misureCocci = chiave;
    let scatola = nav.querySelector('.atrio-cocci');
    if (!scatola) {
      scatola = document.createElement('div');
      scatola.className = 'atrio-cocci'; scatola.setAttribute('aria-hidden', 'true'); scatola.inert = true;
      nav.appendChild(scatola);
    }
    scatola.textContent = '';
    const cx = W / 2 + (caso(3) - .5) * W * .04, cy = H / 2 + (caso(4) - .5) * H * .04, D = Math.hypot(W, H) / 2, N = 7;
    const anelli = [0, .2, .52, 1.6];
    const ang = [...Array(N)].map((_, i) => (i + (caso(i + .5) - .5) * .7) * 2 * Math.PI / N);
    const P = (i, j) => {
      const a = ang[i % N] + (j ? (caso(i * 5 + j * 9) - .5) * .18 : 0);
      const r = j === 0 ? 0 : j === 3 ? anelli[3] * D : anelli[j] * D * (1 + (caso(i * 7 + j * 13) - .5) * .5);
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };
    const raggio = [], arco = [];
    for (let i = 0; i < N; i++) {
      raggio[i] = []; arco[i] = [];
      for (let j = 0; j < 3; j++) raggio[i][j] = frastaglia(P(i, j), P(i, j + 1), i * 31 + j * 17, .32);
      for (let j = 1; j < 4; j++) arco[i][j] = frastaglia(P(i, j), P(i + 1, j), i * 37 + j * 19 + 500, j === 3 ? .05 : .3);
    }
    cocci = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
      const pt = [...raggio[i][j], ...arco[i][j + 1], ...[...raggio[(i + 1) % N][j]].reverse()];
      if (j > 0) pt.push(...[...arco[i][j]].reverse());
      const poli = pt.map(([x, y]) => x.toFixed(1) + 'px ' + y.toFixed(1) + 'px').join(', ');
      const gx = pt.reduce((a, p) => a + p[0], 0) / pt.length, gy = pt.reduce((a, p) => a + p[1], 0) / pt.length;
      const el = document.createElement('div'); el.className = 'coccio';
      el.style.transformOrigin = gx.toFixed(0) + 'px ' + gy.toFixed(0) + 'px';
      const pezzo = document.createElement('div'); pezzo.className = 'coccio-pezzo'; pezzo.style.clipPath = 'polygon(' + poli + ')';
      pezzo.appendChild(camera.cloneNode(true));
      el.appendChild(pezzo); scatola.appendChild(el);
      const l = Math.hypot(gx - cx, gy - cy) || 1;
      cocci.push({ el, j, dx: (gx - cx) / l, dy: (gy - cy) / l, giro: (caso(i * 41 + j * 43) - .5) * 70,
        via: .24 + j * .2 + caso(i * 47 + j * 53) * .1 });
    }
    const linee = [];
    for (let i = 0; i < N; i++) {
      const tutta = [...raggio[i][0], ...raggio[i][1].slice(1)], parte = caso(i * 61) * .25, n = tutta.length;
      [[0, .4, 3.4], [.4, .72, 2.3], [.72, 1, 1.3]].forEach(([a, b, w], k) => {
        linee.push({ d: tratto(tutta.slice(Math.floor(a * (n - 1)), Math.ceil(b * (n - 1)) + 1)), w, da: parte + k * .22, per: .24 });
      });
      for (let r = 0; r < 2; r++) {
        const t = .25 + caso(i * 67 + r * 3) * .55, k = Math.floor(t * (n - 1)), [x0, y0] = tutta[k];
        const dir = ang[i] + (r ? 1 : -1) * (.45 + caso(i * 71 + r) * .5), L = D * (.06 + caso(i * 73 + r) * .14);
        const pt = frastaglia([x0, y0], [x0 + L * Math.cos(dir), y0 + L * Math.sin(dir)], i * 79 + r * 83 + 900, .4);
        linee.push({ d: tratto(pt), w: 1.1, da: parte + t * .66 + .05, per: .2 });
      }
    }
    const tempo = (c) => '--da:' + c.da.toFixed(3) + ';--per:' + c.per;
    const svg = '<svg class="crepe" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + linee.map((c) =>
      '<path class="ombra" pathLength="1" style="stroke-width:' + (c.w * 2.6).toFixed(1) + 'px;' + tempo(c) + '" d="' + c.d + '"/>' +
      '<path pathLength="1" style="stroke-width:' + c.w + 'px;' + tempo(c) + '" d="' + c.d + '"/>').join('') + '</svg>';
    cocci.forEach((k) => k.el.firstChild.insertAdjacentHTML('beforeend', svg));
  }
  function rompi(b) {
    if (b <= 0) { nav.classList.remove('rompe'); return; }
    costruisciCocci();
    nav.classList.add('rompe');
    const H = nav.clientHeight, W = nav.clientWidth;
    nav.style.setProperty('--c', (fra(b / .24) * 1.15).toFixed(3));
    cocci.forEach((k) => {
      const p = fra((b - k.via) / .4), q = p * p;
      k.el.style.visibility = p >= 1 ? 'hidden' : '';
      k.el.style.transform = p <= 0 ? '' : 'translate(' + (k.dx * W * .18 * p).toFixed(1) + 'px,' + (q * H * 1.25 + k.dy * H * .08 * p).toFixed(1) + 'px) rotate(' + (k.giro * p).toFixed(1) + 'deg) scale(' + (1 + .08 * p).toFixed(3) + ')';
    });
  }

  let buio = nav.querySelector('.atrio-buio');
  if (!buio) { buio = document.createElement('div'); buio.className = 'atrio-buio'; buio.setAttribute('aria-hidden', 'true'); nav.insertBefore(buio, camera); }
  let dietro = nav.querySelector('.atrio-dietro');
  if (!dietro) { dietro = document.createElement('div'); dietro.className = 'atrio-dietro'; dietro.setAttribute('aria-hidden', 'true'); nav.insertBefore(dietro, camera); }
  function disegnaBrecce() {
    const Wv = window.innerWidth, Hv = window.innerHeight, D = Math.hypot(Wv, Hv) / 2;
    const Wc = camera.offsetWidth, Hc = camera.offsetHeight, X = Wv, Y = Hc, buchi = [];
    Object.assign(dietro.style, { left: camera.offsetLeft + 'px', top: camera.offsetTop + 'px', width: Wc + 'px', height: Hc + 'px' });
    dietro.textContent = '';
    porte.forEach((p, i) => {
      let svg = p.querySelector('.breccia');
      if (!rotte.includes(sale[i].id) || !centri[i]) { if (svg) svg.remove(); return; }
      const w = p.offsetWidth, h = p.offsetHeight, img = p.querySelector('.icona-scritta');
      const S = 4.5 * Math.max(Wv, Hv) / w, R = 2.6 * .52 * D / S, cx = w / 2, cy = img.offsetHeight * .4, N = 9;
      const punti = [...Array(N)].map((_, n) => {
        const a = (n + (caso(i * 13 + n) - .5) * .6) * 2 * Math.PI / N, r = R * (1 + (caso(i * 17 + n * 3) - .5) * .5);
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
      const bordo = punti.flatMap((pt, n) => frastaglia(pt, punti[(n + 1) % N], i * 211 + n * 19, .3).slice(0, -1));
      const d = tratto(bordo) + ' Z';
      const giro = (parseFloat(getComputedStyle(p).rotate) || 0) * Math.PI / 180, co = Math.cos(giro), si = Math.sin(giro);
      const mx = p.offsetLeft + w / 2, my = p.offsetTop + h / 2;
      buchi.push(tratto(bordo.map(([x, y]) => [mx + co * (x - w / 2) - si * (y - h / 2) + X, my + si * (x - w / 2) + co * (y - h / 2) + Y])) + ' Z');
      const fogli = sale[i].querySelectorAll('.sala-fogli .pezzo img'), ultimo = fogli[fogli.length - 1];
      const bx = mx + co * (cx - w / 2) - si * (cy - h / 2), by = my + si * (cx - w / 2) + co * (cy - h / 2), lato = R * 3.4;
      const sc = document.createElement('div'); sc.className = 'scorcio';
      Object.assign(sc.style, { left: (bx - lato / 2) + 'px', top: (by - lato / 2) + 'px', width: lato + 'px', height: lato + 'px' });
      if (ultimo) { const im = new Image(); im.src = ultimo.currentSrc || ultimo.src; im.alt = ''; im.style.rotate = ((caso(i * 5) - .5) * 8).toFixed(1) + 'deg'; sc.appendChild(im); }
      dietro.appendChild(sc);
      if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'breccia'); svg.setAttribute('aria-hidden', 'true');
        p.insertBefore(svg, p.querySelector('.stato-visita'));
      }
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.innerHTML = '<path class="ombra-orlo" d="' + d + '"/><path class="orlo" d="' + d + '"/>';
    });
    if (!buchi.length) { camera.style.removeProperty('mask-image'); return; }
    const tutto = 'M0 0 H' + (Wc + 2 * X) + ' V' + (Hc + 2 * Y) + ' H0 Z ';
    const svgMaschera = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (Wc + 2 * X) + '" height="' + (Hc + 2 * Y) + '"><path fill-rule="evenodd" d="' + tutto + buchi.join(' ') + '"/></svg>';
    camera.style.maskImage = 'url("data:image/svg+xml,' + encodeURIComponent(svgMaschera) + '")';
    camera.style.maskSize = (Wc + 2 * X) + 'px ' + (Hc + 2 * Y) + 'px';
    camera.style.maskPosition = (-X) + 'px ' + (-Y) + 'px';
    camera.style.maskRepeat = 'no-repeat';
  }

  let attesa = false;
  function aggiorna() {
    attesa = false;
    if (!html.classList.contains('moto')) {
      nav.classList.remove('dentro');
      ['--s', '--tx', '--ty', '--ox', '--oy'].forEach((v) => nav.style.removeProperty(v));
      nav.classList.remove('rompe');
      return;
    }
    const { H, Z, O, Ou, Zu } = passi();
    let t = 0, b = 0, k = -1, entra = true;
    sale.forEach((sala, i) => {
      const r = sala.getBoundingClientRect(), fuori = r.bottom - H;
      const ti = Math.min(fra((Z - r.top) / Z), fra(1 + fuori / Zu));
      if (ti > 0) { t = ti; k = i; entra = r.top > -O; b = entra ? fra(-r.top / O) : fra(fuori / Ou); }
    });
    if (k < 0 || !centri.length) {
      nav.style.setProperty('--s', 1); nav.style.setProperty('--tx', '0px'); nav.style.setProperty('--ty', '0px');
      nav.style.setProperty('--buio', 1);
      nav.classList.remove('dentro', 'rompe');
      return;
    }
    const c = centri[k], W = camera.offsetWidth, Hc = camera.offsetHeight;
    const S = 4.5 * Math.max(window.innerWidth, H) / c.w;
    const e = lisce(t), sc = Math.pow(S, e), via = (1 - 1 / sc) / (1 - 1 / S);
    nav.style.setProperty('--ox', c.x + 'px'); nav.style.setProperty('--oy', c.y + 'px');
    nav.style.setProperty('--s', sc.toFixed(4));
    nav.style.setProperty('--tx', ((W / 2 - c.x) * via).toFixed(1) + 'px');
    nav.style.setProperty('--ty', ((Hc / 2 - c.y) * via).toFixed(1) + 'px');
    if (!entra) visita(sale[k].id);
    const rotta = rotte.includes(sale[k].id);
    rompi(rotta ? 0 : b);
    nav.style.setProperty('--buio', rotta ? (1 - lisce(b)).toFixed(3) : 1);
    nav.classList.toggle('dentro', b >= .999);
    if (b >= .999) visita(sale[k].id);
  }
  const chiedi = () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } };
  window.addEventListener('scroll', chiedi, { passive: true });
  window.addEventListener('resize', () => { misuraPorte(); disegnaBrecce(); misureCocci = ''; chiedi(); });
  if (casella) casella.addEventListener('change', chiedi);
  ridotto.addEventListener('change', chiedi);
  window.addEventListener('load', () => { misuraPorte(); disegnaBrecce(); chiedi(); });
  misuraPorte(); disegnaBrecce(); aggiorna();

  const dentroSala = (sala) => window.scrollY + sala.getBoundingClientRect().top + passi().O + 2;
  const dopoSala = (sala) => { const { H, Zu, R } = passi(); return window.scrollY + sala.getBoundingClientRect().bottom - H + Zu + R / 2; };
  let viaggio = 0;
  const ferma = () => { cancelAnimationFrame(viaggio); viaggio = 0; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => window.addEventListener(e, ferma, { passive: true }));
  function scorri(fine, durata) {
    ferma();
    const inizio = window.scrollY, t0 = performance.now();
    const passo = (ora) => {
      const x = fra((ora - t0) / durata);
      window.scrollTo({ top: inizio + (fine - inizio) * lisce(x), behavior: 'instant' });
      viaggio = x < 1 ? requestAnimationFrame(passo) : 0;
    };
    viaggio = requestAnimationFrame(passo);
  }

  porte.forEach((p, i) => p.addEventListener('click', (ev) => {
    if (!html.classList.contains('moto')) return;
    ev.preventDefault();
    const { Z } = passi(), sala = sale[i];
    const inizio = window.scrollY + sala.getBoundingClientRect().top - Z;
    if (Math.abs(window.scrollY - inizio) > 4) window.scrollTo({ top: inizio, behavior: 'instant' });
    scorri(dentroSala(sala), 2400);
  }));
  sale.forEach((sala) => {
    const torna = sala.querySelector('.torna a');
    if (torna) torna.addEventListener('click', (ev) => {
      if (!html.classList.contains('moto')) return;
      ev.preventDefault();
      scorri(dopoSala(sala), 3400);
    });
    const righe = sala.querySelector('.trascrizioni'), titolo = righe && righe.querySelector('summary');
    if (titolo) titolo.addEventListener('click', (ev) => {
      if (!html.classList.contains('moto')) return;
      ev.preventDefault();
      const prima = titolo.getBoundingClientRect().top;
      righe.open = !righe.open;
      if (righe.open) window.scrollBy({ top: titolo.getBoundingClientRect().top - prima, behavior: 'instant' });
      else window.scrollBy({ top: sala.querySelector('.sala-dopo').getBoundingClientRect().top - window.innerHeight * .5, behavior: 'instant' });
    });
  });
  if (/^#sala-\d$/.test(location.hash) && html.classList.contains('moto')) {
    const sala = document.getElementById(location.hash.slice(1));
    if (sala) requestAnimationFrame(() => window.scrollTo({ top: dentroSala(sala), behavior: 'instant' }));
  }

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

  const TRACCIA = 'M4 30.5 C15 30.5 47 30.7 70 30.7 C93 30.7 117 30.3 140 30.5 C163 30.7 187 32.0 210 32.0 C233 32.0 257 30.6 280 30.5 C303 30.4 327 31.1 350 31.4 C373 31.6 397 32.1 420 31.9 C443 31.7 467 30.4 490 30.2 C513 30.0 537 30.7 560 30.7 C583 30.8 607 30.7 630 30.4 C653 30.2 677 29.2 700 29.0 C723 28.8 747 29.2 770 29.2 C793 29.3 817 29.6 840 29.5 C863 29.4 887 28.8 910 28.8 C933 28.7 966 29.2 980 29.1 C994 29.0 993 28.2 996 28.0';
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
      '<g class="pausa"><path stroke-width="24" d="M66 30 C62 76 69 124 64 171 M136 27 C140 78 132 122 137 174"/></g></svg>' +
      '<span class="ascoltami cartellino" aria-hidden="true">ascoltami</span>';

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
