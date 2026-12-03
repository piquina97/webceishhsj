# Actualización semanal del sitio del CEISH HSJ-FUCS

Estructura: portada corta (`index.html`) y una página por sección, cada una en su carpeta: `comite/`, `someter/`, `tramites/`, `documentos/` (lista y páginas de cada documento), `calendario/`, `tarifas/`, `gestion/`, `novedades/`, `participantes/`, `contacto/`. La versión en inglés repite las mismas carpetas bajo `en/`. Todas usan `assets/app.js` y los datos de `data/`: el contenido que cambia se edita en los JSON, no en el HTML. Un texto fijo de una página se cambia en su `index.html` y en el mismo archivo bajo `en/`. Si se cambia el menú o el pie, se cambia en todas las páginas y luego se corre `python3 scripts/marco.py`, que copia cabecera y pie de `documentos/index.html` a las páginas de documentos y regenera `sitemap.xml`. Si se agrega una página nueva, también se corre `scripts/marco.py`.

El sitio es estático (GitHub Pages). Todo el contenido variable vive en `data/`:

| Archivo | Qué contiene | De dónde sale |
|---|---|---|
| `data/tramites.csv` | Un trámite por carta: número, fechas, vía, tipo, decisión, origen. **Sin títulos, nombres, patrocinadores ni códigos de protocolo.** | Documentos "CARTAS PARA FIRMA…" en Dropbox `/CEISH-HSJ/10 CARTAS (HISTORICO COMPLETO)/CARTAS CEISH <año>/` |
| `data/indicadores.json` | Indicadores por año | `python3 scripts/indicadores.py` (no se edita a mano) |
| `data/sitio.json` | Miembros, certificaciones, procedimientos, calendario, novedades | Ver reglas abajo |
| `data/estado.json` | Qué documentos ya se procesaron y qué falta | La tarea semanal |

## Pasos de cada corrida

