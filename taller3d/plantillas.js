/* Pestaña «Plantillas»: busca modelos en webs externas. La app no copia ningún modelo, solo abre la búsqueda. */
window.Plantillas = (() => {
  const WEBS = {
    creality: { n: 'Creality Cloud', d: 'La de vuestra K1. Gratis y de pago', u: q => 'https://www.crealitycloud.com/search/models?q=' + q },
    printables: { n: 'Printables', d: 'La mejor para clase. Sale filtrada en gratis', u: q => 'https://www.printables.com/search/models?q=' + q },
    makerworld: { n: 'MakerWorld', d: 'Muy completa. Es de Bambu Lab', u: q => 'https://makerworld.com/en/search/models?keyword=' + q },
    thingiverse: { n: 'Thingiverse', d: 'Enorme y gratuita, más antigua', u: q => 'https://www.thingiverse.com/search?q=' + q }
  };
  const TEMAS = [
    ['Lengua y letras', [['Letras', 'alphabet letters'], ['Letras para repasar', 'letter tracing board'], ['Sellos de letras', 'alphabet stamps'], ['Dados para contar cuentos', 'story dice'], ['Marcapáginas', 'bookmark']]],
    ['Matemáticas', [['Números', 'numbers learning'], ['Fracciones', 'fraction circles'], ['Bloques base 10', 'base ten blocks'], ['Cuerpos geométricos', 'geometric solids'], ['Ábaco', 'abacus'], ['Reloj para aprender la hora', 'learning clock'], ['Dados', 'dice']]],
    ['Ciencias', [['Sistema solar', 'solar system'], ['Cuerpo humano', 'human anatomy model'], ['Esqueleto', 'human skeleton'], ['Célula', 'cell model'], ['Volcán', 'volcano model'], ['Dinosaurios', 'dinosaur'], ['Animales articulados', 'articulated animal'], ['Fósiles', 'fossil']]],
    ['Historia y geografía', [['Alhambra', 'alhambra granada'], ['Castillos', 'castle'], ['Romanos', 'roman'], ['Egipto', 'egyptian pyramid'], ['Mapa de España', 'spain map'], ['Monumentos', 'famous landmarks']]],
    ['PT, AL y TEA', [['Manipulativos sensoriales', 'fidget sensory'], ['Emociones', 'emotions'], ['Adaptador para el lápiz', 'pencil grip'], ['Motricidad fina', 'fine motor skills'], ['Panel de rutinas', 'visual schedule'], ['Braille', 'braille learning']]],
    ['Juegos', [['Puzles', 'puzzle'], ['Tres en raya', 'tic tac toe'], ['Ajedrez', 'chess set'], ['Laberintos', 'maze'], ['Peonzas', 'spinning top']]],
    ['Aula y centro', [['Portalápices', 'pencil holder'], ['Organizadores', 'desk organizer'], ['Trofeos y medallas', 'trophy'], ['Llaveros', 'keychain'], ['Perchas y ganchos', 'wall hook']]],
    ['Fechas del curso', [['Navidad', 'christmas ornament'], ['Belén', 'nativity scene'], ['Halloween', 'halloween'], ['Día de la Paz', 'peace dove'], ['Carnaval', 'carnival mask'], ['Día de la Mujer', 'women scientist'], ['Día del Libro', 'book'], ['Primavera', 'flower']]]
  ];
  /* Español → inglés: donde salen más resultados. Lo que no esté aquí se busca tal cual */
  const DIC = Object.fromEntries(`abeja:bee|abecedario:alphabet|abaco:abacus|aguila:eagle|ajedrez:chess|alfabeto:alphabet|alhambra:alhambra granada|andalucia:andalusia|anillo:ring|animal:animal|arana:spider|arbol:tree|arbol de navidad:christmas tree|arco:arch|articulado:articulated|astronauta:astronaut|atomo:atom|autobus:bus|avion:airplane|baloncesto:basketball|balon:ball|ballena:whale|bandera:flag|barco:ship|base diez:base ten blocks|belen:nativity scene|bicicleta:bicycle|boligrafo:pen|bombilla:light bulb|bosque:forest|brujula:compass|buho:owl|caballo:horse|cabeza:head|caja:box|calabaza:pumpkin|calavera:skull|calendario:calendar|camion:truck|campana:bell|caracol:snail|carnaval:carnival mask|carta:card|casa:house|castillo:castle|celula:cell model|cerebro:brain|cesta:basket|circulo:circle|coche:car|cocodrilo:crocodile|cohete:rocket|colgante:pendant|conejo:rabbit|corazon:heart|corona:crown|cruz:cross|cuadrado:square|cubo:cube|cuento:fairy tale|cuerpo humano:human anatomy model|dado:dice|delfin:dolphin|diente:tooth|dinosaurio:dinosaur|domino:dominoes|dragon:dragon|ejercito:army|elefante:elephant|emocion:emotions|engranaje:gears|erizo:hedgehog|escudo:shield|escuela:school|espada:sword|espana:spain|esqueleto:skeleton|estrella:star|estuche:pencil case|fantasma:ghost|faro:lighthouse|flauta:recorder flute|flor:flower|fosil:fossil|fraccion:fraction circles|fruta:fruit|futbol:soccer|gafas:glasses|gallina:hen|gancho:hook|gato:cat|geometria:geometric solids|girasol:sunflower|globo:balloon|goma:eraser|guitarra:guitar|hada:fairy|hoja:leaf|hombre:man|huella:footprint|hueso:bone|huevo:egg|iglesia:church|iman:magnet|insecto:insect|instrumento:musical instrument|jarron:vase|jirafa:giraffe|juego:game|juego de mesa:board game|juguete:toy|laberinto:maze|lampara:lamp|lapiz:pencil|leon:lion|letra:letters|libro:book|llave:key|llavero:keychain|lobo:wolf|luna:moon|maceta:planter|mano:hand|mapa:map|marcapaginas:bookmark|marco:frame|mariposa:butterfly|mariquita:ladybug|mascara:mask|matematicas:math|medalla:medal|mesa:table|microscopio:microscope|molde:mold|molino:windmill|mono:monkey|monstruo:monster|moto:motorcycle|movil:phone|mujer:woman|multiplicar:multiplication|muneco de nieve:snowman|murcielago:bat|musica:music|navidad:christmas|nino:child|nota musical:music note|numero:numbers|nube:cloud|oido:ear|ojo:eye|ordenador:computer|organizador:organizer|oso:bear|oveja:sheep|pajaro:bird|paloma:dove|papa noel:santa claus|patata:potato|payaso:clown|paz:peace|peonza:spinning top|percha:hanger|perro:dog|pez:fish|pinguino:penguin|piramide:pyramid|pirata:pirate|pizarra:whiteboard|planeta:planet|planta:plant|playa:beach|portalapices:pencil holder|princesa:princess|puente:bridge|pulpo:octopus|pulsera:bracelet|puzle:puzzle|puzzle:puzzle|queso:cheese|rana:frog|raton:mouse|regalo:gift|regla:ruler|reloj:clock|reno:reindeer|reyes magos:three wise men|robot:robot|romano:roman|rompecabezas:puzzle|rosa:rose|rueda:wheel|sacapuntas:pencil sharpener|sello:stamp|semaforo:traffic light|serpiente:snake|seta:mushroom|silbato:whistle|sistema solar:solar system|sol:sun|soporte:stand|tabla de multiplicar:multiplication table|tambor:drum|tapa:lid|taza:mug|telescopio:telescope|tiburon:shark|tierra:earth|tigre:tiger|toro:bull|torre:tower|tortuga:turtle|tren:train|tres en raya:tic tac toe|triangulo:triangle|trofeo:trophy|unicornio:unicorn|vaca:cow|vaso:cup|vela:candle|virgen:virgin mary|volcan:volcano|zapato:shoe|zorro:fox`.split('|').map(x => x.split(':')));
  const limpio = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const una = p => { for (const c of [p, p.replace(/s$/, ''), p.replace(/es$/, ''), p.replace(/ces$/, 'z'), p.replace(/a$/, 'o'), p.replace(/as$/, 'o')]) if (Object.hasOwn(DIC, c)) return DIC[c]; return null; };
  const VACIAS = new Set('de del la el los las un una unos unas para con en y al por a'.split(' '));
  function traducir(t) {
    const l = limpio(t).split(' ').filter(Boolean); if (!l.length) return { q: '', falta: [] };
    const out = [], falta = [];
    for (let i = 0; i < l.length;) { /* primero expresiones de varias palabras, luego sueltas */
      let n = Math.min(4, l.length - i), r = null; for (; n > 0; n--) { r = una(l.slice(i, i + n).join(' ')); if (r) break; }
      if (r) { out.push(r); i += n; } else { if (!VACIAS.has(l[i])) { out.push(l[i]); falta.push(l[i]); } i++; }
    }
    /* en inglés el nombre principal va detrás: «llavero de gato» → «cat keychain» */
    const q = l.includes('de') && out.length === 2 ? [out[1], out[0]] : out; return { q: q.join(' '), falta };
  }
  const $ = s => document.querySelector(s), esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let web = 'creality'; try { const w = localStorage.getItem('taller3d-web'); if (WEBS[w]) web = w; } catch (e) {}
  const url = q => WEBS[web].u(encodeURIComponent(q).replace(/%20/g, '+'));
  function pintar() {
    $('#plWebs').innerHTML = Object.entries(WEBS).map(([k, w]) => `<button type="button" role="radio" aria-checked="${k === web}" data-w="${k}"><b>${w.n}</b><small>${w.d}</small></button>`).join('');
    $('#plTemas').innerHTML = TEMAS.map(([t, l]) => `<div><h3>${t}</h3><div class="pl-chips">${l.map(([n, q]) => `<a href="${url(q)}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div></div>`).join('');
    aviso();
  }
  function aviso() {
    const t = $('#plTxt').value.trim(), r = traducir(t), ing = $('#plIng').checked, q = ing ? r.q : t; $('#plIr').textContent = 'Buscar en ' + WEBS[web].n;
    $('#plAv').innerHTML = !t ? 'Escríbelo en español: la app lo pasa al inglés, que es donde salen más modelos.' : `Se buscará: <b>${esc(q)}</b>${ing && r.falta.length ? `. No conozco «${esc(r.falta.join(', '))}» y va tal cual; si sale poco, escríbelo en inglés.` : ''}`; return q;
  }
  document.addEventListener('DOMContentLoaded', () => {
    pintar();
    $('#plWebs').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; web = b.dataset.w; try { localStorage.setItem('taller3d-web', web); } catch (e) {} pintar(); $(`#plWebs [data-w=${web}]`).focus(); };
    $('#plTxt').oninput = $('#plIng').onchange = aviso;
    $('#plForm').onsubmit = e => { e.preventDefault(); const q = aviso(); if (q) window.open(url(q), '_blank', 'noopener,noreferrer'); else $('#plTxt').focus(); };
  });
  return { ver(si) { document.body.classList.toggle('pl', si); if (!si) window.dispatchEvent(new Event('resize')); }, traducir };
})();
