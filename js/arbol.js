/* Árbol 3D. Three.js se descarga solo cuando la sección está por aparecer. */
{
  const CLAVE = 'tri-neos-adornos', MAX = 40;
  const TIPOS = {
    'gato:#f2a65a': 'Gatito naranja', 'gato:#f3f5f7': 'Gatito blanco', 'gato:#6b6f8a': 'Gatito gris',
    'txt:En mi PC funciona': 'En mi PC funciona', 'txt:git push -f': 'git push -f', 'txt:Es un feature': 'Es un feature',
    luz: 'Foco', 'esp:★': 'Estrella', 'esp:♥': 'Corazón', 'esp:❄': 'Copo', 'esp:</>': 'Código',
    taza: 'Chocolate caliente', pato: 'Patito', pingu: 'Pingüino', regalo: 'Regalo',
  };
  const aviso = t => { $('#aviso').textContent = t; };
  let sel = Object.keys(TIPOS)[0], escena;
  const vale = o => o && o.k in TIPOS && typeof o.texto === 'string' && Array.isArray(o.p) && o.p.length === 3 && o.p.every(Number.isFinite);
  const previos = guardado.leer(CLAVE, []);
  let items = Array.isArray(previos) ? previos.filter(vale).slice(0, MAX) : [];

  /* Cada adorno se dibuja en una cuadrícula de 128, con su ganchito dorado arriba. */
  function dibujo(k) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const g = cv.getContext('2d'), corte = k.indexOf(':'), t = corte < 0 ? k : k.slice(0, corte), v = k.slice(corte + 1);
    g.scale(2, 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round';
    const borde = '#1A0A4A';
    const forma = (d, relleno, linea = borde, w = 4) => { const p = new Path2D(d); if (relleno) { g.fillStyle = relleno; g.fill(p); } if (linea) { g.strokeStyle = linea; g.lineWidth = w; g.stroke(p); } };
    const circ = (x, y, r, f, linea, w) => forma(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, f, linea ?? null, w);
    const gancho = y => { circ(64, y - 7, 5, null, '#FFD98A', 3); forma(`M55 ${y - 3}h18v9h-18Z`, '#FFB53D', borde, 2.5); };
    const gorro = (x, y) => { forma(`M${x - 25} ${y}Q${x - 14} ${y - 32} ${x + 22} ${y - 26}Q${x + 14} ${y - 14} ${x + 25} ${y}Z`, '#F0285A'); forma(`M${x - 27} ${y + 1}H${x + 27}`, null, borde, 14); forma(`M${x - 27} ${y + 1}H${x + 27}`, null, '#fff', 9); circ(x + 24, y - 25, 7, '#fff', borde, 3); };
    if (t === 'gato') {
      forma('M22 66L24 28 46 40Q64 34 82 40L104 28 106 66Q108 112 64 112 20 112 22 66Z', v);
      forma('M30 46l2-10 9 7ZM98 46l-2-10-9 7Z', '#FF9CC8', null);
      circ(46, 74, 8, borde); circ(82, 74, 8, borde); circ(49, 71, 3, '#fff'); circ(85, 71, 3, '#fff');
      circ(34, 88, 6, 'rgba(255,92,160,.55)'); circ(94, 88, 6, 'rgba(255,92,160,.55)');
      forma('M60 84h8l-4 5Z', '#FF5C9E', '#FF5C9E', 2); forma('M64 90q-1 7-9 6M64 90q1 7 9 6M26 80l-14-3M26 88l-14 3M102 80l14-3M102 88l14 3', null, borde, 3);
      gorro(62, 40);
    } else if (t === 'txt') {
      forma('M38 38L64 14 90 38', null, '#FFD98A', 3);
      const p = v.split(' '), m = Math.ceil(p.length / 2);
      g.shadowColor = '#FF5CF0'; g.shadowBlur = 16; forma('M14 38H114Q122 38 122 46V92Q122 100 114 100H14Q6 100 6 92V46Q6 38 14 38Z', '#16084A', '#FF5CF0', 4); g.shadowBlur = 0;
      g.fillStyle = '#fff'; g.font = 'italic 800 25px Outfit,sans-serif'; g.fillText(p.slice(0, m).join(' '), 64, 57, 104); g.fillText(p.slice(m).join(' '), 64, 83, 104);
    } else if (t === 'luz') {
      const r = g.createRadialGradient(64, 72, 6, 64, 72, 56); r.addColorStop(0, 'rgba(255,226,140,.95)'); r.addColorStop(1, 'rgba(255,181,61,0)'); circ(64, 72, 56, r);
      forma('M64 112Q38 88 42 62 46 42 64 42T86 62Q90 88 64 112Z', '#FFD24A', '#fff', 3); forma('M54 60q-4 12 2 24', null, '#fff', 5); forma('M52 30h24v14h-24Z', '#4FDCFF', borde, 3);
    } else if (t === 'esp') {
      const c = { '★': ['#8B4DFF', '#35109A'], '♥': ['#FF6BC9', '#A3127E'], '❄': ['#4FDCFF', '#1C46C9'], '</>': ['#3DF0A8', '#0B7A72'] }[v] ?? ['#8B4DFF', '#35109A'];
      const r = g.createRadialGradient(46, 50, 6, 64, 70, 52); r.addColorStop(0, '#fff'); r.addColorStop(.25, c[0]); r.addColorStop(1, c[1]);
      circ(64, 72, 46, r, borde, 4); gancho(24); forma('M30 58q6-16 20-21', null, 'rgba(255,255,255,.85)', 5);
      g.shadowColor = '#fff'; g.shadowBlur = 8; g.fillStyle = v === '★' ? '#FFE27A' : '#fff'; g.font = v === '</>' ? '800 36px Outfit,sans-serif' : '58px "Segoe UI Symbol","Noto Sans Symbols 2",serif'; g.fillText(v === '❄' || v === '♥' ? v + '\uFE0E' : v, 64, 77);
    } else if (t === 'taza') {
      forma('M46 28q-8-9 0-18M64 28q-8-9 0-18M82 28q-8-9 0-18', null, '#D3CEFF', 4);
      forma('M94 60q22-2 20 18t-24 18', null, borde, 13); forma('M94 60q22-2 20 18t-24 18', null, '#FF5CD6', 7);
      forma('M22 48H98L92 104Q91 114 80 114H40Q29 114 28 104Z', '#B01259'); forma('M22 48q38-16 76 0-38 16-76 0Z', '#6B2C1B');
      [[44, 46], [60, 42], [76, 47]].forEach(([x, y]) => circ(x, y, 9, '#fff', '#D3CEFF', 2));
      forma('M60 68v32M46 76l28 16M74 76l-28 16', null, '#fff', 4);
    } else if (t === 'pato') {
      forma('M20 78Q12 60 24 62 36 76 56 70 44 58 48 40 54 20 74 22 96 26 94 48 92 60 86 66 108 78 100 96 90 114 58 112 24 110 20 78Z', '#FFD42E');
      forma('M92 42q22-2 24 6-10 10-26 6Z', '#FF8A1F'); circ(80, 40, 5.5, borde); circ(82, 38, 2, '#fff'); forma('M48 84q18 14 34-2', null, '#D99A00', 5); gorro(68, 26);
    } else if (t === 'pingu') {
      forma('M28 74Q28 28 64 28T100 74Q100 114 64 114T28 74Z', '#23116E'); forma('M40 82Q38 56 52 54 60 52 64 60 68 52 76 54 90 56 88 82 86 108 64 108T40 82Z', '#fff', null);
      circ(52, 66, 5, borde); circ(76, 66, 5, borde); forma('M56 74h16l-8 9Z', '#FFB53D'); forma('M44 116h14M70 116h14', null, '#FFB53D', 8);
      forma('M32 88q32 14 64 0', null, borde, 13); forma('M32 88q32 14 64 0', null, '#4FDCFF', 8); gorro(62, 34);
    } else {
      forma('M22 52H106V112H22Z', '#5B22C9'); forma('M16 38H112V58H16Z', '#8B4DFF'); forma('M56 38h16v74H56Z', '#FFB53D', borde, 3);
      forma('M64 38Q38 38 40 22 48 10 64 38 80 10 88 22 90 38 64 38Z', '#FF5CF0');
    }
    return cv;
  }
  $('#adornos').append(...Object.entries(TIPOS).map(([k, n]) => {
    const b = document.createElement('button'); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', k === sel);
    b.append(dibujo(k)); b.onclick = () => { sel = k; $('#adorno-nombre').textContent = n; [...$('#adornos').children].forEach(x => x.setAttribute('aria-pressed', x === b)); };
    return b;
  }));

  $('#adorno-nombre').textContent = TIPOS[sel];
  $('#ideas').innerHTML = ['Mi primer trabajo en tech', 'Pasar todas las materias', 'Menos bugs'].map(x => `<button type="button">${x}</button>`).join('');
  $('#ideas').onclick = e => { if (e.target.closest('button')) $('#mensaje').value = e.target.textContent; };

  /* Todos los adornos que hay en el árbol. Al tocar uno, el árbol gira hasta mostrarlo. */
  function listar() {
    $('#cuantos').textContent = items.length;
    $('#colgados-ayuda').textContent = items.length ? 'Toca uno y el árbol gira para mostrártelo.' : 'Todavía no hay ninguno. Cuelga el primero.';
    $('#colgados-lista').replaceChildren(...items.map(o => {
      const b = document.createElement('button'); b.type = 'button'; b.title = o.texto; b.setAttribute('aria-label', `Ver: ${o.texto}`);
      b.append(dibujo(o.k)); b.onclick = () => { mostrarArbol(); escena?.enfocar(o); }; return b;
    }));
  }
  /* En el celular el formulario queda debajo: sube hasta el árbol para ver el resultado. */
  const mostrarArbol = () => {
    const r = $('#arbol3d').getBoundingClientRect(), barra = $('.barra').offsetHeight;
    if (r.top < barra || r.bottom > innerHeight) scrollBy({ top: r.top - barra - Math.max(8, (innerHeight - barra - r.height) / 2), behavior: calmado ? 'auto' : 'smooth' });
  };

  function colgar(p) {
    const campo = $('#mensaje'), texto = campo.value.trim();
    if (!escena) return aviso('El árbol todavía no está listo.');
    if (!texto) { campo.focus(); return aviso('Escribe tu deseo antes de colgar el adorno.'); }
    if (items.length >= MAX) return aviso('El árbol ya está lleno. Quita tus adornos para empezar de nuevo.');
    items.push({ k: sel, p, texto }); guardado.poner(CLAVE, items); escena.pintar(items.at(-1), true); escena.enfocar(items.at(-1)); listar(); campo.value = ''; campo.blur(); mostrarArbol();
    aviso(`Colgaste: “${texto}”. Se guarda solo en este dispositivo.`);
  }

  /* Carta opcional: viaja a un formulario de Google (CARTA en js/datos.js) junto con el adorno. */
  const carta = $('#carta-texto'), boton = $('#colgar'), hayCarta = () => $('#carta').open && carta.value.trim();
  const cartaLista = CARTA.formulario && CARTA.campos.carta;
  const rotulo = () => { boton.textContent = hayCarta() ? 'Colgar y enviar carta' : 'Colgar en el árbol'; };
  $('#carta').hidden = !cartaLista && !borrador;
  if (!cartaLista) $('#carta-nota').innerHTML = falta('Falta conectar el formulario que recibe las cartas (CARTA en js/datos.js)');
  carta.oninput = $('#carta').ontoggle = rotulo;
  async function enviarCarta() {
    const datos = new URLSearchParams({ [CARTA.campos.carta]: carta.value.trim() }), nombre = $('#carta-nombre').value.trim();
    if (nombre && CARTA.campos.nombre) datos.set(CARTA.campos.nombre, nombre);
    // Google no deja leer la respuesta desde otra página: solo se detectan los fallos de conexión
    await fetch(CARTA.formulario.replace(/\/viewform.*$/, '/formResponse'), { method: 'POST', mode: 'no-cors', body: datos, signal: AbortSignal.timeout?.(12000) });
  }
  function volarSobre() {
    if (calmado) return;
    const s = $('#carta svg').cloneNode(true); s.classList.add('sobre'); s.onanimationend = () => s.remove();
    // Espera a que la página termine de subir hasta el árbol
    new IntersectionObserver((v, o) => { if (v.some(x => x.isIntersecting)) { o.disconnect(); $('#arbol3d').append(s); } }, { threshold: .7 }).observe($('#arbol3d'));
  }
  $('#deseo').onsubmit = async e => {
    e.preventDefault();
    if (boton.disabled) return;
    const conCarta = cartaLista && $('#mensaje').value.trim() && hayCarta();
    if (conCarta) {
      boton.disabled = true; boton.textContent = 'Enviando carta…';
      try { await enviarCarta(); } catch { return aviso('No se pudo enviar la carta. Revisa tu conexión e inténtalo de nuevo; no se borró nada.'); } finally { boton.disabled = false; rotulo(); }
      carta.value = ''; $('#carta').open = false; rotulo();
    }
    colgar(escena?.azar());
    if (conCarta) { $('#aviso').textContent += ' Tu carta va en camino al equipo. ¡Gracias!'; volarSobre(); }
  };
  $('#limpiar').onclick = () => {
    if (!items.length) return aviso('Todavía no colgaste adornos.');
    if (!confirm('¿Quitar todos tus adornos del árbol?')) return;
    items = []; guardado.poner(CLAVE, items); escena?.pintar(); listar(); aviso('El árbol quedó libre.');
  };
  $('#foto').onclick = () => {
    if (!escena) return aviso('El árbol todavía no está listo.');
    escena.foto().toBlob(async blob => {
      const archivo = new File([blob], 'arbol-tri-neos.png', { type: 'image/png' });
      // En el celular abre el menú de compartir; en computadora descarga la imagen
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) {
        try { return await navigator.share({ files: [archivo], title: 'Mi árbol de Tri-NeOS' }); } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a'); a.download = archivo.name; a.href = URL.createObjectURL(blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  };
  let ac, compas;
  $('#musica').onclick = e => {
    const on = !compas;
    if (on) {
      ac ??= new AudioContext(); ac.resume(); let i = 0;
      compas = setInterval(() => {
        const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [523, 659, 784, 988, 880, 784, 659, 587][i++ % 8];
        g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .9); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1);
      }, 450);
    } else { clearInterval(compas); compas = 0; }
    e.target.textContent = `Música: ${on ? 'sí' : 'no'}`; e.target.setAttribute('aria-pressed', on);
  };

  /* Pisos del árbol, de abajo hacia arriba: radio, alto, base, colores (borde y punta) y neón. */
  const PISOS = [
    { r: 2.15, h: 1.9, y: .3, c: ['#4B12A8', '#8A3BE8'], n: '#FF5CF0' }, { r: 1.75, h: 1.65, y: 1.25, c: ['#3A1FB8', '#6E4BF0'], n: '#4FDCFF' },
    { r: 1.35, h: 1.5, y: 2.15, c: ['#2A3BD0', '#4F86FF'], n: '#FF5CF0' }, { r: .95, h: 1.4, y: 3.05, c: ['#1F6FE0', '#4FDCFF'], n: '#4FDCFF' },
  ];
  const RAMAS = 11, onda = a => Math.cos(a * RAMAS);
  const radio = y => Math.max(.12, ...PISOS.map(p => y >= p.y && y <= p.y + p.h ? p.r * (p.y + p.h - y) / p.h : 0));
  /* Punto sobre un piso: f va de 0 (punta) a 1 (borde). Las ramas sobresalen y caen. */
  const punto = (p, a, f, fuera = 0) => { const r = p.r * f * (1 + .1 * onda(a) * f * f) + fuera; return [Math.sin(a) * r, p.y + p.h * (1 - f) - .11 * onda(a) * f * f * f, Math.cos(a) * r]; };

  function crearEscena(el) {
    const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 100), rd = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }), tactil = matchMedia('(pointer: coarse)').matches;
    let nitidez = Math.min(devicePixelRatio, tactil ? 1.75 : 2); rd.setPixelRatio(nitidez);
    const lienzo = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return new T.CanvasTexture(c); };

    // Cielo con estrellas, aurora y montañas
    scene.background = lienzo(768, 768, g => {
      const cielo = g.createLinearGradient(0, 0, 0, 768); cielo.addColorStop(0, '#07031F'); cielo.addColorStop(.6, '#1B0D57'); cielo.addColorStop(1, '#3A1FA8'); g.fillStyle = cielo; g.fillRect(0, 0, 768, 768);
      for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,255,255,${.2 + Math.random() * .6})`; g.beginPath(); g.arc(Math.random() * 768, Math.random() * 480, .5 + Math.random() * 1.2, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'lighter';
      [['255,60,220', 215], ['50,200,255', 285]].forEach(([c, y]) => { for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(${c},.022)`; g.lineWidth = 8 + k * 9; g.beginPath(); for (let x = -20; x <= 790; x += 20) g.lineTo(x, y + Math.sin(x / 95 + y) * 34 + Math.sin(x / 41) * 9); g.stroke(); } });
      g.globalCompositeOperation = 'source-over';
      [['#2A1590', '#7A5CFF', [[0, 440], [110, 350], [190, 420], [300, 330], [420, 440], [540, 345], [640, 415], [768, 340]]], ['#1D0C66', '#4FDCFF', [[0, 400], [90, 470], [210, 410], [350, 485], [500, 420], [620, 480], [768, 410]]]].forEach(([c, l, ps]) => {
        g.beginPath(); ps.forEach(p => g.lineTo(...p)); g.strokeStyle = l; g.lineWidth = 2; g.stroke(); g.lineTo(768, 768); g.lineTo(0, 768); g.fillStyle = c; g.fill();
      });
    });
    scene.fog = new T.Fog('#2A1590', 11, 30);
    el.replaceChildren(rd.domElement); rd.domElement.setAttribute('role', 'img'); rd.domElement.setAttribute('aria-label', 'Árbol de Navidad en 3D con tus adornos');
    const globo = document.createElement('p'); globo.className = 'globo'; globo.hidden = true; el.append(globo);
    // Giro propio: arrastrar de lado gira el árbol y arrastrar en vertical sigue moviendo la página
    let giro = 0, impulso = 0, meta = null, elegido = null, arrastre = null;
    const cara = o => Math.atan2(o.p[0], o.p[2]);
    const mirar = () => { cam.position.set(Math.sin(giro) * 10.5, 2.9, Math.cos(giro) * 10.5); cam.lookAt(0, 2, 0); };
    rd.domElement.style.touchAction = 'pan-y'; mirar();
    scene.add(new T.HemisphereLight('#d6d2ff', '#7a2bd0', .85)); const luna = new T.DirectionalLight('#ffe3fb', .6); luna.position.set(4, 8, 6); scene.add(luna);

    const arbol = new T.Group(), adorno3 = new T.Group(), adornos = new T.Group(); scene.add(arbol, adorno3, adornos);
    const poner = (geo, mat, y = 0, grupo = arbol) => { const m = new T.Mesh(geo, mat); m.position.y = y; grupo.add(m); return m; };
    const mate = (color, extra) => new T.MeshStandardMaterial({ color, roughness: .75, ...extra }), neon = color => new T.MeshBasicMaterial({ color, fog: false });
    const tubo = (pts, grosor, color) => poner(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), true), pts.length * 2, grosor, 5, true), neon(color), 0, adorno3);
    const brillo = lienzo(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });

    // Nieve del suelo y pinos lejanos
    poner(new T.CircleGeometry(24, 48), mate('#8F8BFF'), -.42).rotation.x = -Math.PI / 2;
    const monticulo = poner(new T.SphereGeometry(3.7, 48, 16), mate('#C9C6FF'), -.55); monticulo.scale.y = .07;
    [0, 1].forEach(k => {
      const n = 18, m = new T.InstancedMesh(new T.ConeGeometry(.75 - k * .2, 1, 9), mate(['#2A3BD0', '#4FA8FF'][k], { emissive: '#1a0b6e', emissiveIntensity: .5 }), n), X = new T.Matrix4();
      for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = 13 + i * 7 % 4, h = 1.6 + i * 5 % 3 * .5; m.setMatrixAt(i, X.makeScale(1, h * .7, 1).setPosition(Math.sin(a) * d, h * .3 + k * h * .38 - .4, Math.cos(a) * d)); }
      m.frustumCulled = false; adorno3.add(m);
    });

    // Pisos con ramas onduladas, nieve en las puntas y borde de neón
    poner(new T.CylinderGeometry(.32, .42, 1, 16), mate('#7A4631'), .1);
    const bolitas = [], focos = [], M = new T.Matrix4();
    PISOS.forEach((p, n) => {
      const cono = (f0, extra, colores) => {
        const geo = new T.ConeGeometry(1, 1, 110, 8), P = geo.attributes.position, tono = new Float32Array(P.count * 3), c0 = new T.Color(colores[0]), c1 = new T.Color(colores[1]), c = new T.Color();
        for (let i = 0; i < P.count; i++) {
          const f = (.5 - P.getY(i)) * f0, a = Math.atan2(P.getX(i), P.getZ(i)), centro = Math.hypot(P.getX(i), P.getZ(i)) < 1e-4;
          const q = centro ? [0, p.y + p.h * (1 - f), 0] : punto(p, a, f, extra * f); P.setXYZ(i, q[0], q[1] + extra * .6, q[2]);
          c.copy(c1).lerp(c0, f / f0).multiplyScalar(centro ? 1 : 1 + .28 * onda(a) * f / f0); c.toArray(tono, i * 3);
        }
        geo.setAttribute('color', new T.BufferAttribute(tono, 3)); geo.computeVertexNormals();
        return poner(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, emissive: colores[2], emissiveIntensity: .35, side: T.DoubleSide }));
      };
      cono(1, 0, [...p.c, '#2A0F9A']); cono(.42, .05, ['#C9C6FF', '#FFFFFF', '#5A4BD0']);
      const vuelta = Array.from({ length: 110 }, (_, i) => i / 110 * 6.283);
      tubo(vuelta.map(a => punto(p, a, 1, .01)), .022, p.n);
      for (let i = 0; i < RAMAS; i++) { const a = i / RAMAS * 6.283; [[0, .1], [.09, .07], [-.09, .07]].forEach(([d, s]) => { const q = punto(p, a + d, .97, .02); bolitas.push([q[0], q[1] + .05, q[2], s * (.55 + p.r * .4)]); }); }
      // Guirnalda que cuelga en arcos, con un foco en cada tramo
      const arcos = 7 - n, caida = a => .6 + .17 * Math.abs(Math.sin(a * arcos / 2));
      tubo(vuelta.map(a => punto(p, a, caida(a), .06)), .016, '#FFB53D');
      for (let i = 0; i < arcos * 3; i++) { const a = i / (arcos * 3) * 6.283; focos.push([...punto(p, a, caida(a), .1), ['#FFC24A', '#FF4FD8', '#4FE3FF', '#5CFFB0'][(i + n) % 4]]); }
    });
    const muchas = (geo, mat, lista, fn) => { const m = new T.InstancedMesh(geo, mat, lista.length); lista.forEach((o, i) => fn(m, o, i)); m.frustumCulled = false; adorno3.add(m); return m; };
    muchas(new T.SphereGeometry(1, 12, 9), mate('#EFEDFF', { emissive: '#6A5CE0', emissiveIntensity: .25 }), bolitas, (m, [x, y, z, s], i) => m.setMatrixAt(i, M.makeScale(s * 1.25, s * .7, s * 1.25).setPosition(x, y, z)));
    muchas(new T.SphereGeometry(.065, 10, 8), new T.MeshBasicMaterial({ color: '#fff' }), focos, (m, [x, y, z, c], i) => { m.setMatrixAt(i, M.makeTranslation(x, y, z)); m.setColorAt(i, new T.Color(c)); });
    const nubes = (pos, col, size, opacity = 1) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); if (col) g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3)); const m = new T.Points(g, new T.PointsMaterial({ size, map: brillo, vertexColors: !!col, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, fog: false })); scene.add(m); return m; };
    const tonos = focos.map(f => new T.Color(f[3])), halos = nubes(focos.flatMap(f => f.slice(0, 3)), tonos.flatMap(c => c.toArray()), .62);

    // Estrella que siempre mira al frente
    const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .23 : .52; sh[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
    const estrella = poner(new T.ExtrudeGeometry(sh, { depth: .08, bevelSize: .05, bevelThickness: .06, bevelSegments: 2 }), mate('#FFC83D', { emissive: '#FF9A1F', emissiveIntensity: .55, roughness: .35 }), 4.78);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: brillo, color: '#FFB53D', transparent: true, opacity: .75, depthWrite: false, blending: T.AdditiveBlending, fog: false })); halo.position.y = 4.8; halo.scale.setScalar(2.8); scene.add(halo);

    // Un regalo por cada área del evento
    AREAS.forEach((area, i) => {
      const a = i / AREAS.length * 6.283 + .35, s = .66 + i % 2 * .13, caja = new T.Group();
      const cara = lienzo(256, 256, g => {
        g.fillStyle = '#150848'; g.fillRect(0, 0, 256, 256); g.strokeStyle = area.color; g.lineWidth = 14; g.shadowColor = area.color; g.shadowBlur = 26; g.strokeRect(14, 14, 228, 228); g.shadowBlur = 0;
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 800 46px Outfit,sans-serif';
        const w = area.nombre.split(' '); w.forEach((x, k) => g.fillText(x, 128, 128 + (k - (w.length - 1) / 2) * 54, 204));
      }), lado = new T.MeshBasicMaterial({ map: cara }), tapa = mate(area.color, { emissive: area.color, emissiveIntensity: .25 });
      const cubo = new T.BoxGeometry(s, s, s); cubo.clearGroups(); cubo.addGroup(0, 12, 0); cubo.addGroup(12, 12, 1); cubo.addGroup(24, 12, 0);
      poner(cubo, [lado, tapa], s / 2, caja);
      const cinta = mate('#FFB53D', { emissive: '#FF8A1F', emissiveIntensity: .35 });
      [-1, 1].forEach(d => { const m = poner(new T.TorusGeometry(.13, .04, 8, 18), cinta, s + .09, caja); m.position.x = d * .13; m.scale.y = .75; m.rotation.z = d * .5; });
      caja.position.set(Math.sin(a) * 2.6, -.36, Math.cos(a) * 2.6); caja.rotation.y = a + (i % 2 ? .22 : -.18); adorno3.add(caja);
    });

    const N = tactil ? 240 : 420, copos = nubes(Array.from({ length: N * 3 }, (_, i) => i % 3 === 1 ? Math.random() * 9 : Math.random() * 16 - 8), null, .13, .8), pos = copos.geometry.attributes.position;

    // Adornos de la persona, con chispas al colgarlos
    let chispas;
    const texturas = {}, textura = k => texturas[k] ??= new T.CanvasTexture(dibujo(k));
    const pintarUno = (o, nuevo) => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: textura(o.k), transparent: true, alphaTest: .05, fog: false })), talla = o.k.startsWith('txt') ? .95 : .74;
      s.position.set(...o.p); s.scale.setScalar(talla); s.userData = { o, y: o.p[1], talla, nace: nuevo && !calmado ? performance.now() : 0 }; adornos.add(s);
      if (nuevo && !calmado) {
        if (chispas) scene.remove(chispas.m);
        const v = Array.from({ length: 26 }, () => new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(.6 + Math.random())), cs = ['#FFC24A', '#FF4FD8', '#4FE3FF'].map(c => new T.Color(c));
        chispas = { m: nubes(v.flatMap(() => o.p), v.flatMap((_, i) => cs[i % 3].toArray()), .4), v, o: o.p, t: performance.now() };
      }
    };
    const leer = o => { globo.hidden = !o; if (o) globo.textContent = `“${o.texto}”`; };
    const soltar = () => { meta = elegido = null; leer(); };
    const ray = new T.Raycaster(), lz = rd.domElement;
    lz.addEventListener('pointerdown', e => { arrastre = { x: e.clientX, y: e.clientY, ux: e.clientX, lejos: false }; impulso = 0; });
    addEventListener('pointermove', e => {
      if (!arrastre) return;
      if (!arrastre.lejos && Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) > 9) { arrastre.lejos = true; soltar(); }
      if (arrastre.lejos) { impulso = -(e.clientX - arrastre.ux) * 3.4 / el.clientWidth; giro += impulso; }
      arrastre.ux = e.clientX;
    });
    addEventListener('pointercancel', () => { arrastre = null; });
    addEventListener('pointerup', e => {
      const fue = arrastre; arrastre = null; if (!fue || fue.lejos) return;
      const b = lz.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      ray.setFromCamera({ x: px / b.width * 2 - 1, y: 1 - py / b.height * 2 }, cam);
      const h = ray.intersectObjects(arbol.children)[0], tapa = h ? h.distance + .5 : 1e9, v = new T.Vector3();
      // El adorno visible más cercano al dedo, con margen para tocar cómodo
      const cerca = adornos.children.map(s => { v.copy(s.position); const lejos = v.distanceTo(cam.position); v.project(cam); return { s, lejos, d: Math.hypot((v.x + 1) / 2 * b.width - px, (1 - v.y) / 2 * b.height - py) }; })
        .filter(q => q.d < Math.max(24, b.height * .06) && q.lejos < tapa + .4).sort((x, y) => x.d - y.d)[0];
      if (cerca) return enfocar(cerca.s.userData.o);
      if (elegido) return soltar();
      if (!h || h.point.y < .2 || h.point.y > 4.4) return;
      const n = new T.Vector3(h.point.x, 0, h.point.z).normalize().multiplyScalar(.3); colgar([h.point.x + n.x, h.point.y, h.point.z + n.z]);
    });
    const enfocar = o => { elegido = o; impulso = 0; const d = cara(o) - giro; meta = giro + Math.atan2(Math.sin(d), Math.cos(d)); if (calmado) { giro = meta; } leer(o); };
    const talla = () => { const w = el.clientWidth, h = el.clientHeight; rd.setSize(w, h); cam.aspect = w / h; cam.fov = Math.min(62, Math.max(40, 34 * h / w)); cam.updateProjectionMatrix(); rd.render(scene, cam); };
    new ResizeObserver(talla).observe(el); talla();
    let antes = 0, lentos = 0;
    const cuadro = ms => {
      const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms;
      // Si el equipo no llega a unos 35 cuadros por segundo, baja la nitidez
      if (dt > .028 && !document.hidden) { if (++lentos > 45 && nitidez > 1) { nitidez = Math.max(1, nitidez - .35); lentos = 0; rd.setPixelRatio(nitidez); talla(); } } else lentos = Math.max(0, lentos - 1);
      if (!arrastre) { if (meta !== null) giro += (meta - giro) * Math.min(1, dt * 5); else { giro += impulso + (calmado ? 0 : dt * .12); impulso *= Math.pow(.02, dt); } }
      mirar();
      const t = calmado ? 0 : ms / 1000, ahora = performance.now(); estrella.rotation.y = Math.atan2(cam.position.x, cam.position.z);
      halo.scale.setScalar(2.8 + .25 * Math.sin(t * 2));
      const col = halos.geometry.attributes.color; tonos.forEach((c, i) => { const k = .62 + .38 * Math.sin(t * 2.4 + i * 1.7); col.setXYZ(i, c.r * k, c.g * k, c.b * k); }); col.needsUpdate = true;
      if (!calmado) { for (let i = 0; i < N; i++) { const y = pos.getY(i) - .012; pos.setY(i, y < -.4 ? 8.6 : y); pos.setX(i, pos.getX(i) + Math.sin(t + i) * .003); } pos.needsUpdate = true; }
      adornos.children.forEach((s, i) => {
        const u = s.userData, e = u.nace ? Math.min(1, (ahora - u.nace) / 600) : 1; s.position.y = u.y + Math.sin(t * 1.5 + i) * .025; s.material.rotation = Math.sin(t * 1.3 + i) * .07;
        u.zoom = (u.zoom ?? 1) + ((u.o === elegido ? 1.55 : 1) - (u.zoom ?? 1)) * Math.min(1, dt * 8);
        s.scale.setScalar(u.talla * u.zoom * (e < 1 ? 1 - Math.cos(e * 9) * Math.exp(-e * 5) : 1));
      });
      if (chispas) {
        const e = (ahora - chispas.t) / 900, q = chispas.m.geometry.attributes.position;
        if (e >= 1) { scene.remove(chispas.m); chispas.m.geometry.dispose(); chispas = null; }
        else { chispas.v.forEach((v, i) => q.setXYZ(i, chispas.o[0] + v.x * e, chispas.o[1] + v.y * e - e * e * .5, chispas.o[2] + v.z * e)); q.needsUpdate = true; chispas.m.material.opacity = 1 - e; }
      }
      rd.render(scene, cam);
    };
    items.forEach(o => pintarUno(o)); alVer(el, v => rd.setAnimationLoop(v ? cuadro : null));
    return {
      enfocar,
      pintar: (o, nuevo) => { soltar(); if (o) pintarUno(o, nuevo); else adornos.clear(); },
      // Prueba varios lugares de la cara visible y se queda con el más despejado
      azar: () => Array.from({ length: 24 }, () => {
        const a = Math.atan2(cam.position.x, cam.position.z) + Math.random() * 1.6 - .8, y = .55 + Math.random() * 3.1, r = radio(y) + .3, p = [Math.sin(a) * r, y, Math.cos(a) * r];
        return { p, d: Math.min(9, ...items.map(o => Math.hypot(...o.p.map((v, i) => v - p[i])))) };
      }).sort((x, y) => y.d - x.d)[0].p,
      foto: () => {
        rd.render(scene, cam); const s = rd.domElement, c = document.createElement('canvas'), g = c.getContext('2d'); const u = s.width / 100;
        c.width = s.width; c.height = s.height + u * 17; g.fillStyle = '#07031F'; g.fillRect(0, 0, c.width, c.height); g.drawImage(s, 0, 0); g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = '#FF5CF0'; g.shadowBlur = u * 2;
        g.font = `italic 800 ${u * 6}px Outfit,sans-serif`; g.fillText('Tri-NeOS Gathering', c.width / 2, c.height - u * 8.5); g.font = `700 ${u * 3.6}px Outfit,sans-serif`; g.fillText(`${FECHA[0].toUpperCase()}${FECHA.slice(1)}, ${EVENTO.ciudad}`, c.width / 2, c.height - u * 3.6);
        return c;
      },
    };
  }

  const cargar = src => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.append(s); });
  listar();
  let pedido = false;
  alVer($('#arbol3d'), async v => {
    if (!v || pedido) return; pedido = true;
    try {
      await cargar('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js');
      await document.fonts?.load('italic 800 40px Outfit').catch(() => {});
      escena = crearEscena($('#arbol3d'));
    } catch (e) { console.warn(e); $('#arbol3d').innerHTML = '<p>No se pudo cargar el árbol. Revisa tu conexión y recarga la página.</p>'; }
  }, '600px');
}
