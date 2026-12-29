/* Pasaporte: construye las páginas a partir de js/datos.js y js/sellos.js,
   las monta en el libro (StPageFlip) y prepara la versión para imprimir. */
(function () {
  'use strict';
  const D = window.PASAPORTE, SE = window.SELLOS;
  const RATIO = 88 / 125;               // proporción de una página de pasaporte
  const ORO = '#E4B547';
  const MESES = { '01': 'ENE', '02': 'FEB', '03': 'MAR', '04': 'ABR', '05': 'MAY', '06': 'JUN', '07': 'JUL', '08': 'AGO', '09': 'SEP', '10': 'OCT', '11': 'NOV', '12': 'DIC' };
  const MESES_L = { '01': 'enero', '02': 'febrero', '03': 'marzo', '04': 'abril', '05': 'mayo', '06': 'junio', '07': 'julio', '08': 'agosto', '09': 'septiembre', '10': 'octubre', '11': 'noviembre', '12': 'diciembre' };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pad2 = n => String(n).padStart(2, '0');
  // pseudoaleatorio fijo (para que los sellos caigan siempre igual)
  const rnd = seed => { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };

  // ---------------- sello grande de ciudad ----------------
  const ANCHO = { I: .3, J: .48, ' ': .34, '·': .3, '.': .26, M: .86, W: .96, 'Ñ': .72 };
  function textoCircular(txt, radio, fs, arriba, col) {
    const ls = fs * 0.2;
    const ws = [...txt].map(ch => (ANCHO[ch] || .66) * fs + ls);
    const total = ws.reduce((a, b) => a + b, 0);
    let acc = 0, o = '';
    [...txt].forEach((ch, i) => {
      const mid = (acc + ws[i] / 2) / radio;
      acc += ws[i];
      const a = arriba ? -Math.PI / 2 - total / radio / 2 + mid : Math.PI / 2 + total / radio / 2 - mid;
      const x = radio * Math.cos(a), y = radio * Math.sin(a);
      const rot = a * 180 / Math.PI + (arriba ? 90 : -90);
      o += `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" transform="rotate(${rot.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})" text-anchor="middle" font-size="${fs}" fill="${col}">${esc(ch)}</text>`;
    });
    return o;
  }
  const estrella = (x, y, k, f) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? k * 0.45 : k; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(2) + ' ' + (y + rr * Math.sin(a)).toFixed(2); }
    return `<path d="${d}Z" fill="${f}"/>`;
  };
  // corona (para sellos con forma de escudo)
  const corona = t => `<svg class="sello-corona" viewBox="-42 -33 84 40" aria-hidden="true"><g>
      <path d="M-34 6 L-38 -16 L-24 -6 L-12 -22 L0 -10 L12 -22 L24 -6 L38 -16 L34 6 Z" fill="#FFFDF8" stroke="${t}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-30 0 H30" stroke="${t}" stroke-width="1.6"/>
      <circle cx="-38" cy="-18" r="3.2" fill="${t}"/><circle cx="-12" cy="-24" r="3.2" fill="${t}"/><circle cx="12" cy="-24" r="3.2" fill="${t}"/><circle cx="38" cy="-18" r="3.2" fill="${t}"/>
      <path d="M0 -14 V-30 M-5 -24 H5" stroke="${t}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="-16" cy="-3" r="2" fill="${t}"/><circle cx="0" cy="-3" r="2.4" fill="${t}"/><circle cx="16" cy="-3" r="2" fill="${t}"/>
    </g></svg>`;
  function sello(id, arriba, abajo, cls = '') {
    const S = SE.get(id), t = S.tema.tinta;
    let borde = '';
    const N = 64;
    for (let i = 0; i <= N * 6; i++) {
      const a = i / (N * 6) * Math.PI * 2, rr = 96 + 2.2 * Math.cos(a * N);
      borde += (i ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(2) + ' ' + (rr * Math.sin(a)).toFixed(2);
    }
    const aro = `<svg class="sello-aro" viewBox="-100 -100 200 200" aria-hidden="true">
      <path d="${borde}Z" fill="#FFFDF8"/>
      <circle r="90" fill="none" stroke="${t}" stroke-width="3"/>
      <circle r="85.5" fill="none" stroke="${t}" stroke-width="0.9"/>
      <g class="sello-letras">${textoCircular(arriba.toUpperCase(), 71, 15, true, t)}${textoCircular(abajo.toUpperCase(), 81.5, 10.5, false, t)}</g>
      ${estrella(-77, 0, 4.2, t)}${estrella(77, 0, 4.2, t)}
    </svg>`;
    return `<div class="sello ${cls}" style="--tinta:${t}">${aro}
      <div class="sello-arte"><svg viewBox="-62 -62 124 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.arte()}</svg></div>
      <svg class="sello-aro" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="62.5" fill="none" stroke="${t}" stroke-width="3"/></svg>
    </div>${S.tema.corona ? corona(t) : ''}`;
  }

  // ---------------- sellos de entrada (uno por visita) ----------------
  function entrada(ym, codigo, tinta, i, n) {
    const [y, m] = String(ym).split('-');
    const fecha = (MESES[m] || '¿?') + ' ' + (y || '');
    const forma = i % 3;
    let marco;
    if (forma === 0) marco = `<rect x="3" y="3" width="114" height="66" rx="5" fill="none" stroke="${tinta}" stroke-width="3"/><rect x="8" y="8" width="104" height="56" rx="3" fill="none" stroke="${tinta}" stroke-width="1"/>`;
    else if (forma === 1) marco = `<ellipse cx="60" cy="36" rx="57" ry="33" fill="none" stroke="${tinta}" stroke-width="3"/><ellipse cx="60" cy="36" rx="51" ry="27.5" fill="none" stroke="${tinta}" stroke-width="1"/>`;
    else marco = `<path d="M16 3 H104 L117 16 V56 L104 69 H16 L3 56 V16Z" fill="none" stroke="${tinta}" stroke-width="3"/><path d="M18 8 H102 L112 18 V54 L102 64 H18 L8 54 V18Z" fill="none" stroke="${tinta}" stroke-width="1"/>`;
    const avion = `<path transform="translate(${forma === 1 ? 33 : 26} 50) scale(.55)" d="M0 6 L8 6 L14 0 L17 0 L13 6 L20 6 L22 3 L24 3 L23 7 L24 11 L22 11 L20 8 L13 8 L17 14 L14 14 L8 8 L0 8Z" fill="${tinta}"/>`;
    const rot = ((rnd(i * 7 + n * 3 + codigo.length) - .5) * 22).toFixed(1);
    return `<div class="entrada" style="--rot:${rot}deg;--tinta:${tinta}" title="${esc(MESES_L[m] ? MESES_L[m] + ' ' + y : ym)}">
      <svg viewBox="0 0 120 72" aria-hidden="true">${marco}
        <text x="60" y="${forma === 1 ? 24 : 22}" text-anchor="middle" class="e-cab" fill="${tinta}">ENTRADA · ENTRY</text>
        <text x="60" y="44" text-anchor="middle" class="e-fecha" fill="${tinta}">${esc(fecha)}</text>
        ${avion}<text x="${forma === 1 ? 72 : 76}" y="59" text-anchor="middle" class="e-cod" fill="${tinta}">${esc(codigo)}</text>
      </svg></div>`;
  }

  // sellos pequeños de escala (tránsito) o de concierto
  function extra(x, tinta, i, papel) {
    const [y, m] = String(x.fecha || '').split('-');
    const fecha = (MESES[m] || '') + ' ' + (y || '');
    const rot = ((rnd(i * 13 + x.nombre.length) - .5) * 26).toFixed(1);
    if (x.tipo === 'concierto') {
      return `<div class="entrada extra" style="--rot:${rot}deg;--tinta:${tinta}" title="${esc(x.nombre)}"><svg viewBox="0 0 120 72" aria-hidden="true">
        <path d="M4 4 H116 V26 A10 10 0 0 0 116 46 V68 H4 V46 A10 10 0 0 0 4 26Z" fill="none" stroke="${tinta}" stroke-width="3"/>
        <path d="M90 8 V64" stroke="${tinta}" stroke-width="1.4" stroke-dasharray="3 3"/>
        <text x="52" y="22" text-anchor="middle" class="e-cab" fill="${tinta}">CONCIERTO</text>
        <text x="52" y="41" text-anchor="middle" class="e-nombre" style="font-size:10.5px"${x.nombre.length > 6 ? ` textLength="${Math.min(66, x.nombre.length * 7.4)}" lengthAdjust="spacingAndGlyphs"` : ''} fill="${tinta}">${esc(x.nombre.toUpperCase())}</text>
        <text x="52" y="58" text-anchor="middle" class="e-cod" fill="${tinta}">${esc(fecha)}</text>
        <path transform="translate(95.5 10.5) scale(.82)" d="M6 0 L18 -3 V14 A4 3 0 1 1 15 11.4 V2 L9 3.6 V17 A4 3 0 1 1 6 14.4Z" fill="${tinta}"/>
        ${estrella(103, 56, 4.6, tinta)}
      </svg></div>`;
    }
    if (x.tipo === 'tapa') {
      // mini sello de una tapa: pan abajo, tres champiñones y una gambita arriba
      const pa = papel || '#FFFFFF', k = tinta;
      const sombrero = (y, dx) => `<path d="M${-13 + dx} ${y + 3.2} Q${-13 + dx} ${y} ${-9 + dx} ${y} L${9 + dx} ${y} Q${13 + dx} ${y} ${13 + dx} ${y + 3.2} Q${13 + dx} ${y + 6.4} ${9 + dx} ${y + 6.4} L${-9 + dx} ${y + 6.4} Q${-13 + dx} ${y + 6.4} ${-13 + dx} ${y + 3.2}Z" fill="${k}"/>` +
        `<path d="M${-10 + dx} ${y + 2} Q${dx} ${y + 0.6} ${10 + dx} ${y + 2}" fill="none" stroke="${pa}" stroke-width=".9" stroke-linecap="round"/>` +
        [-7, -2.5, 2, 6.5].map((px, j) => `<circle cx="${px + dx + (j % 2) * .8}" cy="${y + 4.2 - (j % 2) * .9}" r=".75" fill="${pa}"/>`).join('');
      return `<div class="entrada extra redondo e-tapa" style="--rot:${rot}deg;--tinta:${tinta}" title="${esc(x.nombre)}"><svg viewBox="-40 -40 80 80" aria-hidden="true">
        <circle r="38" fill="none" stroke="${k}" stroke-width="2.6"/><circle r="26.5" fill="none" stroke="${k}" stroke-width="1" stroke-dasharray="2 2.2"/>
        <g class="sello-letras">${textoCircular(x.nombre.toUpperCase(), 30.2, 7.4, true, k)}${textoCircular(('Tapa · ' + fecha).toUpperCase(), 34.6, 5.6, false, k)}</g>
        ${estrella(-31.5, 0, 2.4, k)}${estrella(31.5, 0, 2.4, k)}
        <path d="M-9 10.5 Q0 8.6 9 10.5 L9.6 19 Q9.6 21.4 7.4 21.4 L-7.4 21.4 Q-9.6 21.4 -9.6 19Z" fill="none" stroke="${k}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-5.5 14 l1.4 .6 M-1 16.6 l1.2 -.5 M3.6 13.6 l1.2 .7 M5.4 18 l-1 .5 M-6 18.6 l1 .3 M.6 12.6 l.9 .5" stroke="${k}" stroke-width="1" stroke-linecap="round"/>
        ${sombrero(3.4, .6)}${sombrero(-3.2, -.8)}${sombrero(-9.8, .4)}
        <path d="M.4 -9.8 L.4 -15" stroke="${k}" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-7 -13 C-9 -19 -5 -24.5 1 -24.5 C6 -24.5 9 -21 8.6 -16.4 C8.4 -13.6 6.4 -12.4 4.2 -12.8 C3 -13 2.6 -14.2 2.8 -15.4 C3 -18 1.4 -19.6 -.6 -19.4 C-3 -19.2 -4 -17 -3.4 -13.6Z" fill="${k}"/>
        <path d="M-7.6 -13.4 L-9.8 -9.4 L-5.6 -10.8 L-1.6 -9.4 L-3 -13.4Z" fill="${k}"/>
        <path d="M-3.6 -15.4 L-7.8 -16.2 M-2.4 -18.4 L-5.8 -22 M0 -19.5 L.4 -24.2 M2.4 -18.8 L5 -23" stroke="${pa}" stroke-width=".8" stroke-linecap="round"/>
        <circle cx="6.2" cy="-16.8" r=".85" fill="${pa}"/>
        <path d="M8.4 -16.8 Q11 -18.4 13.2 -21.4 M8.2 -15.4 Q11.4 -15.4 13.8 -17.4 M3.4 -13.4 l-.2 1.8 M5.4 -12.6 l.2 1.6" fill="none" stroke="${k}" stroke-width=".6" stroke-linecap="round"/>
      </svg></div>`;
    }
    return `<div class="entrada extra redondo" style="--rot:${rot}deg;--tinta:${tinta}" title="${esc(x.nombre)}"><svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="37" fill="none" stroke="${tinta}" stroke-width="3"/><circle cx="40" cy="40" r="31" fill="none" stroke="${tinta}" stroke-width="1" stroke-dasharray="2 2.4"/>
      <text x="40" y="27" text-anchor="middle" class="e-cab" fill="${tinta}">TRÁNSITO</text>
      <text x="40" y="45" text-anchor="middle" class="e-nombre" fill="${tinta}">${esc(x.nombre.toUpperCase())}</text>
      <text x="40" y="59" text-anchor="middle" class="e-cod" fill="${tinta}">${esc(fecha)}</text>
    </svg></div>`;
  }

  // visado (pegatina) para las ciudades sin foto
  function visado(ci, n) {
    const S = SE.get(ci.id), t = S.tema.tinta;
    const fechas = (ci.visitas || []).map(v => { const [y, m] = v.split('-'); return (MESES_L[m] || '') + ' ' + y; });
    const cod = (ci.codigo || 'XXX');
    return `<div class="visado" style="--rot:${n % 2 ? 1.6 : -1.4}deg">
      <div class="v-cab"><span>VISADO · VISA</span><span>Nº ${pad2(n)}</span></div>
      <div class="v-cuerpo">
        <div class="v-mini"><svg viewBox="-62 -62 124 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.arte()}</svg></div>
        <dl>
          <dt>Destino</dt><dd>${esc(ci.nombre)}</dd>
          <dt>País</dt><dd>${esc(ci.pais)}</dd>
          <dt>Entradas</dt><dd>${fechas.length > 1 ? 'Múltiples' : '1'}</dd>
          <dt>Fecha</dt><dd>${esc(fechas.join(' · '))}</dd>
        </dl>
      </div>
    </div>`;
  }

  // ---------------- piezas comunes ----------------
  const cabecera = (izq, der) => `<header class="cab"><span>${izq}</span><span>${der}</span></header>`;
  const fondo = lado => `<div class="guilloche"></div>`;
  const paisaje = (id, lado) => {
    const S = SE.get(id);
    if (!S.paisaje) return '';
    return `<svg class="paisaje" viewBox="${lado === 'izq' ? '0' : '100'} -6 100 46" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${S.paisaje()}</svg>`;
  };
  // los colores de cada ciudad van en una hoja de estilos (la librería reescribe el style de las páginas)
  const temas = new Set();
  const estiloTema = id => { temas.add(id); return ''; };
  const claseTema = id => 't-' + id.replace(/[^a-z0-9-]/gi, '');
  const mariposaSVG = (col, cuerpo) => `<svg viewBox="-50 -50 100 100" aria-hidden="true">${SE.mariposa(0, 0, 90, col, 0, cuerpo)}</svg>`;

  // ---------------- páginas ----------------
  const paginas = [];   // {html, etiqueta}
  const add = (html, etiqueta) => {
    const i = paginas.length;
    if (!/class="page tapa/.test(html)) html = html.replace('class="page ', `class="page ${i % 2 ? 'lado-izq' : 'lado-der'} `);
    paginas.push({ html, etiqueta });
  };

  // 0 · portada
  let puntos = '';
  for (let k = 0; k < 32; k++) { const a = k * 2 * Math.PI / 32; puntos += `<circle cx="${(53 * Math.cos(a)).toFixed(2)}" cy="${(53 * Math.sin(a)).toFixed(2)}" r="1.8"/>`; }
  const bordeTapa = `<svg class="tapa-borde" viewBox="0 0 100 142" preserveAspectRatio="none" aria-hidden="true">
      <rect x="4.2" y="4.2" width="91.6" height="133.6" rx="2.6" fill="none" stroke="${ORO}" stroke-width=".22" opacity=".55"/>
      <rect x="6" y="6" width="88" height="130" rx="1.8" fill="none" stroke="${ORO}" stroke-width=".62" stroke-linecap="round" stroke-dasharray="5.2 1.8 .1 1.8" opacity=".9"/>
    </svg>`;
  add(`<div class="page tapa" data-density="hard"><div class="cuero"></div><div class="brillo"></div>${bordeTapa}<div class="tapa-in">
      <div class="tapa-titulares oro">${esc(D.titulares.toUpperCase())}</div>
      <svg class="tapa-emblema" viewBox="-60 -60 120 120" aria-hidden="true"><g fill="${ORO}">${puntos}</g><circle r="46" fill="none" stroke="${ORO}" stroke-width="1.6"/>${SE.mariposa(0, 0, 84, ORO, 0, '#3A0E17')}</svg>
      <div class="tapa-titulo oro">PASAPORTE</div>
      <div class="tapa-sub oro">Nuestros viajes</div>
      <svg class="tapa-chip" viewBox="0 0 40 26" aria-hidden="true"><rect x="1" y="1" width="38" height="24" rx="3" fill="none" stroke="${ORO}" stroke-width="1.6"/><circle cx="20" cy="13" r="5.5" fill="none" stroke="${ORO}" stroke-width="1.6"/><path d="M1 13 H14.5 M25.5 13 H39" stroke="${ORO}" stroke-width="1.6"/></svg>
    </div></div>`, 'Portada');

  // 1 · interior de la portada
  add(`<div class="page interior" data-density="hard"><div class="guilloche"></div><div class="roseta"></div>
      <div class="interior-in">
        <div class="marca-agua">${mariposaSVG('rgba(110,30,46,.10)', 'rgba(110,30,46,.12)')}</div>
        <p class="ruego-cab">Este pasaporte</p>
        <p class="ruego">reúne las ciudades que Marina y Dani han visitado juntos.</p>
        <p class="ruego-firma">Expedido el 8 de diciembre de 2025</p>
      </div></div>`, 'Portada');

  // 2 · página de datos
  add(`<div class="page datos"><div class="guilloche"></div><div class="roseta"></div>
      ${cabecera('PASAPORTE · PASSPORT', 'P · ESP')}
      <div class="datos-cuerpo">
        <div class="datos-foto"><img src="${esc(D.fotoTitulares)}" alt="Marina y Dani"></div>
        <dl class="campos">
          <dt>Titulares / Holders</dt><dd>${esc(D.titulares)}</dd>
          <dt>Nacionalidad / Nationality</dt><dd>Española</dd>
          <dt>Fecha de expedición / Date of issue</dt><dd>${esc(D.expedicion.fecha)}</dd>
          <dt>Lugar de expedición / Place of issue</dt><dd>${esc(D.expedicion.lugar)}</dd>
          <dt>Fecha de caducidad / Expiry</dt><dd>Nunca</dd>
        </dl>
      </div>
      <div class="datos-firma"><span class="firma">Marina &amp; Dani</span><small>Firma de los titulares</small></div>
      <div class="holograma">${mariposaSVG('#000', '#000')}</div>
      <div class="fantasma"><img src="${esc(D.fotoTitulares)}" alt=""></div>
      <div class="datos-num">Nº 081225</div>
    </div>`, 'Datos');

  // ciudades: doble página cada una (izquierda impar, derecha par)
  let num = 3;
  D.ciudades.forEach(ci => {
    const S = SE.get(ci.id), t = S.tema.tinta;
    const visitas = ci.visitas || [];
    const nV = visitas.length;
    add(`<div class="page ciudad izq ${claseTema(ci.id)}">${estiloTema(ci.id)}${fondo()}${paisaje(ci.id, 'izq')}
        ${cabecera('VISADOS · VISAS', pad2(num))}
        <div class="ciudad-sello">${sello(ci.id, ci.nombre, (ci.region ? ci.region + ' · ' : '') + ci.pais, 'gastado')}</div>
        <h2 class="ciudad-nombre">${esc(ci.nombre)}</h2>
        <div class="ciudad-region">${esc(((ci.region ? ci.region + ' · ' : '') + ci.pais).toUpperCase())}</div>
        <div class="entradas n${Math.min(nV + (ci.extras || []).length, 4)}">${visitas.map((v, i) => entrada(v, ci.codigo || ci.nombre.slice(0, 3).toUpperCase(), t, i, num)).join('')}${(ci.extras || []).map((x, i) => extra(x, t, i + num, SE.get(ci.id).tema.papel)).join('')}</div>
      </div>`, ci.nombre);
    num++;
    const fotos = ci.fotos || [];
    const fotosHTML = fotos.length
      ? `<div class="fotos f${Math.min(fotos.length, 3)}${ci.fotoApaisada ? ' h1' : ''}">${fotos.slice(0, 3).map((f, i) => `<figure class="foto foto${i + 1}"><img src="${esc(f)}" alt="${esc(ci.nombre)}" loading="lazy"><i class="esq a"></i><i class="esq b"></i><i class="esq c"></i><i class="esq d"></i></figure>`).join('')}</div>`
      : visado(ci, num);
    add(`<div class="page ciudad der ${fotos.length ? 'con-fotos' : 'sin-fotos'} ${ci.frase ? 'con-frase' : ''} ${claseTema(ci.id)}">${fondo()}${paisaje(ci.id, 'der')}
        ${cabecera(pad2(num), nV === 1 ? '1 VISITA' : nV + ' VISITAS')}
        ${fotosHTML}
        ${ci.frase ? `<p class="frase">${esc(ci.frase)}</p>` : ''}
      </div>`, ci.nombre);
    num++;
  });

  // próximos destinos
  add(`<div class="page proximos izq">${fondo()}
      ${cabecera('PRÓXIMOS DESTINOS', pad2(num))}
      <div class="prox-lista n${Math.min((D.proximos || []).length, 3)}">${(D.proximos || []).map((pr, i) => `<div class="prox"><div class="prox-sello">${sello(pr.id, pr.nombre, pr.pais, 'pendiente')}<span class="prox-sello-txt" style="--rot:${i % 2 ? 10 : -12}deg">pendiente</span></div><div class="prox-nombre">${esc(pr.nombre)}</div>${pr.previsto ? `<div class="prox-previsto">Previsto: ${esc(pr.previsto)}</div>` : ''}</div>`).join('')}</div>
    </div>`, 'Próximos destinos');
  num++;
  add(`<div class="page proximos der">${fondo()}
      ${cabecera(pad2(num), 'VISADOS · VISAS')}
      <div class="huecos">${[0, 1, 2, 3].map(i => `<div class="hueco" style="--rot:${(i % 2 ? 6 : -5)}deg"></div>`).join('')}</div>
      <p class="huecos-txt">Espacio reservado para los sellos que nos faltan</p>
    </div>`, 'Próximos destinos');
  num++;

  // registro de todos los sellos
  add(`<div class="page registro">${fondo()}
      ${cabecera('REGISTRO DE ENTRADAS', pad2(num))}
      <ol class="lista-sellos">${D.ciudades.map(ci => `<li class="${claseTema(ci.id)}"><i></i><b>${esc(ci.nombre)}</b><span>${(ci.visitas || []).map(v => { const [y, m] = v.split('-'); return (MESES_L[m] || '') + ' ' + y; }).join(' · ')}</span></li>`).join('')}</ol>
      <div class="registro-mariposa">${mariposaSVG(ORO, '#3A0E17')}</div>
    </div>`, 'Registro de entradas');
  num++;

  // interior de la contraportada y contraportada
  add(`<div class="page interior" data-density="hard"><div class="guilloche"></div><div class="roseta"></div>
      <div class="interior-in"><div class="marca-agua">${mariposaSVG('rgba(110,30,46,.10)', 'rgba(110,30,46,.12)')}</div>
      <p class="ruego-firma">Entregado el 21 de diciembre de 2026</p></div></div>`, 'Contraportada');
  add(`<div class="page tapa contra" data-density="hard"><div class="cuero"></div><div class="brillo"></div>${bordeTapa}<div class="tapa-in">
      <div class="contra-mariposa">${mariposaSVG(ORO, '#3A0E17')}</div>
      </div></div>`, 'Contraportada');

  const css = [...temas].map(id => { const t = SE.get(id).tema; return `.${claseTema(id)}{--tinta:${t.tinta};--papel:${t.papel};--acento:${t.acento};--fondo:${t.fondo}}`; }).join('\n');
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  // ---------------- libro ----------------
  const stage = document.getElementById('stage');
  const etiqueta = document.getElementById('etiqueta');
  let flip = null, modo = null, anchoPag = 0, altoPag = 0, actual = 0;

  // cantos del libro: tapas y hojas que asoman por los lados y por abajo
  // capas de hojas que asoman por cada lado para la página idx (con el pasaporte cerrado no se ve ninguna)
  function ladosPara(idx) {
    const n = paginas.length, maxCapas = 8;
    if (idx === 0 || idx >= n - 1) return {};
    const f = Math.min(1, Math.max(0, idx / (n - 1)));
    if (!modo) return { der: 1 + (1 - f) * (maxCapas - 1) };
    return { izq: 1 + f * (maxCapas - 1), der: 1 + (1 - f) * (maxCapas - 1) };
  }
  // idxIzq / idxDer: a qué página corresponde lo que se dibuja en cada lado
  // (al pasar hoja, el lado que se levanta ya muestra el destino y el lado donde cae, lo de antes)
  function cantos(idxIzq, idxDer) {
    const lomo = document.getElementById('lomo');
    if (!lomo || !flip) return;
    const i = flip.getCurrentPageIndex();
    if (idxIzq === undefined) idxIzq = i;
    if (idxDer === undefined) idxDer = idxIzq;
    const u = anchoPag / 100, pw = anchoPag, ph = altoPag;
    const paso = Math.max(1.2, 0.32 * u), b = 1.0 * u, r = 2.6 * u;
    const mitades = [];
    const izq = ladosPara(idxIzq).izq, der = ladosPara(idxDer).der;
    if (izq) mitades.push(['izq', 0, izq]);
    if (der) mitades.push(['der', modo ? pw : 0, der]);
    let h = '';
    mitades.forEach(([lado, x0, capas]) => {
      const k = Math.round(capas), esIzq = lado === 'izq', sx = esIzq ? -1 : 1;
      const t = k * paso, abajo = k * paso * 0.7;
      const rad = esIzq ? `${r}px 0 0 ${r}px` : `0 ${r}px ${r}px 0`;
      // tapa (cartón forrado), un poco más grande que el bloque de hojas
      h += `<div class="l-tapa" style="left:${(esIzq ? x0 - t - b : x0).toFixed(1)}px;top:${(-b * 0.5).toFixed(1)}px;width:${(pw + t + b).toFixed(1)}px;height:${(ph + abajo + b * 1.5).toFixed(1)}px;border-radius:${rad}"></div>`;
      // hojas apiladas: cada una asoma un poco por el canto y por abajo, con las esquinas redondeadas
      for (let c = k; c >= 1; c--) {
        const dx = sx * c * paso, dy = c * paso * 0.7;
        const tono = c % 2 ? '#F6EEDD' : '#EFE5D0';
        h += `<div class="l-hoja" style="left:${(x0 + dx).toFixed(1)}px;top:${dy.toFixed(1)}px;width:${pw}px;height:${ph}px;border-radius:${rad};background:${tono}"></div>`;
      }
    });
    lomo.innerHTML = h;
  }
  // página a la que se va al pasar hoja hacia delante (+1) o hacia atrás (-1)
  function destinoDe(dir) {
    const n = paginas.length, i = flip.getCurrentPageIndex();
    if (!modo) return Math.max(0, Math.min(n - 1, i + dir));
    if (dir > 0) return i === 0 ? 1 : Math.min(n - 1, i + 2);
    return i <= 1 ? 0 : (i >= n - 1 ? n - 3 : i - 2);
  }
  let previsto = null;
  function alEmpezarAPasar() {
    if (previsto === null || !flip) return;
    const i = flip.getCurrentPageIndex();
    if (previsto === i) return;
    if (previsto > i) cantos(i, previsto); // hacia delante: se levanta la hoja derecha
    else cantos(previsto, i); // hacia atrás: se levanta la hoja izquierda
  }

  function medidas() {
    const W = window.innerWidth, H = window.innerHeight;
    const flota = getComputedStyle(document.getElementById('barra')).position === 'absolute';
    const barra = flota ? 0 : (document.getElementById('barra').offsetHeight || 56);
    const top = flota ? 0 : (document.getElementById('arriba').offsetHeight || 44);
    const aw = W - 16, ah = H - barra - top - 18;
    const horizontal = W > H * 1.05 && W >= 560;
    let ph = horizontal ? Math.min(ah, (aw / 2) / RATIO) : Math.min(ah, aw / RATIO);
    ph = Math.floor(ph);
    return { horizontal, ph, pw: Math.floor(ph * RATIO) };
  }

  function montar(pagina) {
    const m = medidas();
    if (flip) { try { flip.destroy(); } catch (err) { /* nada */ } flip = null; }
    stage.innerHTML = '';
    const libro = document.createElement('div');
    libro.id = 'libro';
    libro.style.width = (m.horizontal ? m.pw * 2 : m.pw) + 'px';
    libro.style.height = m.ph + 'px';
    libro.innerHTML = '<div id="lomo"></div>';
    const book = document.createElement('div');
    book.id = 'book';
    book.style.width = libro.style.width;
    book.style.height = libro.style.height;
    libro.appendChild(book);
    stage.appendChild(libro);
    stage.style.setProperty('--u', (m.pw / 100) + 'px');
    stage.classList.toggle('vertical', !m.horizontal);
    stage.classList.toggle('horizontal', m.horizontal);
    book.innerHTML = paginas.map(p => p.html).join('');
    flip = new St.PageFlip(book, {
      width: m.pw, height: m.ph, size: 'fixed', autoSize: false,
      showCover: true, usePortrait: !m.horizontal, drawShadow: true, maxShadowOpacity: 0.55,
      flippingTime: 900, mobileScrollSupport: false, swipeDistance: 20, startPage: pagina || 0,
      showPageCorners: true, disableFlipByClick: false
    });
    flip.loadFromHTML(book.querySelectorAll('.page'));
    window.__flip = flip;
    flip.on('flip', ev => { actual = ev.data; actualizar(); });
    flip.on('changeState', ev => {
      if (ev.data === 'flipping' || ev.data === 'user_fold') { document.body.classList.add('abierto'); alEmpezarAPasar(); }
      if (ev.data === 'read') { previsto = null; cantos(); }
    });
    // al tocar o arrastrar: la mitad izquierda va hacia atrás y la derecha hacia delante
    book.addEventListener('pointerdown', ev => {
      const rc = book.getBoundingClientRect();
      previsto = destinoDe(ev.clientX < rc.left + rc.width / 2 ? -1 : 1);
    }, true);
    modo = m.horizontal; anchoPag = m.pw; altoPag = m.ph;
    actual = flip.getCurrentPageIndex();
    actualizar();
  }

  function actualizar() {
    cantos();
    const i = flip ? flip.getCurrentPageIndex() : 0;
    const p = paginas[i] || paginas[0];
    let txt = p.etiqueta;
    if (i === 0) txt = 'Toca la portada para abrirlo';
    if (modo && i > 0 && paginas[i + 1] && paginas[i + 1].etiqueta !== p.etiqueta && i < paginas.length - 1) txt = p.etiqueta + ' · ' + paginas[i + 1].etiqueta;
    etiqueta.textContent = txt;
    document.getElementById('ant').disabled = i <= 0;
    document.getElementById('sig').disabled = i >= paginas.length - 1;
    if (i > 0) document.body.classList.add('abierto');
    document.querySelectorAll('#indice li button').forEach(b => b.classList.toggle('activo', +b.dataset.p === i || (modo && +b.dataset.p === i + 1)));
  }

  document.getElementById('ant').addEventListener('click', () => { if (!flip) return; previsto = destinoDe(-1); flip.flipPrev('bottom'); });
  document.getElementById('sig').addEventListener('click', () => { if (!flip) return; previsto = destinoDe(1); flip.flipNext('bottom'); });
  document.addEventListener('keydown', ev => {
    if (!flip) return;
    if (ev.key === 'ArrowRight') { previsto = destinoDe(1); flip.flipNext('bottom'); }
    if (ev.key === 'ArrowLeft') { previsto = destinoDe(-1); flip.flipPrev('bottom'); }
    if (ev.key === 'Escape') cerrarMenu();
  });

  // índice
  const menu = document.getElementById('menu');
  const lista = document.getElementById('indice');
  const vistos = new Set();
  paginas.forEach((p, i) => {
    if (vistos.has(p.etiqueta)) return;
    vistos.add(p.etiqueta);
    const ci = D.ciudades.find(c => c.nombre === p.etiqueta);
    const col = ci ? SE.get(ci.id).tema.tinta : 'transparent';
    lista.insertAdjacentHTML('beforeend', `<li><button data-p="${i}"><i style="background:${col}"></i>${esc(p.etiqueta)}</button></li>`);
  });
  lista.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || !flip) return;
    cerrarMenu();
    const destino = +b.dataset.p;
    setTimeout(() => { if (Math.abs(destino - flip.getCurrentPageIndex()) <= 2) { previsto = destino; flip.flip(destino, 'bottom'); } else { flip.turnToPage(destino); actualizar(); } }, 260);
  });
  const abrirMenu = () => { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('visible')); };
  function cerrarMenu() { menu.classList.remove('visible'); setTimeout(() => { menu.hidden = true; }, 250); }
  document.getElementById('btn-menu').addEventListener('click', abrirMenu);
  document.getElementById('cerrar').addEventListener('click', cerrarMenu);
  menu.addEventListener('click', ev => { if (ev.target === menu) cerrarMenu(); });
  document.getElementById('pdf').addEventListener('click', () => { cerrarMenu(); setTimeout(() => window.print(), 300); });

  // versión para imprimir: una doble página por hoja A4 apaisada
  const imp = document.getElementById('imprimir');
  const hojas = [[0]];
  for (let i = 1; i < paginas.length - 1; i += 2) hojas.push([i, i + 1]);
  hojas.push([paginas.length - 1]);
  imp.innerHTML = hojas.map(h => `<section class="hoja ${h.length === 1 ? 'sola' : ''}">${h.map(i => paginas[i] ? paginas[i].html : '<div class="page"></div>').join('')}</section>`).join('');
  imp.querySelectorAll('img[loading]').forEach(img => img.removeAttribute('loading'));

  // montaje y cambios de tamaño (girar el móvil)
  let tRes = null;
  window.addEventListener('resize', () => {
    clearTimeout(tRes);
    tRes = setTimeout(() => {
      const m = medidas();
      if (m.horizontal !== modo || Math.abs(m.pw - anchoPag) > anchoPag * 0.06) montar(flip ? flip.getCurrentPageIndex() : 0);
    }, 300);
  });
  const empezar = () => montar(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(empezar); else window.addEventListener('load', empezar);
})();
