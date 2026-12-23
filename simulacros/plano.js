/* Dibujo de los planos y animación de los puntitos */
const NSV = 'http://www.w3.org/2000/svg';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Nombre centrado en su hueco (en vertical y en horizontal), con un halo del color del fondo para que se lea sobre las rutas */
const FN = "'Barlow Semi Condensed','Barlow',sans-serif";
const rotulo = (lin, x, y, tam, col, halo) => { const n = lin.length, h = tam * 1.02; return `<g font-family="${FN}" font-weight="700" font-size="${tam.toFixed(1)}" fill="${col}" text-anchor="middle" ${halo ? `stroke="${halo}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"` : ''}>${lin.map((l, i) => `<text x="${x}" y="${(y + (i - (n - 1) / 2) * h + tam * .35).toFixed(1)}">${l}</text>`).join('')}</g>`; };
/* o: {foco, solo, estado(a)->{f,s,c}, toca, fila} */
const llama = (x, y) => `<g transform="translate(${x - 15} ${y - 17})"><path d="M15 0L31 30H-1Z" fill="#dc2626" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 11V20M15 24.5V25.5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></g>`;
const TINTA = '#18235a';
const mudoEn = (a, o) => a.tipo === 'z' || a.id === 'alm' || a.id === 'coc' || (a.id === 'com' && o.foco !== 'com' && o.solo !== 'com');
function rellenoDe(a, o) { const v = ruta(a, o.foco || '').v, e = o.estado ? o.estado(a) : null; return o.foco === a.id ? '#fecaca' : e ? e.f : o.solo && o.solo !== a.id ? '#ffffff' : mudoEn(a, o) ? CLARO.n : v === 'x' ? '#fee2e2' : CLARO[v]; }
function svgPlanta(pl, o = {}) {
  let g = ''; const tc = id => o.toca ? ` class="toca" role="button" tabindex="0" aria-label="Marcar el incidente en ${nomFoco(id)}"` : '';
  if (pl === 'ext') {
    const lin = 'fill="none" stroke="#fff" stroke-width="2"';
    g += `<rect x="0" y="52" width="600" height="552" fill="#e6f4ea"/><rect x="574" y="52" width="26" height="552" fill="#dfe4ee"/><path d="M587 60V600" stroke="#fff" stroke-width="2.5" stroke-dasharray="12 10"/>
      <g fill="#b9e2c6">${[[30, 326], [58, 344], [28, 372], [388, 384], [46, 520], [30, 552], [534, 470], [548, 520], [532, 566]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 11 : 14}"/>`).join('')}</g>
      <rect x="24" y="100" width="372" height="200" rx="5" fill="#2f6fd0" stroke="#fff" stroke-width="3"/><g fill="#8ec1f5" stroke="#fff" stroke-width="2"><path d="M24 138A62 62 0 0 1 24 262M396 138A62 62 0 0 0 396 262"/><circle cx="210" cy="200" r="28"/></g><path d="M210 100V300" ${lin}/>
      <rect x="421" y="100" width="146" height="256" rx="5" fill="#2f6fd0" stroke="#fff" stroke-width="3"/><g fill="#8ec1f5" stroke="#fff" stroke-width="2"><path d="M432 100A62 62 0 0 0 556 100M432 356A62 62 0 0 1 556 356"/><circle cx="494" cy="228" r="20"/></g><path d="M421 228H567" ${lin}/>
      <rect x="108" y="350" width="252" height="62" rx="5" fill="#f4f6fb" stroke="#c3cbdd" stroke-width="1.5"/>
      <rect x="99" y="411" width="390" height="166" rx="8" fill="${TINTA}" opacity=".13"/><rect x="95" y="405" width="390" height="166" rx="8" fill="#fff" stroke="#aab4cd" stroke-width="2"/><rect x="104" y="414" width="372" height="148" rx="4" fill="#eef1f8"/>
      <rect x="66" y="432" width="29" height="46" rx="3" fill="${CLARO.e}" stroke="#aab4cd" stroke-width="1.5"/>`;
    g += FILAS.map(id => `<rect x="${(filaX(id) - 6.6).toFixed(1)}" y="104" width="13.2" height="248" rx="6" fill="#fff" opacity="${o.fila && o.fila !== id ? .28 : .86}"/>`).join('');
    return g;
  }
  g += `<rect x="66" y="15" width="513" height="276" rx="9" fill="${TINTA}" opacity=".12"/><rect x="63" y="10" width="513" height="276" rx="8" fill="#d5dcea"/><rect x="66" y="131" width="507" height="34" fill="#f3f5fa"/><rect x="${pl === 'b' ? 346 : 319}" y="78" width="${pl === 'b' ? 28 : 65}" height="60" fill="#f3f5fa"/>`;
  if (pl === 'b') g += `<rect x="288" y="78" width="60" height="60" fill="#f3f5fa"/><rect x="346" y="12" width="28" height="272" fill="#f3f5fa"/><rect x="95" y="-28" width="235" height="36" rx="5" fill="#f4f6fb" stroke="#c3cbdd" stroke-width="1.5"/>`;
  else { const no = o.foco === 'escE'; g += `<g data-aula="escE"${tc('escE')}><rect x="26" y="60" width="36" height="112" rx="5" fill="${no ? '#fecaca' : CLARO.e}" stroke="#c3cbdd" stroke-width="1.5"/>${[74, 88, 102, 116, 130, 144, 158].map(y => `<path d="M31 ${y}H57" stroke="#fff" stroke-width="3"/>`).join('')}${no ? '<path d="M31 80L57 152M57 80L31 152" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>' : ''}</g>`; }
  const noC = o.foco === 'escC', ex = pl === 'b' ? 287.5 : 319.5, ew = pl === 'b' ? 56 : 64;
  g += `<g data-aula="escC"${tc('escC')}><rect x="${ex}" y="12" width="${ew}" height="64" rx="5" fill="${noC ? '#fecaca' : CLARO.c}"/>${[22, 32, 42, 52, 62].map(y => `<path d="M${ex + 6} ${y}h${ew - 12}" stroke="#fff" stroke-width="3"/>`).join('')}${noC ? `<path d="M${ex + 8} 22l${ew - 16} 44m0 -44l-${ew - 16} 44" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>` : ''}</g>`;
  AULAS.filter(a => a.pl === pl).forEach(a => {
    const v = ruta(a, o.foco || '').v, solo = o.solo === a.id, puerta = PUERTA[a.id] && !mudoEn(a, o);
    g += `<g data-aula="${a.id}"${tc(a.id)}><rect x="${a.x1 + 1.5}" y="${a.y1 + 1.5}" width="${a.x2 - a.x1 - 3}" height="${a.y2 - a.y1 - 3}" rx="5" fill="${rellenoDe(a, o)}" ${solo ? `stroke="${COL[v]}" stroke-width="4"` : ''}/>${puerta ? `<rect x="${a.dx - 8}" y="${a.f === 'n' ? 126 : 165}" width="16" height="4.5" rx="2" fill="${solo || !o.solo ? COL[v] || '#dc2626' : '#aab4cd'}"/>` : ''}</g>`;
  });
  if (o.toca) Object.entries(SITIO).forEach(([id, [p, x, y]]) => { if (p === pl) g += `<g data-aula="${id}"${tc(id)}><rect x="${id[2] === 's' ? x - (id === 'pasb' ? 14 : 34) : x - 14}" y="${id[2] === 's' ? 131 : y - 14}" width="${id[2] === 's' && id !== 'pasb' ? 68 : 28}" height="${id[2] === 's' ? 34 : 28}" fill="#fff" fill-opacity="0"/></g>`; });
  return g;
}
/* Los nombres se pintan los últimos, por encima de rutas y puntitos */
function rotulos(pl, o = {}) {
  if (pl === 'ext') return FILAS.map(id => `<text transform="translate(${(filaX(id) + 4.4).toFixed(1)} 346) rotate(-90)" font-family="${FN}" font-size="13.5" font-weight="700" fill="${o.fila === id ? '#9a3412' : TINTA}" opacity="${o.fila && o.fila !== id ? .75 : 1}">${corto(id)}</text>`).join('')
    + rotulo(['Colegio'], 290, 488, 24, TINTA, '#eef1f8') + rotulo(['Porche 1'], 170, 378, 17, '#475277', '#f4f6fb') + rotulo(['Pista de fútbol'], 210, 268, 20, '#fff', '#2f6fd0') + `<rect x="404" y="58" width="180" height="28" rx="14" fill="#0b8457"/>` + rotulo(['Punto de encuentro'], 494, 72, 17.5, '#fff');
  let g = rotulo(['Escalera'], pl === 'b' ? 315.5 : 351.5, 44, pl === 'b' ? 14.5 : 16, '#1e3a8a', o.foco === 'escC' ? '#fecaca' : CLARO.c);
  if (pl === 'b') g += rotulo(['Porche 1'], 212, -10, 16, '#475277', '#f4f6fb') + rotulo(['Patio de Infantil'], 319, 306, 16, '#0b6b47', '#fff');
  else g += rotulo(['Emerg.'], 44, 48, 13.5, '#9a3412', '#fff');
  if (SITIO[o.foco] && SITIO[o.foco][0] === pl) g += llama(SITIO[o.foco][1], SITIO[o.foco][2]);
  return g + AULAS.filter(a => a.pl === pl).map(a => {
    const fo = o.foco === a.id, e = o.estado ? o.estado(a) : null, ap = o.solo && o.solo !== a.id && !fo, mudo = mudoEn(a, o), x = (a.x1 + a.x2) / 2, y = (a.y1 + a.y2) / 2;
    const largo = Math.max(...a.lin.map(z => z.length)), tam = Math.min(a.tipo === 'g' ? 27 : 19, (a.x2 - a.x1 - 6) / largo * 2.2);
    return rotulo(a.lin, x, y, tam, fo ? '#991b1b' : ap ? '#66718f' : mudo ? '#56617f' : TINTA, rellenoDe(a, o)) + (fo ? llama(x, a.f === 'n' ? 106 : 263) : '') + (e && e.s && !fo ? rotulo([e.s], x, a.f === 'n' ? 106 : 262, 25, e.c) : '');
  }).join('');
}

/* El edificio en volumen: sirve para elegir planta y enseña cómo baja la ruta */
const ISO = { b: 0, p1: 1, p2: 2, ext: 0 }, ALTO = 66;
const iso = (x, y, z = 0) => [x * .5 - y * .3 + 176, x * .1 + y * .235 + 196 - z * ALTO];
const enPlano = ([x, y]) => [(x - 95) / .76 + 63, y < 405 ? (y - 405) * 1.2 + 10 : y < 571 ? (y - 405) * 276 / 166 + 10 : 286 + (y - 571) * 1.3];
const poli = (l, z) => l.map(([x, y]) => iso(x, y, z).map(n => n.toFixed(1)).join()).join(' ');
const caja = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
function svgEdificio(sel, mi, foco) {
  const a = mi && aula(mi), R = a && ruta(a, foco), q4 = (x1, y1, x2, y2) => caja(...enPlano([x1, y1]), ...enPlano([x2, y2]));
  let g = `<g data-p="ext" class="losa${sel === 'ext' ? ' on' : ''}"><polygon points="${poli(q4(6, 92, 574, 600), 0)}" fill="#d9eee0" stroke="${sel === 'ext' ? TINTA : '#fff'}" stroke-width="${sel === 'ext' ? 2.5 : 2}" stroke-linejoin="round"/><polygon points="${poli(q4(24, 100, 396, 300), 0)}" fill="#7fa9e4"/><polygon points="${poli(q4(421, 100, 567, 356), 0)}" fill="#2f6fd0" stroke="#fff" stroke-width="1.5"/></g>`;
  const linea = (l, z) => `<polyline points="${poli(l, z)}" class="flujo" fill="none" stroke="${COL[R.v]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ext = R && R.tramos.find(t => t.pl === 'ext'), aExt = ext ? ext.q.map(enPlano) : []; if (ext) g += linea(aExt, 0);
  ['b', 'p1', 'p2'].forEach((p, z) => {
    const on = p === sel, l = caja(63, 10, 576, 286), t = R && R.tramos.find(t => t.pl === p);
    g += `<g data-p="${p}" class="losa${on ? ' on' : ''}" opacity="${on || (sel === 'ext' && !z) || t ? 1 : .8}">`;
    if (z) g += `<path d="M${iso(63, 286, z).join()}V${iso(63, 286, z - 1)[1] - 8}M${iso(576, 286, z).join()}V${iso(576, 286, z - 1)[1] - 8}M${iso(576, 10, z).join()}V${iso(576, 10, z - 1)[1] - 8}" stroke="#aab4cd" stroke-width="1.5"/>`;
    g += `<polygon points="${poli([[63, 286], [576, 286]], z)} ${iso(576, 286, z).map((n, i) => n + i * 7).join()} ${iso(63, 286, z).map((n, i) => n + i * 7).join()}" fill="${on ? TINTA : '#97a3c0'}"/><polygon points="${poli([[576, 286], [576, 10]], z)} ${iso(576, 10, z).map((n, i) => n + i * 7).join()} ${iso(576, 286, z).map((n, i) => n + i * 7).join()}" fill="${on ? '#2c3a82' : '#b3bdd4'}"/>`;
    g += `<polygon points="${poli(l, z)}" fill="#f3f5fa" stroke="${on ? TINTA : '#aab4cd'}" stroke-width="${on ? 2.5 : 1.2}" stroke-linejoin="round"/>`;
    AULAS.filter(x => x.pl === p).forEach(x => { g += `<polygon points="${poli(caja(x.x1 + 4, x.y1 + 4, x.x2 - 4, x.y2 - 4), z)}" fill="${x.id === foco ? '#ef4444' : x.id === mi ? COL[R.v] || '#dc2626' : on ? (CLARO[ruta(x, foco).v] && !mudoEn(x, { foco }) ? CLARO[ruta(x, foco).v] : '#fff') : '#fff'}"/>`; });
    if (SITIO[foco] && SITIO[foco][0] === p) { const c = iso(SITIO[foco][1], SITIO[foco][2], z); g += `<circle cx="${c[0]}" cy="${c[1]}" r="9" fill="#ef4444" stroke="#fff" stroke-width="3"/>`; }
    if (t) g += linea(t.q, z);
    g += '</g>';
  });
  if (R && a.pl !== 'b') { const e = R.v === 'e', c = e ? [44, 84] : [352, 50]; for (let z = ISO[a.pl]; z > 0; z--) { const A = iso(...c, z), B = z === 1 && !e ? iso(330, 50, 0) : z === 1 ? iso(...(aExt[0] || c), 0) : iso(...c, z - 1); g += `<path d="M${A.join()}L${B.join()}" class="flujo" fill="none" stroke="${COL[R.v]}" stroke-width="4.5" stroke-linecap="round"/>`; } }
  if (R && aExt.length) { const f = iso(...aExt.at(-1), 0); g += `<circle cx="${f[0]}" cy="${f[1]}" r="8" fill="#0b8457" stroke="#fff" stroke-width="3"/>`; }
  return g;
}
/* Sitio de cada fila en el plano del patio y dibujo grande de la pista */
const filaX = id => 421 + 146 * (FILAS.length - .5 - FILAS.indexOf(id)) / FILAS.length;
const filaY = i => 122 + (i % 10) * 18;
const APOYO = 372;
function svgFilas(mi) {
  const W = 40, w = W * FILAS.length, L = 'fill="none" stroke="#fff" stroke-width="3"';
  let g = `<rect x="5" y="5" width="${w}" height="300" rx="8" fill="#2f6fd0"/><g fill="#8ec1f5" stroke="#fff" stroke-width="3"><path d="M95 5A110 82 0 0 0 315 5M95 305A110 82 0 0 1 315 305"/><circle cx="205" cy="155" r="34"/></g><path d="M5 155H${w + 5}" ${L}/>`;
  FILAS.forEach((id, i) => {
    const x = 5 + w - W * (i + .5), yo = mi === id, ap = FILAS.includes(mi) && !yo, l = corto(id).split(' ');
    g += `<rect x="${x - 17}" y="12" width="34" height="286" rx="17" fill="#fff" opacity="${yo ? 1 : ap ? .4 : .88}" ${yo ? 'stroke="#e8590c" stroke-width="4"' : ''}/>`;
    for (let k = 0; k < 9; k++) g += `<circle cx="${x}" cy="${68 + k * 25}" r="8" fill="${yo ? '#e8590c' : TINTA}" opacity="${ap ? .35 : 1}"/>`;
    g += l.length > 1 ? rotulo([l[0]], x, 29, 20, yo ? '#9a3412' : TINTA) + rotulo([l[1]], x, 45, 13, yo ? '#9a3412' : TINTA) : rotulo(l, x, 36, l[0].length > 2 ? 17 : 21, yo ? '#9a3412' : TINTA);
  });
  return `<svg class="pistaf" viewBox="0 0 410 310" role="img" aria-label="Filas en la pista, de derecha a izquierda: ${FILAS.map(corto).join(', ')}">${g}</svg>`;
}
const lineaRuta = (q, c, w = 3) => `<polyline points="${q.map(p => p.join()).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" class="flujo" stroke-linecap="round" stroke-linejoin="round"/>`;

