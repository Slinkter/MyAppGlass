# Reporte de Auditoría del Corpus de Presupuestos (2024–2026)
**Glass & Aluminum Company S.A.C.**

> **Propósito:** Completar y verificar [GUIA-REDACCION.md](./GUIA-REDACCION.md) (basada inicialmente en 28 documentos) contra el corpus completo 2024–2026 en Google Drive (`01.Tienda/01.Presupuesto` y carpetas con `"presupuesto"` en `02.Proyectos`, en modo **solo lectura**).
> **Salidas relacionadas:** [corpus.jsonl](./corpus.jsonl) (158 registros anonimizados — 144 presupuestos y 14 documentos no-presupuesto — listos como fixtures para `entities/budget` y `entities/quote`).
> **Reglas aplicadas:** Anonimización estricta (`[CLIENTE]`, `[EMPRESA]`, `[DOC]`, `[TEL]`, `[DIRECCIÓN]`; se conserva solo el distrito y los datos propios de GYA), citas literales entre comillas sin invención, y verificación matemática determinista en céntimos enteros (`Decimal`). Se enmascararon también los nombres de obras/proyectos (`[OBRA]`) y las cuentas bancarias personales del gerente (`[CUENTA PERSONAL]`, `[CCI PERSONAL]`); el texto fuente completo queda solo en `tmp/corpus/` (no versionado).

---

## 1. Resumen ejecutivo

1. Se inventariaron **295 archivos** (`.docx`/`.pdf`) de 2024–2026, que al agrupar pares `.docx + .pdf` y descartar 8 documentos ajenos obvios (facturas SUNAT, formularios BBVA, actas/cargos) y 3 duplicados exactos por SHA-256 dejaron **158 documentos únicos** extraídos.
2. De los 158 extraídos, **144 son presupuestos reales** (**103** de 2024, **25** de 2025 y **16** de 2026; **112** `hogar_negocio` y **32** `constructora_obra`, equivalentes a **119** sin versiones repetidas del mismo proyecto), **13** son documentos operativos distintos (contratos, hojas de medidas, costos internos, resumen de pagos, borrador) y **1** es un archivo de planos solo-imagen sin texto (`P2025-011`, marcado `escaneado`).
3. El 100 % de los presupuestos está en **soles (`PEN`)**; el esquema de pago `50/50` domina (`124/144`), pero el corpus completo revela esquemas nuevos de obra (`30/70` quincenal, `30/10/60` con retención del 5 %) y `100 % contra entrega`.
4. Frente a [GUIA-REDACCION.md](./GUIA-REDACCION.md), el corpus amplía significativamente el catálogo real: aparecen **Serie 35, Serie 42, Serie 60 y Acústica** además de Nova/20/25/62/80/31/PVC, y productos ausentes en la guía previa como **barandas (16 partidas), accesorios/frenos SEVAX (24), láminas solares/seguridad (8) y mantenimiento (8)**.
5. Se contradicen cuatro supuestos de la guía anterior: la **garantía de 3 meses** es mayoría histórica (`88/144` vs. `45` de 6 meses); los teléfonos `996-537-435 / 971-870-665` dominaron 2024 (`79/144`); apareció una **cuenta personal BCP** junto a la cuenta BBVA en `20/144` documentos de 2024; y la cláusula de reclamos de 30 días está en `32/144` (no solo en 2).
6. El encabezado presenta deuda crítica de estandarización: `30/144` dicen `"Av. Los Frenos"` (por `"Fresnos"`), `143/144` usan `"MZ H LT 16"` en lugar de la dirección oficial `"Av. Los Fresnos 1250"`, solo `51/144` llevan numeración (muchas veces duplicada o repetida entre clientes) y en `26/144` (18 %) la fecha interna no coincide con la del archivo.
7. La auditoría matemática automática detectó **31 discrepancias > S/ 0.02** (en 20 presupuestos distintos, incluyendo errores de hasta **S/ 2,200** en sumas, **S/ 339** en `P.U. × cant.`, **S/ 2,800** en anticipo+saldo y el total impreso en la línea de IGV) más **15 diferencias de redondeo** de `S/ 0.01–0.02`.
8. En **100 %** de los errores de cálculo y **100 %** de las erratas recurrentes (`"03 de meses"`, `"5% de precio total"`, `"sobre el tota"`, `"SOL Y SOBRA"`), la causa raíz es copiar/pegar plantillas Word viejas y tipear precios dos veces (en texto y en croquis).
9. El generador en `apps/web` (`entities/budget` y `entities/quote`) debe operar con un **único origen de precios** (cálculo en céntimos enteros), plantillas bloqueadas por tipo (`hogar_negocio` vs. `constructora_obra`) y numeración automática `PRES-0001`.
10. Antes de codificar textos fijos en producción, el dueño debe cerrar **10 decisiones de política** (Sección 10), especialmente garantía estándar, vigencia, teléfonos/dirección oficiales, IGV en tienda y si se formalizan las cláusulas corporativas de obra de octubre 2025.

---

## 2. Inventario y cobertura

### 2.1 Embudo de selección (2024–2026)

| Etapa del inventario | Cantidad | Detalle |
|---|---:|---|
| Archivos crudos en fuentes (`.docx`/`.pdf`/`.doc`, tras ignorar `desktop.ini`, `~$*`, `*.tmp`, `.zip`, `.rar`) | 427 | 0 archivos `.doc`; 206 `.docx` y 221 `.pdf` |
| Excluidos por estar fuera del rango 2024–2026 | −132 crudos (99 agrupados) | 94 en `02.Proyectos\otros\2021..2023`, 4 fechados 2023 en `02.Proyectos\otros\2024`, 1 carta de garantía 2021 en `Tienda/2025` |
| Excluidos por ser otros formatos (no Word/PDF) | 39 archivos | `36 .xlsx`, `2 .gsheet`, `1 .md` (`PLAN_SISTEMA_PRESUPUESTOS_IA.md`) |
| Documentos agrupados en rango 2024–2026 (pares `.docx + .pdf` = 1, incluyendo subcarpetas `pdf/` y `.pdf.docx`) | **169** | 168 estrictos 2024–2026 + `P2024-001` (`2023 12 015.docx`, modificado `2024-01-03`) |
| Excluidos antes de extraer por ser no-presupuestos obvios | −8 | 3 facturas SUNAT `PDF-DOC-E001*`, 3 formularios `(BBVA)_cuentas_jurídicas`, 1 `Acta de conformidad de obra`, 1 `CARGO` |
| Duplicados exactos detectados por hash SHA-256 al copiar a `tmp/corpus/_raw/` | −3 | `P2024-094` (= `P2024-079`), `P2024-101` (= `P2024-100`), `P2024-103` (= `P2024-102`) |
| **Documentos únicos extraídos a `tmp/corpus/<id>.txt` y registrados en `corpus.jsonl`** | **158** | **141** vía `python-docx` + **17** vía `pdftotext -layout` |
| — De ellos: **Presupuestos reales analizados (`es_presupuesto: true`)** | **144** | **119** si se colapsa a 1 por `version_grupo` de proyecto/cliente reiterado |
| — De ellos: **No-presupuestos clasificados tras leer el contenido (`es_presupuesto: false`)** | **14** | 6 contratos operativos, 3 hojas de medidas/pedido, 2 planos/etiquetas (1 escaneado `P2025-011`), 1 resumen de pagos, 1 hoja de costos internos, 1 borrador vacío (`New Microsoft Word Document.docx`) |

> **Nota sobre duplicados no-exactos conservados:** `P2026-004` (`Tienda/2026`) y `P2026-011` (`Tienda/raiz`) corresponden al mismo presupuesto del `6 de febrero del 2026` (`S/ 10,800.00`), pero tienen contenido XML/texto ligeramente distinto (`SHA-256` diferente), por lo que ambos quedaron registrados. Lo mismo ocurre con pares de revisión `.docx` vs `.pdf` en 2024 (ej. `P2024-004`/`P2024-005`, `P2024-066`/`P2024-067`, `P2024-082`/`P2024-083`, `P2024-086`/`P2024-088`).

### 2.2 Cobertura de los 144 presupuestos analizados

**Por año y tipo de presupuesto:**

| Año | `hogar_negocio` | `constructora_obra` | Total presupuestos | % del corpus |
|---|---:|---:|---:|---:|
| **2024** | 78 | 25 | **103** | 71.5 % |
| **2025** | 18 | 7 | **25** | 17.4 % |
| **2026** | 16 | 0 | **16** | 11.1 % |
| **Total** | **112** (77.8 %) | **32** (22.2 %) | **144** | **100 %** |

**Por formato de archivo (144 presupuestos / 158 extraídos):**

| Formato | Presupuestos (144) | No-presupuestos (14) | Total extraídos (158) | Método de extracción |
|---|---:|---:|---:|---|
| `.docx + .pdf` (par agrupado) | 115 | 9 | 124 | `python-docx` (1 escaneado: `P2025-011` sin texto en `.docx` ni `.pdf`) |
| Solo `.docx` | 13 | 4 | 17 | `python-docx` |
| Solo `.pdf` | 16 | 1 | 17 | `pdftotext -layout` (0 escaneados; 100 % con capa de texto) |

**Por origen (carpeta) y tipo de cliente (144 presupuestos):**

| Origen | Presupuestos | Tipo de cliente | Presupuestos | % |
|---|---:|---|---:|---:|
| `Tienda/archivo/2024` | 93 | `hogar` | 65 | 45.1 % |
| `Tienda/2025` | 21 | `empresa` (clínicas, oficinas, inmobiliarias, etc.) | 34 | 23.6 % |
| `Proyectos` (`01.[OBRA]`, `02.[OBRA]`, `04.[OBRA]`) | 16 | `constructora` | 30 | 20.8 % |
| `Tienda/raiz` (2026) | 8 | `no aparece` (campo cliente vacío o genérico `"SR."`) | 13 | 9.0 % |
| `Tienda/2026` | 6 | `negocio` | 1 | 0.7 % |
| | | `colegio` | 1 | 0.7 % |