1. **Cartas nuevas.** En Dropbox, buscar en la carpeta de cartas del año los documentos "CARTAS PARA FIRMA…" modificados después de `estado.json → ultima_corrida`, más los listados en `estado.json → faltantes`. Leer cada uno con `fetch`, guardar el texto en `/tmp/cartas/*.txt` y correr `python3 scripts/parse_cartas.py /tmp/cartas/*.txt`. Luego `python3 scripts/indicadores.py`. Quitar de `faltantes` lo procesado.
2. **Calendario.** Fechas de sesión desde los nombres de las actas (`/CEISH-HSJ/09 ACTAS DE COMITE (HISTORICO COMPLETO)/<año>/`) y desde los comunicados del Comité (por ejemplo "COMUNICADO ÚLTIMAS SESIONES…"). Si aparece el cronograma del año siguiente aprobado, cambiar `calendario.anio` y `calendario.sesiones` a ese año al comenzar enero. Los avisos (vacaciones, primera sesión) salen de los comunicados; borrar los que ya pasaron.
3. **Documentos y guía de trámites.** Las versiones públicas están en `/CEISH-HSJ/DOCUMENTOS CEISH/<año>/PUBLICOS WEB/` ; las versiones corregidas, en Word y PDF, en la subcarpeta `FINALES`. Listar también `/CEISH-HSJ/DOCUMENTOS CEISH/<año>/`. Si un código de `sitio.json → documentos.lista` tiene un archivo con versión mayor, actualizar `version` y `anio`, y releer el documento con `fetch` para ver si cambian plazos o requisitos de `sitio.json → casos`. Si una ficha de evaluación (CI-FO-28, 32, 33, 34, 36, 39, 50, 51, 52) cambia, ajustar la lista "revisa" del caso correspondiente. Cada documento público tiene su página en `documentos/<código>.html`, generada con `python3 scripts/paginas_documentos.py <carpeta FINALES>` a partir de los Word corregidos (no se publican PDF ni Word). Si cambia la versión de un documento, la página solo se puede regenerar con el Word, que la tarea no puede descargar: anotar en el resumen "regenerar página de <código>" para hacerlo en una sesión con acceso a la carpeta. Nunca agregar documentos internos (CI-PC-44, 45, 46, 47) ni PDF cuyo control de cambios mencione hallazgos u observaciones del INVIMA.
4. **Certificaciones.** Una vez al mes, revisar en invima.gov.co el listado vigente de "Instituciones certificadas en Buenas Prácticas Clínicas". Mostrar solo centros que el Comité evalúa y que estén **vigentes**: Sociedad de Cirugía de Bogotá Hospital de San José, Cardio Colombia S.A.S. y, si renuevan, Biomab IPS S.A.S. y SO Servicios Médicos y Oftalmológicos S.A.S. Actualizar la fuente (mes y año del listado). Nunca publicar centros vencidos o cancelados.
4b. **Registro OHRP.** `sitio.json → registro_ohrp` (IORG0009504, IRB00011307) vence el 10 de diciembre de 2028. Desde septiembre de 2028, avisar en el resumen que hay que renovarlo en https://ohrp.cit.nih.gov/efile. También hay que actualizarlo dentro de los 90 días siguientes a un cambio de Presidente del Comité. Cuando llegue el correo de OHRP con la renovación (remitente @hhs.gov, asunto "IORG0009504"), actualizar `vence`.
5. **Novedades** (máximo 2 nuevas por columna por semana; conservar las más recientes):
   - *Normativa*: WebSearch de novedades del INVIMA (investigación clínica, BPC), MinSalud (resoluciones sobre investigación en salud, proyecto que reemplaza la Resolución 8430), ICH, OMS/CIOMS y Declaración de Helsinki. Solo fuentes oficiales; siempre con `enlace`.
   - *El Comité*: procedimientos nuevos o actualizados, comunicados generales del Comité, renovaciones de certificación.
   - *Academia y eventos*: invitaciones que llegan al correo del Comité (Gmail: remitente `ceish@hospitaldesanjose.org.co` o `ceish@hospitalinfantildesanjose.org.co`, asuntos con simposio, congreso, curso, jornada, webinar, bioética) y temas académicos de ética en investigación.
5b. **Tarifas.** Si aparece en `/CEISH-HSJ/10 CARTAS (HISTORICO COMPLETO)/CARTAS CEISH <año>/` un archivo "RUBROS FIJOS AÑO <año>" aprobado en acta, actualizar `sitio.json → tarifas` (año, acta y valores de la columna "VALOR PESOS M/C"). La publicación de tarifas la decidió el Presidente el 1 de diciembre de 2026.
5c. **Inglés.** El sitio es bilingüe; las páginas en inglés están bajo `en/`. Todo texto nuevo o cambiado en `sitio.json` (novedades, avisos, casos, tarifas, contactos) se agrega también a `data/sitio.en.json → textos` con su traducción al inglés (clave = texto exacto en español). Si falta, la versión en inglés lo muestra en español. Los cambios de texto fijo en una página se replican en la misma página bajo `en/`. Las páginas de documentos están solo en español.
6. **Fecha.** `sitio.json → actualizado` con la fecha de hoy.
7. **Publicar.** `git add -A && git commit -m "Actualización semanal AAAA-MM-DD" && git push`.
8. **Resumen.** Enviar a pablovasquezmd@gmail.com un correo corto: qué cambió, qué se dejó sin publicar y por qué, y qué falta.

## Reglas que no se rompen

- Nunca publicar: títulos o códigos de protocolos, nombres de investigadores, patrocinadores o participantes, hallazgos de auditorías o visitas del INVIMA, contenido de actas, decisiones sobre estudios concretos, quejas.
- Las cifras salen solo de `tramites.csv` vía `scripts/indicadores.py`.
- El enlace de Zoom solo se muestra si `contacto.mostrar_zoom` es `true` (lo decide el Presidente).
- Ante duda, no publicar y anotarlo en el resumen.
- Español, sin rayas largas (—) en los textos.