/* Dónde se para cada puntito: en la fila de su clase; quien no es un grupo, al pie de la pista */
const sitio = (g, i, k) => { const s = g.sitios ? g.sitios[i] : [g.fila, i]; return s && FILAS.includes(s[0]) ? { fx: filaX(s[0]), fy: filaY(s[1]) } : { fx: 430 + ((i + k * 4) % 10) * 14, fy: APOYO }; };
class Plano {
  constructor(svg) { this.svg = svg; this.svg.innerHTML = '<g class="pl"></g><g class="ru"></g><g class="pu"></g><g class="ro" pointer-events="none"></g>'; [this.gp, this.gr, this.gd, this.gl] = svg.children; this.raf = 0; }
  escena(pl, grupos, o = {}) {
    this.parar(); this.svg.setAttribute('viewBox', VISTA[pl]); this.gp.innerHTML = svgPlanta(pl, o); this.gl.innerHTML = rotulos(pl, o); this.pl = pl;
    this.gr.innerHTML = grupos.map(g => lineaRuta(g.q, COL[g.v], grupos.length === 1 ? 6 : 3)).join(''); this.gd.innerHTML = ''; this.nodos = [];
    grupos.forEach((g, k) => {
      const seg = []; let T = 0; for (let i = 1; i < g.q.length; i++) { const d = Math.hypot(g.q[i][0] - g.q[i - 1][0], g.q[i][1] - g.q[i - 1][1]); seg.push([T, d]); T += d; }
      for (let i = 0; i < g.n; i++) {
        const c = document.createElementNS(NSV, 'circle'); c.setAttribute('r', pl === 'ext' ? 6 : 5); c.setAttribute('fill', COL[g.v]); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 1.5); this.gd.appendChild(c);
        const col = g.casa === false ? 0 : (i % 4 - 1.5) * 12, fil = g.casa === false ? 0 : Math.floor(i / 4) * 11;
        this.nodos.push({ c, g, seg, T, hx: g.q[0][0] + col, hy: g.q[0][1] + fil, casa: g.casa !== false, d: i * (pl === 'ext' ? 17 : 14) + (g.esp || 0), ...sitio(g, i, k) });
      }
    });
    this.pos(0);
  }
  pos(t, vel = 95) {
    let fin = true;
    this.nodos.forEach(n => {
      const s = t * vel - n.d; let x = n.hx, y = n.hy, op = 1;
      if (s <= 0) { if (t > 0 || !n.casa) fin = t > 0 ? false : fin; if (!n.casa) op = 0; if (t > 0) fin = false; }
      else if (s < n.T) {
        fin = false; let j = 0; while (j < n.seg.length - 1 && s > n.seg[j][0] + n.seg[j][1]) j++;
        const f = (s - n.seg[j][0]) / n.seg[j][1], A = n.g.q[j], B = n.g.q[j + 1], w = j ? 0 : 1 - f;
        x = A[0] + (B[0] - A[0]) * f + (n.hx - n.g.q[0][0]) * w; y = A[1] + (B[1] - A[1]) * f + (n.hy - n.g.q[0][1]) * w;
      } else if (this.pl === 'ext') { const e = Math.min(1, (s - n.T) / 60), B = n.g.q[n.g.q.length - 1]; x = B[0] + (n.fx - B[0]) * e; y = B[1] + (n.fy - B[1]) * e; if (e < 1) fin = false; }
      else op = 0;
      n.c.setAttribute('cx', x.toFixed(1)); n.c.setAttribute('cy', y.toFixed(1)); n.c.setAttribute('opacity', op);
    });
    return fin;
  }
  andar(alFin) {
    this.parar(); if (quieto()) { this.pos(1e4); this.t = setTimeout(() => alFin && alFin(), 1200); return; }
    const t0 = performance.now(); const f = n => { if (this.pos(Math.max(.001, (n - t0) / 1000))) { this.raf = 0; alFin && alFin(); return; } this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f);
  }
  parar() { cancelAnimationFrame(this.raf); clearTimeout(this.t); this.raf = 0; }
}
/* Grupos de puntitos de una planta entera */
const CON_GENTE = a => a.tipo === 'g' || a.tipo === 'a' || ['sec', 'dir', 'prof'].includes(a.id);
function gruposPlanta(pl, foco) {
  const R = AULAS.filter(CON_GENTE).map(a => ruta(a, foco)).filter(r => r.l.length);
  if (pl === 'ext') {
    const u = {}; R.forEach(r => { const t = r.tramos[r.tramos.length - 1], k = r.v === 'd' ? t.q[0].join() : r.v; const g = u[k] ??= { v: r.v, q: t.q, casa: false, sitios: [] }; if (r.a.tipo === 'g') for (let i = 0; i < 9; i++) g.sitios.push([r.a.id, i]); else g.sitios.push(['', 0]); });
    return Object.values(u).map((g, i) => ({ ...g, n: g.sitios.length, esp: i * 22 }));
  }
  const L = R.filter(r => r.a.pl === pl).map(r => ({ v: r.v, q: r.tramos[0].q, n: r.a.tipo === 'g' ? 8 : 4 }));
  if (pl !== 'p2') { const b = R.find(r => r.a.pl !== 'b' && r.a.pl !== pl && r.tramos.some(t => t.pl === pl && r.tramos[0] !== t)); if (b) L.push({ v: b.v, q: b.tramos.find(t => t.pl === pl).q, n: 14, casa: false, esp: 420 }); }
  return L;
}
const tramos = (a, foco) => ruta(a, foco).tramos.map((t, i) => ({ pl: t.pl, g: [{ v: ruta(a, foco).v, q: t.q, n: 10, casa: i === 0, fila: a.id }] }));
