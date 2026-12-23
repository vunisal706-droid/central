/* Planos, aulas, rutas e incidentes. Fuente: Plan de Autoprotección 2026/27 y correcciones de Dirección (23/12/2026). */
const VALIDADO = true; /* rutas validadas por Dirección el 23/12/2026; con false vuelven el aviso y el «Borrador» de las hojas */
const N = [10, 130], S = [166, 286], CY = 148;
const COL = { e: '#e8590c', c: '#2563eb', d: '#0b8457' };
const CLARO = { e: '#ffe3d1', c: '#d8e6ff', d: '#cdf1df', n: '#ffffff' };
const VIA = { e: 'Escalera de emergencia', c: 'Escalera central o porche 1', d: 'Patio de Infantil' };
/* id, planta, x1, x2, fila, vía (e emergencia · c central/porche 1 · d directa), nombre, líneas del plano, tipo (g grupo · a apoyo · s sala) */
const AULAS = [
  ['tea', 'b', 63, 140, S, 'd', 'Aula TEA', ['TEA'], 'g'], ['p2', 'b', 140, 230, S, 'd', '2.º de Primaria', ['2.º'], 'g'],
  ['i4', 'b', 375, 487, S, 'd', 'Infantil 4 años', ['4 años'], 'g'], ['i3', 'b', 487, 576, S, 'd', 'Infantil 3 años', ['3 años'], 'g'],
  ['p1', 'b', 375, 487, N, 'c', '1.º de Primaria', ['1.º'], 'g'], ['i5', 'b', 487, 576, N, 'c', 'Infantil 5 años', ['5 años'], 'g'],
  ['coc', 'b', 63, 125, N, 'c', 'Cocina', ['Cocina'], 's'], ['com', 'b', 125, 286, N, 'c', 'Comedor', ['Comedor'], 's'],
  ['asb', 'b', 230, 286, S, 'c', 'Aseos de la planta baja', ['Aseos'], 'z'], ['cal', 'b', 286, 345, S, 'c', 'Sala de calderas', ['Calderas'], 'z'],
  ['as1', 'p1', 318, 385, S, 'c', 'Aseos de la primera planta', ['Aseos'], 'z'], ['as2', 'p2', 318, 385, S, 'c', 'Aseos de la segunda planta', ['Aseos'], 'z'],
  ['rel', 'p1', 63, 190, N, 'e', 'Religión', ['Religión'], 'a'], ['p4', 'p1', 63, 190, S, 'e', '4.º de Primaria', ['4.º'], 'g'],
  ['pt', 'p1', 190, 255, N, 'c', 'Aula de PT', ['PT'], 'a'], ['fut', 'p1', 255, 318, N, 'c', 'Aula del Futuro', ['Aula', 'Futuro'], 'a'],
  ['p3', 'p1', 190, 318, S, 'c', '3.º de Primaria', ['3.º'], 'g'], ['sec', 'p1', 385, 450, N, 'c', 'Secretaría', ['Secretaría'], 's'],
  ['dir', 'p1', 385, 450, S, 'c', 'Dirección', ['Dirección'], 's'], ['prof', 'p1', 450, 576, S, 'c', 'Sala de profesorado', ['Sala de', 'profesorado'], 's'],
  ['alm', 'p1', 450, 576, N, 'c', 'Almacén', ['Almacén'], 's'],
  ['p5', 'p2', 63, 190, N, 'e', '5.º de Primaria', ['5.º'], 'g'], ['p6', 'p2', 63, 190, S, 'e', '6.º de Primaria', ['6.º'], 'g'],
  ['zto', 'p2', 190, 255, N, 'e', 'Refuerzo ZTS (junto a 5.º)', ['Ref.', 'ZTS'], 'a'], ['bib', 'p2', 190, 318, S, 'e', 'Biblioteca', ['Biblioteca'], 'a'],
  ['cas', 'p2', 255, 318, N, 'c', 'Casita de la Igualdad y convivencia', ['Casita', 'Igualdad'], 'a'], ['al', 'p2', 385, 450, N, 'c', 'Audición y Lenguaje', ['AL'], 'a'],
  ['inf', 'p2', 450, 576, N, 'c', 'Informática y Religión evangélica', ['Informática', 'Rel. evang.'], 'a'], ['zte', 'p2', 385, 450, S, 'c', 'Refuerzo ZTS (enfrente de AL)', ['Ref.', 'ZTS'], 'a'],
  ['mus', 'p2', 450, 576, S, 'c', 'Música y Educación Física', ['Música y', 'Ed. Física'], 'a']
].map(([id, pl, x1, x2, f, via, nom, lin, tipo]) => ({ id, pl, x1, x2, y1: f[0], y2: f[1], f: f === N ? 'n' : 's', via, nom, lin, tipo }));
const PLANTAS = { b: 'Planta baja', p1: 'Primera planta', p2: 'Segunda planta', ext: 'Patio' };
const VISTA = { b: '20 -30 562 350', p1: '20 -2 562 298', p2: '20 -2 562 298', ext: '0 52 600 552' };
const aula = id => AULAS.find(a => a.id === id);