**Documentos escaneados o ilegibles:** **1** (`P2025-011`, `01.Tienda\01.Presupuesto\2025\2025 05 07 planos.docx/.pdf`: 0 caracteres útiles tanto en `.docx` como en su `.pdf` asociado; son planos en imagen). **0** archivos corruptos o con error de lectura.

---

## 3. Estructura canónica por tipo de presupuesto

Frecuencias exactas sobre los **144 presupuestos** (y desglosadas por `hogar_negocio` [n=112] vs. `constructora_obra` [n=32]).

| Orden | Sección | Todos (n=144) | `hogar_negocio` (n=112) | `constructora_obra` (n=32) | Notas de implementación |
|---:|---|---:|---:|---:|---|
| 1 | **Encabezado** (marca, dirección, RUC, teléfonos, web, N.º) | 144 (100 %) | 112 (100 %) | 32 (100 %) | Solo `51/144` (35.4 %) incluyen N.º de presupuesto; web aparece en `106/144`. |
| 2 | **Cliente y fecha** (Cliente, Dirección/Obra, RUC opcional, fecha en letras) | 144 (100 %) | 112 (100 %) | 32 (100 %) | En `constructora_obra` siempre incluye razón social + RUC + `OBRA`. |
| 3 | **Título del servicio** (`Servicio de Venta`, `SERVICIO`, `COTIZACION`, etc.) | 134 (93.1 %) | 102 (91.1 %) | 32 (100 %) | `Servicio de Venta` / variantes suma `111/144` (77 %). |
| 4 | **Detalle de partidas** (lista por piso/ambiente o tabla) | 144 (100 %) | 112 (100 %) | 32 (100 %) | `hogar_negocio`: lista numerada `01 - ...` o tabla simple. `constructora_obra`: tabla resumen por tipo (`VENTANA`, `MAMPARA`, `PUERTA`, `CELOSÍA`...). |
| 5 | **Totales / Costo del Presupuesto** (`Inversión`, `Costo del Presupuesto`) | 130 (90.3 %) | 101 (90.2 %) | 29 (90.6 %) | Los 14 sin sección aparte ponen el precio en línea por opción o solo en croquis (`P2024-070`, `P2024-084`, `P2024-082`/`083`). |
| 6 | **Tiempo de entrega / instalación** | 129 (89.6 %) | 97 (86.6 %) | 32 (100 %) | Frecuentemente lleva `(*)`, aunque a veces omite la nota al pie de días hábiles. |
| 7 | **Forma de pago** (sección dedicada o dentro de condiciones) | 111 sección dedicada (77.1 %) / **141 con cláusula** (97.9 %) | 89 dedicada (79.5 %) | 22 dedicada (68.8 %) | En plantillas 2024 tempranas iba dentro de `Términos y condiciones`; desde mayo 2024 pasa a sección propia `Forma de Pago`. |
| 8 | **Métodos de pago** (subsección propia o viñetas en condiciones) | 13 subsección propia (9.0 %) / **125 con cláusula** (86.8 %) | 13 subsección (11.6 %) | 0 subsección (va en condiciones) | Como subsección explícita (`Métodos de pago:`) nace en 2026 (`Tienda`). |
| 9 | **Condiciones y política** (garantía, reclamos, plazo sujeto, validez, días hábiles) | 137 (95.1 %) | 105 (93.8 %) | 32 (100 %) | Antes de jun 2024 se titulaba `Términos y condiciones:`. En obra oct 2025 añade `Experiencia`, `Composición 70/30` y `Condiciones Adicionales`. |
| 10 | **Nota** (descuentos de dptos. ya instalados, recojo en tienda, cuidado de freno) | 3 (2.1 %) | 2 (1.8 %) | 1 (3.1 %) | Opcional (`notas` en `presupuesto-schema.ts`). |
| 11 | **Firmas** (`Cliente` / `Juan Carlos Cueva Carrasco – Gerente General`) | 125 (86.8 %) | 93 (83.0 %) | 32 (100 %) | En `constructora_obra` es 100 % obligatorio (y en oct 2025 se suma `Orden de Servicio`). |
| 12 | **Pie bancario** (`GLASS & ALUMINUM COMPANY S.A.C. · SOLES · C.C.I.`) | 140 (97.2 %) | 108 (96.4 %) | 32 (100 %) | En 20 docs de 2024 incluía además la cuenta personal BCP del Gerente General. |
| 13 | **Página 2 — Anexo croquis** (esquemas con `F`, flechas, medidas y precios) | 82 (56.9 %) | **75 (67.0 %)** | 7 (21.9 %) | Estándar de facto en `hogar_negocio`. |
| 14 | **Página 2+ — Anexo de metrados** (tablas por piso, bloque o departamento) | 31 (21.5 %) | 7 (6.3 %) | **24 (75.0 %)** | Estándar de facto en `constructora_obra`. |

### Diferencias estructurales clave entre los dos tipos

| Dimensión | `hogar_negocio` (n=112) | `constructora_obra` (n=32) |
|---|---|---|
| **Presentación de precio** | Global o por vano/unidad (en texto o croquis); rara vez m² | Tabla resumen por partida + anexo de metrados por bloque/piso/dpto (`ANCHO × ALTO`, `m²`, `CANT.`, `SUBTOTAL`) |
| **IGV** | `ausente`: 76 (67.9 %) · `incluido`: 21 (18.8 %) · **`desglosado`: 15 (13.4 %)** | **`desglosado`: 17 (53.1 %)** · `ausente`: 10 (31.3 %) · `incluido`: 5 (15.6 %) |
| **Pago** | `50/50`: 106 (94.6 %) · `otro`: 3 · `no aparece`: 3 | `50/50`: 18 · `10/20/70`: 5 · `30/70` valoriz.: 5 · `20/30/50`: 2 · `30/10/60` (ret. 5 %): 1 · `contado`: 1 |
| **Plazo típico** | 1 a 22 días hábiles (moda: `07-10`, `03`, `08-10`, `05`, `3-5`) | 45, 55, 70, 75 u 80 días hábiles (obras chicas: 8–18 días) |
| **Anexo** | Croquis con precios por vano (67 %) | Tablas de metrados por ambiente/bloque (75 %) |

---

## 4. Plantilla de redacción de partida por producto

### Plantilla general recomendada (unificada)

```text
[NN] – [Producto] de sistema [Nova | Serie 20 | Serie 25 | Serie 35 | Serie 42 | Serie 60 | Serie 62 | Serie 80 | Sistema 31 | PVC | Acústica]
       [corredizo | proyectante | batiente | pivotante | paño fijo] ([N] hojas)
       con cristal [incoloro | bronce | reflejante azul | catedral llovizna] [templado | laminado | crudo] de [N] mm
       y perfiles de aluminio color [negro | natural | blanco | plateado | madera | champagne]
       [– accesorios] [– ambiente o código V-01 / M-01 / P-01]
       Medidas: [ancho] × [alto] m
```

> Nota: los ejemplos de tabla o PDF se compusieron juntando celdas o líneas contiguas (encabezado de opción o piso + fila); el texto de cada una existe en el documento fuente (verificado por código: 47 de 51 coinciden literalmente; los 4 restantes son filas compuestas).

A continuación, **cada familia de producto vista en el corpus con su plantilla específica y 3 ejemplos literales** (se conservan erratas del original entre comillas; si hay corrección, se señala entre corchetes):

#### 4.1 Ventana estándar (`303` partidas totales incluyendo antirruido/PVC)
- **Plantilla:** `[NN] – Ventana(s) de sistema [Nova | Serie 20/25/35/42/60/80 | Sistema 31] [apertura] con cristal [color] [templado | laminado | crudo] de [N] mm, perfiles de aluminio color [color] y accesorios [– ambiente/código].`
- **Ejemplos literales:**
  1. `[P2026-002 | 2026]`: `"Ventana de Sistema Nova corredizo con cristal incoloro templado de 8 mm y accesorios de aluminio"`
  2. `[P2026-018 | 2026]`: `"Suministro e instalación de ventana de vidrio incoloro de 6 mm templado 2 hojas V-01 (Sistema 31)"`
  3. `[P2024-004 | 2024 | Obra]`: `"Ventanas de Sistema Nova • Cristal templado incoloro de 6 mm. • Perfiles de aluminio color negro. • Tubular de aluminio color negro. • Zócalo de aluminio color negro."`

#### 4.2 Ventana antirruido / PVC / Acústica (subconjunto de ventanas)
- **Plantilla:** `[NN] – Ventana(s) de sistema [Serie 25 | Serie 62 | Acústica | PVC] [apertura] en [aluminio color X | PVC color blanco], con vidrio laminado incoloro de [6 | 8 | 12] mm, con reducción de ruido de [50 % | 60 % | 70 % | hasta 80 %].`
- **Ejemplos literales:**
  1. `[P2025-024 | 2025]`: `"OPCION 1 | 04 – Ventanas de sistema corredizo SERIE 62 (reducción de ruido del 70%), en aluminio blanco, vidrio laminado de 8 mm. | Total S/ 4,872.00"` *(corrección: `OPCIÓN 1`, espacio antes de `%`)*
  2. `[P2025-024 | 2025]`: `"OPCION 2 | 04 – Ventanas de sistema corredizo ACUSTICA (reducción de ruido del 80%), en aluminio blanco, vidrio laminado de 8 mm. | Total S/ 6,856.00"` *(corrección: `ACÚSTICA`)*
  3. `[P2026-012 | 2026]`: `"Ventana - Instalación de ventana de sistema PVC , diseñado para lograr una reducción de ruido de hasta un 80%. Incluye accesorios, sellado y mano de obra."` *(corrección: sin espacio antes de la coma; `"diseñada"`)*

