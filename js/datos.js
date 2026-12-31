/* =====================================================================
   ESTE ES EL ÚNICO ARCHIVO QUE NECESITAS EDITAR PARA CAMBIAR CONTENIDO.
   Lo que dejes vacío ('' o []) no aparece en la página publicada.
   En tu computadora (localhost o abriendo el archivo) sí verás avisos de
   "Falta..." para saber qué completar.
   ===================================================================== */

const EVENTO = {
  inicio: '2027-01-16T14:00:00-04:00',
  fin: '2027-01-16T18:00:00-04:00',

  ciudad: 'Cochabamba, Bolivia',
  lugar: '',      // Vacío = "Lugar exacto por confirmar". Ej.: 'Café Tal, Calle Tal 123'
  mapa: '',       // Enlace de Google Maps

  // Reservas: usa UNA de las dos opciones.
  whatsapp: '',   // Número con código de país y sin signos. Ej.: '59170000000'
  formulario: 'https://forms.gle/Qi8PWzabFpqPw5ZE6', // Enlace de Google Forms, Luma, Eventbrite, etc.
};

/* Carta opcional del árbol. Llega a las respuestas de un formulario de Google
   que no pida iniciar sesión. "campos" son los códigos entry.XXXX de sus preguntas.
   Mientras falte alguno, la carta no aparece en la página publicada. */
const CARTA = {
  formulario: '',  // https://docs.google.com/forms/d/e/.../viewform
  campos: { carta: '', nombre: '' },
};

/* Redes, al pie de la página. */
const REDES = [
  { nombre: 'YouTube', enlace: 'https://www.youtube.com/@UnicornioRecursivo' },
  { nombre: 'TikTok', enlace: 'https://www.tiktok.com/@unicornio_recursivo' },
  { nombre: 'Instagram', enlace: 'https://www.instagram.com/unicornio_recursivo/' },
  { nombre: 'Facebook', enlace: 'https://www.facebook.com/UnicornioRecursivo' },
  { nombre: 'LinkedIn', enlace: 'https://www.linkedin.com/in/daniloe-jimenezg/' },
];

/* Charlas. Mientras "tema" esté vacío sale como sorpresa. Para revelar una:
   { tema: 'Título de la charla', ponente: 'Nombre' } */
const CHARLAS = [
  { tema: '', ponente: '' },
  { tema: '', ponente: '' },
  { tema: '', ponente: '' },
];

/* Lo demás que se ofrece ese día (sale del formulario y los banners). */
const INCLUYE = ['Telling history', 'Desafíos', 'Sorteo de un canastón'];

/* Preguntas frecuentes. Las que no tienen respuesta no se publican. */
const PREGUNTAS = [
  { pregunta: '¿Cuánto cuesta?', respuesta: 'Nada. La entrada es 100% gratuita, solo tienes que registrarte.' },
  { pregunta: '¿Tengo que llevar laptop?', respuesta: 'No, no es necesario.' },
  { pregunta: '¿Dónde es?', respuesta: 'En Cochabamba, Bolivia. El lugar exacto está por confirmar.' },
  { pregunta: '¿Cómo funciona el reto de los sellos?', respuesta: 'Durante el networking visitas el puesto de cada speaker y juntas los seis sellos de tu tarjeta, uno por área. Hay un premio especial para quienes ganen.' },
  { pregunta: '¿De qué serán las charlas?', respuesta: 'Es sorpresa. Las iremos anunciando en nuestras redes.' },
  { pregunta: '¿Necesito saber de tecnología para ir?', respuesta: '' },
  { pregunta: '¿Puedo ir sin conocer a nadie?', respuesta: '' },
  { pregunta: '¿Hay edad mínima?', respuesta: '' },
  { pregunta: '¿Hasta cuándo me puedo registrar? ¿Hay cupo?', respuesta: '' },
  { pregunta: '¿Puedo llegar tarde o irme antes?', respuesta: '' },
  { pregunta: '¿Cómo participo en el sorteo del canastón?', respuesta: '' },
  { pregunta: '¿Dan certificado?', respuesta: '' },
];

/* Horario del día. Mientras esté vacío no aparece. */
const PROGRAMA = [
  // { hora: '14:00', titulo: 'Bienvenida' },
];