/* ---------- Red de recorridos ----------
   Nodos: [planta, x, y]. La ruta de cada aula es el camino más corto que se aleja del incidente. */
const ZONAS = { escC: 'Escalera central', escE: 'Escalera de emergencia', pas2: 'Pasillo de la segunda planta', pas1: 'Pasillo de la primera planta', pasb: 'Pasillo de la planta baja, junto a 1.º y 4 años', por1: 'Porche 1', por2: 'Porche 2 (salida al patio de Infantil)' };
const SITIO = { pas2: ['p2', 236, 148], pas1: ['p1', 236, 148], pasb: ['b', 376, 148], por1: ['b', 360, -8], por2: ['b', 360, 276] }; /* dónde se dibuja el obstáculo */
const NODOS = {}, ARISTAS = {};
const nodo = (id, pl, x, y) => { NODOS[id] = { id, pl, x, y }; ARISTAS[id] = []; };
const une = (a, b, c) => { const A = NODOS[a], B = NODOS[b], k = c ?? Math.hypot(A.x - B.x, A.y - B.y); ARISTAS[a].push([b, k]); ARISTAS[b].push([a, k]); };
const cadena = (...l) => { for (let i = 1; i < l.length; i++) une(l[i - 1], l[i]); };
const extX = x => Math.round(95 + (x - 63) * .76);
['p1', 'p2'].forEach(p => {
  [44, 176, 204, 269, 352, 399, 464].forEach(x => nodo(p + 'k' + x, p, x, CY));
  cadena(...[44, 176, 204, 269, 352, 399, 464].map(x => p + 'k' + x));
  nodo(p + 'E', p, 44, 84); nodo(p + 'C', p, 352, 50); cadena(p + 'k44', p + 'E'); cadena(p + 'k352', p + 'C');
});
[144, 224, 260, 330, 360, 389, 501].forEach(x => nodo('bk' + x, 'b', x, CY)); cadena(...[144, 224, 260, 330, 360, 389, 501].map(x => 'bk' + x));
/* un punto a mitad de pasillo, para poder cortarlo */
[['p1', 204, 269], ['p2', 204, 269], ['b', 360, 389]].forEach(([p, a, b]) => { const A = p + 'k' + a, B = p + 'k' + b; [[A, B], [B, A]].forEach(([x, y]) => { ARISTAS[x] = ARISTAS[x].filter(z => z[0] !== y); }); nodo(p + 'M', p, p === 'b' ? 376 : 236, CY); cadena(A, p + 'M', B); });
nodo('bC', 'b', 330, 50); cadena('bC', 'bk330'); une('p1C', 'bC', 100); une('p2C', 'p1C', 100); une('p2E', 'p1E', 100);
nodo('bP1', 'b', 360, -18); nodo('bP2', 'b', 360, 312); cadena('bk360', 'bP1'); cadena('bk360', 'bP2');
/* Exterior */
nodo('xE', 'ext', 80, 455); une('p1E', 'xE', 100); nodo('x1', 'ext', 12, 420); nodo('x2', 'ext', 12, 88); nodo('x3', 'ext', 494, 88); nodo('xB', 'ext', 494, 190);
cadena('xE', 'x1', 'x2', 'x3', 'xB'); [['x1', 'x2'], ['x2', 'x3']].forEach(([a, b]) => [[a, b], [b, a]].forEach(([p, q]) => { const e = ARISTAS[p].find(z => z[0] === q); e[1] *= .35; }));
nodo('xP1', 'ext', extX(360), 402); une('bP1', 'xP1', 20); nodo('xc', 'ext', extX(206), 402); nodo('xc2', 'ext', extX(206), 324); nodo('x4', 'ext', extX(360), 324); nodo('x5', 'ext', 408, 324); nodo('x6', 'ext', 408, 250);
cadena('xP1', 'x4', 'x5', 'x6', 'xB'); cadena('xc', 'xc2', 'x4');
const SUR = { tea: 101, p2: 185, bP2: 360, i4: 431, i3: 531 };
Object.entries(SUR).forEach(([k, x]) => nodo('s' + k, 'ext', extX(x), 592)); nodo('x7', 'ext', 508, 592); nodo('x8', 'ext', 508, 380);
cadena('stea', 'sp2', 'sbP2', 'si4', 'si3', 'x7', 'x8', 'xB'); une('bP2', 'sbP2', 25);
/* Aulas */
const PUERTA = { tea: 144, p2: 224, i4: 389, i3: 501, p1: 389, i5: 501, com: 260, asb: 260, rel: 176, p4: 176, pt: 204, fut: 269, p3: 204, as1: 352, sec: 399, dir: 399, prof: 464, alm: 464, p5: 176, p6: 176, zto: 204, bib: 204, cas: 269, as2: 352, al: 399, inf: 464, zte: 399, mus: 464 };
AULAS.forEach(a => {
  a.cx = (a.x1 + a.x2) / 2; a.cy = ['com', 'coc'].includes(a.id) ? 34 : a.f === 'n' ? 100 : ['tea', 'p2', 'i4', 'i3'].includes(a.id) ? 250 : 182; /* el nombre va en el centro; la salida empieza debajo o encima */ nodo('r' + a.id, a.pl, a.cx, a.cy);
  if (PUERTA[a.id]) { a.dx = Math.max(a.x1 + 10, Math.min(a.x2 - 10, PUERTA[a.id])); nodo('d' + a.id, a.pl, a.dx, a.f === 'n' ? 124 : 172); cadena('r' + a.id, 'd' + a.id, a.pl + 'k' + PUERTA[a.id]); }
  if (['tea', 'p2', 'i4', 'i3'].includes(a.id)) { nodo('o' + a.id, 'b', a.cx, 312); cadena('r' + a.id, 'o' + a.id); une('o' + a.id, 's' + a.id, 25); }
});
nodo('ocom', 'b', 206, -18); cadena('rcom', 'ocom'); une('ocom', 'xc', 20); nodo('ococ', 'b', 94, -18); cadena('rcoc', 'ococ'); une('ococ', 'xc', 90); une('rcoc', 'rcom', 80);

