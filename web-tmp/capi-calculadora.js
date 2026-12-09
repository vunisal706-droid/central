/* ============================================================
   CEIP Capitulaciones — Calculadora de cuotas de aula matinal,
   comedor y actividades extraescolares (orientativa).
   Normativa: Decreto 6/2017 y Acuerdo del Consejo de Gobierno de
   27/03/2018 (gratuidad y bonificaciones, sin cambios en las
   revisiones de precios posteriores). Precios curso 2026/27.
   IPREM en cómputo anual (14 pagas): 8.400 €.
   PARA ACTUALIZAR: cambia solo el objeto CFG.
   ============================================================ */
(function () {
  'use strict';
  var CFG = {
    iprem: 8400,
    matinalMes: 23.91, matinalDia: 1.82, comedorDia: 5.54, extraMes: 17.51,
    // Límite de renta para gratuidad, en veces el IPREM, según miembros de la unidad familiar
    limite: function (m) { return m <= 1 ? 0.74 : m === 2 ? 1.18 : 1.48 + 0.25 * (m - 3); },
    // Tramos por encima del límite (veces el límite → % de bonificación)
    tramos: [[1.25, 50], [1.5, 42], [1.75, 34], [2, 26], [2.25, 18], [2.5, 10]]
  };
  var caja = document.getElementById('calcCuotas');
  if (!caja) return;

  var css = `
#calcCuotas{margin:1rem 0}
#calcCuotas *{box-sizing:border-box}
.cc{background:#fff;border-radius:18px;box-shadow:0 4px 18px rgba(30,40,90,.10);overflow:hidden;border:1px solid #e3e6f3}
.cc-cab{background:linear-gradient(135deg,#1e2a78,#3b46b5);color:#fff;padding:18px 22px;display:flex;gap:14px;align-items:center}
.cc-cab .ic{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:1.35rem;flex:none}
.cc-cab h3{margin:0;font-size:1.25rem;color:#fff}
.cc-cab p{margin:2px 0 0;font-size:.92rem;color:#d7dcf7}
.cc-body{display:grid;grid-template-columns:1.05fr 1fr;gap:0}
.cc-form{padding:20px 22px;border-right:1px solid #eceef7}
.cc-res{padding:20px 22px;background:#f6f8fe}
.cc-f{margin-bottom:16px}
.cc-f>label,.cc-f>.lb{display:block;font-weight:700;color:#1e2a78;font-size:.95rem;margin-bottom:6px}
.cc-f small{display:block;color:#6b7180;font-size:.82rem;margin-top:4px;line-height:1.35}
.cc-in{width:100%;font-size:1.05rem;padding:10px 12px;border:1.5px solid #cfd5ee;border-radius:10px;background:#fff;color:#1f2433}
.cc-in:focus{outline:3px solid rgba(59,70,181,.25);border-color:#3b46b5}
.cc-step{display:flex;align-items:center;gap:8px}
.cc-step button{width:42px;height:42px;border-radius:10px;border:1.5px solid #cfd5ee;background:#fff;font-size:1.3rem;font-weight:700;color:#1e2a78;cursor:pointer}
.cc-step output{min-width:44px;text-align:center;font-size:1.25rem;font-weight:700;color:#1e2a78}
.cc-f>label.cc-chk{display:flex;font-weight:500;color:#1f2433;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid #e3e6f3;border-radius:10px;background:#fff;cursor:pointer;margin-bottom:8px;font-size:.95rem;line-height:1.35}
.cc-chk input{width:20px;height:20px;margin-top:1px;accent-color:#3b46b5;flex:none}
.cc-serv{border:1.5px solid #e3e6f3;border-radius:12px;padding:10px 12px;background:#fff;margin-bottom:8px}
.cc-serv .top{display:flex;align-items:center;gap:10px;font-weight:700;color:#1f2433;cursor:pointer}
.cc-serv .top input{width:20px;height:20px;accent-color:#3b46b5}
.cc-serv .sub{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0 30px}
.cc-serv .sub button{border:1.5px solid #cfd5ee;background:#fff;border-radius:99px;padding:5px 11px;font-size:.88rem;cursor:pointer;color:#1f2433}
.cc-serv .sub button.on{background:#1e2a78;border-color:#1e2a78;color:#fff}
.cc-serv.off .sub{display:none}
.cc-pct{text-align:center;padding:6px 0 14px}
.cc-pct .n{font-size:3rem;font-weight:800;line-height:1;color:var(--cc-c,#1e7e34)}
.cc-pct .t{font-weight:700;color:#1f2433;margin-top:4px}
.cc-pct .d{color:#6b7180;font-size:.88rem;margin-top:3px}
.cc-tab{width:100%;border-collapse:collapse;font-size:.95rem;background:#fff;border-radius:12px;overflow:hidden}
.cc-tab td{padding:9px 10px;border-bottom:1px solid #eceef7}
.cc-tab td:last-child{text-align:right;font-weight:700;white-space:nowrap}
.cc-tab .tach{color:#9aa0b0;text-decoration:line-through;font-weight:400;margin-right:6px;font-size:.85rem}
.cc-tab tr.tot td{background:#1e2a78;color:#fff;font-size:1.05rem;border:0}
.cc-ahorro{margin-top:10px;background:#e7f6ec;color:#1e6b3a;border-radius:10px;padding:9px 12px;font-weight:600;text-align:center}
.cc-nota{margin-top:12px;font-size:.8rem;color:#6b7180;line-height:1.45}
.cc-vacio{color:#6b7180;text-align:center;padding:30px 10px}
@media (max-width:760px){.cc-body{grid-template-columns:1fr}.cc-form{border-right:0;border-bottom:1px solid #eceef7}}
@media print{.cc-form{display:none}.cc-body{grid-template-columns:1fr}}
`;
  var eur = function (n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };

  caja.innerHTML = '<style>' + css + '</style>'
    + '<div class="cc"><div class="cc-cab"><span class="ic" aria-hidden="true">🧮</span><div><h3>Calcula cuánto pagarías</h3><p>Aula matinal, comedor y extraescolares, con las ayudas de la Junta. Tarda menos de un minuto.</p></div></div>'
    + '<div class="cc-body"><form class="cc-form" id="ccForm" onsubmit="return false">'
    + '<div class="cc-f"><span class="lb">¿Cuántas personas sois en la familia?</span><div class="cc-step"><button type="button" data-p="-1" aria-label="Una persona menos">−</button><output id="ccM">4</output><button type="button" data-p="1" aria-label="Una persona más">+</button></div><small>Personas que viven juntas: padres o tutores, hijos e hijas, y otros familiares que vivan en la misma casa.</small></div>'
    + '<div class="cc-f"><label for="ccR">Ingresos de la familia al año</label><input class="cc-in" id="ccR" inputmode="decimal" placeholder="Por ejemplo: 18000"><small>Suma de lo que ganáis entre todos en un año, según la última declaración de la renta. Si no la hacéis, pon lo que ganáis más o menos.</small></div>'
    + '<div class="cc-f"><label class="cc-chk"><input type="checkbox" id="ccMono"> Familia monoparental (un solo padre o madre)</label>'
    + '<label class="cc-chk"><input type="checkbox" id="ccEsp"> Situación especial: tutela de la Junta, informe de servicios sociales, víctima de violencia de género o de terrorismo</label></div>'
    + '<div class="cc-f"><span class="lb">¿Qué servicios usaría?</span>'
    + '<div class="cc-serv" id="sM"><label class="top"><input type="checkbox" id="ccMat" checked> ☀️ Aula matinal</label><div class="sub" data-g="mat"><button type="button" class="on" data-v="mes">Todo el mes</button><button type="button" data-v="1">1 día/sem</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button></div></div>'
    + '<div class="cc-serv" id="sC"><label class="top"><input type="checkbox" id="ccCom" checked> 🍽️ Comedor</label><div class="sub" data-g="com"><button type="button" data-v="1">1 día/sem</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button><button type="button" class="on" data-v="5">Todos los días</button></div></div>'
    + '<div class="cc-serv off" id="sE"><label class="top"><input type="checkbox" id="ccExt"> ⚽ Extraescolares</label><div class="sub" data-g="ext"><button type="button" class="on" data-v="1">1 actividad</button><button type="button" data-v="2">2 actividades</button></div></div>'
    + '</div>'
    + '<div class="cc-f"><span class="lb">¿Cuántos hijos o hijas los usarían?</span><div class="cc-step"><button type="button" data-h="-1" aria-label="Uno menos">−</button><output id="ccH">1</output><button type="button" data-h="1" aria-label="Uno más">+</button></div></div>'
    + '</form><div class="cc-res" id="ccRes" aria-live="polite"></div></div></div>';

  var st = { m: 4, h: 1, mat: 'mes', com: '5', ext: '1' };
  var $ = function (id) { return document.getElementById(id); };

  function bonif() {
    if ($('ccEsp').checked) return { p: 100, why: 'Por vuestra situación, el servicio es gratuito.' };
    var r = parseFloat(String($('ccR').value).replace(/\./g, '').replace(',', '.'));
    if (!(r >= 0)) return null;
    var lim = CFG.limite(st.m) * CFG.iprem * ($('ccMono').checked ? 1.5 : 1);
    if (r <= lim) return { p: 100, why: 'Vuestros ingresos están por debajo del límite para ' + st.m + (st.m === 1 ? ' persona' : ' personas') + ' (' + eur(lim) + ' al año).' };
    for (var i = 0; i < CFG.tramos.length; i++) if (r <= lim * CFG.tramos[i][0]) return { p: CFG.tramos[i][1], why: 'Según vuestros ingresos y el número de personas de la familia.' };
    return { p: 0, why: 'Con estos ingresos se paga el precio completo, que sigue siendo un precio público ajustado.' };
  }

  function pinta() {
    var b = bonif(), res = $('ccRes');
    if (!b) { res.innerHTML = '<div class="cc-vacio">✍️ Escribe los ingresos de la familia y aquí verás <b>cuánto pagaríais al mes</b>.</div>'; return; }
    var f = (100 - b.p) / 100, filas = [], tot = 0, totPleno = 0;
    var linea = function (nom, pleno) { var pago = Math.round(pleno * f * 100) / 100; tot += pago; totPleno += pleno; filas.push('<tr><td>' + nom + '</td><td>' + (b.p > 0 ? '<span class="tach">' + eur(pleno) + '</span>' : '') + (pago === 0 ? 'Gratis' : eur(pago)) + '</td></tr>'); };
    if ($('ccMat').checked) linea('☀️ Aula matinal' + (st.mat === 'mes' ? '' : ' (' + st.mat + ' día' + (st.mat === '1' ? '' : 's') + '/sem)'), st.mat === 'mes' ? CFG.matinalMes : Math.min(CFG.matinalMes, CFG.matinalDia * (+st.mat) * 4.3));
    if ($('ccCom').checked) linea('🍽️ Comedor (' + (st.com === '5' ? 'todos los días' : st.com + ' día' + (st.com === '1' ? '' : 's') + '/sem') + ')', CFG.comedorDia * (+st.com) * 4.3);
    if ($('ccExt').checked) linea('⚽ Extraescolares (' + st.ext + ')', CFG.extraMes * (+st.ext));
    if (!filas.length) { res.innerHTML = '<div class="cc-vacio">Marca al menos un servicio.</div>'; return; }
    var col = b.p === 100 ? '#1e7e34' : b.p > 0 ? '#00727f' : '#616161';
    var h = st.h;
    res.innerHTML = '<div class="cc-pct" style="--cc-c:' + col + '"><div class="n">' + (b.p === 100 ? 'GRATIS' : b.p + ' %') + '</div><div class="t">' + (b.p === 100 ? 'No pagaríais nada' : b.p > 0 ? 'de descuento en cada servicio' : 'sin descuento') + '</div><div class="d">' + b.why + '</div></div>'
      + '<table class="cc-tab"><tbody>' + filas.join('') + '<tr class="tot"><td>Total al mes' + (h > 1 ? ' (' + h + ' hijos)' : '') + '</td><td>' + (tot === 0 ? 'Gratis' : eur(tot * h)) + '</td></tr></tbody></table>'
      + (b.p > 0 ? '<div class="cc-ahorro">Os ahorráis unos ' + eur((totPleno - tot) * h) + ' al mes 🎉</div>' : '')
      + '<p class="cc-nota">Cálculo orientativo con los precios del curso 2026/27 y un mes de unos 21 días de clase. La bonificación definitiva la calcula la Junta con los datos de Hacienda al pedir el servicio en Secretaría. ¿Dudas? Pásate por Secretaría y te ayudamos con los papeles.</p>';
  }

  caja.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.p) { st.m = Math.max(1, Math.min(12, st.m + (+t.dataset.p))); $('ccM').textContent = st.m; }
    else if (t.dataset.h) { st.h = Math.max(1, Math.min(6, st.h + (+t.dataset.h))); $('ccH').textContent = st.h; }
    else if (t.parentNode.dataset.g) { var g = t.parentNode.dataset.g; st[g] = t.dataset.v; t.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === t); }); }
    pinta();
  });
  caja.addEventListener('input', pinta);
  caja.addEventListener('change', function (e) {
    if (e.target.id === 'ccMat') $('sM').classList.toggle('off', !e.target.checked);
    if (e.target.id === 'ccCom') $('sC').classList.toggle('off', !e.target.checked);
    if (e.target.id === 'ccExt') $('sE').classList.toggle('off', !e.target.checked);
    pinta();
  });
  pinta();
})();