/* Las seis áreas, con los temas de sus afiches (img/areas/). */
const AREAS = [
  { id: 'dev-ia', nombre: 'Dev IA', color: '#3FC4FF', texto: 'Asistentes, modelos y proyectos con IA.', temas: ['Prompts', 'Automatización', 'Herramientas IA', 'Casos de uso'] },
  { id: 'seguridad', nombre: 'Seguridad', color: '#FF5CD6', texto: 'Para proteger tus cuentas y aplicaciones.', temas: ['Protección de datos', 'Riesgos comunes', 'Buenas prácticas', 'Cultura digital'] },
  { id: 'habilidades-blandas', nombre: 'Habilidades Blandas', color: '#FFAA33', texto: 'Lo que hace que un equipo funcione.', temas: ['Comunicación', 'Trabajo en equipo', 'Liderazgo', 'Resolución'] },
  { id: 'qa', nombre: 'QA', color: '#5B9BFF', texto: 'Pruebas de software y calidad.', temas: ['Pruebas', 'Casos de prueba', 'Bugs', 'Calidad'] },
  { id: 'sistemas-operativos', nombre: 'Sistemas Operativos', color: '#3DF08F', texto: 'Terminal, comandos y administración de sistemas.', temas: ['Windows', 'Linux', 'Procesos', 'Comandos'] },
  { id: 'soporte-tecnico', nombre: 'Soporte Técnico', color: '#C77DFF', texto: 'Diagnóstico y solución de problemas.', temas: ['Diagnóstico', 'Atención al usuario', 'Hardware', 'Software'] },
];

/* ---------------------------------------------------------------------
   EDICIÓN ANTERIOR
   1. Copia las fotos en img/evento-anterior/ (mejor .jpg o .webp de unos
      1600 px de ancho, menos de 400 KB cada una).
   2. Descomenta y completa los ejemplos.
   --------------------------------------------------------------------- */
const EDICION_ANTERIOR = {
  nombre: 'PatoBrownies',
  resumen: 'El sábado 28 de noviembre se juntaron estudiantes, egresados y profesionales para escuchar experiencias reales de los ponentes y conversar directamente con la gente del evento.',

  // Dirección de la página propia de PatoBrownies. Vacía = la invitación no se publica.
  pagina: 'https://lorddanilo.github.io/patobrownies/',

  cifras: [
    { valor: '25', texto: 'asistentes', detalle: 'en Cochabamba' },
    { valor: '3', texto: 'charlas', detalle: 'Dev con IA, QA y Seguridad' },
  ],
  // La primera foto sale grande. "ampliada" es opcional: se abre al tocar la foto.
  fotos: [
    { archivo: 'grupal.webp', ampliada: 'grupal-marco.webp', texto: 'Foto grupal de PatoBrownies' },
    { archivo: 'charla.webp', ampliada: 'charla-marco.webp', texto: 'Una charla con la sala atenta' },
    { archivo: 'networking.webp', ampliada: 'networking-marco.webp', texto: 'Networking entre asistentes' },
    { archivo: 'conversacion.webp', ampliada: 'conversacion-marco.webp', texto: 'Conversación directa con gente del evento' },
    { archivo: 'sala.webp', ampliada: 'sala-marco.webp', texto: 'La mesa larga durante el networking' },
    { archivo: 'mesa.webp', ampliada: 'mesa-marco.webp', texto: 'Compartiendo experiencias en la mesa' },
  ],
  // Lo que pasó, en orden. Opcional.
  momentos: [
    // { hora: '14:30', titulo: 'Charla de apertura', texto: 'Quién habló y de qué.', enlace: '' },
  ],
  frases: [
    // { texto: 'Lo que dijo alguien que asistió.', autor: 'Nombre, rol' },
  ],
  // Videos de TikTok: pega el enlace completo, con /video/ y el número.
  // Los cortos (vm.tiktok.com) no se pueden incrustar y salen como botón.
  tiktoks: [
    'https://www.tiktok.com/@unicornio_recursivo/video/7715181292018617601',
    'https://www.tiktok.com/@unicornio_recursivo/video/7719545483420618004',
  ],
};
