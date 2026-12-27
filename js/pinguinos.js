/* Un solo dibujo de pingüino para la portada, el selector y la carrera. */
const PINGUINOS = [
  { nombre: 'Copito', color: '#FF3F6E', extra: 'gorro' },
  { nombre: 'Escarcha', color: '#B45CFF', extra: 'orejeras' },
  { nombre: 'Pixel', color: '#2BE08A', extra: 'gafas' },
  { nombre: 'Moka', color: '#FF9A2E', extra: 'jopo' },
];

function dibujoPinguino({ color, extra }) {
  const extras = {
    gorro: `<path d="M31 21Q36-3 55 4 71 8 70 24Z" fill="${color}"/><path d="M29 23Q50 13 72 25" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="47" cy="4" r="6" fill="#fff"/>`,
    orejeras: `<path d="M38 26Q38 5 52 6 62 7 63 14" stroke="${color}" stroke-width="5" fill="none"/><circle cx="40" cy="28" r="9" fill="${color}"/><circle cx="40" cy="28" r="4" fill="#fff" opacity=".5"/>`,
    gafas: `<path d="M29 26L76 24" stroke="${color}" stroke-width="6"/><rect x="51" y="17" width="25" height="15" rx="7" fill="#FFC83D" stroke="${color}" stroke-width="4"/><path d="M57 27l5-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    jopo: `<path d="M44 14Q36 4 28 6M49 11Q45-1 36-1M54 11Q55 2 49-3" stroke="#7FE6FF" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 124 108" width="248" height="216">
<path d="M10 96H98Q118 94 118 74M26 82V95M84 82V95" stroke="#FFC24A" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M6 79H90Q111 78 112 60" stroke="${color}" stroke-width="9" stroke-linecap="round" fill="none"/>
<ellipse cx="50" cy="45" rx="27" ry="34" fill="#140A3D" stroke="#7FE6FF" stroke-width="2.500"/>
<ellipse cx="59" cy="54" rx="17" ry="23" fill="#fff"/><circle cx="60" cy="27" r="11" fill="#fff"/>
<circle cx="64" cy="26" r="3.6" fill="#140A3D"/><path d="M71 26L89 32 70 37Z" fill="#FFB020"/>
<path d="M64 76Q76 66 88 75Z" fill="#FFB020"/>
<path d="M36 46Q30 66 44 70 54 60 47 45Z" fill="#34249A"/>
<path d="M27 40Q50 52 74 40" stroke="${color}" stroke-width="9" stroke-linecap="round" fill="none"/>
${extras[extra]}</svg>`;
}
