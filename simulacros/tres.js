/* Edificio en 3D: todas las clases evacúan a la vez, con las mismas rutas del plano (datos.js) */
let V3 = null, v3carga = null;
const GENTE = { tea: 7 }, POR_CLASE = 14, OFICINAS = ['sec', 'dir', 'prof'];
async function abrir3D() {
  $('#foco3').innerHTML = opFoco(foco); $('#foco3').value = foco;
  if (V3) { V3.poner(foco); V3.seguir(); return; }
  $('#res3').textContent = 'Preparando el edificio…';
  try { await (v3carga ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'three-min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); })); V3 ??= crear3D(); }
  catch (e) { v3carga = null; $('#res3').textContent = 'Este dispositivo no puede mostrar el 3D. Las rutas en el plano sí funcionan.'; $('.visor').hidden = true; return; }
  V3.poner(foco); if (!$('#s-tres').hidden) V3.seguir();
}
function cambiarFoco3(f, andar) { foco = f; $('#foco').value = f; $('#foco3').value = f; if (f && !mi) pl = aula(f)?.pl || SITIO[f]?.[0] || pl; pintarRutas(); V3.poner(f); if (andar) V3.andar(); }
$('#foco3').onchange = e => V3 && cambiarFoco3(e.target.value, true);
$('#play3').onclick = () => V3 && V3.pulsar(); $('#cam3').onclick = () => V3 && V3.centrar(true);
$('#vel3').onclick = e => { if (!V3) return; V3.vel = V3.vel === 1 ? 2 : V3.vel === 2 ? 4 : 1; e.target.textContent = 'x' + V3.vel; };
$('#env3').onclick = () => compartirFoco(foco);

function crear3D() {
  const T = T3, lienzo = $('#lienzo'), PISO = 150, NIV = { b: 0, p1: 1, p2: 2, ext: 0 }, LOSA = 7;
  const W = (x, y, z = 0, h = 0) => new T.Vector3(x - 330, z * PISO + h, y - 60), WE = ([x, y]) => { const [a, b] = enPlano([x, y]); return W(a, b); };
  const ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const esc3 = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 10, 6000), ctl = new T.OrbitControls(cam, lienzo);
  Object.assign(ctl, { enableDamping: true, dampingFactor: .08, minDistance: 500, maxDistance: 2600, maxPolarAngle: 1.45, enablePan: true });
  esc3.add(new T.HemisphereLight(0xffffff, 0xcfdcec, 2.3)); const sol = new T.DirectionalLight(0xfff3df, 1.7); sol.position.set(-450, 1200, -650); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -700, right: 700, top: 800, bottom: -700, far: 3000 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = 2; esc3.add(sol);
  const mat = (c, o = 1) => new T.MeshLambertMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1 || o > .8 });
  const caja3 = (a, b, h, m, y = 0, sombra = true) => { const g = new T.Mesh(new T.BoxGeometry(Math.abs(b.x - a.x), h, Math.abs(b.z - a.z)), m); g.position.set((a.x + b.x) / 2, a.y + y + h / 2, (a.z + b.z) / 2); g.castShadow = sombra; g.receiveShadow = true; esc3.add(g); return g; };
  const rect = (x1, y1, x2, y2, h, m, y) => caja3(WE([x1, y1]), WE([x2, y2]), h, m, y, false);
  /* Patio y pistas */
  rect(-10, 40, 600, 620, 6, mat('#cfe9d6'), -8); rect(574, 40, 604, 620, 1, mat('#c9d0df'), -2);
  const linea = (x1, y1, x2, y2) => rect(Math.min(x1, x2) - 1, Math.min(y1, y2) - 1, Math.max(x1, x2) + 1, Math.max(y1, y2) + 1, .5, mat('#ffffff'), 1.2);
  [[24, 100, 396, 300], [421, 100, 567, 356]].forEach(([a, b, c, d]) => { rect(a, b, c, d, 3, mat('#2f6fd0'), -2); linea(a, b, c, b); linea(a, d, c, d); linea(a, b, a, d); linea(c, b, c, d); });
  linea(210, 100, 210, 300); linea(421, 228, 567, 228);
  FILAS.forEach(id => rect(filaX(id) - 5.6, 106, filaX(id) + 5.6, 350, .5, mat('#a9cdf6'), 1.7));
  const tr = mat('#b08968'), co = mat('#7cc598'); [[30, 330], [12, 360], [40, 385], [30, 520], [46, 560], [540, 460], [556, 510], [536, 556], [20, 600], [560, 600]].forEach(([x, y], i) => { const p = WE([x, y]), t = new T.Mesh(new T.CylinderGeometry(3, 4, 26, 8), tr), c = new T.Mesh(new T.SphereGeometry(i % 2 ? 19 : 23, 14, 10), co); t.position.set(p.x, 11, p.z); c.position.set(p.x, 38, p.z); t.castShadow = c.castShadow = true; esc3.add(t, c); });
  caja3(W(95, -72), W(330, 6), 3, mat('#e9edf6'), -2, false);
  /* Rótulos */
  const rotulo3 = (t, pos, alto, fondo, tinta = '#18235a') => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), f = "700 64px 'Barlow Semi Condensed',Barlow,sans-serif"; x.font = f; const w = Math.ceil(x.measureText(t).width) + 48; c.width = w; c.height = 92; x.font = f; x.fillStyle = fondo; x.beginPath(); x.roundRect(2, 2, w - 4, 88, 44); x.fill(); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, 50);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); s.scale.set(alto * w / 92, alto, 1); s.position.copy(pos); s.renderOrder = 9; esc3.add(s); return s;
  };
  /* Plantas */
  const tocables = [], losetas = {}, muroM = mat('#ffffff', .93), ALTO_M = 17;
  const muro = (x1, y1, x2, y2, z, hueco) => { /* hueco: centro de la puerta a lo largo de x */
    if (hueco != null) { if (hueco - 10 > x1) muro(x1, y1, hueco - 10, y2, z); if (x2 > hueco + 10) muro(hueco + 10, y1, x2, y2, z); return; }
    caja3(W(x1 - .9, y1 - .9, z), W(x2 + .9, y2 + .9, z), ALTO_M, muroM);
  };
  const losaM = [mat('#e6ebf5'), mat('#e6ebf5', .94), mat('#e6ebf5', .94)];
  ['b', 'p1', 'p2'].forEach((p, z) => {
    if (z) { /* hueco de la escalera central */
      [[63, 10, 318, 286], [385, 10, 576, 286], [318, 76, 385, 286]].forEach(([a, b, c, d]) => caja3(W(a, b, z), W(c, d, z), LOSA, losaM[z], -LOSA));
      for (const [x, y] of [[66, 283], [573, 283], [573, 13], [66, 13], [318, 283]]) caja3(W(x - 3, y - 3, z - 1), W(x + 3, y + 3, z - 1), PISO - LOSA, mat('#c4cde0'), 0);
    } else caja3(W(63, 10), W(576, 286), 3, losaM[0], -2);
    AULAS.filter(a => a.pl === p).forEach(a => {
      const l = caja3(W(a.x1 + 1, a.y1 + 1, z), W(a.x2 - 1, a.y2 - 1, z), 1.2, mat('#ffffff'), z ? 0 : 1, false); l.userData.id = a.id; losetas[a.id] = l; tocables.push(l);
      const n = a.f === 'n', dir = ['tea', 'p2', 'i4', 'i3'].includes(a.id), pn = ['com', 'coc'].includes(a.id);
      muro(a.x1, n ? 130 : 166, a.x2, n ? 130 : 166, z, a.dx); muro(a.x1, n ? 10 : 286, a.x2, n ? 10 : 286, z, dir || pn ? a.cx : null); muro(a.x1, a.y1, a.x1, a.y2, z); muro(a.x2, a.y1, a.x2, a.y2, z);
    });
  });
  /* Escaleras: dos tramos por planta */
  const REC = { C: [[352, 66], [335, 20], [369, 20]], E: [[44, 84], [36, 164], [52, 164]] }, escM = { C: mat('#9dbcf5'), E: mat('#f5b48d') };
  const bajada = (k, z) => { const [s, m1, m2] = REC[k], fin = k === 'C' ? (z === 1 ? [330, 66] : s) : s; return [W(...s, z), W(...m1, z - .5), W(...m2, z - .5), W(...fin, z - 1)]; };
  ['C', 'E'].forEach(k => [2, 1].forEach(z => {
    const q = bajada(k, z); [[q[0], q[1]], [q[2], q[3]]].forEach(([a, b]) => { const n = 10; for (let i = 0; i < n; i++) { const c = a.clone().lerp(b, (i + .5) / n), m = new T.Mesh(new T.BoxGeometry(17, 3, Math.abs(b.z - a.z) / n + 2), escM[k]); m.position.set(c.x, c.y - 2, c.z); m.castShadow = m.receiveShadow = true; m.userData.id = 'esc' + k; tocables.push(m); esc3.add(m); } });
    const r = new T.Mesh(new T.BoxGeometry(46, 3, 18), escM[k]); r.position.set((q[1].x + q[2].x) / 2, q[1].y - 2, q[1].z + (k === 'C' ? -6 : 6)); r.castShadow = true; r.userData.id = 'esc' + k; tocables.push(r); esc3.add(r);
    if (k === 'E') { const d = caja3(W(24, 62, z), W(63, 96, z), 3, escM.E, -3); d.userData.id = 'escE'; tocables.push(d); }
  }));
  /* Pasillos y porches que se pueden cortar */
  const inv = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  Object.entries(SITIO).forEach(([id, [p, x, y]]) => { const pas = id[2] === 's', a = id === 'pasb' ? 14 : pas ? 60 : 16, m = caja3(W(x - a, pas ? 132 : y - 14, NIV[p]), W(x + a, pas ? 164 : y + 14, NIV[p]), 3, inv, 1, false); m.receiveShadow = false; m.userData.id = id; tocables.push(m); });
  ['b', 'p1', 'p2'].forEach((p, z) => rotulo3(PLANTAS[p], W(622, 286, z, 26), 26, '#18235a', '#ffffff'));
  rotulo3('Punto de encuentro', WE([494, 70]).setY(74), 28, '#0b8457', '#ffffff');
  const cartel = {}; AULAS.forEach(a => { if (a.tipo === 'g') cartel[a.id] = rotulo3(corto(a.id), W(a.cx, a.cy > 200 ? a.cy - 10 : a.cy, NIV[a.pl], 34), 25, 'rgba(255,255,255,.94)'); });
  /* Obstáculo */
  const fuego = new T.Group(), llamas = []; [['#ea580c', 13, 44, 0, 0], ['#f97316', 10, 34, 12, 5], ['#f97316', 10, 32, -11, 6], ['#facc15', 7, 24, 3, 12], ['#facc15', 6, 20, -4, -9]].forEach(([c, r, h, x, z]) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 9), new T.MeshBasicMaterial({ color: c })); m.position.set(x, h / 2, z); m.userData.h = h; llamas.push(m); fuego.add(m); });
  const aro = new T.Mesh(new T.RingGeometry(20, 26, 40), new T.MeshBasicMaterial({ color: '#dc2626', side: T.DoubleSide, transparent: true, opacity: .8 })); aro.rotation.x = -Math.PI / 2; aro.position.y = 3; fuego.add(aro); fuego.visible = false; esc3.add(fuego); const aviso3 = rotulo3('Obstáculo', new T.Vector3(0, 64, 0), 27, '#dc2626', '#ffffff'); fuego.add(aviso3);
  const lineas = new T.Group(); esc3.add(lineas);

  /* Gente */
  const MAX = 220, D = 8.6, cuerpo = new T.InstancedMesh(new T.CapsuleGeometry(3.3, 6, 4, 10), new T.MeshLambertMaterial(), MAX), cabeza = new T.InstancedMesh(new T.SphereGeometry(3.1, 12, 10), new T.MeshLambertMaterial({ color: '#f3cba5' }), MAX);
  [cuerpo, cabeza].forEach(m => { m.castShadow = true; m.frustumCulled = false; esc3.add(m); });
  let G = [], clases = [], andando3 = false, fin = false, reloj = 0; const o3 = new T.Object3D(), col = new T.Color();
  function camino(R, id, k, n) {
    /* de su sitio en el aula a su sitio en la fila */
    const pts = [], a = R.a; R.tramos.forEach((t, i) => {
      const ant = R.tramos[i - 1];
      if (ant && NIV[ant.pl] > 0) { const e = Math.abs(ant.q.at(-1)[0] - 44) < 5 ? 'E' : 'C'; for (let z = NIV[ant.pl]; z > NIV[t.pl]; z--) pts.push(...bajada(e, z)); }
      const q = t.q.filter(([x, y]) => !(t.pl !== 'ext' && y < 90 && y > 0 && (x === 44 || x === 352 || (x === 330 && y === 50))));
      if (t.pl === 'ext') q.slice(t.q[0][0] === 80 && t.q[0][1] === 455 ? 1 : 0).forEach(p => pts.push(WE(p))); else q.slice(i ? 0 : 1).forEach(p => pts.push(W(...p, NIV[t.pl])));
    });
    pts.pop(); /* el centro de la pista: cada cual va directo a su fila */
    const norte = pts.at(-1).z < WE([0, 100]).z, fx = FILAS.includes(id) ? filaX(id) : 408, paso = 232 / Math.max(13, n - 1), y = norte ? 344 - k * paso : 112 + k * paso;
    if (!norte && pts.at(-1).distanceTo(WE([408, 250])) < 5) pts.pop();
    const borde = norte ? 88 : 368; if (!norte) { const u = pts.at(-1); pts.push(new T.Vector3(u.x, 0, WE([0, borde]).z)); } pts.push(WE([fx, borde]), WE([fx, y])); return pts;
  }
  function preparar() {
    G = []; clases = []; fin = false; reloj = 0; lineas.children.forEach(l => l.geometry.dispose()); lineas.clear();
    AULAS.filter(a => a.tipo === 'g' || OFICINAS.includes(a.id)).forEach(a => {
      const R = ruta(a, foco), n = a.tipo === 'g' ? GENTE[a.id] || POR_CLASE : 1, c = { a, R, n, ya: 0 }; clases.push(c);
      const cols = a.x2 - a.x1 > 80 ? 5 : 4, puerta = R.l.length ? R.tramos[0].q[1] : [a.cx, a.cy];
      const sitios = Array.from({ length: n }, (_, k) => { const f = Math.floor(k / cols), y0 = a.f === 'n' ? 36 : 196; return [a.cx + (k % cols - (cols - 1) / 2) * 15, y0 + f * 22]; }).sort((p, q) => Math.hypot(p[0] - puerta[0], p[1] - puerta[1]) - Math.hypot(q[0] - puerta[0], q[1] - puerta[1]));
      sitios.forEach((s, k) => {
        const g = { c, casa: W(...s, NIV[a.pl]), i: G.length, sale: .3 + k * .22, seg: 0, hecho: false, lado: (k % 2 ? 1 : -1) * 3.6, rumbo: 0 }; g.p = g.casa.clone(); g.v = g.casa.clone();
        if (R.l.length) { g.q = [g.casa, ...camino(R, a.id, k, n)]; const L = g.q.length; g.q.forEach((p, i) => { if (i && i < L - 2) { p.x += g.lado; p.z += g.lado; } }); g.queda = new Array(L).fill(0); for (let i = L - 2; i >= 0; i--) g.queda[i] = g.queda[i + 1] + g.q[i].distanceTo(g.q[i + 1]); g.r = g.queda[0]; }
        G.push(g);
      });
      if (R.l.length && a.tipo === 'g') { const q = camino(R, a.id, 0, n), m = new T.MeshBasicMaterial({ color: COL[R.v], transparent: true, opacity: .55 }); for (let i = 1; i < q.length; i++) { const d = q[i].distanceTo(q[i - 1]); if (d < 1) continue; const s = new T.Mesh(new T.BoxGeometry(2.6, 1, d), m); s.position.copy(q[i]).lerp(q[i - 1], .5); s.position.y += 3; s.lookAt(q[i].x, q[i].y + 3, q[i].z); lineas.add(s); } }
      col.set(R.l.length ? CLARO[R.v] : '#fecaca'); losetas[a.id].material.color.copy(col);
    });
    AULAS.forEach(a => { if (a.tipo !== 'g' && !OFICINAS.includes(a.id)) losetas[a.id].material.color.set('#ffffff'); if (a.id === foco) losetas[a.id].material.color.set('#f87171'); });
    escM.C.color.set(foco === 'escC' ? '#ef4444' : '#9dbcf5'); escM.E.color.set(foco === 'escE' ? '#ef4444' : '#f5b48d');
    cuerpo.count = cabeza.count = G.length; G.forEach(g => cuerpo.setColorAt(g.i, col.set(g.q ? COL[g.c.R.v] : '#dc2626'))); cuerpo.instanceColor.needsUpdate = true;
    fuego.visible = !!foco; if (foco) { const s = SITIO[foco], a = aula(foco); fuego.position.copy(s ? W(s[1], s[2], NIV[s[0]]) : foco === 'escC' ? W(352, 78, 1) : foco === 'escE' ? W(44, 90, 1) : W(a.cx, (a.y1 + a.y2) / 2, NIV[a.pl])); }
    paneles(); botones();
  }
  function paneles() {
    const cl = clases.filter(c => c.a.tipo === 'g').sort((a, b) => FILAS.indexOf(a.a.id) - FILAS.indexOf(b.a.id)), chip = c => `<span class="${c.ya === c.n ? 'ya' : ''}">${corto(c.a.id)}</span>`;
    const bloque = (t, color, l) => l.length ? `<div><h3><i style="background:${color}"></i>${t}</h3><div class="chips">${l.map(chip).join('')}</div></div>` : '';
    const arriba = c => c.a.pl !== 'b', salen = cl.filter(c => c.R.l.length), usaE = c => c.R.l.includes('p1E'), usaC = c => c.R.l.includes('p1C');
    $('#sal3').innerHTML = bloque('Por la escalera de emergencia', COL.e, salen.filter(usaE)) + bloque('Por la escalera central', COL.c, salen.filter(usaC)) + bloque('Planta baja, por el porche 1', COL.c, salen.filter(c => !arriba(c) && c.R.v === 'c')) + bloque('Planta baja, por el patio de Infantil', COL.d, salen.filter(c => !arriba(c) && c.R.v === 'd')) + bloque('Sin salida segura: se quedan en el aula', '#dc2626', cl.filter(c => !c.R.l.length));
    const ya = cl.filter(c => c.ya === c.n).length, quien = foco ? `Obstáculo en: ${nomFoco(foco)}. ` : '';
    $('#res3').textContent = quien + (fin ? (ya === cl.length ? 'Todas las clases están en su fila.' : `${ya} clases en su fila.`) : reloj || andando3 ? `${ya} de ${cl.length} clases en su fila.` : foco ? 'Pulsa «Evacuar» para ver las rutas nuevas.' : 'Pulsa «Evacuar» para ver cómo sale todo el colegio.');
  }
  function botones() { $('#play3 span').textContent = andando3 ? 'Pausa' : fin ? 'Repetir' : reloj ? 'Seguir' : 'Evacuar'; $('#play3 path').setAttribute('d', andando3 ? 'M7 5h4v14H7ZM14 5h4v14h-4Z' : 'M7 4.5v15l12-7.5Z'); $('#env3').hidden = !foco; }
  /* Avanza quien menos camino tiene por delante; el resto espera si lo tiene pegado. Así se forman las colas sin atascos. */
  const tmp = new T.Vector3();
  function pasoSim(dt) {
    reloj += dt; let quedan = 0, cambio = false;
    for (const g of G) {
      if (!g.q || g.hecho) continue; quedan++; if (reloj < g.sale) continue;
      const b = g.q[g.seg + 1], sube = Math.abs(b.y - g.q[g.seg].y) > 5; let libre = true;
      for (const h of G) { if (h === g || !h.q || h.hecho || reloj < h.sale || Math.abs(h.p.y - g.p.y) > 12) continue; const dx = h.p.x - g.p.x, dz = h.p.z - g.p.z; if (dx * dx + dz * dz < D * D && (h.r < g.r - .01 || (Math.abs(h.r - g.r) <= .01 && h.i < g.i))) { libre = false; break; } }
      if (!libre) continue;
      let av = dt * (sube ? 46 : 74); while (av > 0 && !g.hecho) { const c = g.q[g.seg + 1], d = g.p.distanceTo(c); if (d <= av) { g.p.copy(c); av -= d; g.seg++; if (g.seg >= g.q.length - 1) { g.hecho = true; g.c.ya++; if (g.c.ya === g.c.n) cambio = true; } } else { tmp.copy(c).sub(g.p); if (tmp.x || tmp.z) g.rumbo = Math.atan2(tmp.x, tmp.z); g.p.addScaledVector(tmp, av / d); av = 0; } }
      g.r = g.hecho ? 0 : g.queda[g.seg + 1] + g.p.distanceTo(g.q[g.seg + 1]);
    }
    if (!quedan) { fin = true; andando3 = false; botones(); cambio = true; } if (cambio) paneles();
  }
  function pintarGente(t) {
    G.forEach(g => { g.v.lerp(g.p, .35); const mov = andando3 && !g.hecho && g.q && reloj > g.sale; const s = mov ? Math.abs(Math.sin(t * 9 + g.i)) * 1.6 : 0; o3.position.set(g.v.x, g.v.y + 9 + s, g.v.z); o3.rotation.y = g.rumbo; o3.updateMatrix(); cuerpo.setMatrixAt(g.i, o3.matrix); o3.position.y += 9; o3.updateMatrix(); cabeza.setMatrixAt(g.i, o3.matrix); });
    cuerpo.instanceMatrix.needsUpdate = cabeza.instanceMatrix.needsUpdate = true;
  }
  let raf = 0, ult = 0; const calma = quieto();
  function talla() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || (lienzo._w === w && lienzo._h === h)) return; const antes = lienzo._w; lienzo._w = w; lienzo._h = h; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (!antes) centrar(); }
  /* Tres vistas: desde las pistas, desde el patio de Infantil y desde la calle */
  const VISTAS = [[[20, 95, -110], [-520, 800, -1130]], [[30, 120, 10], [-560, 720, 1130]], [[60, 100, -80], [1240, 760, -330]]]; let nv = 0, viaje = null;
  const vista3 = i => { const k = Math.max(1, 1.5 / cam.aspect) ** .85, [c, d] = VISTAS[i]; return [new T.Vector3(...c), new T.Vector3(c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k)]; };
  function centrar(otra) { if (otra === true) nv = (nv + 1) % 3; const [c, p] = vista3(nv); if (otra === true && !calma) viaje = { t: 0, c0: ctl.target.clone(), p0: cam.position.clone(), c, p }; else { ctl.target.copy(c); cam.position.copy(p); ctl.update(); } }
  function viajar(dt) { viaje.t = Math.min(1, viaje.t + dt / 1.1); const e = viaje.t * viaje.t * (3 - 2 * viaje.t), a = viaje.p0.clone().sub(viaje.c0), b = viaje.p.clone().sub(viaje.c), an = Math.atan2(a.x, a.z); let dn = Math.atan2(b.x, b.z) - an; dn = Math.atan2(Math.sin(dn), Math.cos(dn)); const r0 = Math.hypot(a.x, a.z), r = r0 + (Math.hypot(b.x, b.z) - r0) * e, g = an + dn * e; ctl.target.lerpVectors(viaje.c0, viaje.c, e); cam.position.set(ctl.target.x + Math.sin(g) * r, ctl.target.y + a.y + (b.y - a.y) * e, ctl.target.z + Math.cos(g) * r); if (viaje.t === 1) viaje = null; }
  function bucle(n) { raf = requestAnimationFrame(bucle); const dt = Math.min(.05, (n - ult) / 1000 || 0), t = n / 1000; ult = n; talla(); if (andando3) for (let i = 0; i < V.vel * 2; i++) if (!fin) pasoSim(dt / 2); pintarGente(t); if (fuego.visible && !calma) llamas.forEach((m, i) => { const e = 1 + .18 * Math.sin(t * 9 + i * 2); m.scale.y = e; m.position.y = m.userData.h * e / 2; }); if (viaje) viajar(dt); ctl.update(); ren.render(esc3, cam); }
  /* Tocar un sitio (sin arrastrar) pone ahí el obstáculo */
  let baja = null; const rayo = new T.Raycaster(); lienzo.addEventListener('pointerdown', e => { viaje = null; baja = [e.clientX, e.clientY]; });
  lienzo.addEventListener('pointerup', e => { if (!baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 7) return; const r = lienzo.getBoundingClientRect(); let h = null; /* si se toca un muro o un escalón, vale lo que haya más cerca */
    for (const m of [0, 9, 18, 27]) { for (let k = 0; k < (m ? 8 : 1) && !h; k++) { const x = e.clientX + m * Math.cos(k * Math.PI / 4), y = e.clientY + m * Math.sin(k * Math.PI / 4); rayo.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), cam); h = rayo.intersectObjects(tocables, false)[0]; } if (h) break; }
    if (h) { const id = h.object.userData.id; cambiarFoco3(id === foco ? '' : id, true); } });
  const V = { vel: 1, poner(f) { if (V.f === f && G.length) return; V.f = f; andando3 = false; preparar(); }, andar() { if (fin || reloj) preparar(); andando3 = true; botones(); paneles(); }, pulsar() { if (andando3) { andando3 = false; } else { if (fin) preparar(); andando3 = true; } botones(); paneles(); }, seguir() { if (!raf) { ult = performance.now(); raf = requestAnimationFrame(bucle); } }, parar() { cancelAnimationFrame(raf); raf = 0; }, centrar,
    prueba(max = 400) { andando3 = true; let t = 0; while (!fin && t < max) { pasoSim(1 / 30); t += 1 / 30; } pintarGente(0); return { fin, t: Math.round(t), n: G.length, faltan: G.filter(g => g.q && !g.hecho).length, sin: clases.filter(c => !c.R.l.length).map(c => c.a.id) }; } };
  return V;
}
