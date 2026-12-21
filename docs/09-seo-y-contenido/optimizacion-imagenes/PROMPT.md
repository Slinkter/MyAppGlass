# Encargo: localizar el sujeto de cada imagen

Sin IA generativa: no se crean, rellenan ni editan imágenes. Solo se mira cada foto y se anota dónde está lo importante. El recorte y la conversión a WebP los hace `scripts/recortar-imagenes.mjs`.

## Pasos

1. Leer `inventario.json` y quedarse con el lote indicado. Orden de lotes: `inicio`, `servicios`, `proyectos`.
2. Abrir y mirar cada imagen (`archivo`). No adivinar por el nombre.
3. Anotar `sujeto` = `[x0, y0, x1, y1]`, en fracciones de 0 a 1 desde la esquina superior izquierda: el rectángulo más ajustado que contiene completo el producto (ventana, mampara, baranda, ducha, techo), con sus marcos. En fotos de ambiente o gente, lo que no puede cortarse.
4. Escribir `recortes/<lote>.json`: `[{ "id": "...", "sujeto": [0.1, 0.05, 0.9, 0.95] }]`, una entrada por cada imagen del lote.
5. Si hay terminal: `node scripts/recortar-imagenes.mjs <lote>` y revisar la salida.

No modificar `originales/`, el código del sitio ni Firebase. No publicar ni hacer commit.