#### 4.3 Mampara (`85` partidas)
- **Plantilla:** `[NN] – Mampara(s) de sistema [Nova | Serie 25 | Serie 62 | PVC] [corrediza y paño fijo] con cristal [incoloro] [templado | laminado] de [6 | 8 | 10] mm, perfiles de aluminio color [color] y accesorios.`
- **Ejemplos literales:**
  1. `[P2024-002 | 2024]`: `"01 - Mampara con cristal incoloro templado de 8 mm y perfiles de aluminio natural para sistema corredizos y paños fijos."` *(corrección: `"sistema corredizo"`)*
  2. `[P2024-112 | 2024]`: `"01 - Mampara con vidrio laminado de 6 mm incoloro serie 62 paño fijo y dos corredizo"` *(corrección: `"dos corredizos"`)*
  3. `[P2025-009 | 2025]`: `"09 - Mamparas de sistema nova con cristal templado de 10 mm, perfiles de aluminio y accesorios | MA-01 | 2.40 x 2.20 | 10 MM | 1 | 5.28 | S/ 3,907.00"`

#### 4.4 Puerta (`75` partidas)
- **Plantilla:** `[NN] – Puerta(s) de vidrio [templado | laminado | catedral llovizna] [color] de [5.5 | 8 | 10] mm [con marco/zócalo de aluminio color X], incluye [chapa tipo bola | cerradura | brazo/freno hidráulico] [– código/ambiente].`
- **Ejemplos literales:**
  1. `[P2026-018 | 2026]`: `"Suministro e instalación de puerta de vidrio de 10 mm templado P-01, incluye cerradura y brazo hidráulico"`
  2. `[P2025-012 | 2025]`: `"Puerta de marco de aluminio y vidrio catedral lluvia 5.5 mm, Chapa bola – Lavanderia."` *(corrección: `"catedral llovizna"`, `"chapa tipo bola"`, `"Lavandería"`)*
  3. `[P2025-006 | 2025 | Obra]`: `"PUERTA | Cristal templado incoloro de 8 mm. / Zócalo de aluminio color negro. / Accesorios: Chapa tipo bola y felpa."`

#### 4.5 Puerta de ducha (`9` partidas)
- **Plantilla:** `[NN] – Puerta(s) de ducha con vidrio templado incoloro de 8 mm [paño fijo y corrediza | batiente | sistema pivot] [arenado] con accesorios de acero inoxidable.`
- **Ejemplos literales:**
  1. `[P2026-015 | 2026]`: `"04 - Puertas de ducha con vidrio incoloro templado de 8 mm con accesorios de acero inoxidable"`
  2. `[P2025-029 | 2025]`: `"01 – Puerta de ducha con vidrio templado de 8mm paño fijo y batiente con accesorio en acero inoxidable………………………………………………………………………. S / 980.00"` *(corrección: `"8 mm"`, `"accesorios"`, `"S/ 980.00"`)*
  3. `[P2024-069 | 2024]`: `"02 – Puertas de duchas con cristal templado incoloro de 8mm , sistema pivot."` *(corrección: `"Puertas de ducha"`, `"8 mm"`, `"pivotante"`)*

#### 4.6 Techo sol y sombra / policarbonato (`23` partidas)
- **Plantilla:** `[NN] – Suministro e instalación de techo "Sol y Sombra" con policarbonato [gris | bronce | blanco | oscuro] de [6] mm, estructura de marco de aluminio [color] ([8 × 4 cm]) y perfiles interiores de aluminio color [madera | negro | natural] ([5 × 2.5 cm]).`
- **Ejemplos literales:**
  1. `[P2026-011 | 2026]`: `"Suministro de techo \"Sol y Sombra\" con policarbonato gris de 6 mm, estructura de Marco de aluminio negro (8x4) y perfiles de aluminio color madera (5x2.5)."` *(corrección: `"marco"`, unidades `"cm"` o `"` consistentes)*
  2. `[P2026-009 | 2026]`: `"Suministro e instalación de “techo Sol y Sombra\" con policarbonato bronce de 6 mm, estructura de marco de aluminio negro y perfiles de aluminio color negro."` *(corrección: comillas homogéneas)*
  3. `[P2024-061 | 2024]`: `"01 – Techo de policarbonato con estructura de aluminio Para los bordes, aluminio de color negro de 8 cm x 4 cm Para el interior, aluminio color madera de 5 x 2 cm Policarbonato de color bronce de 6 mm"`

#### 4.7 Espejo (`23` partidas)
- **Plantilla:** `[NN] – Suministro e instalación de espejo(s) de [3 | 4] mm con biselado perimetral de [2 cm] [y lámina de seguridad] [– medidas].`
- **Ejemplos literales:**
  1. `[P2026-017 | 2026]`: `"Suministro e instalación espejos de diferentes medidas en diversas áreas del colegio / Espejos de 4 mm de espesor. / Biselado perimetral de 2 cm."` *(corrección: `"instalación de espejos"`)*
  2. `[P2025-013 | 2025]`: `"Espejo de 4 mm con acabado biselado de 2 cm"`
  3. `[P2024-078 | 2024]`: `"Servicios de desmontaje y Servicio de instalación de Espejos de 4 mm biselado de 2cm con lámina de seguridad y logo arenado de la clínica."` *(corrección: `"Servicio de desmontaje e instalación de espejos de 4 mm con biselado de 2 cm"`)*

#### 4.8 Vidrio suelto / paño fijo (`28` partidas)
- **Plantilla:** `[NN] – Cristal(es) [incoloro] [crudo | templado | laminado] de [4 | 6 | 8 | 10] mm [pulido | arenado | biselado] [– uso/medida].`
- **Ejemplos literales:**
  1. `[P2025-028 | 2025]`: `"01- Vidrio templado incoloro de 8 mm – paño fijo"`
  2. `[P2025-021 | 2025]`: `"Opción 1 | 1 | Cristal incoloro de 8 mm rectangular pulido, para mesa | 1.50 | 0.80 | 1 und | S/ 400.00"`
  3. `[P2024-092 | 2024]`: `"Vidrio templado incoloro de 8 mm - Arenado…………………………..……….. S/ 680.00"`

#### 4.9 Baranda (`16` partidas — **nuevo frente a la guía previa**)
- **Plantilla:** `[NN] – Baranda [de vidrio templado de 8/10 mm con perfiles de aluminio negro | de acero inoxidable acabado satinado] [– ambiente/medidas].`
- **Ejemplos literales:**
  1. `[P2024-058 | 2024]`: `"8 | Baranda Vidrio Templado De 8 Mm Paños Fijo Aluminio Negro | 4.86 | 1.00 | 1 | S/ 2,650.00"` *(corrección: `"Paño Fijo"` / `"Paños Fijos"`)*
  2. `[P2024-063 | 2024]`: `"01 Baranda para discapacitado para baño en acero inoxidable 2”x2mm espesor, con punto de anclaje y sus canoplas respectivas en forma L (120cm y 70cm)."` *(corrección: `"2\" × 2 mm"`, `"120 cm y 70 cm"`)*
  3. `[P2024-018 | 2024]`: `"Piso 2 | 1 | B | 2.80 | 1.00 | baranda | 2.80 | S/ 1,400.00"`

#### 4.10 Lámina de seguridad / control solar / empavonada (`8` partidas — **nuevo**)
- **Plantilla:** `[NN] – Suministro e instalación de lámina [de seguridad | solar UV | empavonada] [con certificado] [– medidas].`
- **Ejemplos literales:**
  1. `[P2024-001 | 2024]`: `"Opcion 01 | 64 Laminas de SOLAR UV LIGHT REDUCTION 99% en vidrio incoloro de 6mm paños fijos y corredizo. Incluye certificado de las laminas. | Precio S/ 7,280.00"` *(corrección: `"Opción 01"`, `"Láminas"`, `"6 mm"`)*
  2. `[P2024-066 | 2024]`: `"02 | Lámina de seguridad / (medida : 180 x 120 cm) | S/ 146.00 | 02 | S/ 292.00"`
  3. `[P2024-077 | 2024]`: `"02 | Suministro de Lámina de seguridad (medida: 1.00 x 0.50 mts.)"` *(corrección: `"m"`)*

#### 4.11 Cortaviento / parapeto (`10` partidas)
- **Plantilla:** `[NN] – Cortaviento [– Parapeto] de cristal templado incoloro de [6 | 8] mm con accesorios de aluminio.`
- **Ejemplos literales:**
  1. `[P2024-004 | 2024]`: `"Cortavientos - Parapeto • Cristal templado incoloro de 8 mm • Accesorios de aluminio"`
  2. `[P2024-072 | 2024]`: `"01 - Cortaviento de vidrio incoloro templado de 8 mm con accesorios paños fijos"`
  3. `[P2025-003 | 2025]`: `"CORTAVIENTO | Cristal templado incoloro de 8 mm / Accesorios"`

#### 4.12 Celosía / persiana de aluminio (`13` partidas)
- **Plantilla:** `[NN] – Celosía / rejilla fija de perfiles de aluminio [Serie 25] color [negro | natural] [– medidas].`
- **Ejemplos literales:**
  1. `[P2025-003 | 2025]`: `"CELOSIA | Rejilla de aluminio de color natural (estructura de aluminio)."` *(corrección: `"CELOSÍA"`)*
  2. `[P2025-005 | 2025]`: `"CELOSIAS | Rejilla de aluminio color negro para ventana."` *(corrección: `"CELOSÍAS"`)*
  3. `[P2024-099 | 2024]`: `"PA1 (0.60 X 0.60) PERSIANA FIJA DE ALUMINIO NEGRO"`

#### 4.13 Contómetro (`6` partidas)
- **Plantilla:** `[NN] – Contómetro de aluminio y vidrio: cristal crudo incoloro de 6 mm, lámina de arenado, perfiles de aluminio color [negro] y accesorios. Medida: [0.50 × 0.50 m].`
- **Ejemplos literales:**
  1. `[P2024-008 | 2024]`: `"Contometro de aluminio y vidrio / Cristal crudo incoloro de 6 mm / Lamina de arenado / Perfiles de aluminio negro y accesorios / Medida: 0.50 x 0.50 mts."` *(corrección: `"Contómetro"`, `"Lámina"`, `"m"`)*
  2. `[P2025-002 | 2025]`: `"Contometro de aluminio y vidrio / • Cristal crudo incoloro de 6 mm / • Lamina de arenado / • Perfiles de aluminio negro y accesorios / • Medida: 0.50 x 0.50 mts."`
  3. `[P2025-003 | 2025]`: `"CONTO-METROS | Cristal crudo incoloro de 6 mm / Lamina de arenado / Perfiles de aluminio negro y accesorios / Medida: 0.55 mts x 0.80 mts."` *(corrección: `"CONTÓMETROS"`)*

