/* Dibujo de los planos y animación de los puntitos */
const NSV = 'http://www.w3.org/2000/svg';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function txt(lineas, x, y, tam, col, peso = 700) { return lineas.map((l, i) => `<text x="${x}" y="${y + i * tam * 1.12}" font-size="${tam}" font-weight="${peso}" fill="${col}" text-anchor="middle">${l}</text>`).join(''); }
/* o: {foco, solo, estado(a)->{f,s,c}, toca} */
const llama = (x, y) => `<g transform="translate(${x - 17} ${y - 20})"><path d="M17 0L35 34H-1Z" fill="#dc2626" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 12V23M17 27.5V29" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></g>`;
function svgPlanta(pl, o = {}) {
  let g = ''; const tc = id => o.toca ? ` role="button" tabindex="0" aria-label="Marcar el incidente en ${nomFoco(id)}" style="cursor:pointer"` : '';
  if (pl === 'ext') {
    const lin = 'fill="none" stroke="#fff" stroke-width="2"';
    g += `<rect x="0" y="52" width="600" height="552" fill="#f0fdf4"/><rect x="4" y="300" width="410" height="112" rx="4" fill="#bbf7d0"/><rect x="4" y="571" width="520" height="30" rx="4" fill="#bbf7d0"/>
      <rect x="24" y="100" width="372" height="200" fill="#2f6fd0" stroke="#fff" stroke-width="2"/><g fill="#8ec1f5" stroke="#fff" stroke-width="2"><path d="M24 138A62 62 0 0 1 24 262M396 138A62 62 0 0 0 396 262"/><circle cx="210" cy="200" r="28"/></g><path d="M210 100V300" ${lin}/>
      <rect x="421" y="100" width="146" height="256" fill="#2f6fd0" stroke="#fff" stroke-width="2"/><g fill="#8ec1f5" stroke="#fff" stroke-width="2"><path d="M432 100A62 62 0 0 0 556 100M432 356A62 62 0 0 1 556 356"/><circle cx="494" cy="228" r="20"/></g><path d="M421 228H567" ${lin}/>
      <rect x="108" y="346" width="252" height="60" fill="#e2e8f0" stroke="#94a3b8"/><rect x="95" y="405" width="390" height="166" fill="#fed7aa" stroke="#c2855a" stroke-width="2"/><path d="M95 405L190 488L95 571M445 405L355 488L445 571M190 488H355M445 405V571" fill="none" stroke="#c2855a"/>
      <rect x="66" y="432" width="29" height="46" fill="#e2e8f0" stroke="#94a3b8"/>`;
    g += txt(['Colegio'], 272, 535, 18, '#7c2d12') + txt(['Porche 1'], 170, 382, 15, '#334155') + txt(['Pista de fútbol'], 210, 90, 15, '#334155') + txt(['Calle'], 584, 470, 13, '#475569');
    g += `<rect x="408" y="56" width="176" height="26" rx="13" fill="#15803d"/>` + txt(['Punto de encuentro'], 496, 74, 15, '#fff', 800);
    return g;
  }
  g += `<rect x="63" y="10" width="513" height="276" fill="#fff" stroke="#475569" stroke-width="2"/>`;
  if (pl !== 'b') { const no = o.foco === 'escE'; g += `<g data-aula="escE"${tc('escE')}><rect x="26" y="60" width="37" height="112" fill="${no ? '#fee2e2' : '#ffedd5'}" stroke="#475569"/>` + [74, 88, 102, 116, 130].map(y => `<path d="M26 ${y}H63" stroke="#94a3b8"/>`).join('') + txt(['Emerg.'], 41, 50, 12, '#9a3412') + (no ? `<path d="M30 66L59 166M59 66L30 166" stroke="#dc2626" stroke-width="4"/>` : '') + '</g>'; }
  else g += `<rect x="95" y="-28" width="235" height="38" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="4 4"/>` + txt(['Porche 1'], 212, -4, 15, '#334155') + txt(['Patio de Infantil'], 300, 312, 15, '#166534');
  const noC = o.foco === 'escC';
  g += `<g data-aula="escC"${tc('escC')}><rect x="${pl === 'b' ? 286 : 318}" y="10" width="${pl === 'b' ? 59 : 67}" height="66" fill="${noC ? '#fee2e2' : '#e0e7ff'}" stroke="#475569"/>` + txt(['Escalera'], pl === 'b' ? 315.5 : 351.5, 28, 13, '#3730a3') + (noC ? `<path d="M${pl === 'b' ? 292 : 324} 34l47 38m0 -38l-47 38" stroke="#dc2626" stroke-width="4"/>` : '') + '</g>';
  AULAS.filter(a => a.pl === pl).forEach(a => {
    const v = ruta(a, o.foco || '').v, fo = o.foco === a.id, e = o.estado ? o.estado(a) : null, ap = o.solo && o.solo !== a.id;
    const mudo = a.tipo === 'z' || a.id === 'alm' || a.id === 'coc' || (a.id === 'com' && !fo && o.solo !== 'com');
    const fill = fo ? '#fecaca' : e ? e.f : ap ? '#f8fafc' : mudo ? CLARO.n : v === 'x' ? '#fee2e2' : CLARO[v], anc = a.x2 - a.x1, largo = Math.max(...a.lin.map(z => z.length)), tam = Math.min(a.tipo === 'g' ? 22 : 17, anc / largo * 1.62);
    const y = a.f === 'n' ? 32 : 'tea p2 i4 i3'.split(' ').includes(a.id) ? 202 : a.lin.length > 1 ? 261 : 276;
    g += `<g data-aula="${a.id}"${tc(a.id)}><rect x="${a.x1}" y="${a.y1}" width="${a.x2 - a.x1}" height="${a.y2 - a.y1}" fill="${fill}" stroke="${o.solo === a.id ? COL[v] : '#475569'}" stroke-width="${o.solo === a.id ? 4 : 1.2}"/>${txt(a.lin, (a.x1 + a.x2) / 2, y, tam, fo ? '#991b1b' : ap ? '#94a3b8' : mudo ? '#475569' : '#0f172a', 800)}${fo ? llama(a.cx, a.f === 'n' ? 84 : 208) : ''}${e && e.s && !fo ? txt([e.s], (a.x1 + a.x2) / 2, a.f === 'n' ? 100 : 218, 26, e.c, 800) : ''}</g>`;
  });
  return g;
}
const lineaRuta = (q, c, w = 3) => `<polyline points="${q.map(p => p.join()).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="7 6" stroke-linejoin="round" opacity=".75"/>`;

