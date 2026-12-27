/* Carrera de pingüinos: dibujo, controles y pantallas. Las reglas están en fisica.js. */
{
  const pista = $('#pista'), lienzo = $('#lienzo'), c = lienzo.getContext('2d'), panel = $('#panel');
  const eleccion = { yo: guardado.leer('trineos-yo', 0), pista: guardado.leer('trineos-pista', 'verde') };
  if (!PINGUINOS[eleccion.yo]) eleccion.yo = 0;
  if (!PISTAS[eleccion.pista]) eleccion.pista = 'verde';
  const records = guardado.leer('trineos-records', {});
  const seg = t => `${t.toFixed(1)} s`;
  const sprites = PINGUINOS.map(p => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(dibujoPinguino(p)); return i; });

  let k, modo = 'demo', visible = false, corriendo = false, antes = 0, resto = 0, camY = 0, espera = 0, numero = 0, polvo = [], W = 0, H = 0, sacudon = 0, finales = 0;

  /* ---------- Sonido (sintetizado, sin archivos) ---------- */
  let audio, suena = false;
  const nota = (f, dur = .12, tipo = 'triangle', hasta = f, cuando = 0) => {
    if (!suena || !audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + cuando;
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  };
  const sonidos = {
    salto: () => nota(330, .15, 'triangle', 620), panza: () => nota(500, .15, 'triangle', 160),
    perfecto: () => { nota(523, .12); nota(784, .2, 'triangle', 784, .08); }, cafe: () => { nota(660, .1); nota(880, .1, 'triangle', 880, .07); nota(1100, .2, 'triangle', 1100, .14); },
    golpe: () => nota(150, .3, 'sawtooth', 50), meta: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .25, 'triangle', f, i * .12)),
  };
  $('#sonido').onclick = e => {
    suena = !suena; if (suena) { audio ??= new AudioContext(); audio.resume(); }
    e.target.textContent = `Sonido: ${suena ? 'sí' : 'no'}`; e.target.setAttribute('aria-pressed', suena); lienzo.focus({ preventScroll: true });
  };

  const gritar = (t, cuenta) => {
    const g = $('#grito'); g.textContent = t; g.className = 'grito'; void g.offsetWidth; g.className = `grito va${cuenta ? ' cuenta' : ''}`;
  };
  const salpicar = (x, y, n, v, color = '#fff') => {
    for (let i = 0; i < n && polvo.length < 160; i++) polvo.push({ x, y, vx: v * .4 + (Math.random() - .5) * 260, vy: -Math.random() * 280, vida: .3 + Math.random() * .5, color });
  };
  const avisar = (e, cor, cosa) => {
    if (e === 'golpe' || e === 'perfecto') salpicar(cor.x, cor.y, 14, cor.v);
    if (cor.id !== k.yo || modo === 'demo') return;
    if (e !== 'aterriza') sonidos[e]?.();
    if (e === 'aterriza') salpicar(cor.x, cor.y, 6, cor.v);
    if (e === 'cafe') { gritar('¡Turbo de café!'); salpicar(cor.x + 20, cor.y - 30, 12, cor.v, '#7A2B1E'); }
    if (e === 'perfecto') gritar('¡Panzazo perfecto!');
    if (e === 'golpe') { gritar({ bug: '¡Un bug!', cartel: 'Error 404', roca: '¡Auch!' }[cosa.tipo]); if (!calmado) sacudon = .3; navigator.vibrate?.(60); }
    if (e === 'meta') { gritar('¡Meta!'); finales = 1.3; }
  };

  /* ---------- Dibujo ---------- */
  const poligono = (ps, color) => { c.fillStyle = color; c.beginPath(); ps.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.fill(); };
  const brillo = (color, n, fn) => { c.save(); c.shadowColor = color; c.shadowBlur = n * (lienzo.width / W); fn(); c.restore(); };
  const azar = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
  function montanas(camX, ancho, alto, vel, base, altura, paso, color, nieve) {
    const x0 = camX * vel, i0 = Math.floor(x0 / paso) - 1;
    for (let i = i0; i * paso - x0 < ancho + paso; i++) {
      const x = i * paso - x0, h = altura * (.6 + azar(i + paso) * .6), y = alto * base;
      poligono([[x - paso, y + 10], [x, y - h], [x + paso, y + 10]], color);
      if (nieve) poligono([[x, y - h], [x + paso * .24, y - h * .76], [x + paso * .08, y - h * .8], [x - paso * .04, y - h * .7], [x - paso * .12, y - h * .79], [x - paso * .24, y - h * .76]], nieve);
    }
    c.fillStyle = color; c.fillRect(0, alto * base, ancho, alto);
  }
  function pino(x, y, s) {
    for (const [a, b] of [[-26, 26], [-52, 21], [-76, 15]]) poligono([[x - b * s, y + a * s + 18 * s], [x, y + (a - 24) * s], [x + b * s, y + a * s + 18 * s]], a === -26 ? '#5A1FA8' : a === -52 ? '#2E2FC0' : '#1E7FD8');
    c.strokeStyle = '#4FDCFF'; c.lineWidth = 2; c.beginPath(); for (const [a, b] of [[-76, 15], [-52, 21], [-26, 26]]) { c.moveTo(x - b * s, y + (a + 18) * s); c.lineTo(x, y + (a - 24) * s); c.lineTo(x + b * s, y + (a + 18) * s); } c.stroke();
    c.fillStyle = '#FF9A2E'; c.fillRect(x - 4 * s, y - 9 * s, 8 * s, 12 * s);
  }
  function cosa(o, t) {
    if (o.tomado) return;
    c.save(); c.translate(o.x, suelo(o.x));
    if (o.volando) { o.volando += 1 / 60; c.translate(o.volando * 380, -520 * o.volando + 900 * o.volando ** 2); c.rotate(o.volando * 9); }
    else if (o.tipo !== 'cafe') c.rotate(Math.atan(pendiente(o.x)));
    c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
    // El color avisa: rosa y dorado se saltan, cian se atrapa.
    c.strokeStyle = { bug: '#FF7FA6', cartel: '#FFC24A', roca: '#FF8BF0', cafe: '#4FF0FF' }[o.tipo]; c.shadowColor = c.strokeStyle; c.shadowBlur = 14;
    if (o.tipo === 'bug') {
      c.beginPath(); for (const x of [-13, 0, 13]) { c.moveTo(x, -12); c.lineTo(x - 5, 2); } c.moveTo(-18, -28); c.lineTo(-27, -40); c.moveTo(-14, -32); c.lineTo(-17, -45); c.stroke();
      c.fillStyle = '#C4123F'; c.beginPath(); c.ellipse(2, -18, 23, 16, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(3, -34); c.lineTo(3, -3); c.stroke();
      c.fillStyle = '#140A3D'; c.beginPath(); c.arc(-19, -19, 9, 0, 7); c.fill(); c.beginPath(); c.arc(12, -23, 3.5, 0, 7); c.arc(13, -11, 3, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-21, -21, 3, 0, 7); c.fill();
    } else if (o.tipo === 'cartel') {
      c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -20); c.stroke();
      c.fillStyle = '#1A0B45'; c.beginPath(); c.rect(-27, -46, 54, 27); c.fill(); c.stroke();
      c.fillStyle = '#FFE3A6'; c.font = '800 20px "Outfit",sans-serif'; c.textAlign = 'center'; c.fillText('404', 0, -26);
    } else if (o.tipo === 'roca') {
      c.fillStyle = '#4A2C9E'; c.beginPath(); c.moveTo(-27, 4); c.lineTo(-20, -22); c.lineTo(-2, -36); c.lineTo(18, -26); c.lineTo(27, 4); c.closePath(); c.fill(); c.stroke();
      poligono([[-17, -22], [-2, -34], [15, -25], [6, -19], [-4, -23]], '#E3E1FF');
    } else {
      c.translate(0, -o.alto - 8 + (calmado ? 0 : Math.sin(t * 5 + o.x) * 4));
      c.fillStyle = 'rgba(79,240,255,.22)'; c.beginPath(); c.arc(1, 0, 28, 0, 7); c.fill();
      c.beginPath(); c.arc(15, 0, 7, -1.5, 1.5); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-15, -11); c.lineTo(15, -11); c.lineTo(11, 14); c.lineTo(-11, 14); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#7A2B1E'; c.shadowBlur = 0; c.fillRect(-12, -9, 24, 6);
    }
    c.restore();
  }
  function arco(x, texto) {
    const y = suelo(x);
    c.fillStyle = '#FFC24A'; c.fillRect(x - 4, y - 210, 8, 215); brillo('#FF5CF0', 18, () => { c.fillStyle = '#0A0428'; c.strokeStyle = '#FF8BF4'; c.lineWidth = 4; c.beginPath(); c.rect(x - 85, y - 238, 170, 48); c.fill(); c.stroke(); });
    for (let i = 0; i < 20; i++) { const f = i > 9 ? 1 : 0; c.fillStyle = (i + f) % 2 ? '#0A0428' : '#fff'; c.fillRect(x - 85 + (i % 10) * 17, y - 190 + f * 9, 17, 9); }
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'italic 800 32px "Outfit",sans-serif'; c.fillText(texto, x, y - 203);
  }
  function corredor(r, fila, t, conNombre) {
    const yo = r.id === k.yo && modo !== 'demo', color = PINGUINOS[r.id].color;
    const ang = r.golpe > 0 ? (calmado ? .3 : (.8 - r.golpe) / .8 * 6.283) : r.panza ? .75 : r.aire ? Math.atan2(r.vy, r.v) * .55 : Math.atan(pendiente(r.x));
    r.giro += r.golpe > 0 ? 0 : (ang - r.giro) * .22;
    c.save(); c.translate(r.x, r.y - fila * 9 + 2);
    if (r.turbo > 0) { c.strokeStyle = '#4FF0FF'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) { const l = 40 + 45 * azar(Math.floor(t * 20) + i); c.moveTo(-50, -14 - i * 15); c.lineTo(-50 - l, -14 - i * 15 - l * .25); } c.stroke(); }
    c.translate(0, -26); c.rotate(r.golpe > 0 ? ang : r.giro); c.translate(0, 26);
    c.strokeStyle = color; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, -43);
    for (let i = 1; i <= 4; i++) c.lineTo(-18 - i * 9, -44 - i * 2 + (calmado ? 0 : Math.sin(t * 16 - i * 1.3) * i * 1.6)); c.stroke();
    if (sprites[r.id].complete) c.drawImage(sprites[r.id], -47, -79, 94, 82);
    c.restore();
    if (modo === 'demo' || !conNombre) return;
    c.font = '700 18px "Outfit",sans-serif'; c.textAlign = 'center';
    const n = yo ? 'Tú' : PINGUINOS[r.id].nombre, y = r.y - fila * 9 - 96;
    c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#0A0428'; c.strokeText(n, r.x, y); c.fillStyle = yo ? '#4FF0FF' : '#fff'; c.fillText(n, r.x, y);
    if (yo) poligono([[r.x - 7, y + 6], [r.x + 7, y + 6], [r.x, y + 14]], '#4FF0FF');
  }
  function dibujar(dt) {
    const yo = k.corredores[k.yo], esc2 = Math.max(W / 1050, Math.min(H / 700, W / 540)), vw = W / esc2, vh = H / esc2, dpr = lienzo.width / W;
    const camX = yo.x - vw * (vw < 700 ? .2 : .28), destino = suelo(yo.x + vw * .16) * .75 + yo.y * .25 - vh * .64;
    camY += (destino - camY) * Math.min(1, dt * 7);
    c.setTransform(dpr * esc2, 0, 0, dpr * esc2, 0, 0);
    const cielo = c.createLinearGradient(0, 0, 0, vh * .8); cielo.addColorStop(0, '#05021A'); cielo.addColorStop(.55, '#1A0A62'); cielo.addColorStop(1, '#5A1FB8');
    c.fillStyle = cielo; c.fillRect(0, 0, vw, vh);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 5 ? '#fff' : '#FF9BF4'; c.globalAlpha = .3 + azar(i) * .6; const s = 1 + azar(i + 50) * 2; c.fillRect(((azar(i + 7) * vw * 1.2 - camX * .02) % vw + vw) % vw, azar(i + 21) * vh * .6, s, s); }
    // Aurora
    c.globalAlpha = .07; c.lineCap = 'butt';
    [['#FF4FE0', .24, 0], ['#35D6FF', .32, 2]].forEach(([color, alto, f]) => { c.strokeStyle = color; c.beginPath(); for (let x = -20; x <= vw + 20; x += 20) c.lineTo(x, vh * alto + Math.sin(x / 190 + f + camX / 5000) * 36); for (const ancho of [110, 84, 60, 38, 18]) { c.lineWidth = ancho; c.stroke(); } });
    c.globalAlpha = 1;
    montanas(camX, vw, vh, .05, .62, 230, 210, '#2B1A8C', '#8F8BFF');
    montanas(camX, vw, vh, .14, .72, 130, 150, '#3C22A8');
    sacudon = Math.max(0, sacudon - dt);
    c.save(); c.translate(-camX + (sacudon ? (Math.random() - .5) * 26 * sacudon : 0), -camY + (sacudon ? (Math.random() - .5) * 26 * sacudon : 0));
    const x0 = camX - 60, x1 = camX + vw + 60;
    for (let i = Math.floor(x0 / 170); i * 170 < x1; i++) if (azar(i) > .35) { const x = i * 170 + azar(i + 9) * 90; pino(x, suelo(x) - 14, .8 + azar(i + 3) * .7); }
    const capa = (dy, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(x0, camY + vh + 80); for (let x = x0; x <= x1 + 14; x += 14) c.lineTo(x, suelo(x) + dy); c.lineTo(x1 + 14, camY + vh + 80); c.fill(); };
    capa(-30, '#4238C4'); capa(2, '#8583FF'); capa(26, '#5B55E6'); capa(85, '#3A2FBF'); capa(180, '#271A8E');
    c.strokeStyle = '#DAD9FF'; c.lineWidth = 4; c.beginPath(); for (let x = x0; x <= x1 + 14; x += 14) c.lineTo(x, suelo(x) + 3); c.stroke();
    // Banderines con el color de la pista
    for (let i = Math.max(1, Math.floor(x0 / 420)); i * 420 < x1; i++) {
      const x = i * 420, y = suelo(x) - 28; c.fillStyle = '#FFC24A'; c.fillRect(x - 2, y - 46, 4, 48); poligono([[x + 2, y - 46], [x + 30, y - 37], [x + 2, y - 28]], k.pista.color);
    }
    if (x0 < 320) arco(300, 'SALIDA');
    if (x1 > k.pista.largo - 100) arco(k.pista.largo, 'META');
    for (const o of k.cosas) if (o.x > x0 - 300 && o.x < x1) cosa(o, k.t);
    polvo = polvo.filter(p => (p.vida -= dt) > 0);
    for (const p of polvo) { p.x += p.vx * dt; p.y += (p.vy += 700 * dt) * dt; c.globalAlpha = Math.min(1, p.vida * 3); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, 4, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    const otros = k.corredores.filter(r => r !== yo); const rotulos = [yo.x]; // sin encimar nombres cuando van pegados
    otros.forEach((r, i) => { const cabe = rotulos.every(x => Math.abs(x - r.x) > 74); if (cabe) rotulos.push(r.x); corredor(r, 3 - i, k.t, cabe); }); corredor(yo, 0, k.t, true);
    c.restore();
  }

  /* ---------- Bucle ---------- */
  const barra = $('#avance'), puntos = PINGUINOS.map(p => { const i = document.createElement('i'); i.style.background = p.color; barra.append(i); return i; });
  function actualizarMarcador() {
    const yo = k.corredores[k.yo];
    $('#puesto').textContent = `${clasificacion(k).indexOf(yo) + 1}/4`;
    $('#crono').textContent = seg(yo.fin || k.t);
    k.corredores.forEach(r => { puntos[r.id].style.left = `${Math.min(100, r.x / k.pista.largo * 100)}%`; puntos[r.id].classList.toggle('yo', r.id === k.yo); });
  }
  function cuadro(t) {
    if (!corriendo) return;
    const dt = Math.min(.05, (t - antes) / 1000); antes = t;
    if (modo === 'cuenta') {
      espera -= dt; const n = Math.ceil(espera);
      if (n !== numero) { numero = n; if (n > 0) { gritar(n, true); nota(440, .15); } else { modo = 'carrera'; gritar('¡Ya!', true); nota(880, .4); } }
    } else if (modo !== 'pausa' && modo !== 'fin') {
      for (resto += dt; resto >= PASO; resto -= PASO) avanzar(k, avisar, modo === 'demo');
      const yo = k.corredores[k.yo];
      if (!yo.aire && Math.random() < .5) salpicar(yo.x - 30, yo.y, 1, 0);
      if (modo === 'demo' && yo.fin && k.t > yo.fin + 1) nuevaDemo();
      if (modo === 'carrera') { actualizarMarcador(); if (yo.fin && (finales -= dt) <= 0) terminar(); }
    }
    dibujar(dt);
    if (modo === 'pausa' || modo === 'fin' || (modo === 'demo' && calmado)) { corriendo = false; return; }
    requestAnimationFrame(cuadro);
  }
  const arrancar = () => { if (!corriendo && visible) { corriendo = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
  const encuadrar = () => { polvo = []; resto = 0; dibujar(1); };
  function nuevaDemo() { k = crearCarrera(eleccion.pista, eleccion.yo); modo = 'demo'; encuadrar(); }

  /* ---------- Pantallas ---------- */
  const abrirPanel = html => { panel.innerHTML = `<div>${html}</div>`; panel.hidden = false; };
  function menu(enfocar) {
    pista.classList.remove('jugando'); $('#marcador').hidden = true;
    abrirPanel(`<form><h3>Elige tu trineo</h3>
      <fieldset><legend>Pingüino</legend><div class="opciones">${PINGUINOS.map((p, i) => `<label><input type="radio" name="yo" value="${i}" ${i === eleccion.yo ? 'checked' : ''}>${dibujoPinguino(p)}${p.nombre}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Pista</legend><div class="opciones tres">${Object.entries(PISTAS).map(([id, p]) => `<label><input type="radio" name="pista" value="${id}" ${id === eleccion.pista ? 'checked' : ''}><span class="nivel"><i style="--c:${p.color}"></i>${p.nombre}</span><small>${records[id] ? `Récord ${seg(records[id])}` : p.nota}</small></label>`).join('')}</div></fieldset>
      <button class="boton">Empezar carrera</button></form>`);
    const f = panel.querySelector('form');
    f.onchange = () => { eleccion.yo = +f.yo.value; eleccion.pista = f.pista.value; guardado.poner('trineos-yo', eleccion.yo); guardado.poner('trineos-pista', eleccion.pista); nuevaDemo(); arrancar(); };
    f.onsubmit = e => { e.preventDefault(); empezar(); };
    nuevaDemo(); arrancar();
    if (enfocar) f.querySelector('button').focus({ preventScroll: true });
  }
  function empezar() {
    k = crearCarrera(eleccion.pista, eleccion.yo); modo = 'cuenta'; espera = 3; numero = 4; finales = 0;
    panel.hidden = true; $('#marcador').hidden = false; pista.classList.add('jugando');
    encuadrar(); actualizarMarcador();
    pista.scrollIntoView({ block: 'center', behavior: calmado ? 'auto' : 'smooth' });
    lienzo.focus({ preventScroll: true }); arrancar();
  }
  let modoPrevio;
  function pausar() {
    if (modo !== 'carrera' && modo !== 'cuenta') return;
    modoPrevio = modo; modo = 'pausa'; pista.classList.remove('jugando');
    abrirPanel('<h3>En pausa</h3><p>Los demás también están esperando.</p><div class="fila"><button class="boton" data-ir="seguir">Seguir</button><button class="enlace" data-ir="menu">Salir de la carrera</button></div>');
    panel.querySelector('button').focus({ preventScroll: true });
  }
  function seguir() { modo = modoPrevio; panel.hidden = true; pista.classList.add('jugando'); lienzo.focus({ preventScroll: true }); arrancar(); }
  function terminar() {
    modo = 'fin'; pista.classList.remove('jugando'); $('#marcador').hidden = true;
    // Los que faltan terminan su carrera de verdad, solo que sin dibujarla.
    for (let i = 0; i < 12000 && k.corredores.some(r => !r.fin); i++) avanzar(k);
    const orden = clasificacion(k), yo = k.corredores[k.yo], puesto = orden.indexOf(yo) + 1, previo = records[eleccion.pista];
    const record = !previo || yo.fin < previo;
    if (record) { records[eleccion.pista] = yo.fin; guardado.poner('trineos-records', records); }
    const siguiente = { verde: 'azul', azul: 'negra' }[eleccion.pista];
    abrirPanel(`<h3>${['¡Ganaste la carrera!', '¡Segundo, por un pico!', 'Tercero, y en el podio', 'Último, pero con estilo'][puesto - 1]}</h3>
      <p>${!previo ? `Tu primer tiempo en la pista ${PISTAS[eleccion.pista].nombre.toLowerCase()}: ${seg(yo.fin)}.` : record ? `Nuevo récord en la pista ${PISTAS[eleccion.pista].nombre.toLowerCase()}: ${seg(yo.fin)}.` : `Tu tiempo: ${seg(yo.fin)}. Tu récord: ${seg(previo)}.`}</p>
      <ol class="podio">${orden.map((r, i) => `<li class="${r === yo ? 'yo' : ''}"><b>${i + 1}</b>${dibujoPinguino(PINGUINOS[r.id])}<span>${r === yo ? `Tú (${PINGUINOS[r.id].nombre})` : PINGUINOS[r.id].nombre}</span><span>${r.fin ? seg(r.fin) : 'sin tiempo'}</span></li>`).join('')}</ol>
      <div class="fila"><button class="boton" data-ir="otra">Correr de nuevo</button>${puesto === 1 && siguiente ? `<button class="enlace" data-ir="${siguiente}">Probar la pista ${siguiente}</button>` : ''}<button class="enlace" data-ir="menu">Cambiar trineo</button><button class="enlace" data-ir="retar">Retar a alguien</button></div>`);
    panel.querySelector('button').focus({ preventScroll: true });
    panel.dataset.reto = `Hice ${seg(yo.fin)} en la pista ${PISTAS[eleccion.pista].nombre.toLowerCase()} de la carrera de pingüinos de Tri-NeOS. ¿Me ganas?`;
  }
  panel.onclick = async e => {
    const ir = e.target.dataset.ir; if (!ir) return;
    if (ir === 'seguir') seguir(); else if (ir === 'menu') menu(true); else if (ir === 'otra') empezar();
    else if (PISTAS[ir]) { eleccion.pista = ir; guardado.poner('trineos-pista', ir); empezar(); }
    else {
      const url = location.href.split(/[?#]/)[0] + '#carrera', text = panel.dataset.reto;
      try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); e.target.textContent = 'Reto copiado'; } }
      catch (err) { if (err.name !== 'AbortError') e.target.textContent = 'No se pudo compartir'; }
    }
  };

  /* ---------- Controles ---------- */
  const accion = () => {
    if (modo !== 'carrera') return;
    const yo = k.corredores[k.yo], e = pulsar(yo);
    if (e) { sonidos[e](); if (e === 'salto') salpicar(yo.x, yo.y, 6, yo.v); }
  };
  lienzo.onpointerdown = e => { if (!pista.classList.contains('jugando')) return; e.preventDefault(); lienzo.focus({ preventScroll: true }); accion(); };
  addEventListener('keydown', e => {
    if (modo !== 'carrera' && modo !== 'cuenta') return;
    if (e.key === 'Escape') return pausar();
    if (![' ', 'ArrowUp', 'ArrowDown'].includes(e.key) || e.target.closest('button,input,a')) return;
    e.preventDefault(); if (!e.repeat) accion();
  });
  $('#pausa').onclick = pausar;
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  alVer(pista, v => { visible = v; if (v) arrancar(); else { pausar(); corriendo = false; } });

  const talla = () => {
    W = pista.clientWidth; H = pista.clientHeight; const d = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = W * d; lienzo.height = H * d; if (k) dibujar(0);
  };
  new ResizeObserver(talla).observe(pista);
  k = crearCarrera(eleccion.pista, eleccion.yo); talla(); menu();
}
