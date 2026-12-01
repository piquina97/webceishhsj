"""Calcula data/indicadores.json a partir de data/tramites.csv.

Uso: python3 scripts/indicadores.py
"""
import csv, json, pathlib, statistics
from datetime import date

RAIZ = pathlib.Path(__file__).resolve().parent.parent
filas = list(csv.DictReader(open(RAIZ / 'data' / 'tramites.csv', encoding='utf-8')))
corte = max(f['fecha_carta'] for f in filas)
anio_corte = int(corte[:4])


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
