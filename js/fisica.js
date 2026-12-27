/* Reglas de la carrera, sin nada de dibujo. Distancias en píxeles de mundo (10 px = 1 m).
   Los colores de las pistas son los de las pistas de esquí. */
const PISTAS = {
  verde: { nombre: 'Verde', nota: 'tranquila', color: '#1FC97A', base: 430, largo: 15000, hueco: [800, 1250], fallo: .3, rival: 1.04 },
  azul: { nombre: 'Azul', nota: 'con ritmo', color: '#2F8BFF', base: 510, largo: 20000, hueco: [680, 1050], fallo: .2, rival: 1.11 },
  negra: { nombre: 'Negra', nota: 'sin piedad', color: '#111022', base: 600, largo: 26000, hueco: [620, 900], fallo: .12, rival: 1.15 },
};
const PASO = 1 / 120, GRAVEDAD = 1500, SALTO = 540, CAIDA = 5200, INCLINACION = .22;
const suelo = x => INCLINACION * x + 42 * Math.sin(x / 250) + 64 * Math.sin(x / 610 + 1);
const pendiente = x => INCLINACION + .168 * Math.cos(x / 250) + .105 * Math.cos(x / 610 + 1);

function crearCarrera(clave, yo) {
  const pista = PISTAS[clave], cosas = [];
  const [min, max] = pista.hueco;
  for (let x = 1300; x < pista.largo - 500;) {
    cosas.push({ x, tipo: ['bug', 'cartel', 'roca'][Math.random() * 3 | 0] });
    const hueco = min + Math.random() * (max - min);
    // El café va entre obstáculos: a veces en el suelo, a veces hay que saltar por él.
    if (Math.random() < .5) cosas.push({ x: x + hueco * .52, tipo: 'cafe', alto: Math.random() < .5 ? 16 : 84 });
    x += hueco;
  }
  let salida = 0;
  return {
    pista, cosas, t: 0, yo,
    corredores: [0, 1, 2, 3].map(id => {
      const x = id === yo ? 80 : [0, 150, 220][salida++];
      return { id, x, y: suelo(x), v: 120, vy: 0, aire: false, panza: false, turbo: 0, golpe: 0, giro: 0, sig: 0, saltaEn: 0, fin: 0, ritmo: .98 + Math.random() * .04, decidido: -1, salta: true, quiere: 0 };
    }),
  };
}

/* Un solo botón: en el suelo salta, en el aire cae de panza. */
function pulsar(c) {
  if (c.fin) return;
  if (!c.aire) { c.aire = true; c.vy = pendiente(c.x) * c.v - SALTO; c.panza = false; c.quiere = 0; return 'salto'; }
  if (!c.panza && c.vy > -420) { c.panza = true; c.vy = Math.max(c.vy, 250); return 'panza'; }
  c.quiere = .13; // si pulsas justo antes de aterrizar, salta al tocar el suelo
}

function decidirRival(k, c) {
  let i = c.sig;
  while (k.cosas[i]?.tipo === 'cafe') i++;
  const o = k.cosas[i];
  if (!o || c.aire) return;
  if (c.decidido !== i) { c.decidido = i; c.salta = Math.random() > k.pista.fallo; c.saltaEn = .2 + Math.random() * .1; }
  if (c.salta && o.x - c.x < c.v * c.saltaEn + 22) pulsar(c);
}

/* Avanza un paso. avisar(evento, corredor, cosa) sirve para sonidos y efectos. */
function avanzar(k, avisar = () => {}, auto = false) {
  k.t += PASO;
  const lider = k.corredores[k.yo];
  for (const c of k.corredores) {
    const soyYo = c.id === k.yo;
    if (!c.fin && (!soyYo || auto)) decidirRival(k, c);
    let meta = k.pista.base;
    if (!soyYo) meta *= k.pista.rival * c.ritmo * (1 + Math.max(-.1, Math.min(.12, (lider.x - c.x) / 7000)));
    if (c.turbo > 0) { c.turbo -= PASO; meta *= 1.5; }
    if (c.fin) meta = 150;
    c.golpe = Math.max(0, c.golpe - PASO); c.quiere = Math.max(0, c.quiere - PASO);
    const s = pendiente(c.x);
    c.v += ((c.aire ? 0 : 620 * (s - INCLINACION)) + (c.turbo > 0 ? 2.6 : 1.1) * (meta - c.v)) * PASO;
    c.x += c.v * PASO;
    const piso = suelo(c.x);
    if (c.aire) {
      c.vy += (c.panza ? CAIDA : GRAVEDAD) * PASO; c.y += c.vy * PASO;
      if (c.y >= piso) {
        c.y = piso; c.aire = false;
        if (c.panza && s > .3) { c.turbo = Math.max(c.turbo, .85); avisar('perfecto', c); } else avisar('aterriza', c);
        c.panza = false;
        if (c.quiere > 0) avisar(pulsar(c), c);
      }
    } else c.y = piso;
    for (let o; (o = k.cosas[c.sig]) && o.x < c.x + 16;) {
      const altura = suelo(o.x) - c.y;
      if (o.tipo === 'cafe') {
        if (soyYo && Math.abs(altura + 14 - o.alto) < 46) { c.turbo = 1.3; o.tomado = true; avisar('cafe', c, o); }
      } else if (altura < 30 && !c.fin) {
        c.v *= .38; c.golpe = .8; c.turbo = 0; if (soyYo) o.volando = .001; avisar('golpe', c, o);
      }
      c.sig++;
    }
    if (!c.fin && c.x >= k.pista.largo) { c.fin = k.t; avisar('meta', c); }
  }
}
const clasificacion = k => [...k.corredores].sort((a, b) => (a.fin || 1e9) - (b.fin || 1e9) || b.x - a.x);
