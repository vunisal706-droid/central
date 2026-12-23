/* Equipo directivo: preparar, hacer y evaluar el simulacro. Datos en Firebase (mismo acceso que ReSesiones). */
const FB = { apiKey: 'AIzaSyC7NgtJ1lUecZr5LR3jK1wURfzNIakJ1-8', authDomain: 'gestorpt-7946b.firebaseapp.com', databaseURL: 'https://gestorpt-7946b-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'gestorpt-7946b', appId: '1:415895342026:web:c516c24d7dc27cc89d1d33' };
const RAIZ_S = 'sesionesEval/_simulacros', EQUIPO = { vunisal706: 'Víctor', mrodrod323: 'María', emunrom369: 'Encarna' };
const DEMO = qs.has('demo'); let ST = {}, almacen = null, auth = null, vista = 'lista', act = null, tick = 0, desfase = 0, tab = 'b', miniP = null, online = true;
const ahora = () => Date.now() + desfase, E$ = () => $('#s-equipo');
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fecha = f => f ? f.split('-').reverse().join('/') : 'Sin fecha';
const GRUPOS = FILAS.map(aula); /* en el orden de las filas de la pista */
const esConf = s => s.tipo === 'confinamiento';
const carga = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); });

let abierto = false;
async function abrirEquipo() {
  if (abierto) return; abierto = true;
  if (DEMO) { almacen = { guardar(ruta, v) { const p = ruta.split('/'); let o = ST; p.slice(0, -1).forEach(k => o = o[k] ??= {}); if (v === null) delete o[p.at(-1)]; else o[p.at(-1)] = v; pintarEquipo(); } }; ST = datosDemo(); return pintarEquipo(); }
  E$().innerHTML = '<div class="card">Conectando…</div>';
  try {
    if (!window.firebase) { await carga('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js'); await Promise.all(['auth', 'database'].map(m => carga(`https://www.gstatic.com/firebasejs/10.7.1/firebase-${m}-compat.js`))); }
    const ap = firebase.initializeApp(FB, 'simulacros'); auth = ap.auth(); const db = ap.database();
    almacen = { guardar(ruta, v) { return db.ref(RAIZ_S + '/' + ruta).set(v).catch(() => toast('No se ha podido guardar. Revisa la conexión y el permiso.')); } };
    let ref = null; auth.onAuthStateChanged(u => {
      if (ref) { ref.off(); ref = null; } const id = u && (u.email || '').split('@')[0]; if (!u || !EQUIPO[id]) { if (u) auth.signOut(); return pintarLogin(); }
      E$().innerHTML = '<div class="card">Cargando…</div>'; db.ref('.info/serverTimeOffset').on('value', s => desfase = s.val() || 0);
      db.ref('.info/connected').on('value', s => { online = !!s.val(); const n = $('#net'); if (n) { n.textContent = online ? 'Conectado: los tres veis lo mismo' : 'Sin conexión: sigue marcando, se enviará al volver'; n.classList.toggle('off', !online); } });
      ref = db.ref(RAIZ_S); ref.on('value', s => { ST = s.val() || {}; pintarEquipo(); }, () => { E$().innerHTML = '<div class="card"><h2>Sin permiso</h2><p>Tu usuario no puede abrir los simulacros. Avisa a Víctor.</p></div>'; });
    });
  } catch (e) { abierto = false; E$().innerHTML = '<div class="card"><h2>Sin conexión</h2><p>No se ha podido abrir esta parte. Las rutas y las señales sí funcionan.</p><button class="btn pri" onclick="abrirEquipo()">Reintentar</button></div>'; }
}
function pintarLogin() {
  E$().innerHTML = `<div class="card" style="max-width:440px;margin:0 auto"><h2>Equipo directivo</h2><p style="margin-top:0">Para preparar y dirigir los simulacros.</p><label for="siQuien">¿Quién eres?</label><select id="siQuien">${Object.entries(EQUIPO).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><p></p><label for="siIdea">Tu usuario IdEA</label><input id="siIdea" type="password" autocomplete="off" autocapitalize="off"><p id="siErr" class="nunca" hidden></p><p><button class="btn pri" id="siOk" style="width:100%">Entrar</button></p><p style="margin:0"><a href="?demo" style="color:var(--pri-d);font-weight:700">Ver la demostración, sin usuario</a></p></div>`;
  const s = document.createElement('script'); s.src = '../sustituciones/clave-propia.js?s=' + Date.now(); s.dataset.idea = 'siIdea'; if (!pintarLogin.y) { pintarLogin.y = 1; document.head.appendChild(s); }
  const ent = async () => { const id = $('#siIdea').value.trim().toLowerCase(), er = $('#siErr'), b = $('#siOk'); er.hidden = true; if (id !== $('#siQuien').value) { er.textContent = 'Ese usuario no es el de la persona elegida.'; er.hidden = false; return; } b.disabled = true; b.textContent = 'Comprobando…';
    try { await auth.signInWithEmailAndPassword(id + '@capitulaciones.local', id); } catch (e) { er.textContent = 'No te deja entrar. Si tienes contraseña propia en otras apps del cole, pulsa «Tengo contraseña propia» y escríbela.'; er.hidden = false; b.disabled = false; b.textContent = 'Entrar'; } };
  $('#siOk').onclick = ent; $('#siIdea').onkeydown = e => { if (e.key === 'Enter') ent(); };
}

