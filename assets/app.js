(function () {
  var EN = document.documentElement.lang === 'en', B = document.documentElement.getAttribute('data-base') || '', P = document.documentElement.getAttribute('data-pbase') || '';
  var L = EN ? {
    meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    mesesC: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    actualizado: 'Updated: ', fuente: 'Source: ', plazo: 'Timeline.', enviar: 'What to send', revisa: 'What the Committee reviews',
    procedimiento: 'Procedure (Spanish): ', leer: 'Read (Spanish)', solicitar: 'Request', tarifas: 'Fees ', escribir: 'Write',
    cal: 'Meeting calendar ', calNota: function (n, h) { return n + ' regular meetings, every other Wednesday at ' + h + '.'; },
    proxima: 'Next', acta: 'Mtg ', sinSesion: 'No meeting', a: ' to ', parcialDe: ' partial, ',
    barras: 'Includes initial submissions, amendments, renewals, adverse events and all other items answered by letter.',
    tiempos: function (a) { return 'Response time ' + a + ' (median days)'; }, industria: 'Industry', academicos: 'Academic',
    sesionCarta: 'Meeting to letter. ', dias: ' days',
    tiemposNota: function (m) { return 'Submission to meeting: from receipt by the Committee to the meeting that decides it. Meeting to letter: from the meeting to the response letter. Institutional target: ' + m + ' days or less in total.'; },
    indT: 'Industry studies', indN: 'Sponsored clinical trials, under Resolution 2378 of 2008.',
    acaT: 'Academic studies', acaN: 'Institutional and Universidad FUCS research, under Resolution 8430 of 1993.',
    tramites: 'Submissions', cartas: 'Letters issued in ', cartasAnio: 'Letters issued', novC: 'The Committee', novA: 'Continuing education', novN: 'Regulations', verAnio: 'Year:', sinCarta: 'Meeting to letter not measurable this year: letters were dated with the meeting date.', nuevos: 'New studies', iniciales: 'Initial submissions reviewed',
    eas: 'Adverse events and SUSARs', easD: 'Safety reports reviewed', seg: 'Oversight', segI: 'Amendments, deviations, reports, staff and insurance',
    protNuevos: 'New protocols', expedita: 'Expedited review', expeditaD: 'No-risk studies reviewed by a delegate', segA: 'Amendments, renewals and other items',
    locale: 'en-US'
  } : {
    meses: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    mesesC: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    actualizado: 'Actualizado: ', fuente: 'Fuente: ', plazo: 'Plazo.', enviar: 'Qué enviar', revisa: 'Qué revisa el Comité',
    procedimiento: 'Procedimiento: ', leer: 'Leer', solicitar: 'Solicitar', tarifas: 'Tarifas ', escribir: 'Escribir',
    cal: 'Calendario de sesiones ', calNota: function (n, h) { return n + ' sesiones ordinarias, los miércoles cada dos semanas a las ' + h + '.'; },
    proxima: 'Próxima', acta: 'Acta ', sinSesion: 'Sin sesión', a: ' a ', parcialDe: ' parcial, ',
    barras: 'Incluye sometimientos, enmiendas, renovaciones, eventos adversos y demás trámites con carta.',
    tiempos: function (a) { return 'Tiempo de respuesta ' + a + ' (mediana en días)'; }, industria: 'Industria', academicos: 'Académicos',
    sesionCarta: 'Sesión a carta. ', dias: ' días',
    tiemposNota: function (m) { return 'Radicación a sesión: desde que el trámite llega al Comité hasta la sesión que lo decide. Sesión a carta: desde la sesión hasta la carta de respuesta. Meta institucional: ' + m + ' días o menos en total.'; },
    indT: 'Estudios de industria', indN: 'Ensayos clínicos patrocinados, bajo la Resolución 2378 de 2008.',
    acaT: 'Estudios académicos', acaN: 'Investigación institucional y de la Universidad FUCS, bajo la Resolución 8430 de 1993.',
    tramites: 'Trámites', cartas: 'Cartas emitidas en ', cartasAnio: 'Cartas emitidas', novC: 'El Comité', novA: 'Educación continua', novN: 'Normativa', verAnio: 'Año:', sinCarta: 'Sesión a carta no medible este año: las cartas se fechaban con la fecha de la sesión.', nuevos: 'Estudios nuevos', iniciales: 'Sometimientos iniciales evaluados',
    eas: 'Eventos adversos y SUSAR', easD: 'Reportes de seguridad revisados', seg: 'Seguimiento', segI: 'Enmiendas, desviaciones, informes, equipo y pólizas',
    protNuevos: 'Protocolos nuevos', expedita: 'Por vía expedita', expeditaD: 'Estudios sin riesgo revisados por delegado', segA: 'Enmiendas, renovaciones y otros trámites',
    locale: 'es-CO'
  };
  var MESES = L.meses, MESES_C = L.mesesC, T = {};
  function tr(x) { return (typeof x === 'string' && T[x]) || x; }
  function $(id) { return document.getElementById(id) || document.createElement('div'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fechaLarga(iso) { var p = iso.split('-'); return +p[2] + ' ' + MESES_C[+p[1] - 1] + ' ' + p[0]; }

  var boton = $('abrir-menu'), menu = $('menu');
  boton.addEventListener('click', function () { var a = menu.classList.toggle('abierto'); boton.setAttribute('aria-expanded', a); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.classList.remove('abierto'); });

  var j = function (u) { return fetch(B + u).then(function (r) { return r.json(); }); };
  Promise.all([j('data/sitio.json'), j('data/indicadores.json'), EN ? j('data/sitio.en.json') : Promise.resolve({ textos: {} })])
    .then(function (d) { T = d[2].textos || {}; pintar(d[0], d[1]); });

  function pintar(s, ind) {
    var c = s.contacto;
    $('c-dir').textContent = c.direccion; $('c-tel').textContent = c.telefono;
    $('c-correo').textContent = c.correo; $('c-correo').href = 'mailto:' + c.correo;
    document.querySelectorAll('[data-enlace="zoom"]').forEach(function (a) { if (c.mostrar_zoom) { a.href = c.zoom; a.hidden = false; } });
    $('actualizado').textContent = L.actualizado + fechaLarga(s.actualizado);

    $('miembros').innerHTML = s.miembros.map(function (m) {
      return '<div><div style="font-weight:600">' + esc(m.nombre) + (m.rol ? ' <span style="font-weight:500;color:var(--lila)">· ' + esc(tr(m.rol)) + '</span>' : '') +
        '</div><div class="nota">' + esc(tr(m.perfil)) + '</div></div>';
    }).join('');

    $('cert-fuente').textContent = L.fuente + tr(s.certificaciones.fuente) + '.';
    $('certificaciones').innerHTML = s.certificaciones.centros.map(function (x) {
      return '<tr><td>' + esc(x.centro) + '</td><td>' + esc(x.resolucion) + '</td><td>' + fechaLarga(x.vence) + '</td></tr>';
    }).join('');

    var o = s.registro_ohrp;
    if (o) $('ohrp').innerHTML = '<tr><td>' + esc(o.iorg) + '</td><td>' + esc(o.irb) + '</td><td>' + fechaLarga(o.vence) + '</td><td><a href="' + esc(o.verificar) + '" target="_blank" rel="noopener">' + (EN ? 'Verify at OHRP' : 'Verificar en OHRP') + '</a></td></tr>';

    var nombres = {};
    s.documentos.lista.forEach(function (d) { nombres[d.codigo] = d; });
    $('casos').innerHTML = s.casos.map(function (c, i) {
      var li = function (arr) { return '<ul>' + arr.map(function (x) { return '<li>' + esc(tr(x)) + '</li>'; }).join('') + '</ul>'; };
      return '<details' + (i === 0 ? ' open' : '') + '><summary><span>' + esc(tr(c.titulo)) + '</span></summary><div class="caso">' +
        '<p class="plazo"><b>' + L.plazo + '</b> ' + esc(tr(c.plazo)) + '</p>' +
        '<div class="caso-cols"><div><h4>' + L.enviar + '</h4>' + li(c.enviar) + '</div><div><h4>' + L.revisa + '</h4>' + li(c.revisa) + '</div></div>' +
        (c.resultado ? '<p class="nota">' + esc(tr(c.resultado)) + '</p>' : '') +
        '<p class="nota">' + L.procedimiento + c.docs.map(function (k) { return '<a href="' + (nombres[k] && nombres[k].pagina ? B + nombres[k].pagina : P + 'documentos/') + '">' + esc(k) + (nombres[k] ? ' ' + esc(tr(nombres[k].nombre)) : '') + '</a>'; }).join(' · ') + '</p>' +
        '</div></details>';
    }).join('');
    $('docs-nota').textContent = tr(s.documentos.nota);
    $('documentos').innerHTML = s.documentos.lista.map(function (d) {
      var nombre = d.pagina ? '<a href="' + B + d.pagina + '">' + esc(tr(d.nombre)) + '</a>' : esc(tr(d.nombre));
      return '<tr><td style="white-space:nowrap;font-weight:500">' + esc(d.codigo) + '</td><td>' + nombre + '</td><td>' + esc([d.version, d.anio].filter(Boolean).join(' · ')) + '</td>' +
        '<td style="white-space:nowrap">' + (d.pagina ? '<a href="' + B + d.pagina + '">' + L.leer + '</a>' : '<a href="mailto:' + esc(s.contacto.correo) + '?subject=' + encodeURIComponent('Solicitud ' + d.codigo) + '">' + L.solicitar + '</a>') + '</td></tr>';
    }).join('');

    var t = s.tarifas, peso = function (n) { return '$ ' + n.toLocaleString(L.locale); };
    $('tar-titulo').textContent = L.tarifas + t.anio;
    $('tar-nota').textContent = tr(t.aplica) + ' ' + tr(t.aprobacion);
    $('tar-tabla').innerHTML = t.items.map(function (r) {
      return '<tr><td>' + esc(tr(r[0])) + '</td><td style="text-align:right;white-space:nowrap">' + peso(r[1]) + '</td><td class="nota">' + esc(tr(r[2])) + '</td></tr>';
    }).join('');
    $('contactos').innerHTML = s.contactos.map(function (c) {
      return '<div><h3>' + esc(tr(c.quien)) + '</h3><p class="nota">' + esc(tr(c.texto)) + '</p><a href="mailto:' + esc(s.contacto.correo) + '?subject=' + encodeURIComponent(c.asunto) + '" style="font-weight:600">' + L.escribir + '</a></div>';
    }).join('');

    // calendario
    var cal = s.calendario, hoy = new Date().toISOString().slice(0, 10), proxima = cal.sesiones.find(function (f) { return f >= hoy; });
    $('cal-titulo').textContent = L.cal + cal.anio;
    $('cal-nota').innerHTML = L.calNota(cal.sesiones.length, esc(tr(cal.hora)).replace(/\.$/, ''));
    var html = '';
    for (var m = 1; m <= 12; m++) {
      var del = cal.sesiones.map(function (f, i) { return { f: f, n: i + 1 }; }).filter(function (x) { return +x.f.slice(5, 7) === m; });
      html += '<div class="mes"><h4>' + MESES[m - 1] + '</h4><div class="dias">' + (del.length ? del.map(function (x) {
        var esProx = x.f === proxima;
        return '<div class="dia' + (esProx ? ' proxima' : '') + '"><b>' + (+x.f.slice(8)) + '</b><small>' + (esProx ? L.proxima : L.acta + x.n) + '</small></div>';
      }).join('') : '<span class="nota">' + L.sinSesion + '</span>') + '</div></div>';
    }
    $('cal').innerHTML = html;
    $('avisos').innerHTML = cal.avisos.map(function (a) { return '<div><strong>' + esc(tr(a.titulo)) + '</strong><br>' + esc(tr(a.texto)) + '</div>'; }).join('');
    if (!cal.avisos.length) $('avisos').hidden = true;

    // indicadores: un año a la vez, con selector
    var serie = ind.serie, sel = serie[serie.length - 1].anio;
    var max = Math.max.apply(null, serie.map(function (x) { return x.tramites; })) * 1.1;
    function esParcial(x) { return x.anio === ind.anio_parcial; }
    function tramo(x) { return MESES_C[0] + L.a + MESES_C[+x.mes_corte - 1]; }
    function etiqueta(x) { return x.anio + (esParcial(x) ? ' (' + tramo(x) + ')' : ''); }
    $('anio-sel').innerHTML = '<span class="nota">' + L.verAnio + '</span>' + serie.map(function (x) {
      return '<button type="button" data-anio="' + x.anio + '">' + x.anio + (esParcial(x) ? '*' : '') + '</button>';
    }).join('');
    $('anio-sel').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { sel = +b.dataset.anio; pintarAnio(); } });
    $('barras').addEventListener('click', function (e) { var b = e.target.closest('.barra'); if (b) { sel = +b.dataset.anio; pintarAnio(); } });
    function filaTiempo(nombre, d, soloCarta) {
      var a = soloCarta ? 0 : (d.med_rad_acta || 0), sinB = d.med_acta_carta == null, b = sinB ? 0 : d.med_acta_carta, esc2 = 260 / 40;
      if (soloCarta && sinB) return '<div class="tiempo"><span style="font-weight:600">' + nombre + '</span><div class="eje"></div><b>–</b><div class="meta">' + L.sinCarta + '</div></div>';
      return '<div class="tiempo"><span style="font-weight:600">' + nombre + '</span><div class="eje">' +
        (soloCarta ? '' : '<i class="a" style="width:' + Math.max(28, a * esc2) + 'px">' + a + '</i>') +
        (sinB ? '' : '<i class="b" style="width:' + Math.max(28, b * esc2) + 'px">' + b + '</i>') + '</div><b>' + (a + b) + ' d</b>' +
        '<div class="meta">' + (soloCarta ? L.sesionCarta : '') + (sinB ? L.sinCarta : '') + '</div></div>';
    }
    function pintarAnio() {
      var x = serie.find(function (y) { return y.anio === sel; }), prev = serie.find(function (y) { return y.anio === sel - 1; });
      document.querySelectorAll('#anio-sel button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.anio === sel); });
      $('barras').innerHTML = serie.map(function (y) {
        var h = function (n) { return Math.round(n / max * 150); }, otros = y.tramites - y.industria - y.academico;
        return '<div class="barra' + (esParcial(y) ? ' parcial' : '') + (y.anio === sel ? ' activa' : '') + '" data-anio="' + y.anio + '" role="button" tabindex="0"><b>' + y.tramites + '</b><div class="pila">' +
          '<i style="height:' + h(y.academico + Math.max(0, otros) / 2) + 'px;background:#A8A2CC"></i><i style="height:' + h(y.industria + Math.max(0, otros) / 2) + 'px;background:var(--azul)"></i></div><small>' + y.anio + (esParcial(y) ? '*' : '') + '</small></div>';
      }).join('');
      var pp = serie.filter(esParcial)[0];
      $('barras-nota').textContent = (pp ? '* ' + pp.anio + L.parcialDe + tramo(pp) + '. ' : '') + L.barras;
      $('tiempos-titulo').textContent = L.tiempos(etiqueta(x));
      $('tiempos').innerHTML = filaTiempo(L.industria, x.industria_det) + filaTiempo(L.academicos, x.academico_det, true);
      $('tiempos-nota').textContent = L.tiemposNota(ind.meta_dias);
      function dato(v, t, d, vp) { return '<div class="dato"><b>' + v + '</b><span>' + t + '</span><small>' + d + (prev && vp != null ? ' · ' + prev.anio + ': ' + vp : '') + '</small></div>'; }
      var I = x.industria_det, A = x.academico_det, IP = prev && prev.industria_det, AP = prev && prev.academico_det;
      $('comparar').innerHTML =
        '<div><h3>' + L.indT + ' · ' + etiqueta(x) + '</h3><p class="nota">' + L.indN + '</p><div class="datos">' +
        dato(I.tramites, L.tramites, L.cartasAnio, IP && IP.tramites) +
        dato(I.sometimientos, L.nuevos, L.iniciales, IP && IP.sometimientos) +
        dato(I.eas_susar, L.eas, L.easD, IP && IP.eas_susar) +
        dato(I.seguimiento, L.seg, L.segI, IP && IP.seguimiento) +
        '</div></div>' +
        '<div><h3>' + L.acaT + ' · ' + etiqueta(x) + '</h3><p class="nota">' + L.acaN + '</p><div class="datos">' +
        dato(A.tramites, L.tramites, L.cartasAnio, AP && AP.tramites) +
        dato(A.sometimientos, L.protNuevos, L.iniciales, AP && AP.sometimientos) +
        dato(A.expedita_pct + ' %', L.expedita, L.expeditaD, AP && (AP.expedita_pct + ' %')) +
        dato(A.seguimiento + A.eas_susar, L.seg, L.segA, AP && (AP.seguimiento + AP.eas_susar)) +
        '</div></div>';
    }
    pintarAnio();

    // novedades
    function items(lista, conFuente) {
      return lista.map(function (n) {
        return '<div class="item"><div class="meta">' + esc(tr(n.fecha)) + (conFuente && n.fuente ? ' · ' + esc(tr(n.fuente)) : '') + '</div><div class="cuerpo"><h3>' +
          (n.enlace ? '<a href="' + esc(n.enlace) + '" target="_blank" rel="noopener">' + esc(tr(n.titulo)) + '</a>' : esc(tr(n.titulo))) + '</h3><p>' + esc(tr(n.texto)) + '</p></div></div>';
      }).join('');
    }
    $('nov-normativa').innerHTML = items(s.novedades.normativa.slice(0, 5), true);
    $('nov-comite').innerHTML = items(s.novedades.comite.slice(0, 6), false);
    $('nov-academia').innerHTML = items(s.novedades.academia.slice(0, 6), true);
    $('nov-portada').innerHTML = [[s.novedades.comite[0], L.novC], [s.novedades.academia[0], L.novA], [s.novedades.normativa[0], L.novN]].filter(function (p) { return p[0]; }).map(function (p) {
      var n = p[0];
      return '<a class="nov-tarjeta" href="' + P + 'novedades/"><span class="etiqueta">' + p[1] + ' · ' + esc(tr(n.fecha)) + '</span><h3>' + esc(tr(n.titulo)) + '</h3><p>' + esc(tr(n.texto)) + '</p></a>';
    }).join('');
  }
})();