#### 4.14 Sobreluz (`7` partidas)
- **Plantilla:** `[NN] – Sobreluz de puerta en cristal [catedral llovizna incoloro de 3 mm | incoloro de 4 mm] paño fijo.`
- **Ejemplos literales:**
  1. `[P2025-003 | 2025]`: `"SOBRE LUZ DE PUERTA | Cristal Catedral llovizna incoloro de 3 mm paño fijo"` *(corrección: `"SOBRELUZ"`)*
  2. `[P2024-008 | 2024]`: `"Sobre luz de puerta / Cristal catedral incoloro lluvia de 3 mm"` *(corrección: `"Sobreluz"`, `"llovizna"`)*
  3. `[P2025-012 | 2025]`: `"Sobreluz de puerta - Vidrio fijo – Cristal incoloro de 4 mm - Puerta Principal"`

#### 4.15 Accesorios y frenos hidráulicos (`24` partidas — **nuevo**)
- **Plantilla:** `[NN] – [Freno hidráulico marca SEVAX | Jalador de acero | Chapa tipo bola | Tirador] [instalado] para puerta de [cristal templado | aluminio] [– garantía].`
- **Ejemplos literales:**
  1. `[P2026-001 | 2026]`: `"01 – Freno hidráulico marca SEVAX instalado para puerta de cristal templado Garantía 3 años Precio: S/1,450.00"`
  2. `[P2024-052 | 2024]`: `"02 – Frenos hidráulico marca SEVAX TSA para puerta de aluminio. | Freno Sevax - Puerta | S/ 1,800.00 | 2 | S/ 3,600.00"` *(corrección: `"Frenos hidráulicos"`)*
  3. `[P2025-006 | 2025 | Extra]`: `"EXTRA / (sin costo) | 01 - Freno hidráulico marca SEVAX para puerta de vidrio templado (01 hoja). / 01 - Marco de acero inoxidable para puerta principal"`

#### 4.16 Desmontaje y retiro (`9` partidas)
- **Plantilla:** `Servicio de desmontaje [y retiro] de [ventanas | mamparas | espejos | vidrios paños fijos] [antiguos] [– medidas/área].`
- **Ejemplos literales:**
  1. `[P2026-017 | 2026]`: `"Servicio de desmontaje y retiro de espejos antiguos en diversas áreas del colegio"`
  2. `[P2025-027 | 2025]`: `"Desmontaje de 02 mamparas de cristal incoloro de 8 mm"`
  3. `[P2024-113 | 2024]`: `"Desmontaje de vidrios paños fijos. | Incluye los andamios. | Todo instalado."`

#### 4.17 Mantenimiento y reparación (`8` partidas — **nuevo**)
- **Plantilla:** `Servicio de [mantenimiento preventivo | desmontaje y pintado | cambio de lámina] para [producto] [– alcance / exclusión].`
- **Ejemplos literales:**
  1. `[P2024-093 | 2024]`: `"Mantenimiento preventivo para 05 puerta de vidrio, no incluye venta de manijas o chapa"` *(corrección: `"05 puertas"`)*
  2. `[P2025-026 | 2025]`: `"SERVICIO | Mantenimiento de Freno Hidráulico | Precio: S/ 50.00"`
  3. `[P2024-058 | 2024]`: `"13 | Ventanas Para Desmontar Y Pintar Color Negro Y Instalar | 1.50 | 2.00 | 2 | S/ 1,350.00"` *(corrección: `"e instalar"`)*

---

## 5. Tabla de textos fijos

Frecuencias sobre los **144 presupuestos** analizados. Todas las citas entre comillas son **literales del corpus**.

| Concepto | Frase literal más frecuente | N.º docs (/144) | Variantes reales observadas | Versión corregida recomendada |
|---|---|---:|---|---|
| **Título del servicio** | `"Servicio de Venta"` | 134 con título (`90` literal + `12` `"Servicio de venta"` + `9` `"1.Servicio de Venta"`) | `"SERVICIO"` (9), `"Descripción"` (5), `"COTIZACION"` (4), `"Servicio de Ventana"` (2 — errata), `"1.Venta"` (1), `"Servicio de Ventas"` (1), `"1. Descripción del Servicio."` (1) | `"Suministro e instalación"` *(o `"Servicio de suministro e instalación"` si el dueño aprueba estandarizar)* |
| **Forma de pago (Hogar 50/50)** | `"Un anticipo del 50%, que se pagará al momento de la firma del presente presupuesto. El saldo del 50%, que se pagará a la entrega del trabajo."` | 141 total (`78` variante principal + `28` `"finiquito"` + `7` `"Adelanto"` + `5` `"Anticipo (50%)"` + `2` `"Al finaliza"`) | `"El anticipo es del 50 % del precio total al momento de la aceptación del presupuesto. El resto del finiquito se dará al finalizar colocación de los productos."` (15) · `"Adelanto: 50% a la firma del presupuesto. Saldo: 50% restante al finalizar la instalación y entrega del trabajo."` (7) · `"Anticipo (50%): al momento de la aprobación del presupuesto. Saldo (50%): que se cancelará el mismo día de entrega del trabajo instalado."` (5) | `"Anticipo (50 %): S/ [monto] al momento de la aprobación del presupuesto.\nSaldo (50 %): S/ [monto] el mismo día de entrega del trabajo instalado."` |
| **Forma de pago (Obra / hitos)** | `"Anticipo: Para iniciar los trabajos, se deberá abonar un anticipo equivalente al 10% del monto total del presupuesto. Entrega de Materiales: Al momento de iniciar los trabajos en obra, el cliente deberá abonar un 20% adicional del monto total. Finiquito: El saldo restante se abonará mediante valoraciones parciales cada 15 días, hasta completar la liquidación total del contrato."` | 16 (subconjunto dentro de los 141) | `30/70` valorizaciones c/15 días (5) · `20/30/50` (`"Anticipo inicial (20%)... Entrega de materiales (30%)... a obra,."`, 2) · `30/10/60` con **retención del 5 %** a 12 meses (1, `P2025-004`) · `100 % contra entrega` (3: `"Servicio de contra-entrega, al finalizar la instalación se abonará el 100% del monto del contrato."`) | Corregir `"valoraciones"` → `"valorizaciones"` y `"a obra,."` → `"a obra."`; parametrizar hitos (`10/20/70`, `20/30/50`, `30/70`, `30/10/60`) con montos calculados automáticamente. |
| **Métodos de pago** | `"Pagos con tarjeta de crédito o débito tiene un adicional del 5% de precio total. Los depósitos o transferencias bancarias no tienen comisiones."` | 125 (`44` principal + `32` `"recargo adicional"` + `24` `"del contrato"` + `13` `"Transferencias/Depósitos"` + `9` solo tarjeta + `3` `"facturado"`) | `"Los pagos con tarjeta de crédito o débito tendrán un recargo adicional del 5% sobre el precio total. No se aplicarán comisiones adicionales para pagos realizados mediante depósitos o transferencias bancarias."` (32) · `"Transferencias/Depósitos: Sin comisiones adicionales. Tarjetas (Crédito/Débito): Aplica un recargo del 5% sobre el tota"` (7 — palabra truncada) / `"sobre el total"` (6) | `"Transferencias o depósitos bancarios: sin comisiones adicionales.\nTarjetas de crédito o débito: aplica un recargo del 5 % sobre el total."` |
| **Tiempo de entrega / plazo** | `"Tiempo estimado para instalación: [NN] días hábiles (*)"` | 142 (`13` `"07-10"`, `9` `"03"`, `8` `"08-10"`, `8` `"05"`, etc.) | `"Tiempo estimado de instalación: ..."` · `"El tiempo estimado: 6-8 días hábiles."` · `"Tiempo estimado: 01-02 días hábiles."` · `"Tiempo estimado para instalación: 05días hábiles (*)"` (sin espacio) | `"Tiempo estimado de instalación: [N–N] días hábiles (*)."` |
| **Definición de días hábiles** | `"(*) Son días hábiles, los comprendidos de lunes a viernes, sin considerar feriados o festivos. Los sábados y los domingos se entienden como días inhábiles o no hábiles."` | 103 (`59` versión larga + `42` versión corta + `2` con errata/duplicado) | `"Son días hábiles, los comprendidos de lunes a viernes, sin considerar feriados o festivos."` (33) · `"Días hábiles: Son días hábiles..."` (5) · *(En 39 docs con plazo y `(*)` falta esta nota al pie)* | `"(*) Son días hábiles los comprendidos de lunes a viernes, sin considerar feriados. Los sábados y domingos se entienden como días no hábiles."` |
| **Plazo sujeto a materiales / obra** | `"El plazo estimado de entrega y/o instalación será especificado en el presupuesto. Este plazo está sujeto a cambios según disponibilidad de materiales y condiciones externas."` | 61 (`50` principal + `5` prefijo `"Plazo de entrega:"` + `3` `"en la presupuesto"` + `3` cláusula extendida obra) | Obra oct 2025 (`P2025-004`–`006`, 3 docs): detalla causas externas (demoras de otros contratistas, falta de accesos/descarga, cambios de diseño/suspensiones) y revisión de costos por aceleración. | Hogar: `"El plazo estimado de entrega y/o instalación está sujeto a cambios según disponibilidad de materiales y condiciones externas."` *(Obra: usar versión extendida de 2025)* |
| **Garantía** | `"Los productos y/o servicios instalados tienen una garantía de 03 de meses."` *(2024 temprana)* / `"Los productos y servicios instalados tienen una garantía de 3 meses, que cubre defectos de fabricación y/o instalación realizada por nuestro personal. La garantía no cubre daños causados por mal uso, accidentes, negligencia o instalaciones realizadas por terceros."` *(2024 tardía–2026)* | 139 (`88` de 3 meses, `45` de 6 meses, `3` de 12 meses, `1` de 1 mes, `2` frenos 3 años/1 año) | `"Los productos instalados tienen una garantía de 06 meses."` (29) · `"garantía de 6 meses, que cubre defectos..."` (16) · `"garantía de doce (12) meses..."` con exclusión de otros contratistas y fenómenos naturales (3, obra oct 2025) · `"Garantía 3 años"` (freno SEVAX, 2) | `"Los productos y servicios instalados tienen una garantía de [N] meses, que cubre defectos de fabricación y/o instalación realizada por nuestro personal. La garantía no cubre daños causados por mal uso, accidentes, negligencia o instalaciones realizadas por terceros."` |
| **Reclamos** | `"Todo reclamo debe tener su copia de la boleta o factura emitida."` | 93 (`43` corta + `32` con límite 30 días + `15` `"Todos los reclamos deben presentarse..."` + `3` recepción de obra) | `"Todos los reclamos deben presentarse con una copia de la boleta o factura emitida. No se aceptarán reclamos después de 30 días calendario desde la fecha de entrega de los productos."` (32) · Obra oct 2025 (`Recepción de Avances y Conformidad` firmada por supervisor, 3) | `"Todos los reclamos deben presentarse con una copia de la boleta o factura emitida."` *(Definir con dueño si se incluye el límite de 30 días calendario.)* |
| **Validez** | `"El presupuesto tiene una validez de 24 horas al momento de ser presentado."` | 100 (`46` de 24 h, `28` de 2 días calendario, `13` de 2 días hábiles, `5` de 5 días hábiles, `5` de 7 días hábiles, `3` de 30 días hábiles) | `"La oferta de presupuesto tiene una validez de 02 días calendarios."` (23) · `"La oferta del presupuesto tiene una validez de 24 horas al momento de ser presentado."` (15) · `"La presente presupuesto tiene una validez de treinta (30) días hábiles... presupuesto.Transcurrido..."` (2) | `"El presupuesto tiene una validez de [24 horas / N días hábiles] desde su presentación."` *(Corregir `"02 días calendarios"` → `"2 días calendario"`, `"La presente presupuesto"` → `"El presente presupuesto"`.)* |
| **Firmas** | `"Juan Carlos Cueva Carrasco | Gerente General – G&A Company S.A.C."` + `"Cliente"` | 125 | Alterna `"G&A Company SAC"` (sin puntos) vs `"G&A Company S.A.C."`; en 3 docs trunca `"Client"`; en obra oct 2025 agrega `"Orden de Servicio formal y firmada, enviada por correo electrónico"`. | `"Cliente"` · `"Juan Carlos Cueva Carrasco — Gerente General, GLASS & ALUMINUM COMPANY S.A.C."` *(Regla de marca: nombre completo, sin abreviar `"G&A"`.)* |
| **Pie bancario** | `"GLASS & ALUMINUM COMPANY S.A.C. | SOLES: 0011-0106-0100041622 | C.C.I. : 011-106-000100041622-20"` | 140 (`120` solo cuenta empresa + `19` empresa + cuenta personal BCP + `1` solo cuenta personal BCP) | Cuenta personal vista en 20 docs de 2024: `"JUAN CARLOS CUEVA CARRASCO | SOLES: [CUENTA PERSONAL] | C.C.I. : [CCI PERSONAL]"` (19 junto a BBVA, 1 sola en `P2024-032`). | `"GLASS & ALUMINUM COMPANY S.A.C. · R.U.C. 20606432870 · Cuenta Corriente Soles: 0011-0106-0100041622 · C.C.I.: 011-106-000100041622-20"` *(Confirmar con dueño si se retira definitivamente la cuenta personal BCP.)* |
| **No incluye / exclusiones** | `"no incluye venta de manijas o chapa"` (`P2024-093`) | 1 explícito | `andamios` se menciona en 3 docs (`P2024-048`, `P2024-113`, `P2024-114`; p. ej. `"Incluye los andamios"`); en `P2025-004`–`006` `"Todos los precios incluyen materiales, mano de obra, transporte, herramientas y accesorios... Suma Alzada"`. | Campo opcional `noIncluye` (solo si el dueño lo aprueba). |
| **Composición 70/30 y experiencia (Obra)** | `"Productos : Corresponde al 70% del monto total de la venta. Servicio de Instalación: Corresponde al 30% del monto total de la venta."` | 8 (`5` versión corta + `3` versión extendida + `2` con sección `"Experiencia"` +12 proyectos multifamiliares) | Además, en frenos hidráulicos (`P2025-026`, `P2026-001`): `"Se recomienda realizar el mantenimiento una vez al año. Importante: el freno no debe estar expuesto al agua..."` (2 docs). En `P2025-021`: `"Precios válidos para recojo en tienda"`. | Mantener como bloques activables por tipo de documento (`obra` / `freno_hidraulico` / `recojo_tienda`). |