/* ---------- Pantallas ---------- */
const listaS = () => Object.entries(ST.lista || {}).map(([id, s]) => ({ id, ...s })).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
const sim = () => (ST.lista || {})[act];
const pon = (k, v) => almacen.guardar(`lista/${act}/${k}`, v);
const escribiendo = () => { const a = document.activeElement; return vista !== 'vivo' && a && E$().contains(a) && /INPUT|TEXTAREA/.test(a.tagName) && a.type !== 'checkbox'; };
function pintarEquipo() { if (vista !== 'lista' && !sim()) vista = 'lista'; if (escribiendo()) return; clearInterval(tick); ({ lista: vLista, antes: vAntes, vivo: vVivo, fin: vFin })[vista](); }
const abrir = (id, v) => { act = id; const s = sim(); vista = v || (s.fin ? 'fin' : s.inicio ? 'vivo' : 'antes'); document.activeElement?.blur(); pintarEquipo(); scrollTo(0, 0); };
const totalDe = s => s.totalMano ? s.totalMano * 1000 : s.inicio && s.fin ? s.fin - s.inicio : 0;
function vLista() {
  const L = listaS(), h = L.filter(s => s.fin), mx = Math.max(600e3, ...h.map(totalDe));
  E$().innerHTML = `<div class="card"><div class="fila" style="padding:0;align-items:center"><h2 style="flex:1 1 200px;margin:0">Simulacros</h2><button class="btn pri" id="nuevo">Preparar un simulacro</button>${DEMO ? '<a class="btn" style="text-decoration:none" href="./">Salir de la demostración</a>' : '<button class="btn" id="salir">Salir</button>'}</div>
    ${L.length ? L.map(s => `<div class="sim"><div><b>${INCIDENTES[s.tipo].n}</b><small>${fecha(s.fecha)}${s.hora ? ' · ' + esc(s.hora) : ''}${s.foco ? ' · ' + esc(nomFoco(s.foco)) : ''}</small></div><span class="est ${s.fin ? 'ok' : ''}">${s.fin ? mmss(totalDe(s)) + ' min' : s.inicio ? 'En marcha' : 'Preparado'}</span><button class="btn" data-ab="${s.id}">${s.fin ? 'Ver resultados' : 'Abrir'}</button></div>`).join('') : '<p>Todavía no hay ninguno.</p>'}</div>
    ${h.length > 1 ? `<div class="card"><h2>Comparación</h2><p style="margin:0 0 10px;color:var(--mu)">Referencia del Plan: 10 minutos para todo el edificio.</p>${h.slice(0, 8).reverse().map(s => `<div style="display:grid;grid-template-columns:92px 1fr 56px;gap:8px;align-items:center;margin:6px 0"><span>${fecha(s.fecha).slice(0, 5)}</span><span style="background:#f1f5f9;border-radius:6px;position:relative;height:22px"><i style="position:absolute;inset:0 auto 0 0;width:${totalDe(s) / mx * 100}%;background:${totalDe(s) > 600e3 ? '#dc2626' : '#15803d'};border-radius:6px"></i></span><b>${mmss(totalDe(s))}</b></div>`).join('')}</div>` : ''}`;
  $('#nuevo').onclick = () => { const id = 's' + Date.now().toString(36), d = new Date(); act = id; vista = 'antes'; almacen.guardar('lista/' + id, { tipo: 'incendio', fecha: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, sorpresa: true, grupos: ST.grupos || {}, resp: ST.resp || {} }); };
  if ($('#salir')) $('#salir').onclick = () => auth.signOut(); E$().querySelectorAll('[data-ab]').forEach(b => b.onclick = () => abrir(b.dataset.ab));
}
const volver = '<button class="btn" data-volver>Volver a la lista</button>';
const cablear = () => {
  const s = E$(); s.querySelectorAll('[data-volver]').forEach(b => b.onclick = () => { vista = 'lista'; document.activeElement?.blur(); pintarEquipo(); });
  s.querySelectorAll('[data-k]').forEach(e => e.onchange = () => { const v = e.type === 'checkbox' ? e.checked : e.type === 'number' ? (e.value === '' ? null : Math.max(0, Math.round(+e.value))) : e.value; pon(e.dataset.k, v); if (e.dataset.k.startsWith('grupos/') || e.dataset.k.startsWith('resp/')) almacen.guardar(e.dataset.k, v); });
};
function vAntes() {
  const s = sim(), g = s.grupos || {}, c = s.check || {};
  E$().innerHTML = `<div class="card"><h2>Preparar el simulacro</h2><div class="dos"><div><label for="f1">Tipo</label><select id="f1" data-k="tipo">${Object.entries(INCIDENTES).map(([k, v]) => `<option value="${k}"${s.tipo === k ? ' selected' : ''}>${v.n}</option>`).join('')}</select></div><div><label for="f2">¿Dónde está el incidente?</label><select id="f2" data-k="foco">${opFoco(s.foco)}</select></div><div><label for="f3">Fecha</label><input id="f3" type="date" data-k="fecha" value="${esc(s.fecha)}"></div><div><label for="f4">Hora</label><input id="f4" type="time" data-k="hora" value="${esc(s.hora || '')}"></div></div>
    <label class="chk"><input type="checkbox" data-k="sorpresa" ${s.sorpresa ? 'checked' : ''}>Por sorpresa: el claustro no sabe el día ni la hora</label>
    <p style="margin:4px 0 0"><b>Señal:</b> ${INCIDENTES[s.tipo].senal}. La fecha solo se ve aquí, nunca en la parte del claustro.</p></div>
    <div class="card"><h2>Presentes por grupo</h2><p style="margin:0 0 8px;color:var(--mu)">Solo el número. Resta las ausencias del día.</p><div class="tres">${GRUPOS.map(a => `<div><label for="g${a.id}">${a.nom}</label><input id="g${a.id}" type="number" inputmode="numeric" min="0" max="40" data-k="grupos/${a.id}" value="${g[a.id] ?? ''}"></div>`).join('')}</div></div>
    <div class="card"><h2>Responsables</h2><div class="dos">${RESP.map(([k, n]) => `<div><label for="r${k}">${n}</label><input id="r${k}" data-k="resp/${k}" value="${esc((s.resp || {})[k] || '')}" maxlength="60"></div>`).join('')}</div></div>
    <div class="card"><h2>Antes de empezar</h2>${ANTES.map(([k, n]) => `<label class="chk"><input type="checkbox" data-k="check/${k}" ${c[k] ? 'checked' : ''}>${n}</label>`).join('')}</div>
    <div class="fila"><button class="btn pri" id="ini" style="flex:1 1 260px;font-size:1.15rem">Empezar: suena la señal</button><button class="btn" id="yaHecho">Anotar uno ya hecho</button>${volver}<button class="btn mal" id="borrar">Borrar</button></div>`;
  cablear();
  $('#ini').onclick = async () => { if (await preguntar('¿Empezamos?', 'El cronómetro arranca al pulsar. Hazlo cuando suene la señal.', 'Empezar')) { vista = 'vivo'; tab = 'b'; pon('inicio', ahora()); } };
  $('#yaHecho').onclick = () => { vista = 'fin'; const t = ahora(); almacen.guardar('lista/' + act, { ...sim(), inicio: t, fin: t, totalMano: 0, aMano: true }); };
  $('#borrar').onclick = async () => { if (await preguntar('¿Borrar este simulacro?', 'No se puede recuperar.', 'Borrar')) { const id = act; vista = 'lista'; almacen.guardar('lista/' + id, null); } };
}
/* Estado de un aula en el plano */
const colorDe = s => a => { const rv = (s.rev || {})[a.id], rc = (s.rec || {})[a.id]; if (a.tipo === 'z' || a.id === 'alm') return null; if (a.tipo === 'g' && rc) return rc.falta ? { f: '#fecaca', s: '−' + rc.falta, c: '#991b1b' } : { f: '#bbf7d0', s: '✓', c: '#166534' }; return rv ? { f: a.tipo === 'g' ? '#fef08a' : '#bbf7d0', s: '✓', c: a.tipo === 'g' ? '#854d0e' : '#166534' } : { f: '#fff', s: '', c: '#000' }; };
const revisables = p => AULAS.filter(a => a.pl === p && a.id !== 'cal' && a.id !== 'alm');
function vVivo() {
  const s = sim(), cf = esConf(s), rev = s.rev || {}, rec = s.rec || {}, faltan = GRUPOS.filter(a => rec[a.id]?.falta), ok = GRUPOS.filter(a => rec[a.id] && !rec[a.id].falta).length;
  const tabs = [['b', 'Baja'], ['p1', 'Primera'], ['p2', 'Segunda'], ['pista', cf ? 'Recuento' : 'Pista']];
  const cuenta = p => p === 'pista' ? `${ok}/${GRUPOS.length}` : `${revisables(p).filter(a => rev[a.id]).length}/${revisables(p).length}`;
  E$().innerHTML = `<div class="card crono"><div><div class="reloj" id="reloj">0:00</div><span class="net ${online ? '' : 'off'}" id="net">${DEMO ? 'Demostración' : online ? 'Conectado: los tres veis lo mismo' : 'Sin conexión: sigue marcando, se enviará al volver'}</span></div><div class="fila">${s.tipo === 'terremoto' && !s.sirena ? '<button class="btn pri" id="sale">Suena la sirena: salir</button>' : ''}<button class="btn ${ok === GRUPOS.length ? 'ok' : ''}" id="term">Terminar</button></div></div>
    ${faltan.length ? `<div class="alerta" role="alert"><b>Falta alguien:</b> ${faltan.map(a => `${a.nom} (${rec[a.id].falta})`).join(', ')}</div>` : ''}
    <div class="card dos" style="padding:12px 16px;align-items:end"><div><label for="vf">Incidente en</label><select id="vf" data-k="foco">${opFoco(s.foco)}</select></div><button class="btn" id="env" ${s.foco ? '' : 'disabled'}>Enviar la ruta al claustro</button></div>
    <div class="seg" role="group" aria-label="Zona">${tabs.map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}" aria-pressed="${k === tab}">${n} <small>${cuenta(k)}</small></button>`).join('')}</div>
    <div class="card mini"><svg id="mini" viewBox="${VISTA[tab === 'pista' ? 'b' : tab]}" role="img" aria-label="Estado de las aulas"></svg></div>
    <div class="card">${tab === 'pista' ? GRUPOS.map(a => { const r = rec[a.id], n = (s.grupos || {})[a.id]; return `<div class="au"><div>${a.nom}<small>${n != null ? 'Tienen que ser ' + n : 'Sin número de presentes'}${r ? ' · ' + mmss(r.t - s.inicio) : ''}</small></div>${r ? `<span class="est ${r.falta ? 'mal' : 'ok'}">${r.falta ? (r.falta > 1 ? 'Faltan ' : 'Falta ') + r.falta : 'Están todos'}</span>` : ''}<button class="btn ${r && !r.falta ? '' : 'ok'}" data-rec="${a.id}">${r && !r.falta ? 'Deshacer' : 'Están todos'}</button><button class="btn mal" data-falta="${a.id}">Falta alguien</button></div>`; }).join('')
      : revisables(tab).map(a => `<div class="au"><div>${a.nom}<small>${rev[a.id] ? (cf ? 'Cerrada' : 'Revisada') + ' a los ' + mmss(rev[a.id] - s.inicio) : cf ? 'Sin comprobar' : 'Sin revisar'}</small></div><button class="btn ${rev[a.id] ? '' : 'pri'}" data-rev="${a.id}">${rev[a.id] ? 'Deshacer' : cf ? 'Aula cerrada' : 'Revisada y vacía'}</button></div>`).join('')}</div>`;
  { const p = tab === 'pista' ? 'b' : tab, o = { foco: s.foco || '', estado: colorDe(s) }; $('#mini').innerHTML = svgPlanta(p, o) + rotulos(p, o); } if (tab === 'pista') $('#mini').closest('.card').hidden = true;
  cablear(); const rel = () => { const r = $('#reloj'); if (r) r.textContent = mmss(ahora() - s.inicio); }; rel(); tick = setInterval(rel, 500);
  E$().querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; vVivoLimpio(); });
  E$().querySelectorAll('[data-rev]').forEach(b => b.onclick = () => pon('rev/' + b.dataset.rev, rev[b.dataset.rev] ? null : ahora()));
  E$().querySelectorAll('[data-rec]').forEach(b => b.onclick = () => { const r = rec[b.dataset.rec]; pon('rec/' + b.dataset.rec, r && !r.falta ? null : { t: ahora(), falta: 0 }); });
  E$().querySelectorAll('[data-falta]').forEach(b => b.onclick = () => pon('rec/' + b.dataset.falta, { t: ahora(), falta: Math.min(40, (rec[b.dataset.falta]?.falta || 0) + 1) }));
  if ($('#sale')) $('#sale').onclick = () => pon('sirena', ahora()); $('#env').onclick = () => compartirFoco(s.foco);
  $('#term').onclick = async () => { const p = GRUPOS.length - ok; if (await preguntar('¿Terminar el simulacro?', p ? `Quedan ${p} grupos sin recuento completo.` : 'Todos los grupos están completos.', 'Terminar', 'Seguir')) { vista = 'fin'; pon('fin', ahora()); } };
}
const vVivoLimpio = () => { clearInterval(tick); vVivo(); };
function tiempos(s) {
  const f = p => { const t = revisables(p).map(a => (s.rev || {})[a.id]).filter(Boolean); return t.length ? Math.max(...t) - s.inicio : 0; };
  return [['Planta baja', f('b')], ['Primera planta', f('p1')], ['Segunda planta', f('p2')]];
}
function vFin() {
  const s = sim(), T = totalDe(s), I = s.inc || {}, tp = tiempos(s), min = Math.floor(T / 60000), seg = Math.round(T / 1000) % 60;
  E$().innerHTML = `<div class="card"><h2>${INCIDENTES[s.tipo].n} · ${fecha(s.fecha)}</h2><div class="dos"><div><label for="tm">Minutos en total</label><input id="tm" type="number" min="0" max="120" inputmode="numeric" value="${min}"></div><div><label for="ts">Segundos</label><input id="ts" type="number" min="0" max="59" inputmode="numeric" value="${seg}"></div></div>
    <p style="margin:10px 0 0">${T ? (T <= 600e3 ? 'Dentro de los 10 minutos de referencia del Plan.' : 'Por encima de los 10 minutos de referencia del Plan.') : 'Escribe el tiempo total.'}</p>
    ${s.aMano ? '' : `<div class="tab"><table><tr><th>Planta</th><th>Última aula ${esConf(s) ? 'cerrada' : 'revisada'}</th></tr>${tp.map(([n, t]) => `<tr><td>${n}</td><td>${t ? mmss(t) : 'Sin datos'}</td></tr>`).join('')}</table><h3>Recuento por grupo</h3><table><tr><th>Grupo</th><th>Presentes</th><th>Tiempo</th><th>Resultado</th></tr>${GRUPOS.map(a => { const r = (s.rec || {})[a.id]; return `<tr><td>${a.nom}</td><td>${(s.grupos || {})[a.id] ?? ''}</td><td>${r ? mmss(r.t - s.inicio) : ''}</td><td>${r ? r.falta ? 'Faltaban ' + r.falta : 'Completo' : 'Sin recuento'}</td></tr>`; }).join('')}</table></div>`}</div>
    <div class="card"><h2>¿Qué ha pasado?</h2>${INCID.map(([k, n]) => `<label class="chk"><input type="checkbox" data-k="inc/${k}" ${I[k] ? 'checked' : ''}>${n}</label>`).join('')}<h3><label for="ob" style="font-size:1rem">Observaciones</label></h3><textarea id="ob" data-k="obs" maxlength="1200" placeholder="Sin nombres de alumnado">${esc(s.obs || '')}</textarea><h3><label for="mj" style="font-size:1rem">Propuestas de mejora</label></h3><textarea id="mj" data-k="mejora" maxlength="1200">${esc(s.mejora || '')}</textarea></div>
    <div class="fila"><button class="btn pri" id="pdf">Descargar el acta (PDF)</button><button class="btn" id="sen">Copiar el texto para Séneca</button><button class="btn" id="prep">Cambiar los datos</button>${volver}<button class="btn mal" id="borrar">Borrar</button></div>`;
  cablear(); const gt = () => pon('totalMano', Math.max(0, (+$('#tm').value || 0) * 60 + (+$('#ts').value || 0))); $('#tm').onchange = $('#ts').onchange = gt;
  $('#prep').onclick = () => abrir(act, 'datos'); $('#pdf').onclick = acta; $('#sen').onclick = async () => { await navigator.clipboard.writeText(textoSeneca(sim())).catch(() => { }); toast('Texto copiado. Pégalo en Séneca.'); };
  $('#borrar').onclick = async () => { if (await preguntar('¿Borrar este simulacro?', 'Se pierden sus resultados. No se puede recuperar.', 'Borrar')) { const id = act; vista = 'lista'; almacen.guardar('lista/' + id, null); } };
  $('#prep').onclick = () => { const d = $('#dlg'); d.innerHTML = `<h2>Datos del simulacro</h2><label for="c1">Tipo</label><select id="c1">${Object.entries(INCIDENTES).map(([k, v]) => `<option value="${k}"${s.tipo === k ? ' selected' : ''}>${v.n}</option>`).join('')}</select><p></p><label for="c2">Incidente en</label><select id="c2">${opFoco(s.foco)}</select><p></p><label for="c3">Fecha</label><input id="c3" type="date" value="${esc(s.fecha)}"><p></p><label for="c4">Hora</label><input id="c4" type="time" value="${esc(s.hora || '')}"><p><button class="btn pri" id="c5">Guardar</button></p>`; d.onclose = null; d.onclick = e => { if (e.target === d) d.close(); }; d.showModal(); $('#c5').onclick = () => { const v = { ...sim(), tipo: $('#c1').value, foco: $('#c2').value, fecha: $('#c3').value, hora: $('#c4').value }; d.close(); almacen.guardar('lista/' + act, v); }; };
}
/* ---------- Acta y textos ---------- */
const participantes = s => { const n = Object.values(s.grupos || {}).filter(x => x > 0); return n.length ? n.reduce((a, b) => a + b, 0) : 0; };
function parrafos(s) {
  const T = totalDe(s), n = participantes(s), I = INCID.filter(([k]) => (s.inc || {})[k]).map(x => x[1]), cf = esConf(s), mal = GRUPOS.filter(a => (s.rec || {})[a.id]?.falta);
  return { que: `El ${fecha(s.fecha)}${s.hora ? ', a las ' + s.hora + ' horas,' : ''} se realizó un simulacro de ${INCIDENTES[s.tipo].n.toLowerCase()}${s.sorpresa ? ', sin aviso previo del día ni de la hora' : ''}${s.foco ? '. Lugar supuesto del incidente: ' + nomFoco(s.foco).toLowerCase() : ''}. Señal utilizada: ${INCIDENTES[s.tipo].senal.toLowerCase()}.${n ? ` Participaron ${n} alumnos y alumnas.` : ''}`,
    como: T ? `Tiempo total ${cf ? 'hasta tener todas las aulas cerradas y el recuento hecho' : 'hasta completar el recuento en la pista de baloncesto'}: ${mmss(T)} minutos. ${T <= 600e3 ? 'Está dentro de' : 'Supera'} los 10 minutos de referencia del Plan de Autoprotección.${mal.length ? ' Recuentos incompletos al terminar: ' + mal.map(a => a.nom).join(', ') + '.' : ''}` : '', inc: I };
}
const textoSeneca = s => { const p = parrafos(s); return [p.que, p.como, p.inc.length ? 'Incidencias: ' + p.inc.join('; ') + '.' : 'No se marcaron incidencias.', s.obs ? 'Observaciones: ' + s.obs : '', s.mejora ? 'Propuestas de mejora: ' + s.mejora : ''].filter(Boolean).join('\n\n'); };
async function acta() {
  const b = $('#pdf'), s = sim(); b.disabled = true;
  try {
    if (!window.jspdf) await carga('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    const d = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), M = 20, W = 170; let y = 18; const p = parrafos(s);
    const salto = h => { if (y + h > 278) { d.addPage(); y = 20; } };
    const par = (t, tam = 11, neg = false) => { d.setFont('helvetica', neg ? 'bold' : 'normal'); d.setFontSize(tam); d.splitTextToSize(t, W).forEach(l => { salto(6); d.text(l, M, y); y += tam * .5; }); y += 2; };
    const tit = t => { y += 3; salto(16); d.setTextColor(154, 52, 18); par(t, 12.5, true); d.setTextColor(28, 36, 52); };
    const tabla = (cab, filas, an) => { const fila = (c, h) => { salto(7); d.setFont('helvetica', h ? 'bold' : 'normal'); d.setFontSize(10); if (h) { d.setFillColor(255, 241, 231); d.rect(M, y - 4.6, W, 6.6, 'F'); } let x = M + 2; c.forEach((t, i) => { d.text(String(t), x, y); x += an[i]; }); d.setDrawColor(210); d.line(M, y + 2, M + W, y + 2); y += 6.6; }; y += 2; fila(cab, true); filas.forEach(f => fila(f)); y += 3; };
    try { const im = await (await fetch('logo.png')).blob(), u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(im); }), q = d.getImageProperties(u); d.addImage(u, 'PNG', M, 10, 22, 22 * q.height / q.width); } catch (e) { }
    d.setTextColor(28, 36, 52); d.setFont('helvetica', 'bold'); d.setFontSize(16); d.text('Acta de simulacro', 48, 18); d.setFont('helvetica', 'normal'); d.setFontSize(10.5); d.text('CEIP Capitulaciones · Santa Fe (Granada) · Código 18008853', 48, 25); d.setDrawColor(194, 65, 12); d.setLineWidth(.7); d.line(M, 34, M + W, 34); d.setLineWidth(.2); y = 42;
    tit('Descripción'); par(p.que); if (p.como) par(p.como);
    const R = RESP.filter(([k]) => (s.resp || {})[k]); if (R.length) { tit('Responsables'); tabla(['Función', 'Nombre'], R.map(([k, n]) => [n, s.resp[k]]), [60, 110]); }
    if (!s.aMano) { tit('Tiempos por planta'); tabla(['Planta', esConf(s) ? 'Última aula cerrada' : 'Última aula revisada'], tiempos(s).map(([n, t]) => [n, t ? mmss(t) : 'Sin datos']), [85, 85]); tit('Recuento por grupo'); tabla(['Grupo', 'Presentes', 'Tiempo', 'Resultado'], GRUPOS.map(a => { const r = (s.rec || {})[a.id]; return [a.nom, (s.grupos || {})[a.id] ?? '-', r ? mmss(r.t - s.inicio) : '-', r ? r.falta ? 'Faltaban ' + r.falta : 'Completo' : 'Sin recuento']; }), [60, 32, 32, 46]); }
    tit('Preparación'); const h = ANTES.filter(([k]) => (s.check || {})[k]); par(h.length ? h.map(x => '- ' + x[1] + '.').join('\n') : 'Sin datos anotados.');
    tit('Incidencias'); par(p.inc.length ? p.inc.map(x => '- ' + x + '.').join('\n') : 'No se marcaron incidencias.'); if (s.obs) { tit('Observaciones'); par(s.obs); } if (s.mejora) { tit('Propuestas de mejora'); par(s.mejora); }
    salto(44); y += 8; par('En Santa Fe, a la fecha de la firma.'); y += 22; d.setDrawColor(120); d.line(M, y, M + 75, y); y += 5; par('El director: Víctor Manuel Única Salas');
    const N = d.getNumberOfPages(); for (let i = 1; i <= N; i++) { d.setPage(i); d.setFontSize(9); d.setTextColor(90); d.text(`Página ${i} de ${N}`, 105, 290, { align: 'center' }); }
    d.save(`Acta_simulacro_${s.fecha || ''}.pdf`);
  } catch (e) { console.error(e); toast('No se ha podido crear el PDF. Revisa la conexión.'); } finally { b.disabled = false; }
}
function datosDemo() {
  const g = { i3: 12, i4: 14, i5: 13, tea: 5, p1: 15, p2: 16, p3: 17, p4: 18, p5: 16, p6: 17 }, t = 1.79e12, r = {}, v = {}; GRUPOS.forEach((a, i) => r[a.id] = { t: t + 1000 * (170 + i * 27), falta: 0 }); ['b', 'p1', 'p2'].forEach((p, k) => revisables(p).forEach((a, i) => v[a.id] = t + 1000 * (50 + k * 70 + i * 9)));
  return { grupos: g, lista: { d1: { tipo: 'incendio', foco: 'com', fecha: '2026-03-12', hora: '10:30', sorpresa: true, grupos: g, inicio: t, fin: t + 472e3, rec: r, rev: v, inc: { atasco: true }, obs: 'Ejemplo de demostración.', check: { sirena: true, vias: true } }, d2: { tipo: 'confinamiento', fecha: '2025-11-20', grupos: g, inicio: t, fin: t, totalMano: 645, aMano: true } } };
}
if (DEMO || location.hash === '#equipo') ir('equipo');
if (qs.has('3d')) ir('tres'); /* enlace directo al edificio en 3D */
