const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k, d) { try { return JSON.parse(localStorage.getItem('simu-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('simu-' + k, JSON.stringify(v)); } catch (e) { } } };
const toast = t => { const e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', 3200); };
/* Diálogo propio (sin alert/confirm del navegador) */
const preguntar = (tit, txt, si, no = 'Cancelar') => new Promise(ok => { const d = $('#dlg'); d.innerHTML = `<h2>${esc(tit)}</h2><p>${esc(txt)}</p><div class="fila" style="padding:0"><button class="btn pri" value="1">${esc(si)}</button>${no ? `<button class="btn">${esc(no)}</button>` : ''}</div>`; const fin = v => { d.onclose = null; d.close(); ok(v); }; d.querySelectorAll('button').forEach(b => b.onclick = () => fin(!!b.value)); d.onclose = () => ok(false); d.onclick = e => { if (e.target === d) fin(false); }; d.showModal(); });

/* ---------- Secciones ---------- */
function ir(s) { $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.s === s)); ['rutas', 'que', 'equipo'].forEach(k => $('#s-' + k).hidden = k !== s); $('#porValidar').hidden = s === 'equipo'; if (s !== 'que') callar(); if (s !== 'rutas') plano.parar(); if (s === 'equipo') abrirEquipo(); }
$('#nav').onclick = e => { const b = e.target.closest('button'); if (b) ir(b.dataset.s); };

/* ---------- Rutas ---------- */
const opciones = (f, sel) => ['b', 'p1', 'p2'].map(p => `<optgroup label="${PLANTAS[p]}">${AULAS.filter(a => a.pl === p && f(a)).map(a => `<option value="${a.id}"${sel === a.id ? ' selected' : ''}>${esc(a.nom)}</option>`).join('')}</optgroup>`).join('');
const opFoco = sel => `<option value="">Sin localizar o fuera del edificio</option><optgroup label="Escaleras">${Object.entries(ZONAS).map(([k, n]) => `<option value="${k}"${sel === k ? ' selected' : ''}>${n}</option>`).join('')}</optgroup>` + opciones(() => true, sel);
const valido = f => ZONAS[f] || AULAS.some(a => a.id === f) ? f : '';
const qs = new URLSearchParams(location.search);
let pl = 'p2', mi = '', foco = valido(qs.get('foco') || ''), andando = false;
{ const g = ls.get('aula', ''); if (AULAS.some(a => a.id === g && a.tipo !== 'z')) mi = g; if (mi) pl = aula(mi).pl; else if (foco && aula(foco)) pl = aula(foco).pl; }
$('#miAula').innerHTML = '<option value="">Todas las aulas</option>' + opciones(a => a.tipo !== 'z' && a.id !== 'alm', mi); $('#foco').innerHTML = opFoco(foco);
const plano = new Plano($('#svg'));
function pintarRutas() {
  andando = false; $('#btnVer').textContent = mi ? 'Ver el recorrido de mi aula' : pl === 'ext' ? 'Ver el recorrido por el patio' : 'Ver el recorrido de esta planta';
  $('#plantas').innerHTML = Object.entries(PLANTAS).map(([k, n]) => `<button data-p="${k}" class="${k === pl ? 'on' : ''}" aria-pressed="${k === pl}">${n}</button>`).join('');
  const a = mi && aula(mi), t = a && tramos(a, foco).find(t => t.pl === pl);
  plano.escena(pl, a ? (t ? t.g : []) : gruposPlanta(pl, foco), { foco, solo: a && a.pl === pl ? mi : '', toca: true });
  const al = $('#alFoco'); al.hidden = !foco; if (foco) al.innerHTML = `<b>Incidente en: ${esc(nomFoco(foco))}.</b> Las rutas se alejan de ese sitio.`;
  $('#btnEnviar').hidden = !foco;
  const h = $('#pasosAula');
  if (!a) h.innerHTML = `<h2>${PLANTAS[pl]}</h2><p style="margin:0">Elige tu aula arriba para ver solo su ruta, paso a paso.</p>`;
  else { const R = ruta(a, foco); h.innerHTML = `<h2>${esc(a.nom)}</h2><p style="margin:0;color:var(--mu)">Salida: ${esc(R.v === 'x' ? 'ninguna segura' : a.pl === 'b' && R.v === 'c' ? 'Porche 1' : R.v === 'c' ? 'Escalera central y porche 1' : VIA[R.v])}</p><ol>${pasosRuta(a, foco).map(p => `<li>${esc(p)}</li>`).join('')}</ol>${R.cerca ? '<p class="nunca"><b>Esta ruta pasa cerca del incidente.</b> Si hay humo en el camino, no salgáis: puerta cerrada, rendijas tapadas y haceos ver por la ventana.</p>' : ''}`; }
}
$('#plantas').onclick = e => { const b = e.target.closest('button'); if (b) { pl = b.dataset.p; pintarRutas(); } };
$('#miAula').onchange = e => { mi = e.target.value; ls.set('aula', mi); if (mi) pl = aula(mi).pl; pintarRutas(); };
$('#foco').onchange = e => { foco = e.target.value; if (foco && aula(foco) && !mi) pl = aula(foco).pl; pintarRutas(); };
const tocar = e => { const g = e.target.closest('[data-aula]'); if (!g || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); foco = foco === g.dataset.aula ? '' : g.dataset.aula; $('#foco').value = foco; pintarRutas(); };
$('#svg').addEventListener('click', tocar); $('#svg').addEventListener('keydown', tocar);
$('#btnVer').onclick = () => {
  if (andando) return pintarRutas(); andando = true; $('#btnVer').textContent = 'Parar';
  if (!mi) { return plano.andar(() => { andando = false; plano.t = setTimeout(pintarRutas, 1500); }); }
  const T = tramos(aula(mi), foco); let i = 0;
  const sig = () => { if (i >= T.length) { andando = false; $('#btnVer').textContent = 'Ver el recorrido de mi aula'; return; } const t = T[i++]; pl = t.pl; $$('#plantas button').forEach(b => b.classList.toggle('on', b.dataset.p === pl)); plano.escena(pl, t.g, { foco, solo: aula(mi).pl === pl ? mi : '', toca: true }); plano.andar(sig); }; sig();
};
$('#btnEnviar').onclick = () => compartirFoco(foco);
async function compartirFoco(f) {
  const url = location.origin + location.pathname + '?foco=' + f, text = `Simulacro. Incidente en: ${nomFoco(f)}. Mira aquí la ruta de tu aula:`;
  try { if (navigator.share) return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('Enlace copiado. Pégalo en el grupo del claustro.'); } catch (e) { toast(url); }
}

/* Hojas «Usted está aquí» */
$('#btnHoja').onclick = async () => {
  const lista = mi ? [aula(mi)] : AULAS.filter(a => a.tipo !== 'z' && a.id !== 'alm' && a.id !== 'coc');
  $('#imp').innerHTML = lista.map(a => {
    const R = ruta(a, ''), q = R.tramos[0].q, c = COL[R.v];
    return `<section class="hoja"><div class="hc"><img src="logo.png" alt=""><div><h2>${esc(a.nom)}</h2><p>Ruta de evacuación · ${PLANTAS[a.pl]} · CEIP Capitulaciones</p></div></div>
    <svg class="pg" viewBox="${VISTA[a.pl]}" font-family="Plus Jakarta Sans, sans-serif">${svgPlanta(a.pl, { solo: a.id })}<polyline points="${q.map(p => p.join()).join(' ')}" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round" marker-end="url(#fl${a.id})"/><defs><marker id="fl${a.id}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${c}"/></marker></defs><circle cx="${q[0][0]}" cy="${q[0][1]}" r="10" fill="#dc2626" stroke="#fff" stroke-width="3"/><g transform="translate(${Math.max(82, Math.min(500, a.cx))} ${a.f === 'n' ? 62 : 181})"><rect x="-58" y="-14" width="116" height="20" rx="10" fill="#dc2626"/><text y="1" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">Usted está aquí</text></g></svg>
    <ol>${pasosRuta(a, '').map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    <div class="sg"><div><b>Sirena continua</b><br>Salir. Ventanas y puerta cerradas, sin llave. Cartel «Aula revisada».</div><div><b>Tres toques de 2 segundos</b><br>Quedarse dentro. Puerta y ventanas cerradas, lejos de los cristales.</div><div><b>Si tiembla</b><br>Sin sirena. Agacharse, cubrirse y agarrarse. Se sale solo si después suena la sirena continua.</div></div>
    <div class="pie">Punto de encuentro: pista de baloncesto. No usar el ascensor. Si hay humo en esta ruta, por la otra salida. Emergencias: 112.${VALIDADO ? '' : ' <b>BORRADOR: pendiente de validar por Dirección.</b>'}</div></section>`;
  }).join('');
  await Promise.all([...$('#imp').querySelectorAll('img')].map(i => i.decode().catch(() => { }))); window.print();
};

/* ---------- Sonidos: tal como dice el Plan ---------- */
let ac = null, son = [];
function callar() { son.forEach(o => { try { o.stop(); } catch (e) { } }); son = []; clearTimeout(callar.t); $$('.oir').forEach(b => b.textContent = b.dataset.t); }
function sirena(a, d) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = o2.type = 'sawtooth'; o.frequency.value = 620; o2.frequency.value = 626; f.type = 'lowpass'; f.frequency.value = 2200; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.07, a + .06); g.gain.setValueAtTime(.07, a + d - .08); g.gain.linearRampToValueAtTime(0, a + d); o.connect(f); o2.connect(f); f.connect(g); g.connect(ac.destination);[o, o2].forEach(z => { z.start(a); z.stop(a + d); son.push(z); }); }
function temblor(a, d) { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0); let v = 0; for (let i = 0; i < x.length; i++) { v = v * .99 + (Math.random() * 2 - 1) * .1; x[i] = v * Math.sin(Math.PI * i / x.length) * (.7 + .3 * Math.sin(i / ac.sampleRate * 40)); } const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .8; s.buffer = b; s.connect(g); g.connect(ac.destination); s.start(a); son.push(s); }
const DUR = { continua: 7, tres: 9, terremoto: 5 };
function oir(tipo, btn) {
  if (son.length) return callar(); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime + .05;
  if (tipo === 'continua') sirena(t, 7); if (tipo === 'tres') [0, 3.5, 7].forEach(q => sirena(t + q, 2)); if (tipo === 'terremoto') temblor(t, 5);
  btn.textContent = 'Parar'; callar.t = setTimeout(callar, DUR[tipo] * 1000 + 300);
}
const onda = t => `<svg viewBox="0 0 300 34" preserveAspectRatio="none" role="img" aria-label="${t === 'continua' ? 'Una barra seguida' : t === 'tres' ? 'Tres barras separadas' : 'Una línea que tiembla, sin sirena'}"><rect y="15" width="300" height="4" rx="2" fill="#fed7aa"/>${t === 'continua' ? '<rect y="5" width="300" height="24" rx="6" fill="#c2410c"/>' : t === 'tres' ? [0, 117, 233].map(x => `<rect x="${x}" y="5" width="67" height="24" rx="6" fill="#c2410c"/>`).join('') : `<polyline points="${Array.from({ length: 61 }, (_, i) => i * 5 + ',' + (17 + (i % 2 ? 1 : -1) * 13 * Math.sin(Math.PI * i / 60)).toFixed(1)).join(' ')}" fill="none" stroke="#78716c" stroke-width="3" vector-effect="non-scaling-stroke"/>`}</svg>`;