---

## 6. Campos variables con todos los valores vistos

Mapeo directo para diseñar el formulario y validaciones de `apps/web` (`entities/budget` / `entities/quote` y `packages/shared/src/schemas/presupuesto-schema.ts`):

| Campo | Valores vistos en los 144 presupuestos | Observación para formulario / validación |
|---|---|---|
| **Número de documento** | Presente en `51/144`: `Nro. 03-23`, `Nro. 04-11`, `Nro. 06-08`, `Nro. 06-23`, `Nro. 08-00021`, `Nro. 09-00021`, `Nro. 10-00026`, `Nro. 10-00029`, `Nro. 10-153`, `Nro. 10-154`, `Nro. 11-12`, `Nro. 12-56`, `N• 001-2024`, `N• 010-2024`, `N• 011-2024`, `N• 012-2024`, `N• 01-2025`, `N• 003-2025`, `NRO 03 - 21`, `NRO 10 - 00043`, `NRO 10 - 00047`, `PLANO Nro. 05-05` | Caótico y duplicado entre clientes. Unificar en correlativo automático del backend (`PRES-0001`). |
| **Teléfonos encabezado** | `996-537-435 / 971-870-665` (79, 2024) · `998-225-739 / 974-278-303` (35, 2025–2026) · `996-537-435` (14) · `996-537-435 / 974-278-303` (10) · `998-225-739` (4) · `no aparece` (2) | Leer siempre de `companyData` (única fuente de verdad). |
| **Dirección encabezado** | `Av. Los Fresnos MZ H LT 16 – La Molina` (106) · `Av. Los Frenos MZ H LT 16 – La Molina` (30 — errata) · `Av. Los Fresnos MZ. H LT. 16 – Urb. El Valle - La Molina` (4) · `MZ. H LT. 16` (2) · `MZ H Lote 16` (1) · `no aparece` (1) | Ningún Word usa `"Av. Los Fresnos 1250 - La Molina"` (vigente en `companyData`). |
| **Web encabezado** | `www.gyacompany.com` (99) · `no aparece` (38) · `https://gyacompany.com/` (7, todos 2026) | Unificar en `https://gyacompany.com` o `www.gyacompany.com`. |
| **Tipo de cliente** | `hogar` (65) · `empresa` (34) · `constructora` (30) · `no aparece` (13) · `negocio` (1) · `colegio` (1) | Agregar `tipoCliente` al formulario para preseleccionar plantilla (`hogar_negocio` vs. `constructora_obra`). |
| **Distrito** | `no aparece` (56) · `La Molina` (38) · `Surquillo` (17) · `Surco` (14) · `Breña` (4) · `Magdalena` (3) · `Miraflores` (3) · `La Victoria` (3) · `Chorrillos` (1) · `Punta Hermosa` (1) · `Lince` (1) · `San Isidro` (1) · `Cercado de Lima` (1) · `Villa El Salvador` (1) | Validar con lista abierta en admin (las obras de constructora sí exceden los 5 distritos de tienda). |
| **Producto (partida)** | `ventana` (303) · `mampara` (85) · `puerta` (75) · `otro` (44: muro de vidrio, persiana, pizarra, repisa, transporte, mueble melamina) · `vidrio_suelto` (28) · `accesorio` (24: freno SEVAX, jalador, chapa, tirador) · `techo` (23) · `espejo` (23) · `baranda` (16) · `celosia` (13) · `cortaviento` (10) · `desmontaje` (9) · `puerta_ducha` (9) · `lamina_seguridad` (8) · `mantenimiento_reparacion` (8) · `sobreluz` (7) · `contometro` (6) | 17 categorías reales. El catálogo actual de `entities/quote` solo cubre 9 sistemas de producto principal. |
| **Sistema / Serie** | `Nova` (130) · `Serie 25` (113) · `PVC` (59) · `Serie 80` (16) · `Serie 20` (12) · `Serie 35` (8) · `Serie 62` (7) · `Sistema 31` (6) · `Serie 42` (2) · `Acústica` (1) · `Serie 60` (1) | Validar compatibilidad (bloquear `"sistema PVC"` + `"perfiles de aluminio"`, visto 4 veces por error). |
| **Apertura** | `corrediza` (96) · `paño fijo` (40) · `pivotante` (23) · `corrediza / paño fijo` (7) · `proyectante` (4) · `batiente` (3) · `batiente / paño fijo` (1) | Agregar `pivotante` y combinaciones mixtas (`corrediza + paño fijo`). |
| **Hojas** | `2 hojas` (34) · `3 hojas` (12) · `4 hojas` (7) · `1 hoja` (7) · `5 hojas` (3) | Entero `1–6`. |
| **Tipo de vidrio / material** | `templado` (336) · `laminado` (59) · `crudo` (40) · `espejo` (26) · `policarbonato` (23) · `catedral llovizna` (17) · `crudo/templado` (8, en comparativos) | `catedral llovizna` y `policarbonato` deben existir como opciones propias. |
| **Espesor** | `6 mm` (305) · `8 mm` (176) · `10 mm` (23) · `4 mm` (22) · `5.5 mm` (8) · `3 mm` (8) · `4 cm` (2 — errata por `4 mm`) · `12 mm` (1) · `4.5 mm` (1) · `2 mm` (1, espesor de tubo acero) | Selector cerrado en `mm`: `3, 4, 5.5, 6, 8, 10, 12 mm` (evita escribir `"4 cm"`). |
| **Color vidrio / acabado** | `incoloro` (amplia mayoría), `bronce`, `reflejante azul`, `gris` (policarbonato), `blanco` (policarbonato), `oscuro` (policarbonato), `arenado`, `empavonado`, `empavonado con logo`, `biselado de 2 cm`, `pulido` | Separar en 3 campos: `colorVidrio`, `colorAluminio`, `acabadoAdicional`. |
| **Color aluminio / perfil** | `negro`, `natural`, `plateado`, `blanco`, `madera`, `acero inoxidable` (en duchas/barandas/marcos) | `champagne` (en `AGENTS.md`) no apareció en ningún presupuesto 2024–2026; `plateado` y `natural` coexisten. |
| **Unidad** | `unidad` (616 partidas) · `servicio` (18) · `m²` (usado en anexos de metrados de obra, 24 docs) | Coincide con `unidadSchema` en `presupuesto-schema.ts`. |
| **Moneda** | `PEN` (144/144 = 100 %) | Confirmado `moneda: z.literal("PEN")`. |
| **IGV modo** | `ausente` (86) · `desglosado` (32) · `incluido` (26) · `mas_igv` (0) | Necesita selector explícito en admin (hoy `presupuesto-schema.ts` siempre desglosa 18 %). |
| **Descuento comercial** | Presente en `20/144` presupuestos (13.9 %) | Agregar campo `descuentoComercial` aplicado **antes de IGV** (evita el error de `P2024-095`/`096`). |
| **Opciones comparativas** | Presente en `15/144` presupuestos (10.4 %): ej. Nova vs Serie 25, Crudo vs Templado, Serie 62 vs PVC, Serie 62 vs Acústica, Aluminio vs Acero, SEVAX vs Genérico | Soportar presupuestos multi-opción (`opciones[]`) sin sumarlas entre sí. |
| **Partidas EXTRA (sin costo)** | Presente en `1/144` (`P2025-006`) | Flag booleano `esCortesia` (`precioUnitario: 0`). |
| **Plazo de entrega** | Hogar: `01-02`, `02`, `02-03`, `02-04`, `03`, `03-04`, `3-5`, `04`, `04-06`, `05`, `05-06`, `6`, `06-08`, `07`, `07-10`, `08`, `08-09`, `08-10`, `08-12`, `09-10`, `10`, `10-12`, `12`, `14-16`, `15`, `15-18`, `20-22` días hábiles. Obra: `45`, `55`, `70`, `75`, `80` días hábiles. (`no aparece`: 2) | Dos enteros opcionales (`plazoMinDias`, `plazoMaxDias`) en días hábiles. |
| **Esquema de pago** | `50/50` (124) · `otro` (9: `30/70` quincenal [5], `100 % contra entrega` [3], `30/10/60` con retención 5 % [1]) · `10/20/70` (5) · `no aparece` (3) · `20/30/50` (2) · `contado` (1) | Plantillas de hitos configurables cuya suma de porcentajes valide `== 100 %`. |
| **Garantía (meses)** | `3` (88) · `6` (45) · `no aparece` (6) · `12` (3) · `1` (1) · `36` (1, freno SEVAX; más `P2025-026` con 36 vs 12 por opción) | Entero en meses (`3`, `6`, `12`, `36`) con valor por defecto según política del dueño. |
| **Validez** | `24 horas` (46) · `no aparece` (44) · `2 días calendario` / `"02 días calendarios"` (28) · `2 días hábiles` (13) · `5 días hábiles` (5) · `7 días hábiles` (5) · `30 días hábiles` (3) | Hoy `presupuesto-schema.ts` fija `VALIDEZ_DIAS_DEFECTO = 15`, valor que **nunca apareció** en los 144 documentos reales. |