**Versión de estilos.** Si se cambia `assets/styles.css` o `assets/app.js`, se sube el número `?v=` en todas las páginas (por ejemplo con la fecha y hora, AAAAMMDDHHMM) para que los navegadores no muestren la versión vieja guardada.

**Indicadores comunes a los dos comités.** `scripts/indicadores.py` y `assets/indicadores.js` son idénticos en los sitios del CEISH HSJ-FUCS y del CEISH-HIUSJ; si se cambia uno, se copia al otro. Leen `data/tramites.csv` con las mismas columnas (carta, fecha_carta, via, tipo, decision, fecha_acta, fecha_radicacion, origen) y el mismo vocabulario de tipos. En el HSJ el CSV sale de las cartas (`parse_cartas.py`); en el HIUSJ, de las actas (`parse_actas.py`). Los indicadores se agrupan para tres lectores: investigadores y patrocinadores (respuesta en 30 días o menos, estudios nuevos, decisiones de aprobación), auditores (reportes de seguridad, días hasta la revisión de seguridad, seguimiento) y el propio Comité (sesiones, trámites por sesión, vía expedita). Los eventos adversos no serios no se cuentan.

En los indicadores, industria y académicos se separan siempre: cada cifra se muestra para los dos. Solo las sesiones son un número común.

**Indicadores por estudio.** `parse_cartas.py` guarda en `data/tramites.csv` una clave anónima por estudio (`estudio`: hash corto del número SIDI/ID o del código del protocolo; nunca el título ni el código). Con ella `indicadores.py` cuenta, por año y separado en industria y académicos: estudios nuevos sometidos, aprobados, mediana de días del primer sometimiento a la aprobación, no aprobados (ajustes pedidos y sin respuesta en más de 6 meses), aún en evaluación, cerrados y activos con seguimiento.

**Lista de chequeo en línea.** `someter/lista/` (y `en/someter/lista/`) es la lista CI-FO-27 interactiva: preguntas que ocultan lo que no aplica, botón "no aplica" en los ítems condicionales, barra de avance y, al completar, un mensaje con el botón para escribir al Comité. `assets/lista.js` es idéntico en los dos sitios (el correo y el sello salen de `data-correo` y `data-sello`). El avance se guarda solo en el navegador. Los investigadores no envían la lista.

**Ruta FUCS.** En `someter/` la página abre con "¿Quién somete?": dos tarjetas (Universidad FUCS por SIDI, y Hospital/otros centros/patrocinadores por correo) que llevan a `#ruta-fucs` y `#ruta-otros`. La portada tiene un acceso "Investigadores FUCS" a `someter/#ruta-fucs`. En la lista de chequeo, si responden que es proyecto FUCS en SIDI, el mensaje final les dice que lo carguen en SIDI en vez de escribir al correo.

**Pasos de la ruta FUCS** tomados del "Manual del Residente, Investigación, Posgrados Medicina FUCS" (Léame primero, V2). Solo lo que toca a ética: registro en SIDI por el investigador principal, valoración ética previa (valoracionetica@fucsalud.edu.co), aprobación primero del Comité de Investigaciones de la Facultad, carta de la otra institución si aplica, carta de aprobación en SIDI (Avales, Comité de Ética), no recolectar antes de la aprobación y base de datos sin identificadores.

**Tres rutas de sometimiento.** FUCS por SIDI; académicos de otras universidades o del Hospital pasan primero por el Comité de Investigaciones del hospital, que nos remite el protocolo (HSJ: hospitalarioinvestigaciones@hospitaldesanjose.org.co; HIUSJ: investigaciones@hospitalinfantildesanjose.org.co); industria y solicitudes externas llegan directo. En el Infantil, los proyectos FUCS necesitan además el aval de Investigaciones del Hospital después de la Facultad. La lista de chequeo pregunta la ruta y adapta el cierre (atributos data-hosp y data-inv de #lista).