/* ---------- Ilustraciones ---------- */
const nino = (x, y, c, pose = 'pie', pelo = '#5b3a21') => {
  const p = { pie: `<path d="M-9 34V20a9 9 0 0 1 18 0v14Z" fill="${c}"/><path d="M-5 34v20M5 34v20" stroke="#334155" stroke-width="6" stroke-linecap="round"/><path d="M-9 22l-7 12M9 22l7 12" stroke="#f0c39b" stroke-width="5" stroke-linecap="round"/>`,
    anda: `<path d="M-9 34V20a9 9 0 0 1 18 0v14Z" fill="${c}"/><path d="M-3 34l-8 19M3 34l8 19" stroke="#334155" stroke-width="6" stroke-linecap="round"/><path d="M8 22l12 8" stroke="#f0c39b" stroke-width="5" stroke-linecap="round"/>`,
    gacha: `<path d="M-14 40q0-22 16-22q16 0 16 22Z" fill="${c}"/><path d="M-8 42v8M12 42v8" stroke="#334155" stroke-width="7" stroke-linecap="round"/><path d="M-6 22L-2 8M8 22L4 8" stroke="#f0c39b" stroke-width="5" stroke-linecap="round"/>`,
    sent: `<path d="M-9 38V20a9 9 0 0 1 18 0v18Z" fill="${c}"/><path d="M-6 40h18M-6 47h18" stroke="#334155" stroke-width="6" stroke-linecap="round"/>` }[pose];
  return `<g transform="translate(${x} ${y})">${p}<circle cx="0" cy="3" r="11" fill="#f0c39b"/><path d="M-11 2a11 11 0 0 1 22 0q-11-7-22 0Z" fill="${pelo}"/></g>`;
};
const DIB = {
  incendio: `<rect width="300" height="210" fill="#fff7ed"/><rect y="165" width="300" height="45" fill="#fde3c8"/><path d="M0 0H300V34Q250 58 210 36T120 40T40 34T0 44Z" fill="#a8a29e" opacity=".6"><animate attributeName="opacity" values=".6;.4;.6" dur="3s" repeatCount="indefinite"/></path><g transform="translate(38 165)"><path d="M0 0q-22-22-4-46q2 12 9 13q-3-20 13-32q-2 18 9 27q7 14-3 38Z" fill="#ea580c"/><path d="M6 0q-10-12 0-24q9 9 12 24Z" fill="#facc15"/></g><rect x="236" y="70" width="48" height="95" fill="#bbf7d0" stroke="#15803d" stroke-width="3"/><path d="M248 118h22m-9-9l9 9l-9 9" stroke="#15803d" stroke-width="5" fill="none"/>${nino(110, 112, '#2563eb', 'anda')}${nino(152, 112, '#15803d', 'anda', '#1f2937')}${nino(194, 112, '#c026d3', 'anda', '#92400e')}`,
  terremoto: `<rect width="300" height="210" fill="#eff6ff"/><g><animateTransform attributeName="transform" type="translate" values="0 0;3 -1;-3 1;2 1;0 0" dur=".35s" repeatCount="indefinite"/><rect y="170" width="300" height="40" fill="#cbd5e1"/><path d="M40 170l14 14l-8 10l16 16" stroke="#64748b" stroke-width="3" fill="none"/><rect x="222" y="30" width="54" height="60" fill="#bae6fd" stroke="#64748b" stroke-width="4"/><path d="M249 30V90M222 60H276" stroke="#64748b" stroke-width="3"/>${nino(110, 118, '#c2410c', 'gacha')}${nino(166, 118, '#2563eb', 'gacha', '#1f2937')}<rect x="62" y="92" width="156" height="14" rx="4" fill="#b45309"/><path d="M74 106V170M206 106V170" stroke="#92400e" stroke-width="8"/></g>`,
  confinamiento: `<rect width="300" height="210" fill="#f8fafc"/><rect y="170" width="300" height="40" fill="#e2e8f0"/><rect x="24" y="52" width="62" height="118" fill="#d6a06a" stroke="#92400e" stroke-width="4"/><circle cx="74" cy="114" r="5" fill="#92400e"/><path d="M42 96v-8a12 12 0 0 1 24 0v8" stroke="#15803d" stroke-width="5" fill="none"/><rect x="36" y="95" width="36" height="28" rx="5" fill="#15803d"/><rect x="214" y="32" width="66" height="72" fill="#94a3b8" stroke="#475569" stroke-width="4"/>${[44, 56, 68, 80, 92].map(y => `<path d="M216 ${y}h62" stroke="#e2e8f0" stroke-width="4"/>`).join('')}${nino(122, 120, '#2563eb', 'sent')}${nino(160, 120, '#c2410c', 'sent', '#1f2937')}${nino(198, 120, '#15803d', 'sent', '#92400e')}`,
  objeto: `<rect width="300" height="210" fill="#fefce8"/><rect y="165" width="300" height="45" fill="#fde68a"/><g transform="translate(62 116)"><rect x="-24" y="4" width="48" height="50" rx="12" fill="#475569"/><path d="M-10 4v-6a10 10 0 0 1 20 0v6" stroke="#475569" stroke-width="5" fill="none"/><rect x="-14" y="28" width="28" height="16" rx="4" fill="#94a3b8"/></g><circle cx="62" cy="142" r="50" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="9 8"/><path d="M130 142h40m-12-10l12 10l-12 10" stroke="#dc2626" stroke-width="5" fill="none"/>${nino(206, 112, '#2563eb', 'anda')}${nino(252, 112, '#15803d', 'anda', '#1f2937')}`,
  gas: `<rect width="300" height="210" fill="#f0fdf4"/><rect y="170" width="300" height="40" fill="#d9f0df"/><rect x="24" y="36" width="84" height="84" fill="#bae6fd" stroke="#64748b" stroke-width="4"/><path d="M108 36l34 14v84l-34-14Z" fill="#e0f2fe" stroke="#64748b" stroke-width="4"/><g stroke="#15803d" stroke-width="4" fill="none"><path d="M196 74q-20-12-40 0t-46 0"><animate attributeName="stroke-dasharray" values="0 120;120 0" dur="2.5s" repeatCount="indefinite"/></path></g><g transform="translate(252 92)"><rect x="-16" y="-24" width="32" height="48" rx="5" fill="#fff" stroke="#64748b" stroke-width="3"/><rect x="-7" y="-12" width="14" height="24" rx="3" fill="#cbd5e1"/><circle r="30" fill="none" stroke="#dc2626" stroke-width="6"/><path d="M-21 -21L21 21" stroke="#dc2626" stroke-width="6"/></g>${nino(178, 116, '#c2410c', 'pie')}`
};
/* ---------- Señales y qué hacer ---------- */
const SENALES = [['continua', 'Sirena continua', 'Hay que salir', ['incendio', 'gas', 'objeto']], ['tres', 'Tres toques de 2 segundos', 'Hay que quedarse dentro', ['confinamiento']], ['terremoto', 'Sin sirena: tiembla', 'Agacharse, cubrirse y agarrarse', ['terremoto']]];
let inc = 'incendio';
function pintarQue() {
  callar(); $('#incs').innerHTML = Object.entries(INCIDENTES).map(([k, v]) => `<button data-i="${k}" class="${k === inc ? 'on' : ''}" aria-pressed="${k === inc}">${v.n}</button>`).join('');
  const I = INCIDENTES[inc];
  $('#ficha').innerHTML = `<div class="card"><h2>${I.n}</h2><div class="senal"><div><b>${I.senal}</b>${I.senalTxt}</div><button class="btn pri oir" data-o="${I.sonido}" data-t="${I.sonido === 'terremoto' ? 'Oír el temblor' : 'Oír la señal'}">${I.sonido === 'terremoto' ? 'Oír el temblor' : 'Oír la señal'}</button>${onda(I.sonido)}</div>
    <div class="ficha"><svg viewBox="0 0 300 210" role="img" aria-label="Dibujo: ${esc(I.corto)}">${DIB[inc]}</svg><div><ol style="margin-top:0">${I.pasos.map(p => `<li>${p}</li>`).join('')}</ol><p class="nunca"><b>Nunca:</b> ${I.nunca.charAt(0).toLowerCase() + I.nunca.slice(1)}</p></div></div></div>
    <div class="card"><h2>Las tres señales del Plan</h2><p style="margin:0 0 10px;color:var(--mu)">Suenan por el altavoz de este dispositivo como ejemplo. Avisa antes de ponerlas en clase.</p>${SENALES.map(([t, n, q, l]) => `<div class="senal"><div><b>${n}: ${q.charAt(0).toLowerCase() + q.slice(1)}</b>${l.map(x => INCIDENTES[x].n).join(', ')}</div><button class="btn oir" data-o="${t}" data-t="Oír">Oír</button>${onda(t)}</div>`).join('')}</div>`;
  if (quieto()) $$('#ficha svg').forEach(s => s.pauseAnimations && s.pauseAnimations());
}
$('#incs').onclick = e => { const b = e.target.closest('button'); if (b) { inc = b.dataset.i; pintarQue(); } };
$('#ficha').onclick = e => { const b = e.target.closest('.oir'); if (b) oir(b.dataset.o, b); };

if (VALIDADO) $('#porValidar').innerHTML = 'No sustituye al Plan de Autoprotección. En una emergencia real mandan la sirena, el responsable de planta y el 112.';
pintarRutas(); pintarQue();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