class Plano {
  constructor(svg) { this.svg = svg; this.svg.innerHTML = '<g class="pl"></g><g class="ru"></g><g class="pu"></g>'; [this.gp, this.gr, this.gd] = svg.children; this.raf = 0; }
  escena(pl, grupos, o = {}) {
    this.parar(); this.svg.setAttribute('viewBox', VISTA[pl]); this.gp.innerHTML = svgPlanta(pl, o); this.pl = pl;
    this.gr.innerHTML = grupos.map(g => lineaRuta(g.q, COL[g.v], grupos.length === 1 ? 5 : 3)).join(''); this.gd.innerHTML = ''; this.nodos = [];
    grupos.forEach((g, k) => {
      const seg = []; let T = 0; for (let i = 1; i < g.q.length; i++) { const d = Math.hypot(g.q[i][0] - g.q[i - 1][0], g.q[i][1] - g.q[i - 1][1]); seg.push([T, d]); T += d; }
      for (let i = 0; i < g.n; i++) {
        const c = document.createElementNS(NSV, 'circle'); c.setAttribute('r', pl === 'ext' ? 6 : 5); c.setAttribute('fill', COL[g.v]); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 1.5); this.gd.appendChild(c);
        const col = g.casa === false ? 0 : (i % 4 - 1.5) * 12, fil = g.casa === false ? 0 : Math.floor(i / 4) * 12;
        this.nodos.push({ c, g, seg, T, hx: g.q[0][0] + col, hy: g.q[0][1] + fil, casa: g.casa !== false, d: i * (pl === 'ext' ? 17 : 14) + (g.esp || 0), fx: 440 + ((i + k * 3) % 9) * 14, fy: (g.fila || 0) * 20 + 150 + Math.floor(i / 9) * 14 });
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
    const u = {}; R.forEach(r => { const t = r.tramos[r.tramos.length - 1], k = r.v === 'd' ? t.q[0].join() : r.v; (u[k] ??= { v: r.v, q: t.q, n: 0, casa: false }).n += r.a.tipo === 'g' ? 5 : 1; });
    return Object.values(u).map((g, i) => ({ ...g, n: Math.min(g.n, 18), esp: i * 22, fila: [0, 4, 7, 2, 5, 8][i] }));
  }
  const L = R.filter(r => r.a.pl === pl).map(r => ({ v: r.v, q: r.tramos[0].q, n: r.a.tipo === 'g' ? 8 : 4 }));
  if (pl !== 'p2') { const b = R.find(r => r.a.pl !== 'b' && r.a.pl !== pl && r.tramos.some(t => t.pl === pl && r.tramos[0] !== t)); if (b) L.push({ v: b.v, q: b.tramos.find(t => t.pl === pl).q, n: 14, casa: false, esp: 420 }); }
  return L;
}
const tramos = (a, foco) => ruta(a, foco).tramos.map((t, i) => ({ pl: t.pl, g: [{ v: ruta(a, foco).v, q: t.q, n: 10, casa: i === 0, fila: 3 }] }));
