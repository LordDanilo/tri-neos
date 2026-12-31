const $ = s => document.querySelector(s);
const calmado = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* En local se ven los avisos de contenido pendiente. En la web publicada, no.
   Agrega ?publico a la dirección para ver cómo quedará publicada. */
const borrador = (['', 'localhost', '127.0.0.1'].includes(location.hostname)) && !location.search.includes('publico');
const falta = t => borrador ? `<span class="falta">${t}</span>` : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const FECHA = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(EVENTO.inicio.slice(0, 10))).replace(',', '');
const HORA = EVENTO.inicio.slice(11, 16);
const guardado = {
  leer(k, x) { try { return JSON.parse(localStorage.getItem(k)) ?? x; } catch { return x; } },
  poner(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navegación privada */ } },
};
/* Llama a fn(true/false) cuando el elemento entra o sale de pantalla. */
const alVer = (el, fn, margen = '0px') => new IntersectionObserver(es => fn(es.at(-1).isIntersecting), { rootMargin: margen }).observe(el);

/* ---------- Lugar, contador y calendario ---------- */
{
  const lugar = EVENTO.lugar
    ? `${EVENTO.mapa ? `<a href="${esc(EVENTO.mapa)}" target="_blank" rel="noopener">${esc(EVENTO.lugar)}</a>` : esc(EVENTO.lugar)}, ${esc(EVENTO.ciudad)}`
    : `<strong>${esc(EVENTO.ciudad)}</strong>. Lugar exacto por confirmar`;
  $('#lugar').innerHTML = $('#lugar2').innerHTML = lugar;

  $('#fecha').textContent = FECHA[0].toUpperCase() + FECHA.slice(1); $('#hora').textContent = `${HORA} a ${EVENTO.fin.slice(11, 16)}`;
  $('#fecha2').textContent = `${FECHA[0].toUpperCase()}${FECHA.slice(1)}, de ${HORA} a ${EVENTO.fin.slice(11, 16)}.`;

  const inicio = +new Date(EVENTO.inicio), fin = +new Date(EVENTO.fin);
  const tic = () => {
    const s = Math.floor((inicio - Date.now()) / 1000);
    $('#reloj').innerHTML = s > 0
      ? [[s / 86400, 'días'], [s / 3600 % 24, 'horas'], [s / 60 % 60, 'min'], [s % 60, 'seg']]
        .map(([v, n]) => `<div><b>${String(Math.floor(v)).padStart(2, '0')}</b><small>${n}</small></div>`).join('')
      : `<p>${Date.now() < fin ? '¡Ya empezó! Te esperamos adentro.' : 'Ya terminó. ¡Gracias por venir!'}</p>`;
  };
  tic(); setInterval(tic, 1000);

  $('#calendario').onclick = () => {
    const f = d => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tri-NeOS//ES', 'BEGIN:VEVENT', 'UID:tri-neos-2027', `DTSTAMP:${f(Date.now())}`,
      `DTSTART:${f(inicio)}`, `DTEND:${f(fin)}`, 'SUMMARY:Tri-NeOS Gathering',
      `LOCATION:${[EVENTO.lugar, EVENTO.ciudad].filter(Boolean).join(', ').replace(/[,;\\]/g, '\\$&')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'tri-neos.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
}

/* ---------- Menú: marca la sección visible ---------- */
const cerrarMenu = () => { $('.barra').classList.remove('abierta'); $('#menu').setAttribute('aria-expanded', false); };
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('.barra').classList.toggle('abierta'));
$('#secciones').onclick = e => { if (e.target.closest('a')) cerrarMenu(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.abierta')) { cerrarMenu(); $('#menu').focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.barra')) cerrarMenu(); });
document.querySelectorAll('.barra nav a').forEach(a =>
  new IntersectionObserver(([e]) => e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
    { rootMargin: '-45% 0px -50%' }).observe($(a.hash)));

const nevada = { fuerza: 1 }; // sube un momento al completar los muñecos
/* ---------- Nevada: copos de luz y algunos cristales de neón, en toda la página ---------- */
{
  const cv = $('.nevada'), c = cv.getContext('2d'), R = Math.random;
  let W, H, copos = [];
  /* Tres cristales distintos, dibujados una sola vez con su brillo y luego copiados en cada cuadro. */
  const LADO = 128, cristales = ['#4FDCFF', '#FF7BEA', '#C9B8FF'].flatMap(color => [0, 1, 2].map(tipo => {
    const s = document.createElement('canvas'); s.width = s.height = LADO;
    const g = s.getContext('2d'), linea = (...ps) => { g.beginPath(); ps.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
    const hexagono = r => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.sin(i * Math.PI / 3) * r, -Math.cos(i * Math.PI / 3) * r); g.closePath(); g.stroke(); };
    g.translate(LADO / 2, LADO / 2); g.lineCap = g.lineJoin = 'round';
    const trazo = () => {
      if (tipo) hexagono(tipo === 1 ? 13 : 22);
      if (tipo === 2) hexagono(10);
      for (let i = 0; i < 6; i++) {
        linea([0, tipo === 1 ? -13 : 0], [0, -50]);
        if (tipo === 0) [[18, 9], [30, 13], [41, 8]].forEach(([y, l]) => linea([-l, -y - l * .7], [0, -y], [l, -y - l * .7]));
        if (tipo === 1) { linea([-12, -42], [0, -30], [12, -42]); linea([0, -56], [5, -50], [0, -44], [-5, -50], [0, -56]); }
        if (tipo === 2) { linea([-9, -40], [0, -31], [9, -40]); linea([-6, -52], [0, -46], [6, -52]); }
        g.rotate(Math.PI / 3);
      }
    };
    g.strokeStyle = color; g.lineWidth = 6; g.shadowColor = color; g.shadowBlur = 9; g.globalAlpha = .75; trazo();
    g.shadowBlur = 0; g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2; trazo();
    return s;
  }));
  const pintar = t => {
    c.clearRect(0, 0, W, H);
    for (const p of copos) {
      const x = p.x * W + Math.sin(t / 2200 + p.f) * 14, y = p.y * H;
      c.globalAlpha = p.a;
      if (p.cristal) { c.save(); c.translate(x, y); c.rotate(t / 6000 * p.giro + p.f); c.drawImage(p.cristal, -p.r, -p.r, p.r * 2, p.r * 2); c.restore(); }
      else { c.fillStyle = p.color; c.beginPath(); c.arc(x, y, p.r, 0, 7); c.fill(); }
    }
  };
  const talla = () => {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(150, Math.round(W * H / 7500));
    if (copos.length !== n) copos = Array.from({ length: n }, (_, i) => {
      const cristal = i % 13 === 0 && cristales[i / 13 * 4 % 9], r = cristal ? 13 + R() * 13 : .8 + R() * 2.6;
      return { cristal, r, x: R(), y: R(), f: R() * 7, giro: R() < .5 ? -1 : 1, a: cristal ? .8 : .35 + R() * .6, v: (cristal ? 26 : 18 + r * 16), color: '#E8E9FF' };
    });
    pintar(0);
  };
  talla(); addEventListener('resize', talla);
  let antes = 0;
  const cuadro = t => {
    const dt = Math.min(.05, (t - antes) / 1000); antes = t;
    for (const p of copos) { p.y += p.v * nevada.fuerza * dt / H; if (p.y > 1.03) { p.y = -.03; p.x = R(); } }
    pintar(t); requestAnimationFrame(cuadro);
  };
  if (!calmado) requestAnimationFrame(cuadro);
}

/* ---------- Portada: pinos y pingüinos en trineo ---------- */
{
  const pino = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-90L24-48H12L32-14H5V0H-5V-14H-32L-12-48H-24Z" fill="url(#p)" stroke="#5FE3FF" stroke-width="1.5" stroke-linejoin="round"/>`;
  $('#pinos').innerHTML = [[560, 165, 1], [640, 160, 1.3], [1000, 128, 1], [1230, 100, 1.2], [1310, 92, .8], [1400, 85, 1.1]].map(p => pino(...p)).join('');
  const ruta = $('#ruta'), largo = ruta.getTotalLength(), grupo = $('#trineos');
  grupo.innerHTML = PINGUINOS.slice(0, 3).map(p => `<g>${dibujoPinguino(p).replace('width="248" height="216"', 'x="-46" y="-78" width="92" height="80"')}</g>`).join('');
  const poner = base => [...grupo.children].forEach((g, i) => {
    const d = base - i * 105;
    g.style.display = d < 0 ? 'none' : '';
    if (d < 0) return;
    const a = ruta.getPointAtLength(d), b = ruta.getPointAtLength(Math.min(largo, d + 4));
    g.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 57.3}) scale(-1 1)`);
  });
  let vivo = false, antes = 0, avance = largo * .5; poner(avance);
  const cuadro = t => {
    if (!vivo) return;
    avance = (avance + Math.min(.05, (t - antes) / 1000) * 170) % (largo + 700); antes = t;
    poner(Math.min(avance, largo + 210)); requestAnimationFrame(cuadro);
  };
  if (!calmado) alVer($('.portada'), v => { if (v && !vivo) { antes = performance.now(); requestAnimationFrame(cuadro); } vivo = v; });
}

/* ---------- Visor de imágenes (afiches y fotos) ---------- */
const visor = $('#visor');
{
  let lista = [], n = 0;
  const mostrar = i => {
    n = (i + lista.length) % lista.length;
    const img = visor.querySelector('img'); img.src = lista[n].src; img.alt = lista[n].texto; visor.querySelector('p').textContent = lista[n].texto;
  };
  visor.abrir = (l, i) => { lista = l; mostrar(i); visor.showModal(); };
  visor.onclick = e => {
    if (e.target === visor || 'cerrar' in e.target.dataset) visor.close();
    else if (e.target.dataset.paso) mostrar(n + +e.target.dataset.paso);
  };
  visor.onkeydown = e => { const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (p) mostrar(n + p); };
}

/* ---------- Áreas y programa ---------- */
const ICONOS = {
  'dev-ia': '<rect x="12" y="12" width="24" height="24" rx="5"/><path d="M18 12V5M24 12V5M30 12V5M18 43v-7M24 43v-7M30 43v-7M12 18H5M12 24H5M12 30H5M43 18h-7M43 24h-7M43 30h-7M24 18v12M24 19q-6-2-6 3 0 1 1 2-2 4 2 5 1 2 3 1M24 19q6-2 6 3 0 1-1 2 2 4-2 5-1 2-3 1"/>',
  seguridad: '<path d="M24 4L41 10V23Q41 37 24 44 7 37 7 23V10Z"/><rect x="16" y="21" width="16" height="12" rx="2"/><path d="M19 21v-4a5 5 0 0 1 10 0v4M24 26v3"/>',
  'habilidades-blandas': '<circle cx="24" cy="16" r="6"/><circle cx="10" cy="20" r="4.500"/><circle cx="38" cy="20" r="4.500"/><path d="M13 40V36a11 11 0 0 1 22 0v4ZM3 36v-2a7 7 0 0 1 9-6M45 36v-2a7 7 0 0 0-9-6"/>',
  qa: '<circle cx="21" cy="21" r="15"/><path d="M32 32L43 43M14 21l5 5 9-10"/>',
  'sistemas-operativos': '<rect x="4" y="7" width="40" height="27" rx="3"/><path d="M18 42h12M24 34v8M12 15l6 5-6 5M22 26h9"/>',
  'soporte-tecnico': '<path d="M8 28V23a16 16 0 0 1 32 0v5M40 35v1q0 6-8 6h-4"/><rect x="5" y="25" width="7" height="12" rx="3"/><rect x="36" y="25" width="7" height="12" rx="3"/><circle cx="25" cy="42" r="2.500"/>',
};
{
  const nieve = '<svg class="nieve" viewBox="0 0 120 20" aria-hidden="true"><path d="M2 14Q2 6 14 7 20 0 32 4 42-1 54 5 66 1 74 7 92 5 116 13 96 13 84 14 78 20 70 14 58 13 48 15 40 21 32 15 18 15 10 18 2 19 2 14Z" fill="#DADBFF"/></svg>';
  const afiches = AREAS.map(a => ({ src: `img/areas/${a.id}.webp`, texto: `Afiche del área ${a.nombre}` }));
  const COLORES = ['#3FC4FF', '#FFAA33', '#FF5CD6', '#3DF08F'];
  $('#letreros').innerHTML = AREAS.map(a => `<button type="button" class="letrero" style="--c:${a.color}">${nieve}<svg class="icono" viewBox="0 0 48 48" aria-hidden="true">${ICONOS[a.id]}</svg><span>${esc(a.nombre)}</span></button>`).join('');
  const botones = [...$('#letreros').children];
  const elegir = n => {
    const a = AREAS[n];
    botones.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    $('#area').style.setProperty('--c', a.color);
    $('#area').innerHTML = `<button type="button" class="afiche" aria-label="Ampliar el afiche de ${esc(a.nombre)}"><img src="${afiches[n].src}" alt="" width="1122" height="1402"></button>
      <div><h4>${esc(a.nombre)}</h4><p>${esc(a.texto)}</p><ul>${a.temas.map((t, i) => `<li style="--c:${COLORES[i % 4]}">${esc(t)}</li>`).join('')}</ul></div>`;
    $('.afiche').onclick = () => visor.abrir(afiches, n);
  };
  botones.forEach((b, i) => { b.onclick = () => elegir(i); });
  elegir(0);

  $('#programa').innerHTML = PROGRAMA.length
    ? `<h3>Programa</h3><ol class="programa">${PROGRAMA.map(p => `<li><time>${esc(p.hora)}</time>${esc(p.titulo)}</li>`).join('')}</ol>`
    : falta('Falta el horario detallado (PROGRAMA en js/datos.js)');
  $('#incluye').innerHTML = INCLUYE.map(x => `<li>${esc(x)}</li>`).join('');
}

/* ---------- El plan: charlas sorpresa y tarjeta de sellos ---------- */
{
  $('#pista-red').href = (REDES.find(r => r.nombre === 'Instagram') ?? REDES[0]).enlace;
  $('#charlas').innerHTML = CHARLAS.map(c => c.tema
    ? `<li class="revelada"><strong>${esc(c.tema)}</strong><span>${esc(c.ponente)}</span></li>`
    : '<li><b aria-hidden="true">?</b><span>Se revela pronto</span></li>').join('');
  // Tinta de cada sello, en el mismo orden y color que la tarjeta impresa
  const TINTAS = ['#0A6FC2', '#C0128F', '#B86200', '#6B2BD0', '#0B8A4B', '#CC1F45'];
  $('#sellos').insertAdjacentHTML('beforeend', AREAS.map((a, i) => `<button type="button" aria-pressed="false" aria-label="Sello de ${esc(a.nombre)}" style="--c:${TINTAS[i]};left:${15.8 + i % 3 * 24.55}%;top:${i < 3 ? 46.1 : 74}%">
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" stroke-width="5"/><circle cx="60" cy="60" r="36" stroke-width="2.500"/>
    <path id="arco${i}" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0" stroke="none"/><text><textPath href="#arco${i}" textLength="256">TRI-NEOS ★ VISITADO ★</textPath></text>
    <g transform="translate(36 36)" stroke-width="3.500">${ICONOS[a.id]}</g></svg></button>`).join(''));
  const sellos = [...document.querySelectorAll('#sellos button')];
  $('#sellos').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const n = sellos.filter(x => x.getAttribute('aria-pressed') === 'true').length;
    $('#sellos').classList.toggle('llena', n === sellos.length);
    $('#sellos-aviso').textContent = n === sellos.length ? '¡Tarjeta llena! Ahora gánatela de verdad el 16 de enero.'
      : n ? `${n} de ${sellos.length} sellos. ¡Sigue!` : 'Practica aquí: toca los recuadros para sellar tu tarjeta.';
  };
}

/* ---------- Preguntas ---------- */
$('#lista-preguntas').innerHTML = PREGUNTAS.filter(q => q.respuesta || borrador).map(q =>
  `<details><summary>${esc(q.pregunta)}</summary><p>${q.respuesta ? esc(q.respuesta) : falta('Falta la respuesta (PREGUNTAS en js/datos.js)')}</p></details>`).join('');

/* ---------- Edición anterior ---------- */
{
  const E = EDICION_ANTERIOR, dir = 'img/evento-anterior/';
  const vacio = !E.resumen && ![E.tiktoks, E.cifras, E.fotos, E.momentos, E.frases].some(l => l.length);
  const huecos = ['Foto grupal', 'Charlas', 'Talleres', 'Proyectos', 'La cafetería', 'Los mejores momentos'];
  const fotos = E.fotos.length
    ? E.fotos.map((f, i) => `<button type="button" data-foto="${i}" aria-label="Ampliar: ${esc(f.texto)}"><img src="${dir}${esc(f.archivo)}" alt="${esc(f.texto)}" loading="lazy"></button>`).join('')
    : borrador ? huecos.map(h => `<div class="hueco">${h}<small>Falta la foto</small></div>`).join('') : '';
  const momentos = E.momentos.map(m => `<li><h3>${m.hora ? `<time>${esc(m.hora)}</time>` : ''}${esc(m.titulo)}</h3><p>${esc(m.texto)}</p>${m.enlace ? `<a href="${esc(m.enlace)}" target="_blank" rel="noopener">Ver material</a>` : ''}</li>`).join('');
  const frases = E.frases.map(q => `<blockquote><p>“${esc(q.texto)}”</p><footer>${esc(q.autor)}</footer></blockquote>`).join('');
  const izq = momentos ? `<div><ol class="momentos">${momentos}</ol></div>` : '';
  const der = frases ? `<div>${frases}</div>` : '';
  const tiktoks = E.tiktoks.map((u, i) => {
    const id = u.match(/\/video\/(\d+)/)?.[1];
    return id ? `<iframe src="https://www.tiktok.com/player/v1/${id}?rel=0" title="Video ${i + 1} de ${esc(E.nombre)} en TikTok" loading="lazy" allow="fullscreen; encrypted-media"></iframe>`
      : `<a class="boton" href="${esc(u)}" target="_blank" rel="noopener">Ver video en TikTok</a>`;
  }).join('');
  const invita = E.pagina || borrador ? `<div class="invita">
      <div><h3>${esc(E.nombre)} tiene su propio mundo</h3>
      <p>Todas las fotos, los videos, quiénes dieron las charlas y una <strong>granja de patitos</strong> que puedes controlar.</p>
      ${E.pagina ? `<a class="boton" href="${esc(E.pagina)}" target="_blank" rel="noopener">Visitar ${esc(E.nombre)}</a>` : falta('Falta la dirección de la página (pagina en js/datos.js)')}</div>
      <${E.pagina ? `a href="${esc(E.pagina)}" target="_blank" rel="noopener" tabindex="-1"` : 'div'} class="telefonos" aria-hidden="true"><img src="${dir}pagina-granja.webp" alt="" width="375" height="812" loading="lazy"><img src="${dir}pagina-inicio.webp" alt="" width="375" height="812" loading="lazy"><img src="${dir}sticker.webp" alt="" loading="lazy"></${E.pagina ? 'a' : 'div'}>
    </div>` : '';
  $('#anterior-contenido').innerHTML = `
    <div class="titulo"><h2>${E.nombre ? `Así fue ${esc(E.nombre)}` : 'Así fue la edición anterior'}</h2>
    <p>${esc(E.resumen) || (vacio && !borrador ? 'Estamos juntando las fotos y los mejores momentos. Muy pronto los verás aquí.' : falta('Falta el resumen: qué fue, quiénes vinieron, qué quedó'))}</p></div>
    ${E.cifras.length ? `<div class="cifras">${E.cifras.map(c => `<div><b>${esc(c.valor)}</b><span>${esc(c.texto)}</span>${c.detalle ? `<small>${esc(c.detalle)}</small>` : ''}</div>`).join('')}</div>` : borrador ? `<p class="cifras">${falta('Faltan las cifras: asistentes, charlas, proyectos')}</p>` : ''}
    ${fotos ? `<div class="fotos">${fotos}</div>` : ''}
    ${izq || der ? `<div class="relato">${izq}${der}</div>` : ''}
    ${tiktoks ? `<div class="videos"><div><h3>Revívelo en video</h3><p>Más momentos en <a href="${esc(REDES.find(r => r.nombre === 'TikTok')?.enlace)}" target="_blank" rel="noopener">nuestro TikTok</a>.</p></div><div class="tiktoks">${tiktoks}</div></div>` : borrador ? `<p class="sub">${falta('Faltan los enlaces de TikTok (tiktoks en js/datos.js)')}</p>` : ''}
    ${invita}`;

  // La primera foto ocupa 4 celdas; ensancha las últimas para que no queden huecos.
  const celdas = [...document.querySelectorAll('.fotos>*')], sobran = (4 - (celdas.length + 3) % 4) % 4;
  if (sobran) celdas.slice(1).slice(-sobran).forEach(x => x.classList.add('ancha'));

  const lista = E.fotos.map(f => ({ src: dir + (f.ampliada || f.archivo), texto: f.texto }));
  $('#anterior-contenido').onclick = e => { const b = e.target.closest('[data-foto]'); if (b) visor.abrir(lista, +b.dataset.foto); };
}

/* ---------- Reserva ---------- */
{
  const caja = $('#reserva-contenido');
  if (EVENTO.formulario) {
    caja.innerHTML = `<div class="registro"><h3>Entrada gratuita</h3><p>No necesitas llevar laptop. Regístrate en el formulario con el nombre que quieres en tu gafete.</p><a class="boton" href="${esc(EVENTO.formulario)}" target="_blank" rel="noopener">Registrarme gratis</a><p>Se abre en Google Forms y pide iniciar sesión con una cuenta de Google.</p></div>`;
  } else if (EVENTO.whatsapp || borrador) {
    caja.innerHTML = `<form><label for="nombre">Tu nombre</label><input id="nombre" autocomplete="name" required>
      <label for="interes">¿Qué te gustaría ver? (opcional)</label><input id="interes" placeholder="Seguridad, QA, mostrar mi proyecto…">
      <button class="boton">Reservar por WhatsApp</button>
      <p role="status">${EVENTO.whatsapp ? 'Se abrirá WhatsApp con el mensaje listo para enviar.' : falta('Falta el número o el enlace del formulario (js/datos.js)')}</p></form>`;
    caja.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (!EVENTO.whatsapp) return;
      const tema = $('#interes').value.trim();
      const msg = `Hola, soy ${$('#nombre').value.trim()} y quiero reservar mi lugar en Tri-NeOS Gathering (${FECHA}, ${HORA}).${tema ? ` Me interesa: ${tema}.` : ''}`;
      open(`https://wa.me/${EVENTO.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    };
  } else caja.innerHTML = '<p>El enlace para reservar aparecerá aquí muy pronto. Mientras tanto, agrega la fecha a tu calendario.</p>';
}

