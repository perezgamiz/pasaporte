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
    arte() {
      let o = r(-62, -62, 124, 124, '#FBE3C2');
      o += c(-30, -22, 17, '#F2A65A');
      o += r(-62, 12, 124, 50, '#2BA0A0');
      o += s(ola(-62, 62, 20, 1.6, 10), '#8FD3D1', 1.2) + s(ola(-62, 62, 30, 1.6, 10), '#8FD3D1', 1.2);
      // promontorio
      o += p('M-44 24 L-32 4 L-16 -2 L10 -4 L26 2 L40 14 L48 24Z', '#C9874B');
      o += p('M10 -4 L26 2 L40 14 L48 24 L20 24 Q22 10 10 -4Z', '#A86A35');
      // castillo
      const st = '#EBD2A6', sh = '#D2B07E', dk = '#8A5A2E';
      o += r(-22, -20, 30, 18, st) + almenas(-22, -20, 30, st, 5, 3, 3);
      o += r(4, -34, 13, 32, st) + almenas(4, -34, 13, st, 3.6, 2.4, 3) + r(13, -34, 4, 32, sh);
      o += r(-14, -13, 3, 6, dk, 'rx="1.5"') + r(-5, -13, 3, 6, dk, 'rx="1.5"') + r(8.5, -27, 3, 7, dk, 'rx="1.5"');
      // pinos
      o += pino(-44, 6, 24, 14, '#3F6B3A', '#5B3B22') + pino(34, 4, 20, 10, '#3F6B3A', '#5B3B22') + pino(-28, 0, 14, 6, '#4F7F45', '#5B3B22');
      // playa y tienda de camping
      o += p('M-62 44 Q-20 36 26 46 Q46 50 62 46 L62 62 L-62 62Z', '#F1D9A7');
      o += p('M14 54 L26 39 L38 54Z', '#E26D4E') + p('M23.5 54 L26 46 L28.5 54Z', '#A9442F');
      o += mariposa(44, -40, 13, '#E4B547', 12);
      return o;
    },
    paisaje() {
      let o = '';
      o += pino(10, 30, 16, 9, 'currentColor', 'currentColor') + pino(24, 30, 12, 7, 'currentColor', 'currentColor');
      // roca y castillo
      o += p('M48 32 L54 22 L64 19 L78 18 L88 24 L94 32Z', 'currentColor', 'opacity=".75"');
      o += r(60, 10, 16, 9, 'currentColor') + almenas(60, 10, 16, 'currentColor', 3, 1.6, 1.6) + r(73, 4, 7, 15, 'currentColor') + almenas(73, 4, 7, 'currentColor', 2.2, 1.3, 1.6);
      // camping y playa (pág. derecha)
      o += p('M128 31 L135 23 L142 31Z', 'currentColor') + p('M146 31 L151 25 L156 31Z', 'currentColor');
      o += s('M170 31 L170 21', 'currentColor', 0.6) + p('M162 22 Q170 16 178 22Z', 'currentColor');
      o += pino(188, 30, 14, 8, 'currentColor', 'currentColor');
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
    arte() {
      let o = r(-62, -62, 124, 124, '#FCE7B8');
      o += c(0, -4, 36, '#F7CF7A');
      // Giralda
      const g = '#E3B47A', gs = '#C98F52', b = '#F5E1B8', dk = '#8C4B22';
      o += r(-10, -22, 20, 70, g) + r(4, -22, 6, 70, gs);
      for (let yy = -14; yy < 40; yy += 10) o += r(-3, yy, 6, 6, dk, 'rx="3"');
      o += r(-9, -36, 18, 14, b) + r(-6, -33, 3, 8, dk, 'rx="1.5"') + r(-1.5, -33, 3, 8, dk, 'rx="1.5"') + r(3, -33, 3, 8, dk, 'rx="1.5"');
      o += r(-7, -44, 14, 8, b) + r(-5, -50, 10, 6, g) + p('M-5 -50 Q0 -57 5 -50Z', g);
      o += s('M0 -56 L0 -61', '#8C6A2B', 1) + c(0, -62, 1.6, '#D9A441');
      // suelo de azulejos
      o += r(-62, 40, 124, 22, '#FFFFFF') + r(-62, 40, 124, 2.2, '#1E4F9C');
      for (let xx = -60; xx < 62; xx += 9) o += p(`M${xx} 51 L${xx + 4.5} 46.5 L${xx + 9} 51 L${xx + 4.5} 55.5Z`, '#1E4F9C') + c(xx + 4.5, 51, 1.3, '#F2B94B');
      // ramas de naranjo
      o += s('M-62 30 Q-48 22 -34 26', '#5B3B22', 2) + s('M62 -40 Q50 -32 40 -36', '#5B3B22', 2);
      [[-54, 24, -30], [-44, 30, 25], [-38, 21, -10], [54, -44, 20], [46, -30, -25]].forEach(([x, y, a]) => o += e(x, y, 6, 2.6, '#3E7A3E', `transform="rotate(${a} ${x} ${y})"`));
      [[-48, 28], [-36, 31], [-56, 33], [50, -34], [42, -42]].forEach(([x, y]) => o += c(x, y, 4.4, '#F28C28') + c(x - 1.3, y - 1.3, 1.1, '#FFD08A'));
      o += mariposa(-34, -40, 13, '#A63A23', -16, '#3A0E17');
      return o;
    },
    paisaje() {
      let o = '';
      // Giralda (izq.)
      o += r(30, 6, 7, 26, 'currentColor') + r(30.5, 1, 6, 5, 'currentColor') + r(31.5, -2, 4, 3, 'currentColor') + p('M32 -2 Q33.5 -5 35 -2Z', 'currentColor');
      // naranjos
      [[10, 31, 7], [56, 31, 6], [80, 31, 7]].forEach(([x, y, k]) => o += r(x - 0.5, y - k, 1, k, 'currentColor') + c(x, y - k, k * 0.75, 'currentColor'));
      // arcos de la Plaza de España
      for (let x = 100; x < 160; x += 6) o += p(`M${x} 31 L${x} 24 Q${x + 3} 19 ${x + 6} 24 L${x + 6} 31 L${x + 5} 31 L${x + 5} 24.5 Q${x + 3} 21.5 ${x + 1} 24.5 L${x + 1} 31Z`, 'currentColor');
      o += r(100, 17, 60, 3, 'currentColor');
      // Torre del Oro
      o += r(172, 16, 10, 16, 'currentColor') + almenas(172, 16, 10, 'currentColor', 2.4, 1.4, 1.6) + r(174, 9, 6, 7, 'currentColor') + p('M174 9 Q177 4 180 9Z', 'currentColor');
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  S.cadiz = {
    tema: { tinta: '#C9553A', papel: '#FBF3EC', acento: '#E6B53C', fondo: '#F3D2BE' },
    arte() {
      let o = r(-62, -62, 124, 124, '#FAD3AE');
      o += c(34, 4, 13, '#F27B3D');
      o += r(-62, 14, 124, 48, '#1F6F9E');
      o += r(26, 18, 16, 1.6, '#F6A26B') + r(29, 22, 10, 1.6, '#F6A26B') + r(31, 26, 6, 1.6, '#F6A26B');
      o += s(ola(-62, 62, 34, 1.6, 10), '#6FB0D6', 1.2) + s(ola(-62, 62, 46, 1.6, 10), '#6FB0D6', 1.2);
      // catedral
      const w = '#F4E9D8', sh = '#DCC9AE', d = '#E6B53C', ds = '#C9952A';
      o += r(-36, -4, 46, 20, w) + r(-42, -24, 11, 40, w) + r(5, -24, 11, 40, w) + r(12, -24, 4, 40, sh);
      o += p('M-42 -24 Q-36.5 -33 -31 -24Z', d) + p('M5 -24 Q10.5 -33 16 -24Z', d);
      o += r(-24, -16, 20, 12, w) + p('M-26 -16 Q-14 -46 -2 -16Z', d);
      o += s('M-20 -16 Q-17 -32 -14 -38 M-8 -16 Q-11 -32 -14 -38', ds, 1) + r(-16, -42, 4, 5, w) + p('M-16.5 -42 Q-14 -46 -11.5 -42Z', d);
      o += r(-39, -18, 4, 6, '#8C6A4A', 'rx="2"') + r(8.5, -18, 4, 6, '#8C6A4A', 'rx="2"') + r(-17, 2, 6, 12, '#8C6A4A', 'rx="3"');
      o += r(-62, 14, 124, 3, '#E9DCC6');
      // palmera y gaviota
      o += palmera(48, 16, 30, '#2E5E3E', 6);
      o += s('M-54 -38 q4 -4 8 0 q4 -4 8 0', '#3B3127', 1.3);
      o += mariposa(-50, -22, 12, '#E6B53C', 10);
      return o;
    },
    paisaje() {
      let o = '';
      // catedral (izq.)
      o += r(40, 18, 26, 13, 'currentColor') + r(36, 8, 6, 23, 'currentColor') + r(64, 8, 6, 23, 'currentColor');
      o += p('M44 18 Q53 2 62 18Z', 'currentColor') + p('M36 8 Q39 4 42 8Z', 'currentColor') + p('M64 8 Q67 4 70 8Z', 'currentColor');
      o += palmera(14, 31, 20, 'currentColor', 4) + palmera(84, 31, 16, 'currentColor', -3);
      // castillo de San Sebastián y faro (der.)
      o += r(150, 22, 30, 9, 'currentColor') + almenas(150, 22, 30, 'currentColor', 3, 1.6, 1.6) + r(176, 6, 4, 16, 'currentColor') + p('M175 6 L178 2 L181 6Z', 'currentColor');
      o += palmera(124, 31, 18, 'currentColor', 3);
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
    arte() {
      let o = r(-62, -62, 124, 124, '#F6DCC0');
      o += p('M-62 -6 L-40 -26 L-28 -18 L-10 -37 L8 -23 L22 -31 L44 -13 L62 -21 L62 10 L-62 10Z', '#93A3C6');
      o += p('M-46 -20.5 L-40 -26 L-34 -22 L-37 -20 L-41 -21.5Z', '#FFFFFF') + p('M-17 -30 L-10 -37 L-3 -31.5 L-7 -29 L-11 -31Z', '#FFFFFF') + p('M16 -27 L22 -31 L28 -26 L24 -25 L20 -26.5Z', '#FFFFFF');
      o += p('M-62 8 Q-30 -6 0 -2 Q30 2 62 -2 L62 62 L-62 62Z', '#7C8F5A');
      // Alhambra
      const a = '#B9573D', as = '#954330';
      o += r(-50, -8, 98, 10, a);
      o += r(-52, -20, 13, 14, a) + almenas(-52, -20, 13, a, 3.5, 2, 2.6);
      o += r(-10, -24, 16, 18, a) + almenas(-10, -24, 16, a, 3.6, 2, 2.6) + r(2, -24, 4, 18, as);
      o += r(20, -15, 9, 9, a) + almenas(20, -15, 9, a, 3.2, 1.8, 2.2) + r(36, -13, 8, 7, a);
      o += r(-6, -19, 2.4, 4, '#5A2418', 'rx="1.2"') + r(-1.6, -19, 2.4, 4, '#5A2418', 'rx="1.2"');
      // cipreses
      [[-30, 8, 18], [-24, 9, 14], [44, 8, 18], [12, 10, 12]].forEach(([x, y, h]) => o += cipres(x, y, h, '#2F4F2F'));
      // granada (la fruta)
      o += e(-12, 23, 8, 3, '#4C7A3A', 'transform="rotate(-35 -12 23)"');
      o += c(18, 38, 18, '#C1272D') + p('M18 38 m-14 6 a18 18 0 0 0 26 4', 'none', 'stroke="#8E1B21" stroke-width="2.5" fill="none"');
      o += p('M12 21 L13 16 L15.5 19.5 L18 15 L20.5 19.5 L23 16 L24 21Z', '#8E1B21');
      o += e(10, 31, 3.5, 5, '#E9636B', 'transform="rotate(30 10 31)"');
      o += e(30, 22, 8, 3, '#4C7A3A', 'transform="rotate(-25 30 22)"');
      o += mariposa(-34, -40, 13, '#E4B547', -8);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 20 L14 10 L22 14 L36 4 L50 12 L62 8 L78 16 L92 10 L110 14 L126 6 L142 13 L160 9 L176 15 L190 11 L200 14 L200 31 L0 31Z', 'currentColor', 'opacity=".35"');
      o += r(10, 22, 80, 6, 'currentColor') + r(14, 15, 8, 9, 'currentColor') + r(44, 13, 10, 11, 'currentColor') + r(70, 18, 7, 6, 'currentColor');
      o += almenas(14, 15, 8, 'currentColor', 2.2, 1.2, 1.5) + almenas(44, 13, 10, 'currentColor', 2.4, 1.2, 1.5);
      [[6, 31, 14], [96, 31, 13], [104, 31, 11], [150, 31, 15]].forEach(([x, y, h]) => o += cipres(x, y, h, 'currentColor'));
      // Albaicín (der.)
      [[118, 23, 8, 8], [127, 21, 7, 10], [135, 24, 9, 7], [160, 22, 8, 9], [169, 20, 9, 11], [179, 24, 8, 7]].forEach(([x, y, w, h]) => o += r(x, y, w, h, 'currentColor', 'opacity=".8"'));
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };


  S.andorra = {
    tema: { tinta: '#9A5B2B', papel: '#F8F4EE', acento: '#D9822B', fondo: '#EBDCC9' },
    arte() {
      let o = r(-62, -62, 124, 124, '#F3E3CF');
      o += p('M-62 -8 L-38 -36 L-24 -24 L-2 -46 L18 -28 L36 -40 L62 -14 L62 20 L-62 20Z', '#8794AD');
      o += p('M-44 -29 L-38 -36 L-32 -31 L-35 -29.5 L-40 -30.5Z', '#FFFFFF') + p('M-9 -39 L-2 -46 L5 -39.5 L1 -37.5 L-4 -39Z', '#FFFFFF') + p('M31 -35.5 L36 -40 L41 -35 L38 -34 L34 -35Z', '#FFFFFF');
      o += p('M-62 6 Q-30 -14 2 -6 Q30 0 62 -8 L62 62 L-62 62Z', '#7D8B5E');
      // bosque de otoño
      [[-50, 10, 8, '#D9822B'], [-38, 6, 7, '#E8B33A'], [-56, 22, 7, '#B5452B'], [-44, 20, 8, '#E8B33A'], [-30, 16, 7, '#D9822B'], [44, 8, 7, '#B5452B'], [54, 14, 8, '#D9822B'], [46, 22, 6, '#E8B33A']].forEach(([x, y, k, f]) => o += r(x - 0.8, y, 1.6, k, '#5B3B22') + c(x, y, k, f));
      [[-22, 8, 16], [56, 2, 14]].forEach(([x, y, h]) => o += p(`M${x} ${y - h} L${x + h / 3} ${y} L${x - h / 3} ${y}Z`, '#3F5B3A'));
      // iglesia románica con campanario lombardo
      const st = '#D8C3A3', sh = '#BFA47F', sl = '#4A4F5A', dk = '#5A4632';
      o += r(0, -4, 30, 18, st) + p('M-2 -4 L15 -14 L32 -4Z', sl) + p('M30 14 L30 0 Q38 0 38 7 L38 14Z', sh) + p('M30 0 Q38 0 38 7 L30 7Z', sl);
      o += r(-12, -36, 13, 50, st) + r(-3, -36, 4, 50, sh) + p('M-13 -36 L-5.5 -44 L2 -36Z', sl);
      [-30, -21, -12].forEach(y => o += r(-9.5, y, 2.6, 5, dk, 'rx="1.3"') + r(-5.6, y, 2.6, 5, dk, 'rx="1.3"'));
      o += r(12, 4, 5, 10, dk, 'rx="2.5"');
      // río y puente románico
      o += p('M-62 34 Q-20 26 10 34 Q40 42 62 32 L62 62 L-62 62Z', '#5C8FB0');
      o += s(ola(-58, 62, 48, 1.4, 10), '#9CC0D6', 1.1);
      o += p('M-46 38 Q-24 14 0 38 L-5 38 Q-24 22 -41 38Z', st);
      o += mariposa(22, -46, 12, '#E8B33A', 12);
      return o;
    },
    paisaje() {
      let o = '';
      o += p('M0 22 L16 8 L28 14 L44 2 L60 12 L76 6 L92 16 L108 6 L124 12 L140 2 L158 12 L176 6 L200 16 L200 31 L0 31Z', 'currentColor', 'opacity=".35"');
      o += r(30, 18, 14, 13, 'currentColor') + p('M29 18 L37 13 L45 18Z', 'currentColor') + r(24, 6, 6, 25, 'currentColor') + p('M23.5 6 L27 2 L30.5 6Z', 'currentColor');
      [[8, 31, 5], [60, 31, 6], [70, 31, 5], [84, 31, 6]].forEach(([x, y, k]) => o += r(x - 0.5, y - k, 1, k, 'currentColor') + c(x, y - k, k * 0.8, 'currentColor', 'opacity=".8"'));
      // Caldea (der.)
      o += p('M140 31 L150 31 L150 22 L156 2 L162 22 L162 31 L172 31 L172 26 Q156 18 140 26Z', 'currentColor');
      [[120, 31, 6], [186, 31, 7], [194, 31, 5]].forEach(([x, y, k]) => o += p(`M${x} ${y - k * 2.4} L${x + k * 0.7} ${y} L${x - k * 0.7} ${y}Z`, 'currentColor'));
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  S.madrid = {
    tema: { tinta: '#A3213A', papel: '#FAF3F1', acento: '#4C7A3A', fondo: '#EED3D3' },
    arte() {
      let o = r(-62, -62, 124, 124, '#CFE3F5');
      // las siete estrellas de la bandera
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.18 + i * 0.105); o += starPath(52 * Math.cos(a) + 6, 52 * Math.sin(a) + 22, 2.6, '#A3213A'); }
      // Puerta de Alcalá
      const pa = '#EADCC4', ps = '#CDBB9C', dk = '#8C7A5E';
      o += r(-54, -12, 108, 30, pa) + r(-56, -16, 112, 5, ps) + p('M-18 -16 L0 -28 L18 -16Z', pa) + r(-6, -32, 12, 6, ps);
      [-30, -12, 6].forEach(x => o += p(`M${x} 18 L${x} 0 Q${x + 6} -8 ${x + 12} 0 L${x + 12} 18Z`, '#9FC0DD'));
      [-48, 38].forEach(x => o += r(x, 0, 10, 18, '#9FC0DD'));
      [-36, -18, 0, 18, 36].forEach(x => o += r(x - 1, -10, 2, 28, dk, 'opacity=".35"'));
      // suelo
      o += r(-62, 18, 124, 44, '#E9D6B8');
      // madroño
      o += p('M22 44 L26 44 L26 10 Q30 2 34 -2 L32 -4 Q26 2 24 8 Q20 0 14 -4 L12 -2 Q20 6 22 12Z', '#6B4A2B');
      [[24, -10, 16], [10, -4, 11], [38, -4, 11], [26, 4, 10]].forEach(([x, y, k]) => o += c(x, y, k, '#4C7A3A'));
      [[16, -12], [28, -16], [36, -6], [20, 0], [8, -6], [32, 4], [42, -12], [26, -4]].forEach(([x, y]) => o += c(x, y, 1.9, '#D7263D'));
      // el oso
      const os = '#5A3A22';
      o += e(8, 26, 8, 13, os, 'transform="rotate(12 8 26)"');
      o += c(11, 10, 6.2, os) + c(7.5, 5, 2.2, os) + c(14, 5, 2.2, os) + e(16.5, 11.5, 3, 2.2, os);
      o += s('M12 18 L22 10', os, 4.2) + s('M10 22 L22 18', os, 4);
      o += r(2, 36, 5, 8, os, 'rx="2"') + r(10, 36, 5, 8, os, 'rx="2"');
      o += r(-6, 44, 40, 7, '#C9BFAE') + r(-4, 51, 36, 11, '#B7AC98');
      o += mariposa(-38, 34, 14, '#E4B547', -12);
      return o;
    },
    paisaje() {
      let o = '';
      // Puerta de Alcalá (izq.)
      o += r(18, 16, 40, 15, 'currentColor') + p('M30 16 L38 10 L46 16Z', 'currentColor');
      // Metrópolis
      o += r(72, 14, 10, 17, 'currentColor') + p('M72 14 Q77 4 82 14Z', 'currentColor') + s('M77 6 L77 2', 'currentColor', 0.6);
      o += r(0, 22, 12, 9, 'currentColor', 'opacity=".7"') + r(86, 20, 12, 11, 'currentColor', 'opacity=".7"');
      // Torres KIO y estadio (der.)
      o += p('M112 31 L116 8 L123 8 L119 31Z', 'currentColor') + p('M138 31 L134 8 L141 8 L145 31Z', 'currentColor');
      o += p('M154 31 L156 22 Q176 14 196 22 L198 31Z', 'currentColor') + s('M156 22 Q176 18 196 22', 'currentColor', 0.6);
      o += r(0, 31, 200, 9, 'currentColor', 'opacity=".5"');
      return o;
    }
  };

  // ---------- próximos destinos ----------
  S.zaragoza = {
    tema: { tinta: '#2F6E5A', papel: '#F3F6F2', acento: '#E5B93C', fondo: '#D7E6DE' },
    arte() {
      let o = r(-62, -62, 124, 124, '#DDEBF2');
      const b = '#E7CFA8';
      o += r(-46, -4, 92, 26, b);
      [[-52, -40], [44, -40], [-32, -30], [24, -30]].forEach(([x, y]) => o += r(x, y, 8, 36 + (y + 40), b) + p(`M${x - 0.5} ${y} L${x + 4} ${y - 9} L${x + 8.5} ${y}Z`, '#2E7D5B'));
      o += p('M-14 -4 Q-14 -24 0 -26 Q14 -24 14 -4Z', '#2E7D5B') + s('M-7 -4 Q-7 -20 0 -26 M7 -4 Q7 -20 0 -26 M0 -4 L0 -26', '#E5B93C', 1.4) + r(-2, -32, 4, 6, b);
      [[-26, '#2D5DA1'], [26, '#2D5DA1']].forEach(([x, f]) => o += p(`M${x - 8} -4 Q${x - 8} -15 ${x} -16 Q${x + 8} -15 ${x + 8} -4Z`, f) + s(`M${x} -4 L${x} -16 M${x - 4} -4 Q${x - 4} -12 ${x} -16 M${x + 4} -4 Q${x + 4} -12 ${x} -16`, '#FFFFFF', 0.9));
      o += r(-62, 22, 124, 40, '#5C8FB0');
      o += r(-62, 22, 124, 7, '#D8BE95');
      for (let x = -56; x < 62; x += 18) o += p(`M${x} 29 L${x} 38 Q${x + 7} 30 ${x + 14} 38 L${x + 14} 29Z`, '#D8BE95');
      o += s(ola(-62, 62, 48, 1.4, 10), '#9CC0D6', 1.1);
      o += mariposa(30, -38, 12, '#E5B93C', 10);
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
