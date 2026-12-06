# Revisión previa de documentos (someter/revision)

La página lee los documentos, borra los datos personales y recorta lo que no se evalúa **en el navegador del investigador**. Solo envía texto anonimizado.

Para que funcione en el sitio público necesita un intermediario con la clave de la API de Anthropic (`scripts/revision-worker.js`, Cloudflare Worker gratuito):

1. Crear la clave en console.anthropic.com y fijar allí un **límite de gasto mensual**.
2. En Cloudflare: crear el Worker con este código, un espacio KV llamado `CUPO`, y las variables `ANTHROPIC_API_KEY` (secreta), `ALLOWED_ORIGINS=https://piquina97.github.io`, `MAX_LLAMADAS_DIA=400` (unas 25 revisiones al día).
3. Poner la URL del Worker en `data-api` de `someter/revision/index.html`.

Topes: 14 partes por revisión (en la página), cupo diario de llamadas (en el Worker) y límite de gasto mensual (en la consola de Anthropic). El Worker no guarda contenido; el KV solo lleva un contador diario.