/* ---------- Redes ---------- */
$('#redes').innerHTML = REDES.map(r => `<a href="${esc(r.enlace)}" target="_blank" rel="noopener">${esc(r.nombre)}</a>`).join('');

/* ---------- Muñecos de nieve: tres toques por montón, uno por área ---------- */
{
  const T = '#1A0A4A', AZUL = '#C5C2FF';
  // Accesorio y frase de cada área. La cabeza está centrada en 60,52 y mide 27 de radio.
  const EXTRAS = {
    'dev-ia': ['Mi prompt fue: “hazme de nieve”.', c => `<path d="M60 26V10"/><circle cx="60" cy="8" r="6" fill="#FFE27A"/><path d="M33 34Q60 14 87 34L85 42H35Z" fill="${c}"/><rect x="34" y="40" width="52" height="17" rx="8" fill="#0B0720"/><path d="M46 48h6M68 48h6" stroke="${c}" stroke-width="6"/>`],
    seguridad: ['Mi contraseña ya no es “zanahoria”.', c => `<path d="M29 46Q28 14 60 13T91 46L82 42Q60 34 38 42Z" fill="${c}"/><path d="M60 14V4q14-6 22 4-10 0-22 6Z" fill="#8B4DFF"/><path d="M60 18l9 3v6q0 7-9 10-9-3-9-10v-6Z" fill="#fff"/>`],
    'habilidades-blandas': ['¡Qué gusto verte! Tu idea suma.', c => `<path d="M33 38Q34 12 60 12T87 38Z" fill="${c}"/><circle cx="60" cy="10" r="8" fill="#fff"/><rect x="29" y="32" width="62" height="11" rx="5.500" fill="#fff"/><path d="M36 74q24 14 48 0l2 9q-10 6-16 7l3 20H61l-2-19q-14 0-25-8Z" fill="#F0285A"/>`],
    qa: ['Funciona en frío. Falta probar con sol.', c => `<path d="M36 36Q38 12 60 12T84 36Z" fill="${c}"/><path d="M22 40Q36 30 60 31T98 40Q80 45 60 43T22 40Z" fill="${c}"/><path d="M36 33h48" stroke="#FFE27A" stroke-width="5"/><path d="M80 61l15 16" stroke-width="8"/><circle cx="71" cy="51" r="13" fill="rgba(79,220,255,.35)"/><circle cx="71" cy="50" r="5" fill="${T}"/>`],
    'sistemas-operativos': ['sudo no-me-derritas', c => `<path d="M32 40Q32 10 60 10T88 40Z" fill="#23116E"/><rect x="28" y="33" width="64" height="11" rx="5.500" fill="${c}"/><path d="M48 18l7 5-7 5M60 29h11" stroke="${c}"/>`],
    'soporte-tecnico': ['¿Probaste apagarme y volverme a armar?', c => `<path d="M32 50Q30 18 60 18T88 50" stroke-width="11"/><path d="M32 50Q30 18 60 18T88 50" stroke="${c}" stroke-width="5"/><rect x="24" y="42" width="13" height="22" rx="6" fill="${c}"/><rect x="83" y="42" width="13" height="22" rx="6" fill="${c}"/><path d="M90 64q-2 12-18 11"/><circle cx="70" cy="75" r="4" fill="${c}"/>`],
  };
  const PASOS = ['el cuerpo', 'la cabeza', 'su accesorio'], caja = $('#munecos'), estado = AREAS.map(() => 0);
  const dibujo = a => `<svg viewBox="-6 -2 132 166" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g class="silueta" stroke="#fff" stroke-dasharray="1 8"><circle cx="60" cy="112" r="38"/><circle cx="60" cy="52" r="27"/></g>
    <g class="pieza"><path d="M24 104L2 86M9 92l-1-12M96 104l22-18M111 92l1-12" stroke-width="8"/><path d="M24 104L2 86M9 92l-1-12M96 104l22-18M111 92l1-12" stroke="#B0522A" stroke-width="4"/>
      <circle cx="60" cy="112" r="38" fill="#fff"/><path d="M95 104a36 36 0 0 1-66 26q38 14 66-26Z" fill="${AZUL}" stroke="none"/><g transform="translate(43 98) scale(.7)" stroke="${a.color}" stroke-width="7">${ICONOS[a.id]}</g><g transform="translate(43 98) scale(.7)">${ICONOS[a.id]}</g></g>
    <g class="pieza"><circle cx="60" cy="52" r="27" fill="#fff"/><path d="M85 46a25 25 0 0 1-46 19q28 9 46-19Z" fill="${AZUL}" stroke="none"/><circle cx="50" cy="49" r="3.500" fill="${T}" stroke="none"/><circle cx="70" cy="49" r="3.500" fill="${T}" stroke="none"/><path d="M50 65q10 7 19 0"/><path d="M59 54l21 5-21 4Z" fill="#FF8A1F" stroke-width="2.500"/><g fill="#FF9CD8" stroke="none"><circle cx="42" cy="58" r="4"/></g></g>
    <g class="pieza">${EXTRAS[a.id]?.[1](a.color) ?? ''}</g>
    <path class="monton" d="M10 152Q14 134 32 138 44 120 62 132 82 122 92 138 108 134 112 152Q60 164 10 152Z" fill="#F4F3FF"/></svg>`;
  caja.innerHTML = AREAS.map(a => `<button type="button" style="--c:${a.color}">${dibujo(a)}<span>${esc(a.nombre)}</span></button>`).join('');
  const botones = [...caja.children], decir = t => { $('#nieve-aviso').textContent = t; };
  const listos = () => estado.filter(n => n === 3).length;
  const poner = i => {
    botones[i].querySelectorAll('.pieza').forEach((g, k) => g.classList.toggle('puesta', k < estado[i]));
    botones[i].classList.toggle('listo', estado[i] === 3);
    botones[i].setAttribute('aria-label', `Muñeco de ${AREAS[i].nombre}: ${estado[i] < 3 ? `poner ${PASOS[estado[i]]}` : 'saludar'}`);
  };
  const saltar = (b, espera = 0) => { if (!calmado) b.querySelector('svg').animate([{ transform: 'none' }, { transform: 'scale(1.08,.9)', offset: .2 }, { transform: 'translateY(-1.6rem) scale(.96,1.05)', offset: .55 }, { transform: 'scale(1.06,.94)', offset: .85 }, { transform: 'none' }], { duration: 620, delay: espera, easing: 'ease-out' }); };
  const salpicar = b => {
    if (calmado) return;
    for (let k = 0; k < 9; k++) {
      const s = document.createElement('i'), x = (k - 4) * 9; b.append(s);
      s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${-26 - Math.random() * 34}px)`, opacity: 1, offset: .45 }, { transform: `translate(${x * 1.7}px,14px) scale(.4)`, opacity: 0 }], { duration: 650, delay: 180, easing: 'ease-out', fill: 'backwards' }).onfinish = () => s.remove();
    }
  };
  caja.onclick = e => {
    const b = e.target.closest('button'), i = botones.indexOf(b);
    if (i < 0) return;
    const nombre = AREAS[i].nombre;
    if (estado[i] === 3) { saltar(b); return decir(`${nombre}: ${EXTRAS[AREAS[i].id]?.[0] ?? '¡Hola!'}`); }
    estado[i]++; poner(i); salpicar(b);
    if (estado[i] < 3) return decir(`Ahora ponle ${PASOS[estado[i]]}.`);
    const n = listos();
    if (n < estado.length) return decir(`¡${nombre} está listo! Llevas ${n} de ${estado.length}. Tócalo otra vez y te habla.`);
    decir(`¡Equipo completo! Te esperamos el ${FECHA}.`); $('#derretir').hidden = false;
    botones.forEach((x, k) => saltar(x, 350 + k * 110));
    nevada.fuerza = 5; setTimeout(() => { nevada.fuerza = 1; }, 5000);
  };
  const INICIO = 'Empieza por el que quieras.';
  $('#derretir').onclick = () => { estado.fill(0); botones.forEach((_, i) => poner(i)); $('#derretir').hidden = true; decir(INICIO); botones[0].focus({ preventScroll: true }); };
  botones.forEach((_, i) => poner(i)); decir(INICIO);
}