---

## 7. Errores de cálculo encontrados (verificados con código)

Verificación determinista en Python (`Decimal` a 2 decimales) sobre `corpus.jsonl`.

### 7.1 Errores materiales (> S/ 0.02) en presupuestos (20 documentos, 31 alertas)

| ID | Año | Tipo | Categoría | Qué está mal (valor escrito) | Valor correcto | Diferencia |
|---|---:|---|---|---|---:|---:|
| `P2024-012` | 2024 | hogar | `texto_vs_croquis` | Cocina Lateral figura `S/ 557.00` en tabla (suma tabla + `S/ 200` transporte = `S/ 5,605.00`), pero `S/ 577.00` en croquis (suma croquis = `S/ 5,425.00` sin transporte) | `S/ 5,405.00` (croquis) / `S/ 5,605.00` (con transp.) | `+S/ 20.00` en croquis |
| `P2024-015` | 2024 | hogar | `texto_vs_croquis` / `croquis_suma_interna` | 11 precios en croquis suman `S/ 23,979.00`, pero total declarado en texto y croquis es `S/ 23,900.00` (y el anticipo registrado `S/ 11,989.50` es 50 % de `23,979`, no de `23,900`) | `S/ 23,979.00` (o descontar `S/ 79.00` explícitamente) | `+S/ 79.00` |
| `P2024-016` | 2024 | hogar | `texto_vs_croquis` / `croquis_total_vs_texto` | Misma obra que `P2024-015`: Página 1 declara `S/ 23,900.00`, pero Página 2 declara `TOTAL S/ 23,979.00` | `S/ 23,979.00` | `+S/ 79.00` |
| `P2024-028` | 2024 | hogar | `texto_vs_croquis` | Croquis incompleto: solo trae 2 precios (`S/ 225` + `S/ 220` = `S/ 445.00`) y un placeholder `"S/ 0 .00"` frente al total del texto `S/ 7,560.00` | `S/ 7,560.00` | `-S/ 7,115.00` (incompleto) |
| `P2024-038` | 2024 | obra | `suma_partidas` | Las 4 partidas de Tabla 1 suman `S/ 16,874.02`, pero el total escrito es `S/ 14,674.02` (se omitió sumar exactamente la partida 3 de `S/ 2,200.00`) | `S/ 16,874.02` | **`-S/ 2,200.00`** |
| `P2024-039` | 2024 | obra | `suma_partidas` | Las 4 partidas de Tabla 1 suman `S/ 16,874.02`, pero el total escrito es `S/ 16,882.02` (por `S/ 2,208.00` en Tabla 2 vs `S/ 2,200.00` en Tabla 1) | `S/ 16,874.02` | `+S/ 8.00` |
| `P2024-056` | 2024 | hogar | `texto_vs_croquis` | Duplicación de partidas: ítems 1–13 suman `S/ 17,260.00` (ver `P2024-058`), pero ítems 14–20 vuelven a sumar los 7 croquis (`S/ 13,561.00`), inflando el total a `S/ 30,821.00` | `S/ 17,260.00` | **`+S/ 13,561.00`** |
| `P2024-059` | 2024 | hogar | `croquis_suma_interna` / `texto_vs_croquis` | Los 6 precios del croquis suman `S/ 10,040.00` (o `S/ 10,560.00` aplicando `X2` a `S/ 520`), pero total declarado es `S/ 10,480.00` (antes de desc. `S/ 180` → `10,300`) | `S/ 10,040.00` o `S/ 10,560.00` | `-S/ 440.00` / `+S/ 80.00` |
| `P2024-066` | 2024 | hogar | `igv_18` | Subtotal `S/ 1,280.00` × 18 % escrito como `S/ 234.00` (sin embargo el Total escrito `S/ 1,510.40` sí usa `230.40`) | `S/ 230.40` | `+S/ 3.60` en línea IGV |
| `P2024-067` | 2024 | hogar | `igv_18` | Mismo error en versión PDF de `P2024-066`: IGV escrito `S/ 234.00` sobre `S/ 1,280.00` | `S/ 230.40` | `+S/ 3.60` en línea IGV |
| `P2024-075` | 2024 | hogar | `partida_pu_x_cant` | **Partida 2** (lámina seguridad): `12 × S/ 33.90` escrito como `S/ 67.80` (se calculó ×2 en vez de ×12). **Partida 1**: `12 × 117.70 = 1,412.40` escrito `1,412.43` | Partida 2: `S/ 406.80` / Partida 1: `S/ 1,412.40` | **`-S/ 339.00`** / `+S/ 0.03` |
| `P2024-078` | 2024 | hogar | `partida_pu_x_cant` | Partida 1 (espejos): `12 × S/ 135.97 = 1,631.64`, escrito `S/ 1,631.58` (P.U. redondeado hacia arriba al dividir desde total con IGV) | `S/ 1,631.64` (o P.U. `135.965`) | `-S/ 0.06` |
| `P2024-079` | 2024 | hogar | `partida_pu_x_cant` | Partida 1 (espejos): `16 × S/ 135.97 = 2,175.52`, escrito `S/ 2,175.44` (mismo redondeo de P.U.) | `S/ 2,175.52` (o P.U. `135.965`) | `-S/ 0.08` |
| `P2024-081` | 2024 | hogar | `croquis_suma_interna` / `texto_vs_croquis` | Mismo descuadre heredado de `P2024-059`: croquis suma `S/ 10,040.00` vs `TOTAL S/ 10,480.00` | `S/ 10,040.00` o `S/ 10,560.00` | `-S/ 440.00` |
| `P2024-090` | 2024 | hogar | `texto_vs_croquis` | Página 1 declara `TOTAL S/ 6,750.00`, pero Página 2 (croquis) dice `S/ 6,950.00` | Debe coincidir (`6,750.00` o `6,950.00`) | `+S/ 200.00` |
| `P2024-095` | 2024 | obra | `total_con_igv` / `texto_vs_croquis` | Descuento comercial `(-) S/ 380.00` restado **después** del IGV (`5,237.29 + 942.71 = 6,180.00 - 380 = 5,800.00`) sin recalcular IGV sobre la base neta; croquis suma `6,180.00` | Base neta `4,915.25` + IGV `884.75` = `5,800.00` | Error fiscal de base IGV (`S/ 57.96` de IGV) |
| `P2024-096` | 2024 | obra | `total_con_igv` / `texto_vs_croquis` | Misma estructura que `P2024-095`: descuento `S/ 380.00` restado después de IGV | Base neta `4,915.25` + IGV `884.75` = `5,800.00` | Error fiscal de base IGV (`S/ 57.96`) |
| `P2025-003` | 2025 | obra | `descuento` | `Subtotal 395,007.15 - Descuento 939.36` escrito como `394,067.80` | `394,067.79` (o descuento `939.35`) | `+S/ 0.01` |
| `P2025-009` | 2025 | hogar | `igv_18` / `suma_partidas` | Las 19 partidas suman `S/ 35,567.03` (con IGV incluido), pero en la línea **`I.G.V. (18%)`** se imprimió por error el total **`S/ 35,567.03`** en lugar del IGV (`S/ 5,425.48`) | `Subtotal S/ 30,141.55` · **`IGV S/ 5,425.48`** · `Total S/ 35,567.03` | **`+S/ 30,141.55`** en línea IGV |
| `P2025-023` | 2025 | hogar | `texto_vs_croquis` | Ventana 3 figura `S/ 928.00` en texto (suma `8,691.00`), pero `S/ 929.00` en croquis (suma `8,692.00`) | `S/ 8,691.00` | `+S/ 1.00` |
| `P2026-012` | 2026 | hogar | `anticipo_mas_saldo` | Total del presupuesto es `S/ 10,600.00`, pero Anticipo (50 %) y Saldo (50 %) indican `S/ 6,700.00` cada uno (`S/ 13,400.00` sumados) | Anticipo `S/ 5,300.00` + Saldo `S/ 5,300.00` = `S/ 10,600.00` | **`+S/ 2,800.00`** |
| `P2026-016` | 2026 | hogar | `croquis_suma_interna` / `texto_vs_croquis` | Cuadro de texto `S/ 660.00` duplicado en croquis (4 precios suman `S/ 2,140.00` vs total declarado y tabla `S/ 1,480.00`) | `S/ 1,480.00` | `+S/ 660.00` |

