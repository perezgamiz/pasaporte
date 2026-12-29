/*
  SELLOS Y PAISAJES DE CADA CIUDAD
  --------------------------------
  Cada ciudad tiene:
   - tema: colores de su doble página (tinta = color del sello, papel = fondo).
   - arte(): el dibujo del sello, en un círculo de radio 62 (viewBox -62 -62 124 124).
   - paisaje(): siluetas del fondo de la doble página (viewBox 0 0 200 40;
     de 0 a 100 es la página izquierda y de 100 a 200 la derecha).
  Sin ids en los SVG (las páginas se clonan al pasar hoja).
*/
(function () {
  'use strict';

  // ---------- ayudas de dibujo ----------
  const r = (x, y, w, h, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
  const c = (x, y, rad, f, ex = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${ex}/>`;
  const e = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
  const p = (d, f, ex = '') => `<path d="${d}" fill="${f}" ${ex}/>`;
  const s = (d, col, w, ex = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;

  function starPath(x, y, k, f) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? k * 0.45 : k; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(2) + ' ' + (y + rr * Math.sin(a)).toFixed(2); }
    return `<path d="${d}Z" fill="${f}"/>`;
  }
  // olas: línea ondulada de x0 a x1 a la altura y
  function ola(x0, x1, y, amp, len) {
    let d = `M${x0} ${y}`;
    for (let x = x0; x < x1; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
    return d;
  }
  // almenas sobre un rectángulo
  function almenas(x, y, w, f, step = 4, mw = 2.4, mh = 3) {
    let o = '';
    for (let xx = x; xx <= x + w - mw + 0.01; xx += step) o += r(xx, y - mh, mw, mh, f);
    return o;
  }
  // mariposa (la de la portada), centrada en x,y, ancho aprox. "t"
  function mariposa(x, y, t, col, rot = 0, cuerpo = '#3A0E17') {
    const k = t / 84;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">
      <path d="M0 -6 C-10 -34 -42 -40 -42 -18 C-42 -4 -24 4 -4 2 Z" fill="${col}"/>
      <path d="M0 -6 C10 -34 42 -40 42 -18 C42 -4 24 4 4 2 Z" fill="${col}"/>
      <path d="M-3 3 C-20 6 -34 18 -26 30 C-18 38 -6 24 -2 10 Z" fill="${col}"/>
      <path d="M3 3 C20 6 34 18 26 30 C18 38 6 24 2 10 Z" fill="${col}"/>
      <ellipse cx="0" cy="2" rx="2.8" ry="20" fill="${cuerpo}"/></g>`;
  }
  // pino piñonero
  const pino = (x, y, w, h, f, tronco) =>
    p(`M${x - 1} ${y} L${x + 1} ${y} L${x + 0.6} ${y - h} L${x - 0.6} ${y - h}Z`, tronco) +
    e(x, y - h, w / 2, w / 5.5, f) + e(x - w / 5, y - h + w / 9, w / 3, w / 7, f);
  // ciprés
  const cipres = (x, y, h, f) => p(`M${x} ${y - h} Q${x + h / 6} ${y - h / 2.2} ${x + h / 9} ${y} L${x - h / 9} ${y} Q${x - h / 6} ${y - h / 2.2} ${x} ${y - h}Z`, f);
  // palmera
  function palmera(x, y, h, f, lean = 6) {
    const tx = x - lean, ty = y - h;
    let o = s(`M${x} ${y} Q${x - lean * 0.2} ${y - h * 0.6} ${tx} ${ty}`, f, Math.max(1, h / 14));
    const L = h * 0.42;
    [[-1, 0.15], [-0.75, -0.45], [0.75, -0.45], [1, 0.15], [-0.25, -0.8], [0.3, -0.75]].forEach(([dx, dy]) => {
      const ex = tx + dx * L, ey = ty + dy * L * 0.6;
      const mx = tx + dx * L * 0.5, my = ty + dy * L * 0.6 - L * 0.28;
      o += p(`M${tx} ${ty} Q${mx} ${my} ${ex} ${ey} Q${mx} ${my + L * 0.16} ${tx} ${ty}Z`, f);
    });
    return o;
  }
  // casita blanca con tejado
  const casa = (x, y, w, h, pared, tejado, ventana) =>
    r(x, y, w, h, pared) + r(x - 0.4, y - 1.6, w + 0.8, 2, tejado) +
    r(x + w * 0.22, y + h * 0.3, w * 0.18, h * 0.22, ventana) + r(x + w * 0.6, y + h * 0.3, w * 0.18, h * 0.22, ventana);

  // ---------- CIUDADES ----------
  const S = {};

  S.cadaques = {
    tema: { tinta: '#244C86', papel: '#F1F6FA', acento: '#D2693F', fondo: '#C9DDEB' },
    arte() {
      const sky = '#D6EAF4', roof = '#D2693F', win = '#244C86', wh = '#FFFFFF';
      let o = r(-62, -62, 124, 124, sky);
      o += c(30, -30, 11, '#F2B94B');
      o += p('M-62 2 L-46 -14 L-32 -8 L-14 -27 L6 -15 L24 -23 L44 -9 L62 -16 L62 30 L-62 30Z', '#93A57E');
      // iglesia de Santa Maria
      o += r(-9, -18, 20, 22, wh) + p('M-10 -18 L1 -26 L12 -18Z', wh);
      o += r(-19, -32, 10, 36, wh) + p('M-20 -32 L-14 -40 L-8 -32Z', roof) + r(-16.5, -28, 5, 6, win, 'rx="2.5"');
      o += r(-3, -10, 6, 9, win, 'rx="3"');
      // casas
      [[-32, -8, 12, 12], [15, -9, 12, 13], [28, -1, 14, 11], [-44, 0, 12, 10]].forEach(a => o += casa(...a, wh, roof, win));
      [[-56, 8, 14, 14], [-40, 6, 13, 16], [-25, 4, 13, 18], [-10, 3, 15, 19], [7, 4, 13, 18], [22, 6, 14, 16], [38, 8, 16, 14]].forEach(a => o += casa(...a, wh, roof, win));
      // mar
      o += r(-62, 20, 124, 42, '#1F5C99');
      o += s(ola(-62, 62, 27, 2, 12), '#7FB2DD', 1.3) + s(ola(-56, 62, 50, 2, 12), '#7FB2DD', 1.3);
      // barca (llaüt)
      o += p('M-30 35 L14 35 Q10 44 -2 45 L-20 45 Q-27 42 -30 35Z', wh);
      o += p('M-29.4 37.6 L13 37.6 L12 39.6 L-28.4 39.6Z', roof);
      o += s('M-10 35 L-10 17', '#3B3127', 1.2) + p('M-10 18 L-10 33 L6 33Z', '#F4EBDD');
      o += mariposa(6, -42, 14, '#E4B547', -14);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 24 Q20 16 40 20 Q60 12 80 18 Q100 10 120 17 Q150 12 170 19 Q190 15 200 18 L200 40 L0 40Z', 'currentColor', 'opacity=".45"');
      // pueblo blanco con iglesia
      [[52, 20, 8, 9], [61, 18, 7, 11], [69, 16, 9, 13], [79, 19, 7, 10], [86, 21, 8, 8], [44, 23, 7, 7]].forEach(([x, y, w, h]) => o += r(x, y, w, h, 'currentColor'));
      o += r(70, 6, 5, 11, 'currentColor') + p('M69.5 6 L72.5 2 L75.5 6Z', 'currentColor') + r(75, 10, 8, 7, 'currentColor') + p('M74.5 10 L79 7 L83.5 10Z', 'currentColor');
      // huevos de Dalí en Portlligat (pág. derecha)
      o += r(140, 22, 16, 8, 'currentColor') + e(144, 19, 2.2, 3, 'currentColor') + e(151, 19, 2.2, 3, 'currentColor');
      o += p('M168 30 Q170 20 176 22 Q172 18 178 15 Q182 20 180 24 Q186 22 186 30Z', 'currentColor'); // olivo
      // mar y barcas
      o += r(0, 30, 200, 10, 'currentColor', 'opacity=".6"');
      o += p('M20 31 L34 31 Q32 35 28 35 L23 35 Q21 34 20 31Z', 'currentColor') + s('M26 31 L26 24', 'currentColor', 0.5);
      o += p('M112 32 L124 32 Q122 35.5 118 35.5 L114 35.5 Q112.5 34.5 112 32Z', 'currentColor');
      return o;
    }
  };

  S.tamarit = {
    tema: { tinta: '#3F6B3A', papel: '#F7F3E8', acento: '#C9874B', fondo: '#E7DDC2' },
    // dibujo fiel a la foto del castillo de Tamarit desde la playa
    arte() {
      const st = '#D8B98C', ss = '#C29C6B', te = '#B8613A', ve = '#5A4632', pi = '#3F5E3A', pi2 = '#4E7046';
      let o = r(-62, -62, 124, 124, '#C8DCEC');
      // nube lenticular
      o += p('M-62 -40 Q-30 -50 8 -44 Q-24 -40 -62 -34Z', '#E6EEF6') + p('M-20 -54 Q10 -60 46 -52 Q14 -50 -20 -54Z', '#DCE7F1');
      // pinar del cerro
      o += p('M-62 -6 Q-52 -20 -40 -22 Q-28 -34 -10 -36 Q8 -44 26 -38 Q44 -36 62 -32 L62 24 L-62 24Z', pi);
      [[-52, -16, 6], [-40, -22, 7], [-26, -31, 7], [-10, -35, 7], [6, -40, 8], [22, -38, 7], [36, -36, 7], [50, -34, 7], [60, -31, 6]].forEach(([x, y, k]) => o += e(x, y, k, k * 0.62, pi2));
      // casa de la derecha
      o += r(32, -21, 15, 13, '#EDE3D2') + p('M31 -21 L39.5 -25 L48 -21Z', te) + r(35, -17, 2, 2.6, ve) + r(41, -17, 2, 2.6, ve) + r(38, -12.6, 2.4, 4.6, ve);
      // edificio bajo y campanario de la iglesia
      o += r(-5, -27, 23, 16, '#E2CDB0') + r(-5, -27, 23, 2, '#CDB596');
      o += r(-2.4, -33.6, 13.2, 14, st) + r(8, -33.6, 2.8, 14, ss);
      o += r(0.2, -31.5, 3, 4.4, ve, 'rx="1.5"') + r(5.2, -31.5, 3, 4.4, ve, 'rx="1.5"') + r(-3, -34.6, 14.4, 1.4, ss);
      // nave y espadaña pequeña
      o += p('M-21 -24.6 L-2.4 -24.6 L-2.4 -20 L-21 -20Z', ss) + p('M-22 -24.6 L-12 -28.4 L-2 -24.6Z', te);
      o += p('M-12.4 -27.4 L-12.4 -31 L-10 -33.4 L-7.6 -31 L-7.6 -27.4Z', st) + r(-10.8, -31, 1.6, 2.2, ve, 'rx=".8"');
      // torre con tejado a cuatro aguas y ventanitas
      o += r(-28.8, -37.6, 12, 12.6, st) + r(-19.6, -37.6, 2.8, 12.6, ss);
      o += p('M-30 -37.4 L-22.8 -42.4 L-15.6 -37.4Z', te) + s('M-22.8 -42.4 L-22.8 -45.6', '#5A4632', .5);
      [-27, -24.4, -21.8].forEach(x => o += r(x, -34.6, 1.4, 2.4, ve, 'rx=".7"'));
      // bloque principal
      o += r(-34.2, -25.8, 24.6, 28.2, st) + r(-15, -25.8, 5.4, 28.2, ss) + p('M-35 -25.8 L-22 -28.4 L-9 -25.8Z', te);
      o += r(-28.6, -20, 2, 3.4, ve) + r(-28.8, -4.4, 2, 3, ve) + c(-21, -19, 0.7, ve) + c(-17.6, -19, 0.7, ve);
      o += s('M-29 -14 Q-26 -8 -27 -2 M-27 -10 Q-23 -8 -22 -2', '#7C8A5A', .6, 'opacity=".7"');
      // murallas
      o += r(-9.6, -10.6, 72, 12, '#CDB084') + r(-9.6, -10.6, 72, 1.4, '#BFA275');
      o += r(-52, -1.8, 29, 16, '#CDB084') + r(-52, -1.8, 29, 1.4, '#BFA275') + r(-62, 4, 14, 14, '#C6A97C');
      o += e(6, -8, 6, 2.4, '#6B7F4A') + e(24, -7, 5, 2.2, '#6B7F4A') + e(50, -6, 6, 2.6, '#6B7F4A');
      // acantilado de roca dorada
      o += p('M-62 18 L-52 12 L-40 13 L-30 8 L-16 4 L0 6 L14 2 L30 4 L46 2 L62 4 L62 26 L40 27 L20 25 L0 26 L-20 27 L-40 26 L-62 28Z', '#D9A75A');
      o += p('M-30 8 L-22 16 L-26 24 L-16 26 L-10 14 L0 6 L-16 4Z', '#C8924A') + p('M14 2 L20 12 L16 24 L30 24 L28 10 L30 4Z', '#C8924A') + p('M46 2 L52 14 L48 24 L62 24 L62 4Z', '#B9883F');
      [[-44, 14, 4], [-6, 12, 3.4], [8, 10, 3], [36, 10, 3.6], [56, 12, 3]].forEach(([x, y, k]) => o += e(x, y, k, k * .6, '#6B7F4A'));
      // mar a la izquierda y playa en primer plano
      o += p('M-62 26 L-6 26 Q-2 34 -16 40 L-62 46Z', '#3E8FB0');
      o += s('M-62 30 Q-40 27 -14 29', '#E8F4F8', 1.4) + s('M-60 36 Q-42 33 -22 35', '#BFE0EC', 1) + s('M-62 42 Q-48 39 -30 40', '#BFE0EC', .9);
      o += p('M-62 46 Q-16 40 -6 26 L62 26 L62 62 L-62 62Z', '#EAD7AE') + p('M-62 54 Q0 46 62 50 L62 62 L-62 62Z', '#E2CB9C');
      // dos figuritas paseando por la playa
      o += c(17, 35.4, 1.1, '#3B3127') + r(16.1, 36.4, 1.8, 4.4, '#3B3127', 'rx=".8"') + c(21, 35.2, 1.1, '#3B3127') + r(20.1, 36.2, 1.8, 4.6, '#3B3127', 'rx=".8"') + s('M17.9 38 L20.1 38', '#3B3127', .6);
      o += mariposa(28, -40, 10, '#E4B547', 12);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 18 Q14 10 30 12 Q46 4 64 8 Q80 4 100 10 L100 31 L0 31Z', 'currentColor', 'opacity=".45"');
      // castillo: torre con tejado, bloque, espadaña y murallas
      o += r(36, 10, 12, 12, 'currentColor') + r(37, 6, 4.4, 4, 'currentColor') + p('M36.6 6 L39.2 3.6 L41.8 6Z', 'currentColor');
      o += r(49, 8, 5, 6, 'currentColor') + r(30, 20, 40, 5, 'currentColor') + r(54, 13, 8, 7, 'currentColor');
      o += p('M24 31 L30 24 L70 24 L78 31Z', 'currentColor', 'opacity=".8"');
      o += pino(10, 28, 14, 8, 'currentColor', 'currentColor') + pino(88, 26, 12, 7, 'currentColor', 'currentColor');
      // playa con sombrillas y tiendas de camping (der.)
      o += s('M124 31 L124 23', 'currentColor', 0.6) + p('M118 24 Q124 19 130 24Z', 'currentColor');
      o += p('M140 31 L147 23 L154 31Z', 'currentColor') + p('M158 31 L163 25 L168 31Z', 'currentColor');
      o += pino(186, 30, 14, 8, 'currentColor', 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".55"');
      return o;
    }
  };

  S.venecia = {
    tema: { tinta: '#16656B', papel: '#F6F1EA', acento: '#C9573E', fondo: '#D9E8E4' },
    arte() {
      let o = r(-62, -62, 124, 124, '#F8D3B0');
      o += c(32, -22, 10, '#F0A04B');
      // casas de colores (Burano)
      const casas = [[-62, -4, 24, 20, '#F0C987'], [-20, -14, 14, 30, '#E8A33D'], [-6, -18, 12, 34, '#D4704A'], [6, -10, 14, 26, '#5D8FB8'], [20, -16, 12, 32, '#E46A7A'], [32, -8, 16, 24, '#7FB069'], [48, -12, 14, 28, '#E8A33D']];
      casas.forEach(([x, y, w, h, f]) => {
        o += r(x, y, w, h, f);
        for (let yy = y + 4; yy < y + h - 6; yy += 8) for (let xx = x + 2.5; xx < x + w - 3; xx += 5) o += r(xx, yy, 2.4, 4, '#FFF7EA', 'rx="1.2"');
      });
      // campanile de San Marcos
      o += r(-37, -30, 12, 46, '#B8482F') + r(-38, -40, 14, 10, '#F3E6CF');
      o += r(-36, -38, 2.6, 6, '#7A2E20', 'rx="1.3"') + r(-32.3, -38, 2.6, 6, '#7A2E20', 'rx="1.3"') + r(-28.6, -38, 2.6, 6, '#7A2E20', 'rx="1.3"');
      o += r(-37, -46, 12, 6, '#B8482F') + p('M-37.5 -46 L-31 -60 L-24.5 -46Z', '#3E7A5A') + c(-31, -61, 1.4, '#D9A441');
      // agua
      o += r(-62, 16, 124, 46, '#1F7A80');
      o += r(-14, 20, 10, 1.6, '#E8A33D', 'opacity=".6"') + r(8, 23, 10, 1.6, '#5D8FB8', 'opacity=".6"') + r(22, 20, 8, 1.6, '#E46A7A', 'opacity=".6"');
      o += s(ola(-62, 62, 30, 1.4, 9), '#6FC0BE', 1.1);
      // góndola y gondolero
      o += p('M-46 34 Q-10 44 30 37 Q42 34 48 23 Q47 32 42 36 Q22 47 -20 45 Q-38 43 -46 34Z', '#1B1B1B');
      o += p('M47 22.5 L50 21 L50.5 27 L48 28Z', '#1B1B1B') + s('M48.5 23.6 L51 23.6 M48.6 25 L51 25 M48.6 26.4 L51 26.4', '#1B1B1B', 0.7);
      o += r(-37.5, 21, 5, 8, '#FFFFFF') + s('M-37.5 23 L-32.5 23 M-37.5 25.5 L-32.5 25.5 M-37.5 28 L-32.5 28', '#C0392B', 0.9);
      o += r(-37, 29, 4, 8, '#1B1B1B') + c(-35, 18.6, 2.4, '#E2B48C') + r(-38.6, 15.6, 7.2, 1.6, '#E9C46A');
      o += s('M-33 24 L-20 42', '#6B4A2B', 1.1);
      o += mariposa(6, -40, 13, '#D9A441', -10);
      return o;
    },
    paisaje() {
      let o = '';
      const alturas = [14, 18, 12, 20, 15, 17, 13, 19, 14, 16, 18, 13];
      let x = 0;
      alturas.forEach((h, i) => {
        const w = 8 + (i % 3) * 2;
        o += r(x, 31 - h, w - 0.6, h, 'currentColor', `opacity="${i % 2 ? .8 : .6}"`);
        x += w;
      });
      o += r(32, 2, 5, 18, 'currentColor') + p('M31.5 2 L34.5 -4 L37.5 2Z', 'currentColor'); // campanile
      // puente de Rialto (pág. derecha)
      o += p('M118 31 Q140 16 162 31 L158 31 Q140 21 122 31Z', 'currentColor');
      o += r(134, 17, 12, 5, 'currentColor') + p('M133 17 L140 13 L147 17Z', 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      o += p('M60 35 Q72 38 84 35 Q87 33 88 31 Q86 36 84 37 Q72 40 60 37Z', 'currentColor');
      o += p('M168 34 Q178 37 188 34 Q191 32 192 30 Q190 35 188 36 Q178 39 168 36Z', 'currentColor');
      return o;
    }
  };

  S.sevilla = {
    tema: { tinta: '#B47712', papel: '#FBF5E6', acento: '#A63A23', fondo: '#F0DCA8' },
    // la Giralda con la catedral y una callejuela del barrio de Santa Cruz
    arte() {
      let o = r(-62, -62, 124, 124, '#FCE7B8');
      o += c(-6, -14, 36, '#F7D58A');
      // catedral gótica
      const ca = '#E8CDA0', cs = '#D2B07C', vd = '#A9824F';
      o += r(-8, 6, 70, 40, ca) + r(-8, 6, 70, 3, cs);
      for (let x = -4; x < 62; x += 8) o += p(`M${x - 1.6} 6 L${x} -6 L${x + 1.6} 6Z`, ca) + r(x - 1.2, 6, 2.4, 40, cs);
      [0, 16, 32, 48].forEach(x => o += p(`M${x + 2} 30 L${x + 2} 18 Q${x + 5.5} 11 ${x + 9} 18 L${x + 9} 30Z`, vd));
      o += c(24, 4, 0, ca) + p('M10 6 Q24 -8 38 6Z', ca) + c(24, 2, 4, vd) + c(24, 2, 2, '#F3DDB4');
      o += s('M-4 14 Q4 4 12 6 M44 6 Q52 4 58 14', cs, 1.2);
      // Giralda
      const g = '#E3B47A', gs = '#C98F52', b = '#F5E1B8', dk = '#8C4B22';
      o += r(-34, -18, 18, 66, g) + r(-21, -18, 5, 66, gs);
      for (let y = -12; y < 44; y += 8) o += s(`M-32 ${y} L-28 ${y + 4} L-32 ${y + 8} M-28 ${y} L-32 ${y + 4} M-22 ${y} L-18 ${y + 4} L-22 ${y + 8} M-18 ${y} L-22 ${y + 4}`, dk, .45, 'opacity=".55"');
      [-10, 6, 22].forEach(y => o += r(-27.6, y, 2.2, 5, dk, 'rx="1.1"') + r(-24.6, y, 2.2, 5, dk, 'rx="1.1"'));
      o += r(-35, -19.5, 20, 1.8, gs) + r(-33, -33, 16, 14, b) + r(-35, -33.6, 20, 1.6, gs);
      [-30.6, -26.4, -22.2].forEach(x => o += p(`M${x} -21 L${x} -28 Q${x + 1.4} -30.4 ${x + 2.8} -28 L${x + 2.8} -21Z`, dk));
      o += r(-31, -41, 12, 8, b) + c(-25, -37, 2, dk) + r(-29, -47, 8, 6, g) + r(-27.4, -51, 4.8, 4, b) + p('M-27.4 -51 Q-25 -55.6 -22.6 -51Z', g);
      o += s('M-25 -55 L-25 -60', '#8C6A2B', .9) + c(-25, -61, 1.4, '#D9A441') + p('M-25 -62 L-21.6 -60.4 L-25 -59.6Z', '#D9A441');
      // callejuela de Santa Cruz (primer plano izq.)
      o += p('M-62 -26 L-42 -14 L-42 62 L-62 62Z', '#FBF7EF') + p('M-44.6 -15.6 L-42 -14 L-42 62 L-44.6 62Z', '#E2A93B') + r(-62, 50, 20, 12, '#E2A93B');
      o += r(-58, 4, 10, 14, '#3B2F2A', 'rx="1"') + r(-57, 5, 8, 12, '#6B8FB0');
      o += s('M-60 18 L-46 18 M-60 24 L-46 24 M-58 18 L-58 24 M-55 18 L-55 24 M-52 18 L-52 24 M-49 18 L-49 24', '#3B2F2A', .7);
      [[-58, 16.6], [-54, 16], [-50, 16.8], [-47, 16.2]].forEach(([x, y]) => o += c(x, y, 1.5, '#D9363E') + c(x + 1, y + 1, 1, '#3E7A3E'));
      o += s('M-44 -6 L-38 -6', '#3B2F2A', .8) + p('M-40 -6 L-37 -6 L-36 -1 L-41 -1Z', '#3B2F2A') + r(-39.8, -5.4, 2.6, 3.8, '#F7D774');
      // suelo de azulejos
      o += r(-42, 46, 104, 16, '#FFFFFF') + r(-42, 46, 104, 2, '#1E4F9C');
      for (let xx = -40; xx < 62; xx += 9) o += p(`M${xx} 55 L${xx + 4.5} 50.5 L${xx + 9} 55 L${xx + 4.5} 59.5Z`, '#1E4F9C') + c(xx + 4.5, 55, 1.2, '#F2B94B');
      // naranjas
      o += s('M62 -44 Q52 -36 42 -40', '#5B3B22', 1.8);
      [[54, -46, 20], [46, -34, -25]].forEach(([x, y, a]) => o += e(x, y, 5.5, 2.4, '#3E7A3E', `transform="rotate(${a} ${x} ${y})"`));
      [[50, -38], [43, -45]].forEach(([x, y]) => o += c(x, y, 4, '#F28C28') + c(x - 1.2, y - 1.2, 1, '#FFD08A'));
      o += mariposa(6, -46, 12, '#A63A23', -16, '#3A0E17');
      return o;
    },
    paisaje() {
      let o = '';
      // Santa Cruz: casas con balcones y farol, y la Giralda detrás (izq.)
      o += r(52, 2, 6, 29, 'currentColor', 'opacity=".55"') + r(52.6, -3, 4.8, 5, 'currentColor', 'opacity=".55"') + p('M53.2 -3 Q55 -6 56.8 -3Z', 'currentColor', 'opacity=".55"');
      [[0, 14, 12], [13, 18, 10], [24, 12, 13], [38, 16, 11], [62, 13, 12], [75, 17, 10], [86, 12, 13]].forEach(([x, h, w]) => {
        o += r(x, 31 - h, w - 0.8, h, 'currentColor', 'opacity=".8"');
        o += r(x + w * 0.25, 31 - h * 0.62, w * 0.45, 0.6, 'currentColor') + r(x + w * 0.25, 31 - h * 0.62, w * 0.45, 2.2, 'currentColor', 'opacity=".5"');
      });
      o += s('M36 16 L33 16', 'currentColor', 0.5) + p('M32.4 16 L34.2 16 L34.6 19 L32 19Z', 'currentColor');
      // guitarra (der.)
      o += `<g transform="translate(128 31) rotate(-16)" fill="currentColor">
        <path fill-rule="evenodd" d="M-5 -5.4 a5 5.4 0 1 0 10 0 a5 5.4 0 1 0 -10 0Z M-1.6 -7.6 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0Z"/>
        <path fill-rule="evenodd" d="M-3.9 -12.6 a3.9 4 0 1 0 7.8 0 a3.9 4 0 1 0 -7.8 0Z M-1.6 -10 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0Z"/>
        <rect x="-.8" y="-30" width="1.6" height="16"/><rect x="-1.4" y="-34" width="2.8" height="4.4" rx=".6"/></g>`;
      // arcos de la Plaza de España y Torre del Oro
      for (let x = 142; x < 172; x += 6) o += p(`M${x} 31 L${x} 24 Q${x + 3} 19 ${x + 6} 24 L${x + 6} 31 L${x + 5} 31 L${x + 5} 24.5 Q${x + 3} 21.5 ${x + 1} 24.5 L${x + 1} 31Z`, 'currentColor');
      o += r(142, 17, 30, 3, 'currentColor');
      o += r(180, 16, 10, 16, 'currentColor') + almenas(180, 16, 10, 'currentColor', 2.4, 1.4, 1.6) + r(182, 9, 6, 7, 'currentColor') + p('M182 9 Q185 4 188 9Z', 'currentColor');
      [[106, 31, 6], [116, 31, 5]].forEach(([x, y, k]) => o += r(x - 0.5, y - k, 1, k, 'currentColor') + c(x, y - k, k * 0.75, 'currentColor'));
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  S.cadiz = {
    tema: { tinta: '#C9553A', papel: '#FBF3EC', acento: '#E6B53C', fondo: '#F3D2BE' },
    // catedral de la cúpula dorada, el mar al atardecer y la playa (con kitesurf, por Tarifa)
    arte() {
      let o = r(-62, -62, 124, 124, '#FAD3AE');
      o += c(34, 4, 13, '#F27B3D');
      o += r(-62, 14, 124, 48, '#1F6F9E');
      o += r(26, 18, 16, 1.6, '#F6A26B') + r(29, 22, 10, 1.6, '#F6A26B') + r(31, 26, 6, 1.6, '#F6A26B');
      o += s(ola(-62, 62, 32, 1.6, 10), '#6FB0D6', 1.2);
      // catedral
      const w = '#F4E9D8', sh = '#DCC9AE', d = '#E6B53C', ds = '#C9952A';
      o += r(-36, -4, 46, 20, w) + r(-42, -24, 11, 40, w) + r(5, -24, 11, 40, w) + r(12, -24, 4, 40, sh);
      o += p('M-42 -24 Q-36.5 -33 -31 -24Z', d) + p('M5 -24 Q10.5 -33 16 -24Z', d);
      o += r(-24, -16, 20, 12, w) + p('M-26 -16 Q-14 -46 -2 -16Z', d);
      o += s('M-20 -16 Q-17 -32 -14 -38 M-8 -16 Q-11 -32 -14 -38', ds, 1) + r(-16, -42, 4, 5, w) + p('M-16.5 -42 Q-14 -46 -11.5 -42Z', d);
      o += r(-39, -18, 4, 6, '#8C6A4A', 'rx="2"') + r(8.5, -18, 4, 6, '#8C6A4A', 'rx="2"') + r(-17, 2, 6, 12, '#8C6A4A', 'rx="3"');
      o += r(-62, 14, 124, 3, '#E9DCC6');
      // playa en primer plano con sombrilla
      o += p('M-62 46 Q-10 36 62 42 L62 62 L-62 62Z', '#F1D9A7') + p('M-62 54 Q0 46 62 52 L62 62 L-62 62Z', '#E8CB92');
      o += s('M-30 52 L-26 36', '#6B4A2B', 1) + p('M-38 40 Q-26 28 -14 36 Z', '#E5484D') + p('M-30 34.6 Q-26 30 -22 33.4 L-26 36.6Z', '#FFFFFF');
      o += r(-46, 50, 10, 2.6, '#FFFFFF', 'rx="1"') + r(-46, 50, 3.4, 2.6, '#2C6FA6', 'rx="1"');
      // kitesurf
      o += p('M30 -38 Q41 -48 54 -38 Q41 -43 30 -38Z', '#E5484D') + p('M41 -45.6 Q47 -45 54 -38 Q47 -42 41 -43.4Z', '#B83236') + s('M30 -38 L24 33 M54 -38 L24 33', '#3B3127', .35);
      o += s('M20 35 L28 35', '#FFFFFF', 1.4) + c(24, 30.6, 1, '#3B3127') + s('M24 31.6 L24 34.4', '#3B3127', 1) + s('M16 36.4 Q20 35.4 22 36.6', '#FFFFFF', .7);
      // palmera y gaviota
      o += palmera(48, 16, 30, '#2E5E3E', 6);
      o += s('M-16 -52 q3 -3 6 0 q3 -3 6 0', '#3B3127', 1.1);
      o += mariposa(-49, -30, 10, '#E6B53C', 10);
      return o;
    },
    paisaje() {
      let o = '';
      // catedral, palmeras y playa con sombrillas (izq.)
      o += r(40, 18, 26, 13, 'currentColor') + r(36, 8, 6, 23, 'currentColor') + r(64, 8, 6, 23, 'currentColor');
      o += p('M44 18 Q53 2 62 18Z', 'currentColor') + p('M36 8 Q39 4 42 8Z', 'currentColor') + p('M64 8 Q67 4 70 8Z', 'currentColor');
      o += palmera(14, 31, 20, 'currentColor', 4) + palmera(84, 31, 16, 'currentColor', -3);
      [[24, 31], [30, 31], [92, 31]].forEach(([x, y]) => o += s(`M${x} ${y} L${x} ${y - 6}`, 'currentColor', 0.5) + p(`M${x - 3.4} ${y - 5.6} Q${x} ${y - 9} ${x + 3.4} ${y - 5.6}Z`, 'currentColor'));
      // Tarifa: molinos, castillo y cometas de kitesurf (der.)
      [[112, 16], [124, 12], [136, 15]].forEach(([x, y]) => o += r(x - 0.4, y, 0.8, 31 - y, 'currentColor') + s(`M${x} ${y} L${x} ${y - 6} M${x} ${y} L${x - 5.2} ${y + 3} M${x} ${y} L${x + 5.2} ${y + 3}`, 'currentColor', 0.6) + c(x, y, 0.9, 'currentColor'));
      o += p('M104 31 Q120 20 146 24 L146 31Z', 'currentColor', 'opacity=".55"');
      o += r(178, 20, 18, 11, 'currentColor') + almenas(178, 20, 18, 'currentColor', 3, 1.6, 1.6) + r(190, 13, 5, 7, 'currentColor') + almenas(190, 13, 5, 'currentColor', 1.8, 1, 1.2);
      [[154, 6, 0], [166, 2, 1], [172, 10, 0]].forEach(([x, y, k]) => o += p(`M${x - 5} ${y} Q${x} ${y - 4} ${x + 5} ${y} Q${x} ${y - 2.4} ${x - 5} ${y}Z`, 'currentColor') + s(`M${x - 5} ${y} L${x - 2 + k * 2} 31 M${x + 5} ${y} L${x - 2 + k * 2} 31`, 'currentColor', 0.2));
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".55"');
      return o;
    }
  };

  S.malaga = {
    tema: { tinta: '#6B4E9B', papel: '#F6F2F8', acento: '#3F7D4E', fondo: '#E2D7EE' },
    arte() {
      let o = r(-62, -62, 124, 124, '#ECE1F6');
      o += c(-32, -32, 10, '#F2A65A');
      o += p('M-62 6 Q-42 -22 -12 -14 Q10 -8 30 6 L62 12 L62 62 L-62 62Z', '#8FAF6B');
      // Alcazaba
      const a = '#D8A06A', as = '#B97F4C';
      o += r(-46, -12, 50, 8, a);
      [[-48, -20, 9, 16], [-28, -22, 9, 18], [-8, -16, 9, 12]].forEach(([x, y, w, h]) => o += r(x, y, w, h, a) + almenas(x, y, w, a, 3, 1.8, 2.4) + r(x + w - 3, y, 3, h, as));
      // la Manquita
      const m = '#EDE0C8', ms = '#D4C2A2';
      o += r(16, -12, 32, 26, m) + r(38, -36, 11, 26, m) + r(45, -36, 4, 50, ms) + p('M38 -36 Q43.5 -44 49 -36Z', '#B97F4C');
      o += r(16, -18, 9, 6, m) + p('M24 -12 Q31 -22 38 -12Z', '#B97F4C');
      o += r(28, 0, 6, 14, '#8C6A4A', 'rx="3"') + r(41, -30, 4, 6, '#8C6A4A', 'rx="2"');
      // mar
      o += r(-62, 22, 124, 40, '#2C6FA6') + s(ola(-62, 62, 30, 1.5, 10), '#79A9D6', 1.2) + s(ola(-62, 62, 52, 1.5, 10), '#79A9D6', 1.2);
      // biznaga
      o += s('M0 46 L0 62', '#6B8F3A', 3) + e(-7, 54, 6, 2.2, '#3F7D4E', 'transform="rotate(-30 -7 54)"') + e(7, 57, 6, 2.2, '#3F7D4E', 'transform="rotate(30 7 57)"');
      o += c(0, 30, 16, '#F7F3E8');
      const N = 34, ga = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const rr = 14.5 * Math.sqrt((i + 0.5) / N), t = i * ga, x = rr * Math.cos(t), y = 30 + rr * Math.sin(t);
        let fl = '';
        for (let k = 0; k < 5; k++) { const aa = k * 72 + i * 11; fl += e(x + 1.5 * Math.cos(aa * Math.PI / 180), y + 1.5 * Math.sin(aa * Math.PI / 180), 1.4, 0.8, '#FFFFFF', `transform="rotate(${aa} ${x + 1.5 * Math.cos(aa * Math.PI / 180)} ${y + 1.5 * Math.sin(aa * Math.PI / 180)})"`); }
        o += fl + c(x, y, 0.6, '#F2D16B');
      }
      // pétalos de jacaranda
      [[40, -48], [50, -40], [30, -52], [54, -52]].forEach(([x, y]) => o += c(x, y, 2, '#9B7BD0'));
      o += mariposa(8, -42, 12, '#9B7BD0', 14);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 31 Q12 12 30 14 Q46 16 60 31Z', 'currentColor', 'opacity=".6"');
      [[10, 16, 5, 8], [22, 11, 5, 9], [34, 12, 5, 8], [46, 17, 5, 7]].forEach(([x, y, w, h]) => o += r(x, y, w, h, 'currentColor') + almenas(x, y, w, 'currentColor', 1.8, 1, 1.4));
      o += r(12, 18, 38, 4, 'currentColor');
      o += r(70, 16, 16, 15, 'currentColor') + r(82, 6, 6, 25, 'currentColor') + p('M82 6 Q85 2 88 6Z', 'currentColor') + r(70, 13, 4, 3, 'currentColor');
      o += palmera(118, 31, 16, 'currentColor', 3) + palmera(132, 31, 13, 'currentColor', -3);
      // barca de espetos (der.)
      o += p('M150 31 L172 31 Q169 35 163 35.5 L155 35.5 Q151 34 150 31Z', 'currentColor');
      for (let x = 153; x < 170; x += 3) o += s(`M${x} 31 L${x + 1} 25`, 'currentColor', 0.5) + e(x + 1, 25.5, 0.6, 1.6, 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".55"');
      return o;
    }
  };

  S.granada = {
    tema: { tinta: '#7E2A4E', papel: '#FAF2F2', acento: '#4C7A3A', fondo: '#EBD3D9' },
    // la Alhambra en lo alto de la colina, con Sierra Nevada nevada detrás (vista desde el Albaicín)
    arte() {
      let o = r(-62, -62, 124, 124, '#F6CFA8') + r(-62, -62, 124, 30, '#F3BE96');
      // Sierra Nevada
      o += p('M-62 -6 L-46 -20 L-32 -14 L-12 -38 L4 -26 L20 -36 L40 -16 L52 -21 L62 -14 L62 6 L-62 6Z', '#8E9CC2');
      o += p('M-62 -6 L-46 -20 L-32 -14 L-12 -38 L-12 6 L-62 6Z', '#9AA8CB', 'opacity=".6"');
      o += p('M-51 -16 L-46 -20 L-39 -17 L-42 -15 L-45 -17 L-48 -14Z', '#FFFFFF');
      o += p('M-24 -24 L-12 -38 L0 -29 L-4 -26 L-8 -29 L-12 -24 L-17 -27 L-20 -23Z', '#FFFFFF');
      o += p('M12 -30 L20 -36 L31 -25 L26 -24 L22 -28 L17 -25 L14 -28Z', '#FFFFFF') + p('M47 -18 L52 -21 L58 -16.4 L54 -16Z', '#FFFFFF');
      // la colina de la Sabika: una loma larga y boscosa sobre la que se asienta todo el recinto
      o += p('M-62 13 Q-60 8 -52 7 L62 6 L62 62 L-62 62Z', '#4E6B3C');
      o += p('M-62 30 Q-20 22 62 26 L62 62 L-62 62Z', '#45613A');
      [[-54, 20], [-42, 26], [-30, 19], [-18, 24], [-6, 19], [6, 25], [18, 20], [30, 26], [42, 20], [54, 24], [-48, 32], [-24, 33], [0, 32], [24, 34], [48, 32]].forEach(([x, y], n) => o += c(x, y, n % 3 ? 3.4 : 4, n % 2 ? '#3F5A31' : '#57773F'));
      o += '<g transform="translate(1 10) scale(1.15)">';
      // la Alhambra (de izquierda a derecha): Alcazaba con la torre de la Vela, palacio de Carlos V, palacios nazaríes, torre de Comares y torres de la muralla
      const a = '#C66A44', as = '#A3523A', ac = '#DDA27A', te = '#B4583A', v = '#5A2418';
      const torre = (x, w, top, col = a) => r(x, top, w, -top + 1, col) + almenas(x, top, w, col, w > 9 ? 3.2 : 2.6, w > 9 ? 1.9 : 1.6, 2.2) + r(x + w - w * 0.22, top, w * 0.22, -top + 1, as);
      // muralla corrida
      o += r(-50, -9, 110, 10, a) + almenas(-50, -9, 110, a, 3.4, 2, 2.2) + r(-50, -3, 110, 1.2, as);
      // Alcazaba
      o += torre(-51, 13, -24) + r(-47, -18, 2, 3.4, v, 'rx="1"') + r(-43, -18, 2, 3.4, v, 'rx="1"');
      o += p('M-46.5 -26.2 L-46.5 -31 Q-44 -34 -41.5 -31 L-41.5 -26.2Z', ac) + c(-44, -29.4, 1.2, '#7A5A2A') + s('M-39 -26.2 L-39 -36', '#5A2418', .7) + p('M-39 -36 L-34.6 -34.6 L-39 -33.2Z', '#D33A3A');
      o += torre(-35, 8, -21) + r(-32.2, -15, 1.8, 3, v, 'rx=".9"');
      // palacio de Carlos V (bloque cuadrado más claro)
      o += r(-24, -17, 22, 17, ac) + r(-24, -17, 22, 1.6, as) + r(-24, -6, 22, 1, as);
      [-21, -16, -11, -6].forEach(x => o += r(x, -14, 1.8, 3, v) + r(x, -4.6, 1.8, 3, v));
      // palacios nazaríes: tejados
      o += p('M0 -9 L4 -14 L12 -14 L14 -9Z', te) + p('M-2 -9 H16 V0 H-2Z', a);
      // torre de Comares, la más alta
      o += torre(13, 13, -31) + r(16, -26, 2.2, 4, v, 'rx="1.1"') + r(20.4, -26, 2.2, 4, v, 'rx="1.1"') + r(18, -16, 2, 3, v, 'rx="1"');
      // torres de la muralla hacia el Generalife
      o += torre(31, 8, -17) + torre(43, 7, -15) + torre(54, 7, -13);
      // árboles delante, para que el recinto se asiente en la loma
      for (let x = -60; x <= 62; x += 6.4) o += e(x, 1.6 + ((x * 7) % 3 + 3) % 3 * 0.6, 4.6, 3.6, Math.round(x) % 2 ? '#3F5A31' : '#4A6837');
      [[-56, 3, 13], [-28, 4, 11], [8, 4, 12], [28, 3, 13], [40, 4, 10]].forEach(([x, y, h]) => o += cipres(x, y, h, '#2F4F2F'));
      o += '</g>';
      // Albaicín en primer plano
      [[-62, 44, 14, 12], [-48, 48, 12, 10], [-36, 42, 13, 14], [-22, 47, 12, 10], [-10, 44, 14, 13], [4, 48, 12, 10], [16, 43, 13, 14], [30, 47, 12, 10], [42, 44, 14, 13], [54, 48, 10, 10]].forEach(([x, y, w, h]) => {
        o += r(x, y, w, h + 10, '#F8F3EA') + r(x - 0.4, y - 1.6, w + 0.8, 2.2, '#C8643B') + r(x + w * .3, y + 4, w * .2, 3, '#8C6A4A');
      });
      o += cipres(-30, 44, 14, '#2F4F2F') + cipres(36, 46, 12, '#2F4F2F');
      o += mariposa(-30, -40, 11, '#E4B547', -8);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 20 L14 10 L22 14 L36 4 L50 12 L62 8 L78 16 L92 10 L110 14 L126 6 L142 13 L160 9 L176 15 L190 11 L200 14 L200 31 L0 31Z', 'currentColor', 'opacity=".3"');
      // Alhambra (izq.)
      o += r(10, 20, 80, 5, 'currentColor') + r(12, 13, 8, 8, 'currentColor') + r(46, 10, 10, 11, 'currentColor') + r(70, 15, 6, 6, 'currentColor');
      o += almenas(12, 13, 8, 'currentColor', 2.2, 1.2, 1.5) + almenas(46, 10, 10, 'currentColor', 2.4, 1.2, 1.5);
      [[6, 31, 14], [96, 31, 13]].forEach(([x, y, h]) => o += cipres(x, y, h, 'currentColor'));
      // Patio y Fuente de los Leones (der.)
      for (let x = 112; x < 196; x += 7) o += r(x, 14, 0.9, 17, 'currentColor') + p(`M${x} 14 Q${x + 3.5} 9.6 ${x + 7} 14 L${x + 7} 12 L${x} 12Z`, 'currentColor');
      o += r(110, 10, 88, 2.4, 'currentColor');
      o += e(154, 22.4, 11, 1.8, 'currentColor') + r(152.6, 22.6, 2.8, 4, 'currentColor') + e(154, 17.6, 3.4, 0.9, 'currentColor') + r(153.4, 17.8, 1.2, 4.4, 'currentColor');
      o += s('M154 16 Q152 13 150 16 M154 16 Q156 13 158 16', 'currentColor', 0.4);
      for (let i = 0; i < 7; i++) {
        const x = 141 + i * 4.4;
        o += r(x - 1.6, 27, 3.2, 2.6, 'currentColor', 'rx="1"') + c(x + (i < 3 ? -1.4 : i > 3 ? 1.4 : 0), 26.6, 1.3, 'currentColor') + r(x - 1.4, 29, 0.7, 2, 'currentColor') + r(x + 0.7, 29, 0.7, 2, 'currentColor');
      }
      o += r(140, 30, 28, 1.4, 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };


  S.andorra = {
    tema: { tinta: '#3C4A5C', papel: '#F3F5F8', acento: '#E9B949', fondo: '#D7DFEA' },
    // la calle de tiendas (Meritxell) con las montañas nevadas al fondo
    arte() {
      let o = r(-62, -62, 124, 124, '#D7E8F4');
      // montañas nevadas
      o += p('M-62 -4 L-44 -30 L-34 -22 L-16 -46 L0 -30 L14 -42 L34 -20 L46 -30 L62 -12 L62 12 L-62 12Z', '#93A8C6');
      o += p('M-51 -20 L-44 -30 L-37 -24 L-40 -21.5 L-43.5 -24 L-47 -19Z', '#FFFFFF');
      o += p('M-27 -32 L-16 -46 L-5 -33 L-9 -30 L-13 -34 L-17 -29 L-21 -33Z', '#FFFFFF');
      o += p('M5 -32 L14 -42 L24 -30 L20 -29 L16 -33 L12 -29.5Z', '#FFFFFF') + p('M39 -21 L46 -30 L54 -19 L50 -19 L46 -22 L43 -18.5Z', '#FFFFFF');
      o += p('M-62 6 Q-40 -6 -20 0 Q0 -4 20 0 Q40 -6 62 6 L62 16 L-62 16Z', '#6E8C7A');
      // Caldea al fondo de la calle
      o += p('M-5 8 L0 -16 L5 8Z', '#BFD9EA') + s('M0 -16 L-2.2 8 M0 -16 L2.2 8 M-3.6 0 H3.6 M-2.4 -6 H2.4', '#8FB3CC', .5);
      // calle en perspectiva (punto de fuga en 0,8)
      const V = 8, g = 54 / 40;                       // línea de suelo: y = V - g*x (x<0)
      const yb = x => V + g * Math.abs(x);
      const yt = (x, k) => V - g * k * Math.abs(x);
      o += p(`M-22 62 L22 62 L2 ${V} L-2 ${V}Z`, '#6B7280');
      o += p(`M-40 62 L-22 62 L-2 ${V} L-3 ${V}Z`, '#D6D0C6') + p(`M40 62 L22 62 L2 ${V} L3 ${V}Z`, '#D6D0C6');
      [[0, 52, 1.6, 7], [0, 38, 1.1, 5], [0, 27, .8, 3.4], [0, 19, .5, 2.2]].forEach(([x, y, w, h]) => o += r(x - w / 2, y, w, h, '#F2EFE8'));
      const edificios = [
        [-62, -40, 1.25, '#F1EEE8', '#C9D7E6'], [-40, -26, 1.55, '#7FA6C9', '#D9E7F3'], [-26, -16, 1.15, '#D9A066', '#F3E3CB'],
        [-16, -10, 1.6, '#4A5468', '#9DB4CF'], [-10, -6.4, 1.2, '#E9E4DA', '#C9D7E6'], [-6.4, -3.6, 1.4, '#B85C4A', '#F3D7C8']
      ];
      const fachada = (xa, xb, k, f, vidrio, lado) => {
        const sx = lado; let h = '';
        const P1 = [sx * xa, yb(xa)], P2 = [sx * xb, yb(xb)], P3 = [sx * xb, yt(xb, k)], P4 = [sx * xa, yt(xa, k)];
        h += `<path d="M${P1} L${P2} L${P3} L${P4}Z" fill="${f}"/>`;
        // ventanas: bandas horizontales que fugan al punto
        for (let q = 0.32; q < 0.95; q += 0.18) {
          const a = x => yb(x) - (yb(x) - yt(x, k)) * q, b2 = x => yb(x) - (yb(x) - yt(x, k)) * (q + 0.09);
          const xa2 = xa + (xb - xa) * 0.08, xb2 = xb - (xb - xa) * 0.08;
          h += `<path d="M${sx * xa2},${a(xa2)} L${sx * xb2},${a(xb2)} L${sx * xb2},${b2(xb2)} L${sx * xa2},${b2(xa2)}Z" fill="${vidrio}" opacity=".9"/>`;
        }
        // escaparate iluminado y toldo
        const e1 = x => yb(x) - (yb(x) - yt(x, k)) * 0.04, e2 = x => yb(x) - (yb(x) - yt(x, k)) * 0.2;
        h += `<path d="M${sx * xa},${e1(xa)} L${sx * xb},${e1(xb)} L${sx * xb},${e2(xb)} L${sx * xa},${e2(xa)}Z" fill="#F7D774"/>`;
        const t1 = x => yb(x) - (yb(x) - yt(x, k)) * 0.2, t2 = x => yb(x) - (yb(x) - yt(x, k)) * 0.25;
        h += `<path d="M${sx * xa},${t1(xa)} L${sx * xb},${t1(xb)} L${sx * xb},${t2(xb)} L${sx * xa},${t2(xa)}Z" fill="${lado < 0 ? '#C0392B' : '#2D6A8F'}"/>`;
        return h;
      };
      edificios.forEach(([xa, xb, k, f, vid]) => { o += fachada(xa, xb, k, f, vid, 1); });
      [[-62, -42, 1.35, '#E7E1D6', '#C9D7E6'], [-42, -27, 1.2, '#3F4A5E', '#9DB4CF'], [-27, -17, 1.6, '#F0C27B', '#FBEBD0'], [-17, -10, 1.15, '#9DB7CC', '#E1EDF6'], [-10, -6, 1.5, '#E9E4DA', '#C9D7E6'], [-6, -3.4, 1.2, '#7C8796', '#D9E3EE']]
        .forEach(([xa, xb, k, f, vid]) => { o += fachada(-xb, -xa, k, f, vid, 1); });
      // farolas
      [[-30, 1], [30, 1], [-14, .55], [14, .55]].forEach(([x, k]) => o += s(`M${x} ${yb(x) - 2} L${x} ${yb(x) - 2 - 16 * k}`, '#3C4A5C', .9 * k) + c(x, yb(x) - 2 - 16 * k, 1.4 * k, '#F7D774'));
      // nosotros, de compras
      o += c(-30, 44, 1.6, '#3B3127') + r(-31.3, 45.6, 2.6, 7, '#3B3127', 'rx="1.2"') + r(-34.2, 49, 2.4, 3, '#E9B949') ;
      o += c(-25.6, 44.4, 1.6, '#3B3127') + r(-26.9, 46, 2.6, 6.8, '#3B3127', 'rx="1.2"') + r(-24, 49.2, 2.4, 3, '#C0392B');
      o += mariposa(26, -50, 11, '#E9B949', 10);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 22 L16 8 L28 14 L44 2 L60 12 L76 6 L92 16 L108 6 L124 12 L140 2 L158 12 L176 6 L200 16 L200 31 L0 31Z', 'currentColor', 'opacity=".35"');
      // edificios modernos de la calle de tiendas
      [[4, 14, 10], [15, 10, 8], [24, 16, 12], [37, 12, 9], [47, 18, 10], [58, 12, 8], [67, 15, 11], [79, 11, 8]].forEach(([x, h, w]) => o += r(x, 31 - h, w - 0.8, h, 'currentColor', 'opacity=".8"'));
      // Caldea (der.)
      o += p('M140 31 L150 31 L150 22 L156 2 L162 22 L162 31 L172 31 L172 26 Q156 18 140 26Z', 'currentColor');
      [[120, 31, 6], [186, 31, 7], [194, 31, 5]].forEach(([x, y, k]) => o += p(`M${x} ${y - k * 2.4} L${x + k * 0.7} ${y} L${x - k * 0.7} ${y}Z`, 'currentColor'));
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  S.madrid = {
    tema: { tinta: '#A3213A', papel: '#FAF3F1', acento: '#F7D046', fondo: '#EED3D3', corona: true },
    // la Puerta de Alcalá al atardecer, con los árboles del Retiro detrás
    arte() {
      // cielo de atardecer madrileño
      let o = r(-62, -62, 124, 124, '#C98AA0');
      o += r(-62, -44, 124, 20, '#E39C98') + r(-62, -26, 124, 18, '#F2B394') + r(-62, -10, 124, 40, '#F8CFA0');
      o += c(38, -16, 15, '#FBD9A6') + c(38, -16, 10, '#FDE7B8');
      o += p('M-62 -48 Q-36 -52 -14 -46 Q-36 -44 -62 -45Z', '#F2B6A6', 'opacity=".8"') + p('M14 -36 Q38 -42 62 -37 Q38 -34 14 -34Z', '#F6C6A4', 'opacity=".8"');
      // árboles del Retiro
      const arb = '#5F7F59', arb2 = '#4C6B4B';
      [[-56, 0, 9], [-44, -3, 10], [-32, 0, 8], [-20, -2, 9], [20, -2, 9], [32, 0, 8], [44, -3, 10], [56, 0, 9]].forEach(([x, y, k], n) => o += e(x, y, k, k * 0.8, n % 2 ? arb : arb2));
      o += r(-62, 0, 124, 30, arb2);
      // la puerta
      o += '<g transform="translate(0 1) scale(1.12)">';
      const pi = '#EFE3CB', so = '#D6C4A2', os = '#B49C78', cl = '#FAF2E2', hueco = '#FBE2B2';
      o += r(-52, -6, 104, 36, pi);
      o += r(-52, 25, 104, 5, so) + r(-52, 25, 104, .8, os);
      // cornisa
      o += r(-55, -10, 110, 4.2, cl) + r(-55, -5.8, 110, 1.4, os) + r(-53, -4.4, 106, 1, so);
      // ático con la inscripción y el escudo con las figuras
      o += r(-17, -22, 34, 12, pi) + r(-17, -12, 34, 2, so) + r(-19, -24, 38, 2.6, cl) + r(-19, -21.6, 38, .9, os);
      o += r(-13, -19.5, 26, 5.4, so) + s('M-10 -17.6 H10 M-8 -15.4 H8', os, .7);
      o += p('M-19 -24 Q-15 -31 -8 -31.6 L-6 -24Z', pi) + p('M19 -24 Q15 -31 8 -31.6 L6 -24Z', so);
      o += p('M-6 -24 L-6 -33 Q0 -37.5 6 -33 L6 -24Z', so) + p('M-3.6 -26 L-3.6 -32 Q0 -34.4 3.6 -32 L3.6 -26 Q0 -24 -3.6 -26Z', '#C9A86A');
      o += r(-4, -38.6, 8, 2.4, '#C9A86A') + p('M-4 -38.6 L-3 -41 L-1.4 -39.2 L0 -42 L1.4 -39.2 L3 -41 L4 -38.6Z', '#C9A86A');
      o += c(-12, -29, 2.2, pi) + c(12, -29, 2.2, so);
      // grupos de esculturas sobre los arcos laterales
      [-26, 26].forEach(x => { o += p(`M${x - 6} -10 L${x - 5} -14 Q${x - 3} -20 ${x} -20.5 Q${x + 3} -20 ${x + 5} -14 L${x + 6} -10Z`, x < 0 ? pi : so) + c(x, -21.5, 1.8, x < 0 ? pi : so) + r(x - 7, -11.5, 14, 1.6, os); });
      [-44, 44].forEach(x => { o += r(x - 5, -13, 10, 3, x < 0 ? pi : so) + r(x - 6, -10.4, 12, 1, os); });
      // tres arcos de medio punto y dos puertas adinteladas (se ve el cielo a través)
      const arco = (x, w, top, bot) => `M${x - w / 2} ${bot} L${x - w / 2} ${top + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${top + w / 2} L${x + w / 2} ${bot}Z`;
      [[-22, 11.5], [0, 13], [22, 11.5]].forEach(([x, w]) => {
        o += p(arco(x, w + 3, 1, 25), so) + p(arco(x, w, 3, 25), hueco);
        o += r(x - w / 2, 18, w, 7, '#E7C391') + p(`M${x - 1.8} 1.6 L${x + 1.8} 1.6 L${x + 1.2} 4.6 L${x - 1.2} 4.6Z`, os);
      });
      [-44, 44].forEach(x => { o += r(x - 5.6, 7.4, 11.2, 17.6, so) + r(x - 4.4, 9, 8.8, 16, hueco) + r(x - 4.4, 18.5, 8.8, 6.5, '#E7C391') + r(x - 6, 6, 12, 1.6, os); });
      // columnas jónicas y pilastras
      [-33, -11, 11, 33].forEach(x => { o += r(x - 1.8, -3, 3.6, 28, cl) + r(x + .6, -3, 1.2, 28, so) + r(x - 2.6, -4, 5.2, 1.8, os) + c(x - 2.2, -3, .9, os) + c(x + 2.2, -3, .9, os) + r(x - 2.4, 23.4, 4.8, 1.6, os); });
      [-51, 51].forEach(x => o += r(x - 1.5, -4, 3, 29, so));
      o += '</g>';
      // plaza de la Independencia: glorieta con flores
      o += r(-62, 34.6, 124, 28, '#9A8B8C') + r(-62, 34.6, 124, 1.4, '#7E6F72');
      o += e(0, 48.5, 42, 8, '#6F9A5B') + e(0, 47.5, 34, 5.4, '#7FAA66');
      [[-26, 47.5, '#E5484D'], [-18, 45.6, '#F7D046'], [-10, 48.4, '#E5484D'], [-2, 45.6, '#FFFFFF'], [6, 48.4, '#E5484D'], [14, 45.6, '#F7D046'], [22, 48.4, '#E5484D'], [28, 46.4, '#FFFFFF']].forEach(([x, y, col]) => o += c(x, y, 1.5, col));
      o += s('M-62 58 Q0 53 62 58', '#B8AAA8', 1.2, 'stroke-dasharray="4 3"');
      o += mariposa(-34, -42, 10, '#F7D046', -10);
      return o;
    },
    paisaje() {
      let o = '';
      // Gran Vía: Metrópolis y edificio Carrión (izq.)
      o += r(0, 20, 14, 11, 'currentColor', 'opacity=".7"') + r(16, 14, 10, 17, 'currentColor') + p('M16 14 Q21 4 26 14Z', 'currentColor') + s('M21 6 L21 1', 'currentColor', 0.6);
      o += r(30, 18, 12, 13, 'currentColor', 'opacity=".7"') + r(46, 8, 12, 23, 'currentColor') + r(48, 4, 8, 4, 'currentColor') + r(44, 5, 16, 3, 'currentColor');
      o += r(62, 16, 12, 15, 'currentColor', 'opacity=".7"') + r(78, 12, 10, 19, 'currentColor', 'opacity=".85"') + r(90, 18, 10, 13, 'currentColor', 'opacity=".7"');
      // Puerta de Alcalá, Torres KIO y estadio (der.)
      o += r(102, 20, 26, 11, 'currentColor') + p('M110 20 L115 16 L120 20Z', 'currentColor');
      o += p('M134 31 L138 8 L145 8 L141 31Z', 'currentColor') + p('M158 31 L154 8 L161 8 L165 31Z', 'currentColor');
      o += p('M170 31 L172 23 Q186 16 198 23 L200 31Z', 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  // ---------- próximos destinos ----------
  S.zaragoza = {
    tema: { tinta: '#2F6E5A', papel: '#F3F6F2', acento: '#E5B93C', fondo: '#D7E6DE' },
    // la basílica del Pilar desde el puente de Piedra: cuatro torres, cúpulas de teja de colores y el Ebro
    arte() {
      let o = r(-62, -62, 124, 124, '#7FB1DB') + r(-62, -40, 124, 22, '#9CC4E6') + r(-62, -18, 124, 40, '#BBD7EE');
      const pi = '#EBCB8C', so = '#D2A962', os = '#B48A4A', vd = '#2E7D5B', am = '#E5B93C', az = '#2D5DA1', bl = '#F7F1E3';
      // torre: fuste, dos cuerpos, cupulín, linterna y aguja
      const torre = (x, base, k) => {
        const w = 9 * k, h1 = 30 * k, h2 = 9 * k, h3 = 6.5 * k;
        let t = r(x - w / 2, base - h1, w, h1, pi) + r(x + w / 2 - w * .26, base - h1, w * .26, h1, so);
        for (let y = base - h1 + 4 * k; y < base - 3 * k; y += 7 * k) t += r(x - w * .14, y, w * .28, 3.4 * k, os, `rx="${1.3 * k}"`);
        const y2 = base - h1;
        t += r(x - w / 2 - .8 * k, y2 - 1.4 * k, w + 1.6 * k, 1.6 * k, bl);
        t += r(x - w * .38, y2 - 1.4 * k - h2, w * .76, h2, pi) + r(x + w * .38 - w * .2, y2 - 1.4 * k - h2, w * .2, h2, so) + r(x - w * .1, y2 - h2 + 1.2 * k, w * .2, 4.4 * k, os, `rx="${1 * k}"`);
        const y3 = y2 - 1.4 * k - h2;
        t += r(x - w * .44, y3 - 1.2 * k, w * .88, 1.4 * k, bl);
        t += r(x - w * .28, y3 - 1.2 * k - h3, w * .56, h3, pi) + r(x + w * .28 - w * .16, y3 - 1.2 * k - h3, w * .16, h3, so);
        const y4 = y3 - 1.2 * k - h3;
        t += p(`M${x - w * .32} ${y4} Q${x - w * .32} ${y4 - 4.4 * k} ${x} ${y4 - 5 * k} Q${x + w * .32} ${y4 - 4.4 * k} ${x + w * .32} ${y4}Z`, vd);
        t += s(`M${x} ${y4 - 5 * k} L${x} ${y4 - 10 * k}`, os, .7 * k) + c(x, y4 - 7 * k, .9 * k, am);
        return t;
      };
      // cúpula de tejas: base, gajos de colores y linterna
      const cupula = (x, base, rr, alto, linterna) => {
        let t = r(x - rr * .92, base - 3.2, rr * 1.84, 3.4, pi) + r(x - rr * .92, base - 3.2, rr * 1.84, .9, bl);
        const top = base - 3.2 - alto;
        t += p(`M${x - rr} ${base - 3.2} Q${x - rr} ${top} ${x} ${top} Q${x + rr} ${top} ${x + rr} ${base - 3.2}Z`, am);
        [-.62, 0, .62].forEach((f, j) => t += p(`M${x + f * rr - rr * .16} ${base - 3.2} Q${x + f * rr * .7} ${top + alto * .2} ${x + f * rr * .25} ${top + .4} Q${x + f * rr * .7 + rr * .16} ${top + alto * .25} ${x + f * rr + rr * .16} ${base - 3.2}Z`, j === 1 ? vd : az));
        t += s(`M${x - rr * .9} ${base - 3.2 - alto * .3} Q${x} ${base - 3.2 - alto * .42} ${x + rr * .9} ${base - 3.2 - alto * .3}`, bl, .7);
        if (linterna) t += r(x - rr * .16, top - rr * .55, rr * .32, rr * .55, pi) + p(`M${x - rr * .2} ${top - rr * .55} Q${x} ${top - rr * .9} ${x + rr * .2} ${top - rr * .55}Z`, vd) + s(`M${x} ${top - rr * .9} L${x} ${top - rr * 1.3}`, os, .6);
        return t;
      };
      // torres de detrás, cúpulas y torres de delante
      o += torre(-29, 2, .78) + torre(29, 2, .78);
      o += cupula(-39, -4, 4.6, 5, true) + cupula(39, -4, 4.6, 5, true) + cupula(-18, -6, 7, 8, true) + cupula(18, -6, 7, 8, true);
      o += r(-10.5, -15, 21, 8, pi) + r(-10.5, -15, 21, 1, bl) + [-7, -2.4, 2.2].map(x => r(x, -13, 2.2, 4, os, 'rx="1"')).join('');
      o += cupula(0, -14, 12, 15, true);
      // cuerpo de la basílica
      o += r(-50, -6, 100, 26, pi) + r(-50, -6, 100, 1.8, bl) + r(-50, -4.2, 100, 1, os) + r(-50, 16, 100, 4, so);
      for (let x = -44; x <= 44; x += 8) o += r(x - 1.1, -3, 2.2, 19, so);
      for (let x = -40; x <= 40; x += 8) o += r(x - 1.4, 1, 2.8, 5, os, 'rx="1.4"') + r(x - 1.4, 9, 2.8, 4.6, os, 'rx="1.4"');
      o += torre(-44, 20, 1) + torre(44, 20, 1);
      // el Ebro con el reflejo dorado
      o += r(-62, 20, 124, 42, '#4F87B0');
      [-44, -28, -12, 0, 12, 28, 44].forEach((x, j) => o += r(x - 2.6, 21 + (j % 2) * 1.6, 5.2, 1.4, '#D9B46A', 'opacity=".75"') + r(x - 1.6, 24.6 + (j % 2), 3.2, 1.2, '#D9B46A', 'opacity=".55"'));
      // puente de Piedra
      const pd = '#D8BE95', pds = '#BCA07A';
      o += r(-62, 30, 124, 6, pd) + r(-62, 29, 124, 1.4, pds);
      for (let x = -62; x < 62; x += 25) o += p(`M${x} 36 L${x} 50 Q${x + 12.5} 36 ${x + 25} 50 L${x + 25} 36Z`, pd) + r(x - 2, 36, 4, 14, pds);
      o += s(ola(-62, 62, 55, 1.4, 10), '#8DB7D6', 1.1);
      // columna con el león del puente
      o += r(48, 12, 4.4, 18, pd) + r(47.2, 11, 6, 1.6, pds) + p('M47 11 Q47.4 6 50.6 5.6 Q53.8 5.8 54.2 9 L54.2 11Z', '#B48A4A') + c(51.6, 5.2, 2.1, '#B48A4A');
      o += mariposa(-12, -48, 10, '#E5B93C', -10);
      return o;
    },
    paisaje() {
      let o = '';
      // el Pilar (izq.)
      o += r(20, 18, 60, 13, 'currentColor');
      [[16, 2], [78, 2], [30, 8], [66, 8]].forEach(([x, y]) => o += r(x, y, 5, 31 - y, 'currentColor') + p(`M${x - 0.5} ${y} L${x + 2.5} ${y - 6} L${x + 5.5} ${y}Z`, 'currentColor'));
      o += p('M40 18 Q40 6 50 5 Q60 6 60 18Z', 'currentColor') + p('M33 18 Q33 12 37 12 Q41 12 41 18Z', 'currentColor') + p('M59 18 Q59 12 63 12 Q67 12 67 18Z', 'currentColor');
      // Puente de Piedra (der.)
      o += r(104, 26, 70, 3, 'currentColor');
      for (let x = 106; x < 172; x += 13) o += p(`M${x} 29 L${x} 33 Q${x + 5.5} 27 ${x + 11} 33 L${x + 11} 29Z`, 'currentColor');
      o += r(184, 8, 6, 23, 'currentColor') + p('M183 8 Q187 2 191 8Z', 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  S.paris = {
    tema: { tinta: '#B4466A', papel: '#FAF3F5', acento: '#3A3F5C', fondo: '#F2D6DF' },
    arte() {
      let o = r(-62, -62, 124, 124, '#F9E1E8');
      o += c(0, -4, 42, '#FBEFF3');
      const t = '#3A3F5C';
      o += p('M-22 40 Q-8 10 -4 -40 L4 -40 Q8 10 22 40 L13 40 Q4 22 0 22 Q-4 22 -13 40Z', t);
      o += r(-15, 12, 30, 3.2, t) + r(-8.5, -10, 17, 2.6, t) + r(-1, -52, 2, 12, t);
      o += s('M-10 12 L-4 -8 M10 12 L4 -8 M-6 12 L2 -8 M6 12 L-2 -8', '#F9E1E8', 0.5);
      o += r(-62, 40, 124, 22, '#BFD3A8');
      [[-46, 38, 10], [-30, 40, 8], [34, 39, 10], [50, 40, 8]].forEach(([x, y, k]) => o += c(x, y, k, '#7FA36B'));
      o += r(-62, 50, 124, 12, '#6F8FB8') + s(ola(-62, 62, 56, 1.2, 9), '#A9C1DE', 1);
      o += mariposa(30, -36, 13, '#B4466A', -12);
      return o;
    }
  };

  // sello genérico para ciudades sin diseño propio
  const generico = {
    tema: { tinta: '#5A4A6B', papel: '#F6F3F0', acento: '#E4B547', fondo: '#E3DCE6' },
    arte() { return r(-62, -62, 124, 124, '#EDE6F0') + mariposa(0, 0, 70, '#E4B547', -8); },
    paisaje() { return r(0, 31, 200, 9, 'currentColor', 'opacity=".5"'); }
  };

  window.SELLOS = { get: id => S[id] || generico, mariposa };
})();