/* Qué se cierra (Infinity) y qué se evita según dónde está el incidente */
function pesos(foco) {
  const p = {}; if (!foco) return p; const pon = (v, ...l) => l.forEach(k => { p[k] = Math.max(p[k] || 0, v); });
  if (foco === 'escC') { pon(Infinity, 'p1C', 'p2C', 'bC'); return p; }
  if (foco === 'escE') { pon(Infinity, 'p1E', 'p2E', 'xE'); return p; }
  if (SITIO[foco]) { pon(Infinity, { pas1: 'p1M', pas2: 'p2M', pasb: 'bM', por1: 'bP1', por2: 'bP2' }[foco]); return p; }
  const a = aula(foco); pon(Infinity, 'r' + foco);
  if (PUERTA[foco]) pon(3000, a.pl + 'k' + PUERTA[foco]);
  if (a.pl !== 'b') { if (Math.abs(PUERTA[foco] - 352) < 90) pon(900, a.pl + 'C'); if (a.x1 === 63) pon(900, a.pl + 'E'); }
  if (foco === 'coc') pon(3000, 'xE', 'xc');                     /* la escalera de emergencia baja junto a la cocina */
  if (foco === 'com') pon(3000, 'bk330', 'bC', 'xc');     /* la escalera central da al comedor; 1.º y 5 años sí salen por la entrada principal (porche 1), indicado por Dirección */
  if (foco === 'cal') pon(3000, 'bk330', 'bk360', 'bC', 'bP2', 'sbP2'); /* calderas: vestíbulo, escalera central y porche 2 */
  if (foco === 'tea') pon(900, 'xE'); if (foco === 'asb') pon(900, 'bk330', 'bC');
  return p;
}
function calcular(a, foco) {
  const P = pesos(foco), X = {}; /* sin incidente en medio, manda la vía del Plan */
  if (a.pl !== 'b') (a.via === 'e' ? ['p1C', 'p2C'] : ['p1E', 'p2E']).forEach(k => { X[k] = 300; }); else if (a.via === 'd') X['bk' + PUERTA[a.id]] = 600;
  const ini = 'r' + a.id, D = { [ini]: 0 }, prev = {}, hecho = new Set();
  for (;;) {
    let u = null; for (const k in D) if (!hecho.has(k) && (u === null || D[k] < D[u])) u = k;
    if (u === null || D[u] === Infinity) return null; if (u === 'xB') break; hecho.add(u);
    for (const [v, c] of ARISTAS[u]) {
      const paso = v[0] === 'r' ? (NODOS['o' + v.slice(1)] && ['i4', 'i3', 'p2', 'tea'].includes(v.slice(1)) ? 400 : 1e5) : 0; /* cruzar un aula solo si hace falta */
      const n = D[u] + c + paso + (P[v] || 0) + (X[v] || 0); if (n < (D[v] ?? Infinity)) { D[v] = n; prev[v] = u; }
    }
  }
  const l = []; for (let k = 'xB'; k; k = prev[k]) l.unshift(k); const nd = l.map(k => NODOS[k]);
  const v = l.includes('xE') ? 'e' : l.some(k => 'stea sp2 sbP2 si4 si3'.split(' ').includes(k)) ? 'd' : 'c';
  const tramos = []; nd.forEach(n => { const t = tramos[tramos.length - 1]; if (t && t.pl === n.pl) t.q.push([n.x, n.y]); else tramos.push({ pl: n.pl, q: [[n.x, n.y]] }); });
  const cerca = a.id !== foco && l.slice(1).some(k => P[k] >= 3000 && k !== a.pl + 'k' + PUERTA[a.id]);
  return { a, v, l, tramos: tramos.filter(t => t.q.length > 1), cerca, cruza: l.slice(1).filter(k => k[0] === 'r').map(k => k.slice(1)) };
}
const memo = {}; const ruta = (a, foco) => memo[a.id + foco] ??= calcular(a, foco) || { a, v: 'x', l: [], tramos: [], cerca: true, cruza: [] };
/* Instrucciones con palabras */
function pasosRuta(a, foco) {
  const R = ruta(a, foco), l = R.l, p = []; if (!l.length) return ['No hay salida segura: quedaos en el aula con la puerta cerrada, tapad las rendijas y haceos ver por la ventana.'];
  const directo = l[1] === 'o' + a.id;
  if (directo) p.push(a.id === 'com' || a.id === 'coc' ? 'Salid por la puerta que da al porche 1.' : 'Salid por la puerta de la clase que da al patio de Infantil.');
  else if (a.pl !== 'b') { p.push(R.v === 'e' ? 'Salid al pasillo e id a la escalera de emergencia.' : 'Salid al pasillo e id a la escalera central.', 'Bajad pegados a la pared, sin adelantar a nadie.'); }
  else p.push('Salid al pasillo.');
  if (!directo) { if (R.cruza.length) p.push('Cruzad la clase de ' + aula(R.cruza[0]).nom.replace('Infantil ', '') + ' y salid por su puerta al patio de Infantil.'); else if (l.includes('bP2')) p.push('Salid por el porche 2, al patio de Infantil.'); else if (l.includes('bP1')) p.push('Salid por el porche 1.'); }
  if (R.v === 'e') p.push('Rodead la pista de fútbol por fuera, sin cruzarla.'); else if (R.v === 'd') p.push('Rodead el edificio por el lado de la calle' + (foco === 'cal' ? ', separados de la fachada.' : '.')); else p.push('Pasad entre el edificio y la pista de fútbol.');
  p.push(textoFila(a)); return p;
}
/* Filas en la pista de baloncesto, de derecha a izquierda, perpendiculares a la línea central */
const FILAS = ['tea', 'i3', 'i4', 'i5', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
const corto = id => aula(id).nom.replace('Infantil ', '').replace(' de Primaria', '').replace('Aula ', '');
function textoFila(a) {
  const i = FILAS.indexOf(a.id); if (i < 0) return a.tipo === 'a' || a.id === 'com' ? 'Pista de baloncesto: cada alumno, a la fila de su clase. Recuento.' : 'Pista de baloncesto: recuento.';
  const v = [FILAS[i - 1], FILAS[i + 1]].filter(Boolean).map(corto);
  return `Pista de baloncesto: vuestra fila es la ${i ? i + 1 + '.ª' : 'primera'} empezando por la derecha, ${v.length > 1 ? 'entre ' + v.join(' y ') : 'al lado de ' + v[0]}. Recuento.`;
}
const nomFoco = f => !f ? '' : ZONAS[f] || aula(f).nom;

const INCIDENTES = {
  incendio: { n: 'Incendio', corto: 'Salir', sonido: 'continua', senal: 'Sirena continua', senalTxt: 'Suena sin parar. Hay que salir.',
    pasos: ['Se deja todo y se sale en fila por la ruta de la clase.', 'El maestro o la maestra cierra ventanas y puerta, sin llave, y cuelga «Aula revisada».', 'Si hay humo: agachados, pegados a la pared y tapando nariz y boca. Si el humo está en la ruta, por la otra escalera.', 'Si no se puede salir: aula cerrada, rendijas tapadas con ropa mojada y hacerse ver por la ventana.', 'En la pista de baloncesto, recuento.'],
    nunca: 'Usar el ascensor, abrir una puerta caliente o volver a por cosas.' },
  terremoto: { n: 'Terremoto', corto: 'Protegerse', sonido: 'terremoto', senal: 'Toques cortos, de dos en dos', senalTxt: 'Solo en el simulacro, unos 20 segundos: marcan lo que dura el temblor. En un terremoto real no hay sirena: avisan el propio temblor o la alerta del móvil. En los dos casos, si después suena la sirena continua, hay que salir.',
    pasos: ['Agacharse, cubrirse debajo de la mesa y agarrarse, protegiendo cabeza y nuca, lejos de ventanas y estanterías.', 'El maestro o la maestra abre la puerta para que no se bloquee. Nadie sale mientras tiembla.', 'En el patio: quedarse fuera, lejos de muros, árboles y cables.', 'Si suena la sirena continua, se sale por la ruta de la clase.', 'Si hay réplicas, agacharse donde se esté. Nadie vuelve a entrar sin permiso.'],
    nunca: 'Ponerse bajo el marco de la puerta, salir corriendo mientras tiembla o usar el ascensor.' },
  confinamiento: { n: 'Confinamiento', corto: 'Quedarse dentro', sonido: 'tres', senal: 'Tres toques de 2 segundos', senalTxt: 'Suena, para, suena, para y suena. Hay que quedarse dentro.',
    pasos: ['Quien esté fuera entra al edificio y va al aula más cercana.', 'Puertas y ventanas cerradas, persianas bajadas y lejos de los cristales.', 'Se pasa lista y se comunica a Dirección quién está en el aula.', 'Si hay una persona peligrosa: puerta con llave, luces apagadas, silencio y no abrir a nadie.', 'Se espera hasta que Dirección diga que ha terminado.'],
    nunca: 'Salir al pasillo a mirar o abrir sin confirmación.' },
  objeto: { n: 'Objeto sospechoso o amenaza', corto: 'Alejarse y salir', sonido: 'continua', senal: 'Sirena continua', senalTxt: 'Suena sin parar. Hay que salir.',
    pasos: ['No tocarlo ni moverlo. Alejarse y avisar a Dirección.', 'Si es una llamada: no colgar y anotar hora, mensaje, voz y ruidos de fondo.', 'Al salir se dejan puertas y ventanas abiertas.', 'El grupo se coloca lo más lejos posible del edificio.', 'Solo la Policía revisa el edificio.'],
    nunca: 'Tocar el objeto o usar el móvil cerca de él.' },
  gas: { n: 'Fuga de gas', corto: 'Ventilar y salir', sonido: 'continua', senal: 'Sirena continua, si hay que salir', senalTxt: 'Suena sin parar solo si Dirección ordena la evacuación.',
    pasos: ['No encender ni apagar luces ni aparatos eléctricos.', 'Abrir las ventanas y avisar a Dirección.', 'La persona encargada cierra la llave del gas y corta la luz.', 'Si suena la sirena continua, se sale por la ruta de la clase.'],
    nunca: 'Tocar interruptores, usar el ascensor o el móvil en la zona.' }
};
const ANTES = [['aviso', 'Comunicado a Protección Civil, Bomberos y Policía Local'], ['familias', 'Familias informadas la semana anterior, sin día ni hora'], ['claustro', 'Rutas y señales repasadas con el claustro y el alumnado'], ['sirena', 'Sirena y pulsadores comprobados'], ['vias', 'Pasillos, escaleras y salidas despejados'], ['carteles', 'Carteles «Aula revisada» en todas las aulas'], ['equipos', 'Responsables de planta y de pista avisados'], ['apoyo', 'Previsto quién acompaña a TEA y a quien tenga movilidad reducida']];
const INCID = [['sirena', 'La sirena no se oyó bien en alguna zona'], ['puerta', 'Alguna puerta cerrada o difícil de abrir'], ['atasco', 'Atasco en una escalera o pasillo'], ['ruta', 'Algún grupo fue por otra ruta'], ['carrera', 'Carreras, empujones o adelantamientos'], ['cartel', 'Faltó cerrar o señalizar algún aula'], ['recuento', 'El recuento tardó o no cuadró'], ['miedo', 'Alumnado asustado o que necesitó ayuda'], ['caida', 'Caídas o golpes'], ['fuera', 'Personas que no participaron o no se enteraron']];
const RESP = [['baja', 'Planta baja'], ['primera', 'Primera planta'], ['segunda', 'Segunda planta'], ['pista', 'Recuento en la pista']];
if (typeof module !== 'undefined') module.exports = { AULAS, ruta, pasosRuta, nomFoco, aula };