### 7.2 Errores menores de redondeo (`S/ 0.01–0.02`, 15 casos en 13 documentos)

Detectados en `P2024-003` (`-0.01` total), `P2024-007` (`+0.01` IGV), `P2024-036` (`+0.02` suma partidas), `P2024-037` (`-0.01` suma), `P2024-043` (`-0.01` suma), `P2024-075` (`-0.01` total), `P2024-077` (`+0.01` total), `P2024-078` (`+0.01` IGV), `P2024-111` (`-0.01` suma), `P2025-001` (`-0.01` suma y `+0.01` total; además ítem `V9` en anexo mantuvo `58.24 m²` tras bajar alto a `1.20`), `P2026-002` (`+0.01` IGV), `P2026-017` (`+0.01` IGV), `P2026-018` (`+0.01` suma y `-0.01` IGV).

### 7.3 Errores detectados en documentos no-presupuesto (referencia)
- `P2024-026` (`contrato`): 13 precios en croquis suman `S/ 9,585.00` vs total del contrato `S/ 9,220.00` (`+S/ 365.00`, valor de 1 ventana).
- `P2024-109` (`costos_internos`): etiqueta `"gananancia (30%)"` aplicando `28.00 %` y etiqueta tipo de cambio `"Total S/ 3.85"` convirtiendo a `~3.80`.

---

## 8. Errores de ortografía y redacción frecuentes

Todos los ejemplos son literales del corpus (frecuencia contabilizada sobre los 144 presupuestos):

| Original (literal) | Correcto | Docs | Muestra de IDs |
|---|---|---:|---|
| `"Pagos con tarjeta de crédito o débito tiene un adicional del 5% de precio total"` | `"Los pagos con tarjeta de crédito o débito tienen un recargo del 5 % sobre el precio total"` | **68** (recontado por código) | `P2024-001`, `P2024-021`, `P2024-051`, `P2025-024` |
| `"garantía de 03 de meses"` / `"01 de mes"` | `"garantía de 3 meses"` / `"1 mes"` | **43** | `P2024-011`, `P2024-016`, `P2024-100` |
| `"al finalizar colocación de los productos"` | `"al finalizar la colocación de los productos"` | **43** | `P2024-002`, `P2024-021`, `P2024-025` |
| `"Av. Los Frenos"` | `"Av. Los Fresnos"` | **30** | `P2024-011`, `P2024-021`, `P2024-034` |
| `"02 días calendarios"` | `"2 días calendario"` | **23** | `P2024-016`, `P2024-020`, `P2024-037` |
| `"Forma De Pago"` | `"Forma de Pago"` | **92** | `P2024-001`, `P2024-003`, `P2024-004` |
| `"Aplica un recargo del 5% sobre el tota"` | `"Aplica un recargo del 5 % sobre el total"` | **7** | `P2026-003`..`P2026-007`, `P2026-011` |
| `"Lamina de arenado"` / `"lamina empavonado"` | `"Lámina de arenado"` / `"lámina empavonada"` | **13+** | `P2024-008`, `P2024-034`, `P2024-095`, `P2025-001` |
| `"valoraciones parciales"` | `"valorizaciones parciales"` | **5** | `P2024-009`, `P2024-010`, `P2025-001`..`003` |
| `"Sobre luz"` / `"Contometro"` | `"Sobreluz"` / `"Contómetro"` | **5 c/u** | `P2024-008`..`010`, `P2025-001`, `P2025-002` |
| `"MODELO REFRENCIAL \| TECHO SOL Y SOBRA \| Y ESTRUCUTRA"` | `"MODELO REFERENCIAL \| TECHO SOL Y SOMBRA \| Y ESTRUCTURA"` | **6** | `P2026-004`, `006`, `007`, `009`, `011`, `013` |
| `"Fresnos hidráulico marca sevax"` / `"Frenos hidráulico"` | `"Frenos hidráulicos marca Sevax"` | **8** | `P2024-038`..`042`, `P2024-052`..`055` |
| `"GLASS & ALUMINUM COMPA"` / `"Client"` | `"GLASS & ALUMINUM COMPANY"` / `"Cliente"` | **4 c/u** | `P2024-059`, `P2024-081`, `P2024-095`, `P2024-096` |
| `"6mm"` / `"8mm"` / `"2cm"` / `"05días"` / `"mts."` | `"6 mm"` / `"8 mm"` / `"2 cm"` / `"05 días"` / `"m"` | **15+** | `P2024-008`, `P2024-071`, `P2024-092`, `P2025-029` |
| `"COTIZACION"` / `"CELOSIAS"` / `"CARPINTERIA"` / `"ALFEIZAR"` | `"COTIZACIÓN"` / `"CELOSÍAS"` / `"CARPINTERÍA"` / `"ALFÉIZAR"` | **3–4 c/u** | `P2025-004`..`006`, `P2026-004`..`007` |
| `"ALUMNIO"` / `"ALUMINO"` / `"aluminio coloro negro"` | `"ALUMINIO"` / `"aluminio color negro"` | **7** | `P2024-007`, `P2024-015`, `P2024-059`, `P2025-004`..`006` |
| `"en la presupuesto"` / `"La presente presupuesto"` | `"en el presupuesto"` / `"El presente presupuesto"` | **5** | `P2024-048`, `P2024-113`, `P2024-114`, `P2025-005`, `P2025-006` |
| `"2.40 cm"` (tiradores) / `"Espejo de 4 cm"` | `"2.40 m"` / `"Espejo de 4 mm"` | **5** | `P2024-038`..`040`, `P2024-066`, `P2024-067` |
| `"anti-ruido"` / `"ANTE RUIDO"` | `"antirruido"` | **4** | `P2024-070`, `P2024-084`, `P2025-025`, `P2026-008` |
| `"Servicio de Ventana"` (en un techo) / `"Modelo de venta"` | `"Servicio de Venta"` / `"Modelo de ventana"` | **4** | `P2024-045`, `P2024-046`, `P2026-013` |
| `"LLUVISNA"` / `"lluvia"` / `"LAMINDO"` / `"LAMINASO"` | `"LLOVIZNA"` / `"llovizna"` / `"LAMINADO"` | **6+** | `P2024-008`, `P2024-045`, `P2025-001`, `P2025-012`, `P2025-025` |
| `"ASILO BATIENTE EN PCV"` / `"DORMITOERIO"` / `"sitema pivot"` / `"BLOUE A"` | `"OSCILOBATIENTE EN PVC"` / `"DORMITORIO"` / `"sistema pivotante"` / `"BLOQUE A"` | **1–2 c/u** | `P2025-003`, `P2025-016`, `P2025-025`, `P2026-008` |
| `"Al finaliza el trabajo"` / `"Y Instalar"` / `"personal.La"` / `"a obra,."` | `"Al finalizar el trabajo"` / `"e instalar"` / `"personal. La"` / `"a obra."` | **2–3 c/u** | `P2024-006`, `P2024-048`, `P2024-056`, `P2025-005` |
| Contradicción técnica: `"sistema PVC ... perfiles de aluminio color negro"` | `"sistema PVC ... perfiles de PVC color negro"` | **4** | `P2024-037`, `P2024-043`, `P2024-111`, `P2025-025` |

---

## 9. Diferencias con `GUIA-REDACCION.md`

