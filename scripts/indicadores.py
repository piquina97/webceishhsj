"""Calcula data/indicadores.json a partir de data/tramites.csv.

Uso: python3 scripts/indicadores.py
"""
import csv, json, pathlib, statistics
from datetime import date

RAIZ = pathlib.Path(__file__).resolve().parent.parent
filas = list(csv.DictReader(open(RAIZ / 'data' / 'tramites.csv', encoding='utf-8')))
corte = max(f['fecha_carta'] for f in filas)
anio_corte = int(corte[:4])


def dias(a, b):
    return (date.fromisoformat(b) - date.fromisoformat(a)).days


def mediana(xs):
    return round(statistics.median(xs)) if xs else None


def por_origen(R):
    rad_acta = [dias(f['fecha_radicacion'], f['fecha_acta']) for f in R if f['fecha_radicacion'] and f['fecha_acta']]
    # Entre oct-2022 y dic-2023 las cartas se fechaban con el día de la sesión o el siguiente:
    # ese tramo no mide el tiempo real de envío y se excluye.
    acta_carta = [dias(f['fecha_acta'], f['fecha_carta']) for f in R if f['fecha_acta'] and not ('2022-10' <= f['fecha_carta'][:7] <= '2023-12')]
    rad_acta = [x for x in rad_acta if 0 <= x < 300]
    acta_carta = [x for x in acta_carta if 0 <= x < 120]
    total = [dias(f['fecha_radicacion'], f['fecha_carta']) for f in R if f['fecha_radicacion']]
    total = [x for x in total if 0 <= x < 400]
    return {
        'tramites': len(R),
        'sometimientos': sum(f['tipo'] == 'Sometimiento / alcance inicial' for f in R),
        'eas_susar': sum(f['tipo'] == 'Evento adverso / SUSAR' for f in R),
        'expedita_pct': round(100 * sum(f['via'] == 'Expedita' for f in R) / len(R)) if R else None,
        'seguimiento': sum(f['tipo'] not in ('Sometimiento / alcance inicial', 'Evento adverso / SUSAR') for f in R),
        'med_rad_acta': mediana(rad_acta), 'n_rad_acta': len(rad_acta),
        'med_acta_carta': mediana(acta_carta) if len(acta_carta) >= 0.3 * len(R) else None, 'n_acta_carta': len(acta_carta),
        'med_total': mediana(total), 'n_total': len(total),
    }


def resumen(anio):
    R = [f for f in filas if f['fecha_carta'].startswith(str(anio))]
    if not R:
        return None
    dias = []
    for f in R:
        if f['fecha_radicacion']:
            d = (date.fromisoformat(f['fecha_carta']) - date.fromisoformat(f['fecha_radicacion'])).days
            if 0 <= d < 400:
                dias.append(d)
    ind = sum(f['origen'] == 'Industria' for f in R)
    aca = sum(f['origen'] == 'Académico' for f in R)
    clas = ind + aca
    return {
        'anio': anio,
        'tramites': len(R),
        'expedita_pct': round(100 * sum(f['via'] == 'Expedita' for f in R) / len(R)),
        'mediana_dias': round(statistics.median(dias)) if dias else None,
        'promedio_dias': round(statistics.mean(dias), 1) if dias else None,
        'n_dias': len(dias),
        'sometimientos': sum(f['tipo'] == 'Sometimiento / alcance inicial' for f in R),
        'eas_susar': sum(f['tipo'] == 'Evento adverso / SUSAR' for f in R),
        'industria': ind,
        'academico': aca,
        'industria_pct': round(100 * ind / clas) if clas else None,
        'academico_pct': round(100 * aca / clas) if clas else None,
        'mes_corte': corte[5:7] if anio == anio_corte else '12',
        'industria_det': por_origen([f for f in R if f['origen'] == 'Industria']),
        'academico_det': por_origen([f for f in R if f['origen'] == 'Académico']),
    }


anios = sorted({int(f['fecha_carta'][:4]) for f in filas if int(f['fecha_carta'][:4]) >= 2022})
serie = [resumen(a) for a in anios]
completo = anio_corte if corte[5:] >= '12-15' else anio_corte - 1
salida = {'corte': corte, 'anio_principal': completo, 'anio_parcial': anio_corte if completo != anio_corte else None,
          'serie': serie, 'meta_dias': 30}
(RAIZ / 'data' / 'indicadores.json').write_text(json.dumps(salida, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps({k: v for k, v in salida.items() if k != 'serie'}, ensure_ascii=False))
for s in serie:
    print(s)
