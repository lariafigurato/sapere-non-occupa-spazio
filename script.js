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
  html.classList.toggle('tocco', matchMedia('(pointer: coarse)').matches);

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
  const rotte = [];
  if (!html.classList.contains('moto')) visitate.forEach(segna);
  function visita(id) {
    segna(id);
    if (!rotte.includes(id)) {
      rotte.push(id);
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
  const metro = (h) => { const m = document.createElement('div'); m.style.cssText = 'position:absolute;top:0;width:0;visibility:hidden;pointer-events:none;height:' + h; m.setAttribute('aria-hidden', 'true'); document.body.appendChild(m); return m; };
  const metri = [metro('var(--schermo)'), metro('100svh')];
  let alto = 0, corto = 0, largo = 0;
  function misuraSchermo() {
    const a = metri[0].offsetHeight, b = metri[1].offsetHeight, l = window.innerWidth, nuovo = a !== alto || b !== corto || l !== largo;
    alto = a; corto = b; largo = l; return nuovo;
  }
  misuraSchermo();
  const passi = () => ({ H: alto, Z: .6 * corto, O: .85 * corto, Ou: .85 * corto, Zu: .8 * corto });
  const lisce = (x) => x * x * (3 - 2 * x);
  const fra = (x) => Math.min(1, Math.max(0, x));
  const pagine = [];
  sale.forEach((sala) => {
    const righe = sala.querySelector('.trascrizioni'), titolo = righe.querySelector('summary').textContent;
    const pagina = (el) => {
      const h = document.createElement('span'); h.className = 'pagina-titolo'; h.textContent = titolo; el.appendChild(h);
      righe.querySelectorAll('ol > li').forEach((li, n) => {
        const riga = document.createElement('span'), num = document.createElement('span'), testo = document.createElement('span');
        const copia = li.cloneNode(true); copia.querySelectorAll('.file').forEach((x) => x.remove());
        riga.className = 'pagina-riga'; num.textContent = (n + 1) + '.'; testo.append(...copia.childNodes); riga.append(num, testo); el.appendChild(riga);
      });
      el.classList.add('pagina-trascrizioni'); return el;
    };
    const li = document.createElement('li'), btn = pagina(document.createElement('button'));
    li.className = 'fine-fila'; btn.type = 'button'; btn.setAttribute('aria-label', titolo); btn.setAttribute('aria-haspopup', 'dialog');
    const finestra = document.createElement('dialog'), comandi = document.createElement('div'), spazio = document.createElement('div');
    finestra.className = 'zoom zoom-trascrizioni'; finestra.setAttribute('aria-label', titolo);
    comandi.className = 'zoom-comandi'; comandi.appendChild(document.querySelector('#zoom [data-chiudi]').cloneNode(true));
    spazio.className = 'zoom-area'; spazio.tabIndex = 0; spazio.appendChild(pagina(document.createElement('div')));
    finestra.append(comandi, spazio); document.body.appendChild(finestra);
    btn.addEventListener('click', () => { finestra.showModal(); spazio.scrollTop = 0; });
    finestra.addEventListener('click', (e) => { if (e.target.closest('[data-chiudi]') || e.target === spazio) finestra.close(); });
    li.appendChild(btn); sala.querySelector('.sala-fogli').appendChild(li); pagine.push(btn);
  });
  function misuraPagine() {
    pagine.forEach((p) => {
      const st = getComputedStyle(p), posto = p.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
      const ultima = p.lastElementChild, alto = () => ultima.offsetTop + ultima.offsetHeight - p.firstElementChild.offsetTop;
      let g = Math.max(24, Math.round(p.clientHeight * .045)); p.style.fontSize = g + 'px';
      while (g > 6 && alto() > posto) { g -= .5; p.style.fontSize = g + 'px'; }
    });
  }
  let centri = [];

  function misuraPorte() {
    centri = porte.map((p) => {
      const img = p.querySelector('.icona-scritta');
      return { x: p.offsetLeft + p.offsetWidth / 2, y: p.offsetTop + img.offsetHeight * .4, w: p.offsetWidth };
    });
  }

  const caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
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
  const LONTANO = .38;
  const VICINO = 1.65;
  const VIA = .2, VARCO = .46;
  let cocci = [], chiaveBrecce = '';
  const zoom = (w) => {
    const Wv = window.innerWidth, Hv = alto;
    return { S1: Math.min(3, Math.max(1.75, .8 * Wv / w)), S2: 6.6 * Math.max(Wv, Hv) / w };
  };
  const VERSO = [-.62, .4, .55];
  function forma(quale) {
    const i = quale === 2 ? 0 : quale, su = quale === 2 ? -1 : 1;
    const p = porte[quale], w = p.offsetWidth, h = p.offsetHeight, img = p.querySelector('.icona-scritta');
    const D = Math.hypot(window.innerWidth, alto) / 2, R = 1.32 * D / zoom(w).S2, N = 11;
    const cx = w / 2, cy = img.offsetHeight * .4, v = VERSO[quale], cv = Math.cos(v), sv = Math.sin(v);
    const asse = (u, t) => [cx + R * (u * cv - su * t * sv), cy + R * (u * sv + su * t * cv)];
    const giri = [...Array(N)].map((_, n) => {
      const a = (n + (caso(i * 13 + n) - .5) * .85) * 2 * Math.PI / N, e = 1 / Math.hypot(Math.cos(a) / 1.45, Math.sin(a) / .84);
      return [a, Math.max(.79, e * (1 + (caso(i * 17 + n * 3 + 5) - .5) * .42))];
    });
    const contorno = (k, seme, ruvido, dy) => {
      const pt = giri.map(([a, r], n) => { const q = asse(r * k(n) * Math.cos(a), r * k(n) * Math.sin(a)); return [q[0], q[1] + (dy || 0)]; });
      return pt.flatMap((q, n) => frastaglia(q, pt[(n + 1) % N], i * 211 + n * 19 + seme, ruvido).slice(0, -1));
    };
    const buco = contorno(() => 1, 0, .34), fronte = contorno(() => 1.12, 0, .34, -R * .04);
    const intonaco = contorno((n) => 1.17 + caso(i * 23 + n * 7) ** 2 * .45, 400, .36);

    const da0 = i % 2 ? -1.7 : -2.9, a0 = i % 2 ? 3 : 2, T = 8, crepe = [];
    const tappe = [...Array(T + 1)].map((_, n) =>
      asse(da0 + (a0 - da0) * (n + (n % T ? (caso(i * 31 + n * 3) - .5) * .7 : 0)) / T, (caso(i * 37 + n * 11) - .5) * .62));
    for (let n = 0; n < T; n++) {
      const mezzo = Math.min(n + 1, T - n) / (T / 2);
      crepe.push({ d: tratto(frastaglia(tappe[n], tappe[n + 1], i * 41 + n * 17, .34)), w: .45 + 1.05 * mezzo, da: n / T * .8, per: .8 / T, dentro: n > 2 && n < 6 });
    }
    [[1, .7, .8], [3, 1.9, -.55], [4, 1.1, .95], [6, 1.5, -.7], [7, .5, .6]].forEach(([n, l, g], m) => {
      const L = R * l * (.7 + caso(i * 43 + m * 5) * .6), a = v + su * g * (i === 1 ? -1 : 1) * (.8 + caso(i * 47 + m) * .5) + (n < 4 && m % 2 ? Math.PI : 0);
      const [x, y] = tappe[n], g1 = [x + L * .5 * Math.cos(a), y + L * .5 * Math.sin(a)];
      const a2 = a + su * (caso(i * 53 + m * 7) - .5) * 1.3, g2 = [g1[0] + L * .5 * Math.cos(a2), g1[1] + L * .5 * Math.sin(a2)];
      const da = n / T * .8 + .06;
      crepe.push({ d: tratto(frastaglia([x, y], g1, i * 59 + m * 23, .36)), w: .65, da, per: .16 });
      crepe.push({ d: tratto(frastaglia(g1, g2, i * 61 + m * 29, .36)), w: .4, da: da + .16, per: .16 });
    });

    const semi = [];
    for (let n = 0; n < 5; n++) for (let m = 0; m < 3; m++)
      semi.push([(n - 2) * .78 + (caso(i * 67 + n * 5 + m * 31) - .5) * .8, (m - 1) * .8 + (caso(i * 71 + n * 13 + m * 7) - .5) * .7]);
    const schegge = semi.map((q, n) => {
      let lati = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map((pt) => ({ pt, con: -1 }));
      semi.forEach((z, m) => {
        if (m === n) return;
        const nx = z[0] - q[0], ny = z[1] - q[1], d = (z[0] ** 2 + z[1] ** 2 - q[0] ** 2 - q[1] ** 2) / 2, f = (a) => a[0] * nx + a[1] * ny - d, nuovi = [];
        lati.forEach((l, k) => {
          const dopo = lati[(k + 1) % lati.length].pt, fa = f(l.pt), fb = f(dopo);
          const x = () => { const s = fa / (fa - fb); return [l.pt[0] + s * (dopo[0] - l.pt[0]), l.pt[1] + s * (dopo[1] - l.pt[1])]; };
          if (fa <= 0) { nuovi.push(l); if (fb > 0) nuovi.push({ pt: x(), con: m }); } else if (fb <= 0) nuovi.push({ pt: x(), con: l.con });
        });
        lati = nuovi;
      });
      const pt = lati.flatMap((l, k) => {
        const dopo = lati[(k + 1) % lati.length].pt, dritto = n < l.con || l.con < 0;
        const seme = i * 73 + Math.min(n, l.con) * 37 + Math.max(n, l.con) * 5;
        const giro = dritto ? frastaglia(l.pt, dopo, seme, .3) : frastaglia(dopo, l.pt, seme, .3).reverse();
        return giro.slice(0, -1);
      });
      return { u: q[0], t: q[1], pt: pt.map((a) => asse(a[0], a[1])) };
    });
    const giro = (parseFloat(getComputedStyle(p).rotate) || 0) * Math.PI / 180, co = Math.cos(giro), si = Math.sin(giro);
    const mx = p.offsetLeft + w / 2, my = p.offsetTop + h / 2;
    const inCamera = ([x, y]) => [mx + co * (x - w / 2) - si * (y - h / 2), my + si * (x - w / 2) + co * (y - h / 2)];
    return { w, h, cx, cy, R, buco, fronte, intonaco, schegge, crepe, inCamera };
  }

  const strato = (nome, prima) => {
    let el = nav.querySelector('.' + nome);
    if (!el) { el = document.createElement('div'); el.className = nome; el.setAttribute('aria-hidden', 'true'); el.inert = true; nav.insertBefore(el, prima); }
    return el;
  };
  strato('atrio-luce', camera);
  const dietro = strato('atrio-dietro', camera), scatola = strato('atrio-cocci', null);
  function disegnaBrecce() {
    const Wv = window.innerWidth, Wc = camera.offsetWidth, Hc = camera.offsetHeight, X = Wv, Y = Hc, buchi = [];
    const chiave = [Wv, alto, Wc, Hc, rotte.join()].join('|');
    if (chiave === chiaveBrecce || !centri.length) return;
    chiaveBrecce = chiave;
    const riquadro = { left: camera.offsetLeft + 'px', top: camera.offsetTop + 'px', width: Wc + 'px', height: Hc + 'px' };
    Object.assign(dietro.style, riquadro); Object.assign(scatola.style, riquadro);
    dietro.textContent = '';
    porte.forEach((p, i) => {
      p.querySelectorAll('.breccia, .crepe').forEach((e) => e.remove());
      if (!rotte.includes(sale[i].id)) return;
      const f = forma(i), vista = '" viewBox="0 0 ' + f.w + ' ' + f.h + '" aria-hidden="true">';
      const chiusa = (pt) => tratto(pt) + ' Z';
      const righe = f.crepe.map((c) => {
        const t = 'style="stroke-width:';
        return (c.w > .6 ? '<path class="ombra" ' + t + (c.w * 2.6).toFixed(2) + 'px" d="' + c.d + '"/>' : '') + '<path ' + t + c.w + 'px" d="' + c.d + '"/>';
      }).join('');
      let svg = '<svg class="crepe' + vista + righe + '</svg>';
      {
        const id = 'br' + i;
        svg += '<svg class="breccia' + vista +
          '<defs><pattern id="' + id + 'p" patternUnits="userSpaceOnUse" width="240" height="240" patternTransform="rotate(' + (i * 37) + ')"><image href="img/muri/intonaco.webp" width="240" height="240" preserveAspectRatio="xMidYMid slice"/></pattern>' +
          '<linearGradient id="' + id + 's" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#0b0a08" stop-opacity=".93"/><stop offset=".5" stop-color="#17140f" stop-opacity=".72"/><stop offset="1" stop-color="#3a3222" stop-opacity=".12"/></linearGradient></defs>' +
          [3.4, 2.2, 1.1].map((x) => '<path class="ombra-orlo" style="stroke-width:' + x + '" d="' + chiusa(f.intonaco) + '"/>').join('') +
          '<path class="intonaco" fill="url(#' + id + 'p)" fill-rule="evenodd" d="' + chiusa(f.intonaco) + ' ' + chiusa(f.fronte) + '"/>' +
          '<path fill="rgb(0 0 0 / .38)" fill-rule="evenodd" d="' + chiusa(f.intonaco) + ' ' + chiusa(f.fronte) + '"/>' +
          ['p', 's'].map((x) => '<path fill="url(#' + id + x + ')" fill-rule="evenodd" d="' + chiusa(f.fronte) + ' ' + chiusa(f.buco) + '"/>').join('') +
          '<path class="orlo" d="' + chiusa(f.fronte) + '"/></svg>';
        buchi.push(chiusa(f.buco.map((q) => { const [x, y] = f.inCamera(q); return [x, y]; })));
      }
      p.querySelector('.stato-visita').insertAdjacentHTML('beforebegin', svg);
      {
        const fogli = sale[i].querySelectorAll('.sala-fogli .pezzo img'), ultimo = fogli[fogli.length - 1];
        const [bx, by] = f.inCamera([f.cx, f.cy]), lato = f.R * 4.2, sc = document.createElement('div');
        sc.className = 'scorcio'; sc.dataset.sala = i;
        Object.assign(sc.style, { left: (bx - lato / 2) + 'px', top: (by - lato / 2) + 'px', width: lato + 'px', height: lato + 'px' });
        if (ultimo) { const im = new Image(); im.src = ultimo.currentSrc || ultimo.src; im.alt = ''; 
          const palco = sale[i].querySelector('.sala-palco'), rp = palco.getBoundingClientRect(), rf = ultimo.parentElement.getBoundingClientRect();
          const k = LONTANO / zoom(f.w).S1, sp = rp.height / palco.offsetHeight || 1;
          im.style.width = (ultimo.parentElement.offsetWidth * k).toFixed(2) + 'px';
          im.style.translate = '0 ' + (((rf.top + rf.bottom - rp.top - rp.bottom) / 2 / sp) * k).toFixed(2) + 'px';
          im.style.rotate = getComputedStyle(ultimo.closest('li')).rotate; sc.appendChild(im);
        }
        dietro.appendChild(sc);
      }
    });
    camera.style.clipPath = buchi.length ? 'path(evenodd, "M' + -X + ' ' + -Y + ' H' + (Wc + X) + ' V' + (Hc + Y) + ' H' + -X + ' Z ' + buchi.join(' ') + '")' : '';
  }

  const nuovaTela = (nome) => { const c = document.createElement('canvas'); c.className = nome; c.setAttribute('aria-hidden', 'true'); nav.appendChild(c); return c; };
  const tele = ['lontana', 'intera', 'rotta'].map((n) => nuovaTela('atrio-tela tela-' + n)), velo = nuovaTela('atrio-tela atrio-velo');
  nav.appendChild(scatola);
  const foto = (src) => { const im = new Image(); im.src = src; return im; };
  const fMuro = foto('img/muri/muro-base.webp'), fIntonaco = foto('img/muri/intonaco.webp');
  let dipinta = '', chiaveVelo = '';

  function posa(k, sc) {
    const c = centri[k], W = camera.offsetWidth, H = camera.offsetHeight, { S1 } = zoom(c.w);
    const via = Math.min(1, (1 - 1 / sc) / (1 - 1 / S1));
    const cx = c.x + (W / 2 - c.x) * via, cy = c.y + (H / 2 - c.y) * via;
    return { x: camera.offsetLeft + cx - c.x * sc, y: cy - c.y * sc, sc, dx: cx - W / 2, dy: cy - H / 2 };
  }
  const metti = (el, p, x0, y0, k) => { el.style.transform = 'translate(' + (p.x + x0 * p.sc).toFixed(2) + 'px,' + (p.y + y0 * p.sc).toFixed(2) + 'px) scale(' + (p.sc * k).toFixed(5) + ')'; };
  const sentiero = (pt) => new Path2D(tratto(pt) + ' Z');
  function nellaPorta(g, i, f, fai) {
    const [mx, my] = f.inCamera([f.w / 2, f.h / 2]), giro = (parseFloat(getComputedStyle(porte[i]).rotate) || 0) * Math.PI / 180;
    g.save(); g.translate(mx, my); g.rotate(giro); g.translate(-f.w / 2, -f.h / 2); fai(); g.restore();
  }
  function tracciaCrepe(g, f, c, luce) {
    g.lineJoin = 'round';
    f.crepe.forEach((q) => {
      const fatto = fra((c - q.da) / q.per);
      if (!fatto) return;
      const p = new Path2D(q.d), n = q.d.split(/[ML]/).filter(Boolean).map((s) => s.trim().split(' ').map(Number));
      const l = n.reduce((s, a, m) => m ? s + Math.hypot(a[0] - n[m - 1][0], a[1] - n[m - 1][1]) : 0, 0);
      g.setLineDash(fatto < 1 ? [l * fatto, l * 2] : []);
      if (q.w > .6) { g.lineWidth = q.w * 2.6; g.strokeStyle = 'rgb(0 0 0 / .28)'; g.stroke(p); }
      g.lineWidth = q.w; g.strokeStyle = 'rgb(6 6 6 / .92)'; g.stroke(p);
      if (luce > 0 && q.dentro) { g.lineWidth = q.w * .7; g.globalAlpha = luce; g.strokeStyle = 'rgb(255 240 205)'; g.stroke(p); g.globalAlpha = 1; }
    });
    g.setLineDash([]);
  }
  function tracciaBreccia(g, i, f) {
    const orlo = sentiero(f.intonaco), fronte = sentiero(f.fronte), buco = sentiero(f.buco);
    const anello = (a, b) => { const p = new Path2D(a); p.addPath(b); return p; };
    tracciaCrepe(g, f, 1.3, 0);
    g.lineJoin = 'round'; g.strokeStyle = 'rgb(0 0 0 / .22)';
    [3.4, 2.2, 1.1].forEach((x) => { g.lineWidth = x; g.stroke(orlo); });
    const trama = g.createPattern(fIntonaco, 'repeat');
    trama.setTransform(new DOMMatrix().rotate(i * 37).scale(240 / fIntonaco.naturalWidth));
    g.fillStyle = trama; g.fill(anello(orlo, fronte), 'evenodd');
    g.fillStyle = 'rgb(0 0 0 / .38)'; g.fill(anello(orlo, fronte), 'evenodd');
    g.fillStyle = trama; g.fill(anello(fronte, buco), 'evenodd');
    const xs = f.fronte.map((a) => a[0]), ys = f.fronte.map((a) => a[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    const ombra = g.createLinearGradient(x0, y0, x0 + (Math.max(...xs) - x0) * .25, Math.max(...ys));
    ombra.addColorStop(0, 'rgb(11 10 8 / .93)'); ombra.addColorStop(.5, 'rgb(23 20 15 / .72)'); ombra.addColorStop(1, 'rgb(58 50 34 / .12)');
    g.fillStyle = ombra; g.fill(anello(fronte, buco), 'evenodd');
    g.lineWidth = .3; g.strokeStyle = 'rgb(236 228 206 / .5)'; g.stroke(fronte);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(buco); g.globalCompositeOperation = 'source-over';
  }
  function tracciaFoglietto(g, p) {
    const e = p.querySelector('.stato-visita'), st = getComputedStyle(e), w = e.offsetWidth, h = e.offsetHeight, k = g.getTransform().a;
    g.save(); g.translate(e.offsetLeft + w / 2, e.offsetTop + h / 2); g.rotate((parseFloat(st.rotate) || 0) * Math.PI / 180);
    g.shadowColor = 'rgb(0 0 0 / .5)'; g.shadowBlur = 10 * k; g.shadowOffsetY = 4 * k; g.fillStyle = '#ece8de'; g.fillRect(-w / 2, -h / 2, w, h);
    g.shadowColor = 'transparent'; g.fillStyle = st.color; g.font = st.fontSize + ' ' + st.fontFamily; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText(e.textContent, 0, parseFloat(st.paddingTop) / 2 - parseFloat(st.paddingBottom) / 2);
    g.rotate(-.05); g.fillStyle = 'rgb(244 238 212 / .5)'; g.fillRect(-29, -h / 2 - 11, 58, 20); g.restore();
  }
  function dipingiAtrio(tl, k, esce, rompila) {
    const { x0, y0, x1, y1, ris } = tl, vw = window.innerWidth, vh = corto, Wc = camera.offsetWidth, Hc = camera.offsetHeight;
    tl.width = Math.ceil((x1 - x0) * ris); tl.height = Math.ceil((y1 - y0) * ris);
    const g = tl.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.scale(ris, ris); g.translate(-x0, -y0);
    g.fillStyle = '#262624'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const muro = g.createPattern(fMuro, 'repeat');
    muro.setTransform(new DOMMatrix().translate(Wc / 2 - .82 * vw, -.32 * vh).scale(1000 / fMuro.naturalWidth));
    g.fillStyle = muro; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.save(); g.translate(Wc / 2, -.32 * vh + (Hc + .64 * vh) * .48); g.scale(.35 * vw, .3 * vh);
    const chiaro = g.createRadialGradient(0, 0, 0, 0, 0, 1); chiaro.addColorStop(0, 'rgb(255 248 230 / .07)'); chiaro.addColorStop(1, 'rgb(255 248 230 / 0)');
    g.fillStyle = chiaro; g.fillRect(-1, -1, 2, 2); g.restore();
    const filo = camera.querySelector('.filo-rosso');
    if (filo) {
      const rc = camera.getBoundingClientRect(), rf = filo.getBoundingClientRect(), linea = new Path2D(), via = filo.querySelector('path'), st = getComputedStyle(via);
      linea.addPath(new Path2D(via.getAttribute('d')), new DOMMatrix().translate(rf.left - rc.left, rf.top - rc.top).scale(rf.width / 1000, rf.height / 200));
      g.save(); g.globalAlpha = +getComputedStyle(filo).opacity || .5; g.lineWidth = parseFloat(st.strokeWidth); g.strokeStyle = st.stroke; g.lineCap = g.lineJoin = 'round'; g.stroke(linea); g.restore();
    }
    porte.forEach((p, i) => {
      const f = forma(i), im = p.querySelector('.icona-scritta'), rotta = rotte.includes(sale[i].id);
      nellaPorta(g, i, f, () => {
        g.save(); g.globalAlpha = rotta ? .55 : .88; g.shadowColor = 'rgb(0 0 0 / .7)'; g.shadowBlur = 4 * ris; g.shadowOffsetY = ris;
        g.drawImage(im, 0, 0, f.w, im.offsetHeight); g.restore();
        if (rotta || (rompila && i === k)) tracciaBreccia(g, i, f);
      });
    });
    porte.forEach((p, i) => { if (rotte.includes(sale[i].id) && !(esce && i === k)) nellaPorta(g, i, forma(i), () => tracciaFoglietto(g, p)); });
  }
  let daFare = [];
  function prepara(k, esce, calma) {
    const icone = porte.map((p) => p.querySelector('.icona-scritta'));
    if (![fMuro, fIntonaco, ...icone].every((im) => im.complete && im.naturalWidth)) return false;
    const chiave = [k, !!esce, rotte.join(), window.innerWidth, alto, camera.offsetWidth, camera.offsetHeight, devicePixelRatio].join('|');
    if (chiave === dipinta) {
      while (daFare.length) { daFare.shift()(); if (calma) break; }
      if (daFare.length) pronta = setTimeout(() => prepara(k, esce, true), 40);
      return true;
    }
    dipinta = chiave; chiaveVelo = ''; daFare = [];
    const { S1 } = zoom(centri[k].w), W = nav.offsetWidth, H = nav.offsetHeight;
    const d = devicePixelRatio || 1, gia = rotte.includes(sale[k].id);
    tele.forEach((tl, n) => {
      const c = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, da = n ? Math.log(VICINO * .97) / Math.log(S1) : 0;
      for (let q = 0; q <= 1; q += .05) {
        const p = posa(k, Math.pow(S1, da + (1 - da) * q));
        c.x0 = Math.min(c.x0, -p.x / p.sc - 2); c.x1 = Math.max(c.x1, (W - p.x) / p.sc + 2);
        c.y0 = Math.min(c.y0, -p.y / p.sc - 2); c.y1 = Math.max(c.y1, (H - p.y) / p.sc + 2);
      }
      const area = (c.x1 - c.x0) * (c.y1 - c.y0);
      Object.assign(tl, c, { ris: Math.min((n ? S1 : 1) * d, Math.sqrt((n ? 7e6 : 5e6) * (largo < 800 ? .6 : 1) / area)) });
      if (n < 2 || !gia) daFare.push(() => dipingiAtrio(tl, k, esce, n === 2));
    });
    const f = forma(k), r = f.R * 3.6, [x, y] = f.inCamera([f.cx, f.cy]);
    velo.ris = tele[1].ris; velo.x0 = x - r; velo.y0 = y - r; velo.width = velo.height = Math.ceil(2 * r * velo.ris);
    daFare.push(() => tagliaCocci(k, f));
    return prepara(k, esce, calma);
  }
  function tagliaCocci(i, f) {
    cocci = []; scatola.textContent = '';
    if (rotte.includes(sale[i].id)) return;
    const muro = tele[1], ris = muro.ris, centro = f.inCamera([f.cx, f.cy]), orlo = f.intonaco.map(f.inCamera), P = 5;
    const ox = orlo.map((a) => a[0]), oy = orlo.map((a) => a[1]);
    f.schegge.forEach(({ u, t, pt }, n) => {
      const c0 = f.inCamera([pt.reduce((s, a) => s + a[0], 0) / pt.length, pt.reduce((s, a) => s + a[1], 0) / pt.length]);
      const q = pt.map(f.inCamera).map(([x, y]) => { const l = Math.hypot(x - c0[0], y - c0[1]) || 1; return [x + (x - c0[0]) / l * .5, y + (y - c0[1]) / l * .5]; });
      const xs = q.map((a) => a[0]), ys = q.map((a) => a[1]);
      const x0 = Math.max(Math.min(...xs), Math.min(...ox)) - P, y0 = Math.max(Math.min(...ys), Math.min(...oy)) - P;
      const l = Math.min(Math.max(...xs), Math.max(...ox)) - x0 + P, a = Math.min(Math.max(...ys), Math.max(...oy)) - y0 + P;
      if (l < 2 * P + 2 || a < 2 * P + 2) return;
      const [ferma, cade] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = Math.ceil(l * ris); c.height = Math.ceil(a * ris); return c; });
      let g = ferma.getContext('2d');
      g.save(); g.scale(ris, ris); g.translate(-x0, -y0); g.clip(sentiero(q)); g.clip(sentiero(orlo));
      g.drawImage(muro, muro.x0, muro.y0, muro.width / ris, muro.height / ris); g.restore();
      g = cade.getContext('2d');
      g.shadowColor = 'rgb(0 0 0 / .55)'; g.shadowBlur = 4 * ris; g.shadowOffsetY = 1.5 * ris; g.drawImage(ferma, 0, 0);
      g.shadowColor = 'rgb(226 216 192 / .9)'; g.shadowBlur = 0; g.shadowOffsetY = .45 * ris; g.drawImage(ferma, 0, 0);
      const el = document.createElement('div'); el.className = 'coccio'; el.append(ferma, cade);
      Object.assign(el.style, { left: x0 + 'px', top: y0 + 'px', width: l + 'px', height: a + 'px' });
      scatola.appendChild(el);
      cocci.push({ el, dx: u * .5, dy: t * .5, R: f.R, giro: (caso(n * 41 + i * 43) - .5) * 100,
        via: VIA + .01 + fra((i % 2 ? 1.7 - u : u + 1.7) / 3.4) * .15 + caso(n * 47 + i * 53) * .06, dura: .3 });
    });
    for (let n = 0; n < 16; n++) {
      const a = caso(n * 83 + i) * 2 * Math.PI, r = f.R * (.5 + caso(n * 89 + i) * .7), g = 1.2 + caso(n * 97 + i) ** 2 * 4.5;
      const el = document.createElement('div'); el.className = 'briciola';
      Object.assign(el.style, { left: centro[0] + r * Math.cos(a) + 'px', top: centro[1] + r * Math.sin(a) + 'px', width: g + 'px', height: g * .8 + 'px',
        backgroundPosition: -caso(n * 101) * 200 + 'px ' + -caso(n * 103) * 200 + 'px',
        clipPath: 'polygon(' + [0, 1, 2, 3, 4].map((k) => { const v = (k + caso(n * 7 + k) * .6) * 2 * Math.PI / 5; return (50 + 50 * Math.cos(v)).toFixed(0) + '% ' + (50 + 50 * Math.sin(v)).toFixed(0) + '%'; }).join(',') + ')' });
      scatola.appendChild(el);
      cocci.push({ el, dx: Math.cos(a) * 1.6, dy: Math.sin(a), R: f.R, giro: (caso(n * 107) - .5) * 400, via: VIA + .02 + caso(n * 109 + i) * .22, dura: .2 + caso(n * 113) * .1, briciola: true });
    }
  }
  function rompi(b, S1) {
    const giu = alto * .8 / S1;
    cocci.forEach((k) => {
      const p = fra((b - k.via) / k.dura), q = p * p;
      k.el.style.visibility = p >= 1 || (k.briciola && p <= 0) ? 'hidden' : 'inherit';
      k.el.classList.toggle('cade', p > 0);
      k.el.style.transform = p <= 0 ? '' : 'translate(' + (k.dx * k.R * .35 * p).toFixed(2) + 'px,' + (q * giu + k.dy * k.R * .12 * p).toFixed(2) + 'px) rotate(' + (k.giro * p).toFixed(1) + 'deg)';
    });
  }

  const fuoriCentro = (sala) => {
    const fila = sala.querySelector('.sala-fogli'), li = fila.querySelector('li:nth-last-child(2)');
    return li.offsetLeft + li.offsetWidth / 2 - fila.offsetWidth + window.innerWidth / 2;
  };
  const quota = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
  function fissa(k, y) {
    const tocco = html.classList.contains('moto') && html.classList.contains('tocco');
    sale.forEach((sala, i) => {
      sala.classList.toggle('attiva', tocco && i === k);
      const fila = sala.querySelector('.sala-fogli');
      if (!tocco) { fila.style.transform = ''; return; }
      if (i !== k) return;
      const scorr = sala.querySelector('.sala-scorrimento'), da = .87 * corto, a = scorr.offsetHeight - alto - 1.8 * corto;
      fila.style.transform = 'translate3d(' + (-(fila.offsetWidth - largo) * fra((y - quota(scorr) - da) / (a - da))).toFixed(2) + 'px,0,0)';
    });
  }
  const riponi = () => [...tele, velo].forEach((tl) => { tl.style.transform = ''; });
  const riposo = (sala) => { sala.style.removeProperty('--vicino'); sala.style.removeProperty('--sposta'); sala.classList.remove('arriva', 'esce'); };
  const lontane = (k) => sale.forEach((sala, i) => { if (i !== k) sala.classList.remove('pronta'); });
  let attesa = false, morbida = null, prima = 0, pronta = 0, entro = 0;
  function aggiorna(adesso) {
    attesa = false;
    if (!html.classList.contains('moto')) {
      nav.classList.remove('dentro', 'zoomata', 'rompe'); camera.style.clipPath = ''; chiaveBrecce = '';
      sale.forEach(riposo); fissa(-1, 0); morbida = null;
      return;
    }
    const { H, Z, O, Ou, Zu } = passi();
    const y = window.scrollY, ora = typeof adesso === 'number' ? adesso : performance.now(), dt = Math.min(60, Math.max(0, ora - prima)); prima = ora;
    if (morbida === null || Math.abs(y - morbida) > 1.6 * H) morbida = y;
    else morbida += (y - morbida) * (1 - Math.exp(-dt / 130));
    if (Math.abs(y - morbida) < .5) morbida = y; else chiedi();
    let t = 0, b = 0, k = -1, entra = true, dopo = -1;
    sale.forEach((sala, i) => {
      const su = quota(sala) - morbida, fuori = su + sala.offsetHeight - H - Zu;
      const ti = Math.min(fra((Z - su) / Z), fra(1 + fuori / Zu));
      if (ti > 0) { t = ti; k = i; entra = su > -O; b = entra ? fra(-su / O) : fra(fuori / Ou); }
      if (dopo < 0 && su > 0) dopo = i;
    });
    clearTimeout(pronta);
    fissa(k, morbida);
    if (k < 0 || !centri.length) {
      nav.classList.remove('zoomata', 'dentro', 'rompe'); riponi();
      disegnaBrecce(); sale.forEach(riposo); lontane(-1);
      dietro.style.transform = ''; dietro.querySelectorAll('.scorcio').forEach((x) => { x.style.opacity = 1; x.style.visibility = ''; });
      nav.style.setProperty('--luce', 0);
      const r = nav.getBoundingClientRect();
      if (centri.length && dopo >= 0 && r.top < H && r.bottom > 0) pronta = setTimeout(() => prepara(dopo, false, true), 60);
      return;
    }
    if (!entra) visita(sale[k].id);
    const rotta = rotte.includes(sale[k].id), prima1 = entra && !rotta, { S1, S2 } = zoom(centri[k].w);
    if (b >= .999) {
      nav.classList.remove('rompe'); nav.classList.add('dentro', 'zoomata'); riponi();
      sale.forEach(riposo);
      if (!entro) entro = setTimeout(() => { entro = 0; visita(sale[k].id); sale[k].classList.add('pronta'); prepara(k, true, true); }, 350);
      return;
    }
    disegnaBrecce();
    if (!prepara(k, !entra)) return;
    const passa = entra ? lisce(fra((b - VARCO) / (1 - VARCO))) : b;
    const sc = b > 0 ? S1 * Math.pow(S2 / S1, passa) : Math.pow(S1, entra ? t * (2 - t) : t * t);
    const p = posa(k, sc), buco = prima1 && b >= VIA, vicina = b > 0 || sc > VICINO;
    nav.classList.remove('dentro'); nav.classList.add('zoomata');
    nav.classList.toggle('rompe', buco && b < .72);
    const usa = vicina ? (buco ? 2 : 1) : 0;
    tele.forEach((tl, n) => { if (n === usa) metti(tl, p, tl.x0, tl.y0, 1 / tl.ris); else tl.style.transform = ''; });
    if (usa === 1 && prima1) metti(velo, p, velo.x0, velo.y0, 1 / velo.ris); else velo.style.transform = ''; metti(scatola, p, 0, 0, 1); metti(dietro, p, 0, 0, 1);
    if (buco && b < .72) rompi(b, S1);
    const corsa = prima1 && b > 0 && !buco ? fra(b / VIA) * 1.15 : 0, chiave = k + '|' + corsa.toFixed(3);
    if (chiave !== chiaveVelo) {
      chiaveVelo = chiave;
      const g = velo.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, velo.width, velo.height);
      if (corsa) { g.scale(velo.ris, velo.ris); g.translate(-velo.x0, -velo.y0); const f = forma(k); nellaPorta(g, k, f, () => tracciaCrepe(g, f, corsa, fra((corsa - .85) * 2.6) * .75)); }
    }
    const g = 1 - (1 - passa) * (1 - passa), lontana = b > 0 ? Math.pow(LONTANO, 1 - g) : LONTANO * sc / S1;
    nav.style.setProperty('--luce', entra ? (b > 0 ? (1 - passa).toFixed(3) : 0) : (b > 0 ? 1 - passa : t).toFixed(3));
    nav.style.setProperty('--luce-dove', p.dx.toFixed(1) + 'px ' + p.dy.toFixed(1) + 'px');
    sale.forEach((sala, i) => {
      if (i !== k || (entra && b <= 0)) return riposo(sala);
      sala.classList.toggle('arriva', entra); sala.classList.toggle('esce', !entra);
      sala.style.setProperty('--vicino', lontana.toFixed(4));
      sala.style.setProperty('--sposta', entra ? '0px' : (p.dx - fuoriCentro(sala) * lontana * (b > 0 ? 1 - g : 1)).toFixed(1) + 'px ' + p.dy.toFixed(1) + 'px');
    });
    dietro.querySelectorAll('.scorcio').forEach((x) => {
      const o = +x.dataset.sala !== k ? 1 : entra ? 1 - fra(b / VARCO) : 1 - fra((t - .15) / .45);
      x.style.opacity = o.toFixed(3); x.style.visibility = o > 0 ? '' : 'hidden';
    });
  }
  const chiedi = () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } };
  window.addEventListener('scroll', chiedi, { passive: true });
  window.addEventListener('resize', () => { if (!misuraSchermo()) return; misuraPagine(); misuraPorte(); disegnaBrecce(); dipinta = ''; chiedi(); });
  [fMuro, fIntonaco].forEach((im) => im.addEventListener('load', chiedi));
  if (casella) casella.addEventListener('change', chiedi);
  ridotto.addEventListener('change', chiedi);
  window.addEventListener('load', () => {
    misuraPorte(); disegnaBrecce(); chiedi();
    sale.forEach((s) => [...s.querySelectorAll('.sala-fogli .pezzo img')].slice(0, 3).forEach((im) => { im.loading = 'eager'; }));
  });
  misuraPagine(); if (document.fonts) document.fonts.ready.then(misuraPagine);
  misuraPorte(); disegnaBrecce(); aggiorna();

  const dentroSala = (sala) => window.scrollY + sala.getBoundingClientRect().top + passi().O + 2;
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
    scorri(dentroSala(sala), 3200);
  }));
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
    const voci = [...scorr.querySelectorAll('.foglio-btn, .fine-fila button')];
    voci.forEach((btn) => {
      btn.addEventListener('focus', () => {
        if (!html.classList.contains('moto')) return;
        const r = scorr.getBoundingClientRect();
        const inizio = window.scrollY + r.top;
        const da = passi().O + 2, a = scorr.offsetHeight - alto - corto * 1.8;
        const li = btn.closest('li'), fila = li.parentElement, W = window.innerWidth;
        const frazione = fra((li.offsetLeft - fila.offsetLeft + li.offsetWidth / 2 - W / 2) / (fila.offsetWidth - W));
        window.scrollTo({ top: inizio + da + (a - da) * frazione, behavior: 'instant' });
      });
    });
  });
})();