| Tema | Lo que dice [GUIA-REDACCION.md](./GUIA-REDACCION.md) (28 docs) | Resultado en el corpus completo 2024–2026 (144 presupuestos) | Estado |
|---|---|---|---|
| **Dos tipos de presupuesto** | Hogar/negocio vs. Constructora/obra con estructura y anexo diferenciados | **Confirmado**: `112` hogar/negocio (67 % con croquis) vs. `32` obra (75 % con anexo metrados) | **Confirma** |
| **Moneda y cálculo** | Siempre soles; nunca por m² en hogar; errores reales en anticipo/IGV/croquis | **Confirmado** (144/144 `PEN`); errores confirmados y ampliados a 31 alertas > S/ 0.02 | **Confirma** |
| **Orden de secciones** | 11 secciones en orden (encabezado → cliente → partidas → totales → plazo → pago → condiciones → firmas → pie → anexo) | **Confirmado** en estructura; `Métodos de pago` como subsección propia solo existe en 2026 (`13/144`), antes iba dentro de condiciones (`125/144` en total) | **Confirma y afina** |
| **Teléfonos del encabezado** | `998-225-739 / 974-278-303` mayoría vs `996-537-435` en 1 doc | **Contradice históricamente**: `996-537-435 / 971-870-665` fue el par dominante en 2024 (`79/144`, 55 %), `996-537-435` solo (`14`) y `996-537-435 / 974-278-303` (`10`). Recién en 2025–2026 domina `998-225-739 / 974-278-303` (`35/144`). `971-870-665` no estaba en la guía | **Contradice / Corrige** |
| **Pie bancario** | Solo cuenta corporativa BBVA `0011-0106-0100041622` | **Contradice**: en `20/144` docs de 2024 aparece la **cuenta personal BCP** de Juan Carlos Cueva Carrasco (`[CUENTA PERSONAL]`) junto a BBVA (19) o sola (1) | **Contradice / Corrige** |
| **Cláusula `"No incluye"` y `"andamios"`** | "Nunca aparece en el corpus: No incluye, ... condiciones de obra (andamios)" | **Contradice**: `"no incluye venta de manijas o chapa"` sí aparece (`P2024-093`) y `andamios` aparece en 3 docs (`P2024-048`, `P2024-113`, `P2024-114`); sí se confirma que **nunca aparecen** detracción, nombre del banco, Yape, correo electrónico ni horario de trabajo | **Contradice parcialmente** |
| **Reclamos (30 días calendario)** | Indicado como `(2 docs)` | **Corrige frecuencia**: aparece en **`32/144`** presupuestos (22 %), y el requisito de boleta/factura en **`90/144`** (63 %) | **Corrige** |
| **Garantía** | 3, 6 o 12 meses | **Amplía y corrige**: `3 meses` es mayoría (`88/144`), `6 meses` (`45`), `12 meses` (`3`), pero además aparecen **`1 mes`** (`P2024-011`) y **`3 años (36 meses)` / `1 año`** en frenos hidráulicos (`P2025-026`, `P2026-001`) | **Amplía** |
| **Validez** | 24 h, 2 días calendario, 5 o 30 días hábiles | **Amplía**: aparecen además **`2 días hábiles` (13 docs)** y **`7 días hábiles` (5 docs)**, y `2 días calendario` suma **28 docs** en 2024 | **Amplía** |
| **IGV en hogar/negocio** | "Casi siempre sin mencionar o (incluye I.G.V.)" | **Afina**: **15 de 112 (`13.4 %`)** presupuestos de tienda (clínicas, empresas, colegios, oficinas) sí llevan **IGV 18 % desglosado** | **Afina** |
| **% antirruido Serie 62** | Fijado en `Serie 62 (70 %)` | **Contradice en 2024**: con laminado 6 mm se cotizó como **`anti-ruido 60 %`** (`P2024-070`, `P2024-084`) y con laminado 8 mm como **`70 %`** (`P2025-022`, `P2025-024`) | **Contradice / Afina** |
| **Sistemas y productos** | Nova, Serie 20/25/62/80, Sistema 31, PVC | **Nuevo**: sistemas **`Serie 35` (8), `Serie 42` (2), `Serie 60` (1), `Acústica` (1)**; productos **`baranda` (16), `accesorio`/freno SEVAX (24), `lámina solar/seguridad` (8), `mantenimiento` (8), `muro de vidrio`**, transporte y recojo en tienda | **Nuevo** |
| **Esquemas de pago y obra oct 2025** | 50/50, 10/20/70, 20/30/50, contado | **Nuevo**: **`30/70` quincenal** (5 docs 2024), **`30/10/60` con retención del 5 %** (`P2025-004`), **`100 % contra entrega`** (3 docs), sección **`Experiencia` (+12 proyectos)**, modalidad **`Suma Alzada`** y recepción por supervisor (`P2025-004`–`006`) | **Nuevo** |
| **Dirección oficial vs. Word** | No advertía discrepancia de dirección | **Nuevo**: `143/144` usan `"MZ H LT 16"` (30 con errata `"Los Frenos"`), ninguno usa `"Av. Los Fresnos 1250"` de `companyData` | **Nuevo** |
| **Desfase de fechas** | Mencionado en lista de errores | **Cuantificado**: ocurre en **`26/144`** presupuestos (**18.1 %** del corpus) | **Nuevo (cuantificado)** |

---

## 10. Decisiones que debe tomar el dueño

Antes de implementar las plantillas y validaciones definitivas en `apps/web` (`entities/budget` y `entities/quote`), el dueño debe confirmar estas **10 políticas**:

1. **Garantía por defecto y excepciones por producto:** En el historial conviven `3 meses` (88), `6 meses` (45), `12 meses` en obra (3) y `3 años` en frenos SEVAX (2). ¿Cuál queda como estándar automático para Hogar, para Obra y para Frenos SEVAX?
2. **Validez por defecto (`VALIDEZ_DIAS_DEFECTO`):** Hoy el código (`presupuesto-schema.ts`) tiene `15 días`, que **no existe en ningún presupuesto real** (donde dominan `24 horas`, `2 días`, `5/7 días hábiles` y `30 días hábiles` en obra). ¿Definimos `24 horas` (o `2 días hábiles`) para Hogar y `5` o `30 días hábiles` para Obra?
3. **Política de reclamos a 30 días calendario:** Apareció en 32 presupuestos y desapareció en las plantillas de 2025–2026. ¿Se mantiene solo el requisito de boleta/factura o también el tope de `"30 días calendario desde la fecha de entrega"`?
4. **IGV en presupuestos de tienda (`hogar_negocio`):** En el 68 % no se menciona IGV, en el 19 % dice `"(Incluye I.G.V.)"` y en el 13 % se desglosa. ¿El generador debe permitir elegir entre `"Incluye IGV (sin desglose)"` y `"IGV 18 % desglosado"`, o desglosar siempre? (Nota técnica: el descuento comercial siempre debe aplicarse **antes** del IGV.)
5. **Dirección y teléfonos oficiales del encabezado:** Los Word dicen `"Av. Los Fresnos MZ H LT 16"` y alternan `998-225-739 / 974-278-303` vs `996-537-435`, mientras `companyData` dice `"Av. Los Fresnos 1250 - La Molina"` y WhatsApp `974 278 303`. ¿El PDF generado usa estrictamente `companyData` (y qué par de teléfonos debe imprimir)?
6. **Pie bancario (solo cuenta empresa):** Confirmar que la cuenta personal BCP de Juan Carlos Cueva Carrasco (`[CUENTA PERSONAL]`, vista en 20 docs de 2024) queda **retirada definitivamente** y solo se imprime la cuenta corporativa BBVA de `GLASS & ALUMINUM COMPANY S.A.C.`.
7. **Título de sección y razón social en firma:** ¿Estandarizamos `"Suministro e instalación"` en lugar de `"Servicio de Venta"`? ¿Y usamos `"GLASS & ALUMINUM COMPANY S.A.C."` en la firma (evitando la abreviatura `"G&A Company SAC"`, conforme al manual de marca)?
8. **Cláusulas corporativas de obra (octubre 2025):** ¿Incorporamos como plantilla seleccionable de `constructora_obra` la sección `"Experiencia"` (+12 proyectos multifamiliares), `"Composición 70 % / 30 %"`, `"Suma Alzada"`, `"Orden de Servicio"` y la opción de retención del 5 %?
9. **Porcentaje antirruido oficial para Serie 62:** El corpus usó `60 %` (con laminado 6 mm en 2024) y `70 %` (con laminado 8 mm en 2025). Confirmar el porcentaje exacto por combinación sistema + espesor antes de mostrarlo automáticamente.
10. **Textos ausentes en el corpus (decisión nueva):** Confirmar si siguen fuera o si se incorporan al nuevo generador: bloque explícito `"No incluye"`, cuenta de detracción (para servicios > S/ 700), nombre del banco (BBVA), Yape/Plin, correo electrónico `acueva@gyacompany.com` y horario de trabajo.

### Respuestas del dueño

1. **Garantía:** campo en blanco. El vendedor escribe los meses en cada presupuesto.
2. **Validez:** 24 horas.
3. **Reclamos:** 30 días calendario, con boleta o factura.
4. **IGV:** sin desglose. El precio final dice `Incluye IGV`, sin línea de IGV.
5. **Dirección:** `Av. Los Fresnos 1250 - La Molina` (de `companyData`). No usar MZ ni "LT".
6. **Cuenta bancaria:** solo cuenta corporativa BBVA. Se retira la cuenta personal.
7. **Título y firma:** `Suministro e instalación`; firma `GLASS & ALUMINUM COMPANY S.A.C.`.
8. **Contenido de obras:** no usar. Los presupuestos de obra solo sirven de referencia. Fuera: sección "Experiencia", "Composición 70 % / 30 %", "Suma Alzada", "Orden de Servicio" y retención del 5 %.
9. **Antirruido Serie 62:** 70 %. No 60 %.
10. **Incluir:** BBVA, Yape, Plin y correo `acueva@gyacompany.com`. Excluir lo demás: bloque "No incluye", detracción, horario de trabajo.

Pendiente (no respondido): teléfonos del encabezado y números de Yape y Plin. Mientras tanto, marcador visible `[POR DEFINIR]`; no inventar.
