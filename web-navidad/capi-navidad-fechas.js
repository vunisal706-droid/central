/* ============================================================
   CEIP Capitulaciones — Fechas de Navidad en la portada (dic 2026)
   Se ve hasta el 22 de diciembre de 2026 incluido; desde el día 23
   desaparece sola. Para verla fuera de fecha: index.html?navidad=1
   ============================================================ */
(function () {
  'use strict';
  var FIN = new Date(2026, 11, 23, 0, 0, 0);          // 23/12/2026 00:00
  var forzar = /[?&]navidad=1/.test(location.search);
  if (!forzar && new Date() >= FIN) return;
  var caja = document.getElementById('navidad-fechas');
  if (!caja) return;

  var css = `
@font-face{font-family:'NvMoC';src:url(assets/nv-moc-700.woff2) format('woff2');font-weight:700;font-display:swap}
@font-face{font-family:'NvGV';src:url(assets/nv-gv-400.woff2) format('woff2');font-display:swap}
@font-face{font-family:'NvFr';src:url(assets/nv-fr-500.woff2) format('woff2');font-weight:400 500;font-display:swap}
@font-face{font-family:'NvFr';src:url(assets/nv-fr-700.woff2) format('woff2');font-weight:600 700;font-display:swap}
#navidad-fechas{--r:#c0392b;--g:#1e6b45;--o:#94680f;--n:#22307a;--cr:#fffaf2;max-width:1100px;margin:1.6rem auto;padding:0 12px}
#navidad-fechas *{box-sizing:border-box}
.nvf{position:relative;background:var(--cr);border-radius:22px;overflow:hidden;box-shadow:0 6px 24px rgba(20,30,80,.12);font-family:'NvFr',system-ui,sans-serif;color:#2b2b3a;padding:54px 28px 0}
.nvf-luces{position:absolute;top:0;left:0;width:100%;height:50px}
.nvf-copo{position:absolute;color:#9fb6d9;opacity:.55;font-size:22px;pointer-events:none}
.nvf-cab{display:flex;align-items:center;justify-content:center;gap:18px;text-align:center;position:relative}
.nvf-cab .arbol{font-size:56px;line-height:1}
.nvf-pre{font-family:'NvGV',cursive;font-size:2rem;color:var(--g);line-height:1}
.nvf h2.nvf-tit{font-family:'NvMoC',cursive;font-weight:700;font-size:3.1rem;color:var(--r);line-height:1.05;margin:2px 0 8px;text-shadow:0 2px 0 #fff;border:0;padding:0;background:none}
.nvf-sub{display:inline-block;background:var(--g);color:#fff;font-weight:600;font-size:.95rem;padding:5px 18px;border-radius:99px}
.nvf-sub b{color:#ffe08a}
.nvf-sec{display:flex;align-items:center;gap:10px;margin:22px 0 14px}
.nvf-sec h3{font-family:'NvMoC',cursive;font-weight:700;font-size:1.7rem;color:var(--g);margin:0;white-space:nowrap}
.nvf-sec i{flex:1;border-top:2px dashed #d4a23a}
.nvf-ev{display:flex;gap:16px;align-items:flex-start;margin-bottom:12px;position:relative}
.nvf-cal{width:96px;flex:none;background:#fff;border-radius:12px;box-shadow:0 2px 6px rgba(0,0,0,.13);overflow:hidden;text-align:center}
.nvf-cal .dw{background:var(--c);color:#fff;font-weight:700;font-size:.72rem;letter-spacing:.06em;padding:4px 0;text-transform:uppercase}
.nvf-cal .dn{font-family:'NvMoC',cursive;font-weight:700;font-size:2.1rem;color:var(--c);line-height:1.1}
.nvf-cal .dn.rg{font-size:1.4rem;padding:6px 0 2px}
.nvf-cal .mo{font-size:.62rem;color:#777;letter-spacing:.1em;padding-bottom:5px;font-weight:600}
.nvf-card{flex:1;min-width:0;background:#fff;border-radius:14px;box-shadow:0 2px 6px rgba(0,0,0,.09);border-left:7px solid var(--c);padding:14px 18px}
.nvf-top{display:flex;align-items:center;gap:14px}
.nvf-ico{width:48px;height:48px;flex:none;border-radius:50%;background:var(--s);display:flex;align-items:center;justify-content:center;font-size:26px}
.nvf-card h4{margin:0;font-size:1.15rem;font-weight:700;color:#23233a;line-height:1.2}
.nvf-card p{margin:3px 0 0;font-size:.95rem;color:#5d5d6e;line-height:1.4}
.r{--c:var(--r);--s:#fde8e4}.g{--c:var(--g);--s:#e2f2e8}.o{--c:var(--o);--s:#fbf0d6}.n{--c:var(--n);--s:#e5e8f7}
.nvf-dias{display:grid;grid-template-columns:repeat(5,1fr);gap:9px;margin-top:12px}
.nvf-dia{background:var(--s);border-top:5px solid var(--c);border-radius:10px;padding:8px 7px 10px;text-align:center}
.nvf-dia .dd{font-weight:700;font-size:.82rem;color:var(--c);text-transform:uppercase}
.nvf-dia .em{font-size:1.7rem;line-height:1.3}
.nvf-dia .rh{font-size:.78rem;font-style:italic;color:#3c3c50;line-height:1.3}
.nvf-dia .wh{font-size:.84rem;font-weight:700;color:#23233a;margin-top:5px;line-height:1.25}
.nvf-hor{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.nvf-slot{background:var(--s);border:1.5px solid var(--c);border-radius:12px;text-align:center;padding:10px 6px 12px}
.nvf-slot .hr{display:inline-block;background:var(--c);color:#fff;font-weight:700;font-size:1.45rem;border-radius:99px;padding:1px 18px}
.nvf-slot .wh{font-family:'NvMoC',cursive;font-weight:700;font-size:1.45rem;color:var(--c);line-height:1.1;margin-top:6px}
.nvf-aviso{margin-top:10px;border-radius:10px;padding:9px 14px;text-align:center;font-size:.95rem}
.nvf-aviso.p{background:#fde8e4;color:#a12b1f;border:1.5px dashed var(--r)}
.nvf-aviso.t{background:#e5e8f7;color:var(--n)}
.nvf-pie{position:relative;height:120px;margin:10px -28px 0}
.nvf-pie .suelo{position:absolute;left:0;bottom:0;width:100%;height:40px}
.nvf-pie .ar{position:absolute;bottom:0;height:110px;width:auto}
.nvf-pie .iz{left:8px}.nvf-pie .de{right:8px}
.nvf-fel{position:absolute;left:0;right:0;top:10px;text-align:center;z-index:2}
.nvf-fel .a{font-family:'NvGV',cursive;font-size:2.4rem;color:var(--r);line-height:1}
.nvf-fel a{display:inline-block;margin-top:8px;background:var(--r);color:#fff;text-decoration:none;font-weight:600;font-size:.9rem;padding:7px 16px;border-radius:99px}
.nvf-fel a:hover{background:#a12b1f}
@media (max-width:760px){
 .nvf{padding:50px 14px 0}
 .nvf-cab .arbol{display:none}
 .nvf h2.nvf-tit{font-size:2.3rem}
 .nvf-pre{font-size:1.6rem}
 .nvf-ev{flex-direction:column;gap:0;align-items:stretch}
 .nvf-cal{align-self:flex-start}
 .nvf-pie .ar{height:70px}
 .nvf-cal{width:auto;display:flex;align-items:center;gap:8px;border-radius:12px 12px 0 0;box-shadow:none;background:var(--c);padding:0 12px}
 .nvf-cal .dw,.nvf-cal .dn,.nvf-cal .mo{background:none;color:#fff;padding:5px 0;font-size:.9rem;font-family:'NvFr',sans-serif;letter-spacing:.04em}
 .nvf-cal .dn.rg{font-size:.9rem;padding:5px 0}
 .nvf-card{border-left:0;border-radius:0 0 14px 14px;border-top:0}
 .nvf-dias{grid-template-columns:1fr 1fr}
 .nvf-dia:last-child{grid-column:1/-1}
 .nvf-hor{grid-template-columns:1fr}
 .nvf-pie{margin:10px -14px 0}
}`;

  var luces = '';
  var cols = ['#e0533f', '#f2c14e', '#3aa36b', '#3b6fd1'];
  var yC = function (x) { return 16 + 9 * Math.sin(x / 62 * 0.9); };
  for (var i = 0; i < 17; i++) {
    var x = 12 + i * 62, y = yC(x), rot = (Math.cos(x / 62 * 0.9) * 12).toFixed(0);
    luces += '<g transform="translate(' + x + ' ' + y.toFixed(1) + ') rotate(' + rot + ')"><rect x="-3.5" y="-1" width="7" height="6" rx="1" fill="#777"/><ellipse cx="0" cy="13" rx="7" ry="10" fill="' + cols[i % 4] + '"/><ellipse cx="-2.5" cy="10" rx="1.8" ry="3.2" fill="#fff" opacity=".6"/></g>';
  }
  var cable = 'M0 ' + yC(0).toFixed(1);
  for (var j = 10; j <= 1000; j += 10) cable += ' L' + j + ' ' + yC(j).toFixed(1);

  var arbol = '<g><path d="M0-22 9-6H4l7 9H-11l7-9h-5z" fill="#1e6b45"/><path d="M0-22 9-6H4l7 9H0z" fill="#185a3a"/><rect x="-1.4" y="3" width="2.8" height="3.5" fill="#7a4b2a"/><path d="M0-25.5l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#f2c14e"/><circle cx="-3" cy="-9" r=".9" fill="#e0533f"/><circle cx="3" cy="-4" r=".9" fill="#f2c14e"/><circle cx="-5" cy="0" r=".9" fill="#3b6fd1"/><circle cx="5.5" cy="1.5" r=".9" fill="#e0533f"/></g>';
  var regalo = function (c) { return '<g><rect x="-4" y="-5" width="8" height="5" fill="' + c + '"/><rect x="-4.6" y="-6.6" width="9.2" height="1.8" fill="' + c + '"/><rect x="-.6" y="-6.6" width="1.2" height="6.6" fill="#f2c14e"/></g>'; };
  var pie = '<svg class="suelo" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9 Q 30 3 60 7 T 120 6 T 200 6 V20 H0z" fill="#e9eef7"/><path d="M0 13 Q 35 9 70 12 T 140 11 T 200 12 V20 H0z" fill="#fff"/></svg>'
    + '<svg class="ar iz" viewBox="0 0 60 34" aria-hidden="true"><g transform="translate(12 27)">' + arbol + '</g><g transform="translate(26 29) scale(.72)">' + arbol + '</g><g transform="translate(38 32)">' + regalo('#c0392b') + '</g><g transform="translate(47 32.5) scale(.75)">' + regalo('#22307a') + '</g></svg>'
    + '<svg class="ar de" viewBox="0 0 60 34" aria-hidden="true"><g transform="translate(48 27)">' + arbol + '</g><g transform="translate(34 29) scale(.72)">' + arbol + '</g><g transform="translate(22 32)">' + regalo('#1e6b45') + '</g><g transform="translate(13 32.5) scale(.75)">' + regalo('#c0392b') + '</g></svg>';

  var cal = function (dw, dn, rg) { return '<div class="nvf-cal"><div class="dw">' + dw + '</div><div class="dn' + (rg ? ' rg' : '') + '">' + dn + '</div><div class="mo">DICIEMBRE</div></div>'; };
  var dia = function (cl, d, em, rh, wh) { return '<div class="nvf-dia ' + cl + '"><div class="dd">' + d + '</div><div class="em">' + em + '</div><div class="rh">«' + rh + '»</div><div class="wh">' + wh + '</div></div>'; };
  var copos = [[2, 30], [95, 22], [2, 45], [97, 52], [4, 75], [96, 84]].map(function (p) { return '<span class="nvf-copo" style="left:' + p[0] + '%;top:' + p[1] + '%">❄</span>'; }).join('');

  caja.innerHTML = '<style>' + css + '</style>'
    + '<div class="nvf">'
    + '<svg class="nvf-luces" viewBox="0 0 1000 50" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="' + cable + '" fill="none" stroke="#1e6b45" stroke-width="4" stroke-linecap="round"/>' + luces + '</svg>'
    + copos
    + '<div class="nvf-cab"><span class="arbol" aria-hidden="true">🎄</span><div><div class="nvf-pre">Queridas familias</div><h2 class="nvf-tit">Fechas importantes</h2><span class="nvf-sub">Fin del 1.<sup>er</sup> trimestre · <b>Diciembre 2026</b></span></div><span class="arbol" aria-hidden="true">🎁</span></div>'
    + '<div class="nvf-sec"><span aria-hidden="true">⭐</span><h3>Agenda para las familias</h3><i></i><span aria-hidden="true">🔔</span></div>'

    + '<div class="nvf-ev g">' + cal('Lun – Vie', '14 al 18', true)
    + '<div class="nvf-card"><div class="nvf-top"><span class="nvf-ico" aria-hidden="true">🎁</span><div><h4>Semana de las consignas navideñas</h4><p>Cada día venimos al cole con algo navideño. ¡Todo se puede hacer en casa con cualquier material!</p></div></div>'
    + '<div class="nvf-dias">'
    + dia('r', 'Lunes 14', '🎅', 'Lunes lunero, llevo navideño el sombrero', 'Algo navideño en la cabeza')
    + dia('g', 'Martes 15', '🧦', 'Martes, martes, calcetines navideños por todas partes', 'Calcetines navideños')
    + dia('n', 'Miércoles 16', '🧥', 'Miércoles calentito, abrigo navideño y bonito', 'Jersey, sudadera o abrigo navideño')
    + dia('r', 'Jueves 17', '🦌', 'Jueves con nariz de reno, ¡qué día tan bueno!', 'Nariz pintada de rojo')
    + dia('o', 'Viernes 18', '✨', 'Viernes con adorno navideño, ¡que brille el grande y el pequeño!', 'Gafas, espumillón, bolas…')
    + '</div></div></div>'

    + '<div class="nvf-ev r">' + cal('Miércoles', '16') + '<div class="nvf-card"><div class="nvf-top"><span class="nvf-ico" aria-hidden="true">🎅</span><div><h4>Llegada de Papá Noel</h4><p>¡Papá Noel visita el cole!</p></div></div></div></div>'
    + '<div class="nvf-ev o">' + cal('Viernes', '18') + '<div class="nvf-card"><div class="nvf-top"><span class="nvf-ico" aria-hidden="true">👑</span><div><h4>Llegada de los Reyes Magos</h4><p>Sus Majestades de Oriente llegan al centro.</p></div></div></div></div>'
    + '<div class="nvf-ev n">' + cal('Viernes', '18') + '<div class="nvf-card"><div class="nvf-top"><span class="nvf-ico" aria-hidden="true">📱</span><div><h4>Notas por iPASEN</h4><p>Podréis consultar las notas del primer trimestre en la app iPASEN.</p></div></div></div></div>'

    + '<div class="nvf-ev r">' + cal('Martes', '22')
    + '<div class="nvf-card"><div class="nvf-top"><span class="nvf-ico" aria-hidden="true">💃</span><div><h4>Fiesta de bailes de Navidad para las familias</h4><p>¡Os esperamos para celebrarlo juntos! Los bailes se celebrarán en el <b>comedor del colegio</b>.</p></div></div>'
    + '<div class="nvf-hor"><div class="nvf-slot r"><span class="hr">09:30</span><div class="wh">Infantil</div></div><div class="nvf-slot o"><span class="hr">09:50</span><div class="wh">Primero, segundo y tercero</div></div><div class="nvf-slot g"><span class="hr">10:10</span><div class="wh">Cuarto, quinto y sexto</div></div></div>'
    + '<div class="nvf-aviso p">⏰ Os rogamos que seáis <b>muy puntuales</b> para que todas las actuaciones empiecen a su hora.</div>'
    + '<div class="nvf-aviso t">💙 El alumnado del <b>aula TEA</b> actuará junto a sus clases de integración.</div>'
    + '</div></div>'

    + '<div class="nvf-pie"><div class="nvf-fel"><div class="a">¡Felices fiestas!</div><a href="assets/Fechas_Navidad_familias_2026.pdf" target="_blank" rel="noopener">⬇ Descargar el cartel en PDF</a></div>' + pie + '</div>'
    + '</div>';
  caja.hidden = false;
  if (location.hash === '#navidad-fechas') setTimeout(function () { caja.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
})();
