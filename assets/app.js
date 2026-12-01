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

    var nombres = {};
    s.documentos.lista.forEach(function (d) { nombres[d.codigo] = d; });
    $('casos').innerHTML = s.casos.map(function (c, i) {
      var li = function (arr) { return '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
      return '<details' + (i === 0 ? ' open' : '') + '><summary><span>' + esc(c.titulo) + '</span></summary><div class="caso">' +
        '<p class="plazo"><b>Plazo.</b> ' + esc(c.plazo) + '</p>' +
        '<div class="caso-cols"><div><h4>Qué enviar</h4>' + li(c.enviar) + '</div><div><h4>Qué revisa el Comité</h4>' + li(c.revisa) + '</div></div>' +
        (c.resultado ? '<p class="nota">' + esc(c.resultado) + '</p>' : '') +
        '<p class="nota">Procedimiento: ' + c.docs.map(function (k) { return '<a href="#documentos" data-doc="' + esc(k) + '">' + esc(k) + (nombres[k] ? ' ' + esc(nombres[k].nombre) : '') + '</a>'; }).join(' · ') + '</p>' +
        '</div></details>';
    }).join('');
    $('docs-nota').textContent = s.documentos.nota;
    $('documentos').innerHTML = s.documentos.lista.map(function (d) {
      var archivo = 'docs/' + d.codigo + (d.version ? '_v' + d.version : '') + '.pdf';
      return '<tr><td style="white-space:nowrap;font-weight:500">' + esc(d.codigo) + '</td><td>' + esc(d.nombre) + '</td><td>' + esc([d.version, d.anio].filter(Boolean).join(' · ')) + '</td>' +
        '<td style="white-space:nowrap" data-pdf="' + archivo + '"><a href="mailto:' + esc(s.contacto.correo) + '?subject=' + encodeURIComponent('Solicitud ' + d.codigo) + '">Solicitar</a></td></tr>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-pdf]'), function (td) {
      var url = td.getAttribute('data-pdf');
      fetch(url, { method: 'HEAD' }).then(function (r) {
        if (r.ok) td.innerHTML = '<a href="' + url + '" download>Descargar PDF</a>';
      }).catch(function () {});
    });

    var t = s.tarifas, peso = function (n) { return '$ ' + n.toLocaleString('es-CO'); };
    $('tar-titulo').textContent = 'Tarifas ' + t.anio;
    $('tar-nota').textContent = t.aplica + ' ' + t.aprobacion;
    $('tar-tabla').innerHTML = t.items.map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td style="text-align:right;white-space:nowrap">' + peso(r[1]) + '</td><td class="nota">' + esc(r[2]) + '</td></tr>';
    }).join('');
    $('contactos').innerHTML = s.contactos.map(function (c) {
      return '<div><h3>' + esc(c.quien) + '</h3><p class="nota">' + esc(c.texto) + '</p><a href="mailto:' + esc(s.contacto.correo) + '?subject=' + encodeURIComponent(c.asunto) + '" style="font-weight:600">Escribir</a></div>';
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
    var max = Math.max.apply(null, ind.serie.map(function (x) { return x.tramites; })) * 1.1;
    $('barras').innerHTML = ind.serie.map(function (x) {
      var esP = parcial && x.anio === parcial.anio, h = function (n) { return Math.round(n / max * 150); };
      var otros = x.tramites - x.industria - x.academico;
      return '<div class="barra' + (esP ? ' parcial' : '') + '"><b>' + x.tramites + '</b><div class="pila">' +
        '<i style="height:' + h(x.academico + Math.max(0, otros) / 2) + 'px;background:#A8A2CC"></i><i style="height:' + h(x.industria + Math.max(0, otros) / 2) + 'px;background:var(--azul)"></i></div><small>' + x.anio + (esP ? '*' : '') + '</small></div>';
    }).join('');
    $('barras-nota').textContent = (parcial ? '* ' + parcial.anio + ' parcial, ' + tramoParcial + '. ' : '') + 'Incluye sometimientos, enmiendas, renovaciones, eventos adversos y demás trámites con carta.';

    // tiempos por origen
    $('tiempos-titulo').textContent = 'Tiempo de respuesta ' + principal.anio + ' (mediana en días)';
    function filaTiempo(nombre, d, dp, soloCarta) {
      var a = soloCarta ? 0 : (d.med_rad_acta || 0), b = d.med_acta_carta || 0, esc2 = 260 / 40;
      var pa = dp ? (soloCarta ? 0 : (dp.med_rad_acta || 0)) : 0, pb = dp ? (dp.med_acta_carta || 0) : 0;
      return '<div class="tiempo"><span style="font-weight:600">' + nombre + '</span><div class="eje">' +
        (soloCarta ? '' : '<i class="a" style="width:' + Math.max(28, a * esc2) + 'px">' + a + '</i>') +
        '<i class="b" style="width:' + Math.max(28, b * esc2) + 'px">' + b + '</i></div><b>' + (a + b) + ' d</b>' +
        '<div class="meta">' + (soloCarta ? 'Sesión a carta. ' : '') + (dp ? parcial.anio + ', ' + tramoParcial + ': ' + (soloCarta ? pb : pa + ' + ' + pb) + ' días' : '') + '</div></div>';
    }
    $('tiempos').innerHTML = filaTiempo('Industria', principal.industria_det, parcial && parcial.industria_det) + filaTiempo('Académicos', principal.academico_det, parcial && parcial.academico_det, true);
    $('tiempos-nota').textContent = 'Radicación a sesión: desde que el trámite llega al Comité hasta la sesión que lo decide. Sesión a carta: desde la sesión hasta la carta de respuesta. Meta institucional: ' + ind.meta_dias + ' días o menos en total.';

    // comparación
    function dato(v, t, d, vp) { return '<div class="dato"><b>' + v + '</b><span>' + t + '</span><small>' + d + (parcial && vp != null ? ' · ' + parcial.anio + ': ' + vp : '') + '</small></div>'; }
    var I = principal.industria_det, A = principal.academico_det, IP = parcial && parcial.industria_det, AP = parcial && parcial.academico_det;
    $('comparar').innerHTML =
      '<div><h3>Estudios de industria</h3><p class="nota">Ensayos clínicos patrocinados, bajo la Resolución 2378 de 2008.</p><div class="datos">' +
      dato(I.tramites, 'Trámites', 'Cartas emitidas en ' + principal.anio, IP && IP.tramites) +
      dato(I.sometimientos, 'Estudios nuevos', 'Sometimientos iniciales evaluados', IP && IP.sometimientos) +
      dato(I.eas_susar, 'Eventos adversos y SUSAR', 'Reportes de seguridad revisados', IP && IP.eas_susar) +
      dato(I.seguimiento, 'Seguimiento', 'Enmiendas, desviaciones, informes, equipo y pólizas', IP && IP.seguimiento) +
      '</div></div>' +
      '<div><h3>Estudios académicos</h3><p class="nota">Investigación institucional y de la Universidad FUCS, bajo la Resolución 8430 de 1993.</p><div class="datos">' +
      dato(A.tramites, 'Trámites', 'Cartas emitidas en ' + principal.anio, AP && AP.tramites) +
      dato(A.sometimientos, 'Protocolos nuevos', 'Sometimientos iniciales evaluados', AP && AP.sometimientos) +
      dato(A.expedita_pct + ' %', 'Por vía expedita', 'Estudios sin riesgo revisados por delegado', AP && (AP.expedita_pct + ' %')) +
      dato(A.seguimiento + A.eas_susar, 'Seguimiento', 'Enmiendas, renovaciones y otros trámites', AP && (AP.seguimiento + AP.eas_susar)) +
      '</div></div>';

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
