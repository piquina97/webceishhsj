(function () {
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fechaLarga(iso) { var p = iso.split('-'); return +p[2] + ' ' + MESES_C[+p[1] - 1] + ' ' + p[0]; }

  var boton = $('abrir-menu'), menu = $('menu');
  boton.addEventListener('click', function () { var a = menu.classList.toggle('abierto'); boton.setAttribute('aria-expanded', a); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.classList.remove('abierto'); });

  Promise.all([fetch('data/sitio.json').then(function (r) { return r.json(); }), fetch('data/indicadores.json').then(function (r) { return r.json(); })])
    .then(function (d) { pintar(d[0], d[1]); });

  function pintar(s, ind) {
    var c = s.contacto;
    $('c-dir').textContent = c.direccion; $('c-tel').textContent = c.telefono;
    $('c-correo').textContent = c.correo; $('c-correo').href = 'mailto:' + c.correo;
    document.querySelectorAll('[data-enlace="zoom"]').forEach(function (a) { if (c.mostrar_zoom) { a.href = c.zoom; a.hidden = false; } });
    $('actualizado').textContent = 'Actualizado: ' + fechaLarga(s.actualizado);

    $('miembros').innerHTML = s.miembros.map(function (m) {
      return '<div><div style="font-weight:600">' + esc(m.nombre) + (m.rol ? ' <span style="font-weight:500;color:var(--lila)">· ' + esc(m.rol) + '</span>' : '') +
        '</div><div class="nota">' + esc(m.perfil) + '</div></div>';
    }).join('');

    $('cert-fuente').textContent = 'Fuente: ' + s.certificaciones.fuente + '.';
    $('certificaciones').innerHTML = s.certificaciones.centros.map(function (x) {
      return '<tr><td>' + esc(x.centro) + '</td><td>' + esc(x.resolucion) + '</td><td>' + fechaLarga(x.vence) + '</td></tr>';
    }).join('');

    $('procedimientos-tabla').innerHTML = s.procedimientos.map(function (p) {
      return '<tr><td style="white-space:nowrap;font-weight:500">' + esc(p.codigo) + '</td><td>' + esc(p.nombre) + '</td><td>' + esc(p.version) + '</td><td>' + esc(p.anio) + '</td></tr>';
    }).join('');

    // calendario
    var cal = s.calendario, hoy = new Date().toISOString().slice(0, 10), proxima = cal.sesiones.find(function (f) { return f >= hoy; });
    $('cal-titulo').textContent = 'Calendario de sesiones ' + cal.anio;
    $('cal-nota').innerHTML = cal.sesiones.length + ' sesiones ordinarias, los miércoles cada dos semanas a las ' + esc(cal.hora) + '.';
    var html = '';
    for (var m = 1; m <= 12; m++) {
      var del = cal.sesiones.map(function (f, i) { return { f: f, n: i + 1 }; }).filter(function (x) { return +x.f.slice(5, 7) === m; });
      html += '<div class="mes"><h4>' + MESES[m - 1] + '</h4><div class="dias">' + (del.length ? del.map(function (x) {
        var esProx = x.f === proxima;
        return '<div class="dia' + (esProx ? ' proxima' : '') + '"><b>' + (+x.f.slice(8)) + '</b><small>' + (esProx ? 'Próxima' : 'Acta ' + x.n) + '</small></div>';
      }).join('') : '<span class="nota">Sin sesión</span>') + '</div></div>';
    }
    $('cal').innerHTML = html;
    $('avisos').innerHTML = cal.avisos.map(function (a) { return '<div><strong>' + esc(a.titulo) + '</strong><br>' + esc(a.texto) + '</div>'; }).join('');
    if (!cal.avisos.length) $('avisos').hidden = true;

    // indicadores
    var principal = ind.serie.find(function (x) { return x.anio === ind.anio_principal; });
    var parcial = ind.anio_parcial ? ind.serie.find(function (x) { return x.anio === ind.anio_parcial; }) : null;
    var tramoParcial = parcial ? MESES_C[0] + ' a ' + MESES_C[+parcial.mes_corte - 1] : '';
    $('ind-nota').textContent = 'Año ' + principal.anio + ' completo. Fuente: cartas emitidas por el Comité. Corte: ' + fechaLarga(ind.corte) + '.';
    var max = Math.max.apply(null, ind.serie.map(function (x) { return x.tramites; })) * 1.1;
    $('barras').innerHTML = ind.serie.map(function (x) {
      var esP = parcial && x.anio === parcial.anio;
      return '<div class="barra' + (esP ? ' parcial' : '') + '"><b>' + x.tramites + '</b><i style="height:' + Math.round(x.tramites / max * 150) + 'px"></i><small>' + x.anio + (esP ? '*' : '') + '</small></div>';
    }).join('');
    $('barras-nota').textContent = (parcial ? '* ' + parcial.anio + ' parcial, ' + tramoParcial + '. ' : '') + 'Incluye sometimientos, enmiendas, renovaciones, eventos adversos y demás trámites con carta.';
    function kpi(valor, titulo, desc, valorParcial) {
      return '<div class="kpi"><div class="valor">' + valor + '</div><h3>' + titulo + '</h3><p>' + desc + '</p>' +
        (parcial ? '<p style="color:var(--lila)">' + parcial.anio + ', ' + tramoParcial + ': <strong style="color:var(--texto)">' + valorParcial + '</strong></p>' : '') + '</div>';
    }
    $('kpis').innerHTML =
      kpi(principal.mediana_dias + ' días', 'Mediana de radicación a carta', 'Meta institucional: ' + ind.meta_dias + ' días o menos. Promedio ' + principal.anio + ': ' + String(principal.promedio_dias).replace('.', ',') + ' días.', parcial && parcial.mediana_dias + ' días') +
      kpi(principal.sometimientos, 'Sometimientos iniciales evaluados', 'Estudios nuevos y alcances iniciales que recibieron concepto del Comité.', parcial && parcial.sometimientos) +
      kpi(principal.industria_pct + ' / ' + principal.academico_pct, 'Industria / académico (%)', principal.industria + ' trámites de estudios patrocinados por la industria y ' + principal.academico + ' de estudios académicos.', parcial && (parcial.industria_pct + ' / ' + parcial.academico_pct)) +
      kpi(principal.eas_susar, 'Eventos adversos y SUSAR revisados', 'Reportes de seguridad con revisión y concepto del Comité (CI-PC-28).', parcial && parcial.eas_susar);

    // novedades
    function items(lista, conFuente) {
      return lista.map(function (n) {
        return '<div class="item"><div class="meta">' + esc(n.fecha) + (conFuente && n.fuente ? ' · ' + esc(n.fuente) : '') + '</div><div class="cuerpo"><h3>' +
          (n.enlace ? '<a href="' + esc(n.enlace) + '" target="_blank" rel="noopener">' + esc(n.titulo) + '</a>' : esc(n.titulo)) + '</h3><p>' + esc(n.texto) + '</p></div></div>';
      }).join('');
    }
    $('nov-normativa').innerHTML = items(s.novedades.normativa.slice(0, 5), true);
    $('nov-comite').innerHTML = items(s.novedades.comite.slice(0, 6), false);
    $('nov-academia').innerHTML = items(s.novedades.academia.slice(0, 6), true);
  }
})();
