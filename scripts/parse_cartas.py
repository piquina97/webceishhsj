"""Extrae trámites de los documentos "CARTAS PARA FIRMA..." del CEISH y los agrega a data/tramites.csv.

Uso:  python3 scripts/parse_cartas.py texto1.txt [texto2.txt ...]

Cada archivo es el texto plano de un documento de cartas (puede contener muchas cartas).
Solo se guardan campos no identificables: número de carta, fechas, vía, tipo, decisión y origen.
Nunca se guardan títulos, investigadores, patrocinadores ni códigos de protocolo.
"""
import csv, hashlib, re, sys, pathlib, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CSV = RAIZ / 'data' / 'tramites.csv'
CAMPOS = ['carta', 'fecha_carta', 'via', 'tipo', 'decision', 'fecha_acta', 'fecha_radicacion', 'origen', 'estudio', 'clave_codigo', 'clave_titulo']
MESES = {m: i for i, m in enumerate(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
                                     'septiembre', 'octubre', 'noviembre', 'diciembre'], 1)}
FECHA = r'(\d{1,2})\s+de\s+([a-záéíóú]+)\s+del?\s+(\d{4})'


def iso(d, m, a):
    m = MESES.get(m.lower())
    return f'{int(a):04d}-{m:02d}-{int(d):02d}' if m else ''


def _norm(t):
    return unicodedata.normalize('NFKD', t.upper()).encode('ascii', 'ignore').decode()


def claves_estudio(ref):
    """Dos claves anónimas (hash corto) del estudio: una por código (protocolo, SIDI o ID) y otra por título.
    Las cartas del mismo estudio a veces traen el código y a veces no; `unir_estudios` las junta."""
    r = _norm(ref)
    codigos = re.findall(r'(?:SIDI|\bID)\s*(?:NO\.?)?\s*:?\s*(\d{4,6})', r)
    codigos += re.findall(r'CODIGO(?: DEL (?:PROTOCOLO|ESTUDIO))?\s*:?\s*([A-Z0-9][A-Z0-9-]{3,20})', r)
    codigos += re.findall(r'PROTOCOLO\s*:?\s*([A-Z]*\d[A-Z0-9-]{3,20})', r)
    m = re.match(r'\(?([A-Z0-9]+(?:-[A-Z0-9]+)*)\)?\s', r)
    if m and re.search(r'\d', m.group(1)) and re.search(r'[A-Z]|-', m.group(1)) and len(m.group(1)) >= 5:
        codigos.append(m.group(1))
    codigos = [c.replace('-', '') for c in codigos if not re.fullmatch(r'(19|20)\d\d', c)]
    t = r.split('TITULO', 1)[1] if 'TITULO' in r else r
    t = re.sub(r'^\W*', '', t)
    t = re.sub(r'^PROTOCOLO\s+[A-Z0-9-]+\s*:?\s*', '', t)
    t = re.sub(r'^\(?[A-Z]*\d[A-Z0-9-]*\)?[\s,:]+', '', t)
    t = re.split(r'\b(?:CODIGO|PATROCINADOR)\b', t)[0]
    palabras = re.findall(r'[A-Z0-9]+', t)
    h = lambda s: hashlib.sha1(s.encode()).hexdigest()[:10]
    return (h(codigos[0]) if codigos else ''), (h(' '.join(palabras[:8])) if len(palabras) >= 4 else '')


def unir_estudios(filas):
    """Asigna `estudio` uniendo las cartas que comparten código o título (union-find sobre las claves)."""
    padre = {}

    def raiz(x):
        while padre.setdefault(x, x) != x:
            padre[x] = padre[padre[x]]
            x = padre[x]
        return x
    for f in filas:
        ks = [('c' + f['clave_codigo']) if f.get('clave_codigo') else '', ('t' + f['clave_titulo']) if f.get('clave_titulo') else '']
        ks = [k for k in ks if k]
        for k in ks[1:]:
            padre[raiz(ks[0])] = raiz(k)
    for f in filas:
        k = ('c' + f['clave_codigo']) if f.get('clave_codigo') else (('t' + f['clave_titulo']) if f.get('clave_titulo') else '')
        f['estudio'] = raiz(k)[1:] if k else ''


def tipo_de(ref):
    r = ref.upper()
    reglas = [('SUSAR', 'Evento adverso / SUSAR'), ('EVENTO ADVERSO', 'Evento adverso / SUSAR'), ('EVENTOS ADVERSOS', 'Evento adverso / SUSAR'),
              ('CERTIFICACIÓN', 'Certificación / no requiere aval'),
              ('ENMIENDA', 'Enmienda'), ('DESVIACI', 'Desviación'), ('HOJA DE VIDA', 'Hoja de vida / equipo'),
              ('HOJAS DE VIDA', 'Hoja de vida / equipo'), ('CIERRE', 'Cierre'), ('RENOVACI', 'Informe anual'),
              ('INFORME ANUAL', 'Informe anual'), ('CONSENTIMIENTO', 'Consentimiento informado'),
              ('PÓLIZA', 'Póliza'), ('MANUAL DEL INVESTIGADOR', 'Manual del investigador'),
              ('MATERIAL', 'Material para paciente'), ('APROBACIÓN DE INICIO', 'Sometimiento / alcance inicial'),
              ('NO APROBACIÓN', 'Sometimiento / alcance inicial'), ('REVISIÓN EXPEDITA', 'Sometimiento / alcance inicial'),
              ('SOLICITUD DE AJUSTES', 'Sometimiento / alcance inicial')]
    for clave, tipo in reglas:
        if clave in r:
            return tipo
    return 'Otros'


def extraer(texto):
    partes = re.split(r'\(CEISH\)\s*(\d{1,4}-\d{4})', texto)
    salida = []
    for i in range(1, len(partes) - 1, 2):
        num, cuerpo = partes[i], partes[i + 1]
        previo = partes[i - 1][-200:]
        f = re.findall(r'Bogotá,?\s+' + FECHA, previo, re.I)
        fecha_carta = iso(*f[-1]) if f else ''
        ref_m = re.search(r'REF\.?:(.*?)(?:Respetad[oa]s?|Señor|Estimad)', cuerpo, re.S | re.I)
        ref = ' '.join(ref_m.group(1).split()) if ref_m else ''
        up = (ref + ' ' + cuerpo[:3000]).upper()
        tipo = tipo_de(ref)
        if tipo == 'Otros':
            tipo = tipo_de(cuerpo[:2500])
        via = 'Expedita' if 'EXPEDITA' in up else 'Plenaria'
        if 'NO APROBACI' in up or 'NO SE APRUEBA' in up:
            dec = 'No aprueba'
        elif 'SE APRUEBA' in up or 'APRUEBA' in ref.upper():
            dec = 'Aprueba'
        elif 'ENTERAD' in up or 'SE ENTERA' in up:
            dec = 'Se entera'
        else:
            dec = ''
        if 'ESTUDIO DE INDUSTRIA' in up or 'PATROCINADOR' in ref.upper() or 'CÓDIGO DEL PROTOCOLO' in ref.upper() or 'CÓDIGO DEL ESTUDIO' in ref.upper():
            origen = 'Industria'
        elif 'ACADÉMICO' in up or via == 'Expedita' or re.search(r'\b(?:CON ID|SIDI)\s*\d+', ref.upper()):
            origen = 'Académico'
        else:
            origen = ''
        actas = [g for g in re.findall(r'acta\s+(?:N[o°.]*\s*)?\d+\s+(?:de la sesión \d+\s+)?del?\s+' + FECHA, cuerpo, re.I) if int(g[2]) >= 2015]
        a = actas[0] if actas else None
        r = re.search(r'comunicaci[oó]n\s+del?\s+' + FECHA, cuerpo, re.I)
        salida.append({'carta': num, 'fecha_carta': fecha_carta, 'via': via, 'tipo': tipo,
                       'decision': dec, 'fecha_acta': iso(*a) if a else '',
                       'fecha_radicacion': iso(*r.groups()) if r else '', 'origen': origen, 'clave_codigo': claves_estudio(ref)[0], 'clave_titulo': claves_estudio(ref)[1]})
    return salida


def main(rutas):
    filas = list(csv.DictReader(open(CSV, encoding='utf-8'))) if CSV.exists() else []
    vistas = {f['carta'] for f in filas}
    nuevas = []
    for ruta in rutas:
        for t in extraer(pathlib.Path(ruta).read_text(encoding='utf-8', errors='ignore')):
            if t['carta'] not in vistas and t['fecha_carta']:
                vistas.add(t['carta'])
                nuevas.append(t)
    filas += nuevas
    unir_estudios(filas)
    filas.sort(key=lambda f: (f['fecha_carta'], f['carta']))
    with open(CSV, 'w', newline='', encoding='utf-8') as fh:
        w = csv.DictWriter(fh, fieldnames=CAMPOS)
        w.writeheader()
        w.writerows({k: f.get(k, '') for k in CAMPOS} for f in filas)
    print(f'{len(nuevas)} trámites nuevos; total {len(filas)}')


if __name__ == '__main__':
    main(sys.argv[1:])
