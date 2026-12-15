# Guía de redacción de presupuestos · Glass & Aluminum Company S.A.C.

> Fuente: análisis de **28 presupuestos reales** (12 de 2026, 12 de hogar/negocio de 2025 y 4 de obras
> de constructoras 2025) en Drive `Empresa/01.Tienda/01.Presupuesto` y `Empresa/02.Proyectos/*/Presupuesto`.
> Generado el 03/12/2026. Datos de clientes anonimizados. Las frases entre comillas son **literales** del corpus
> (con la ortografía corregida); no se inventó ningún texto.
> Regla: si un dato no está aquí ni en `companyData`, se deja un marcador visible y se pregunta al dueño.

## 1. Dos tipos de presupuesto

| | Hogar / negocio (24 docs) | Constructora / obra (4 docs) |
|---|---|---|
| Cliente | Nombre + dirección (+ RUC si es empresa) | Razón social, RUC, OBRA, dirección |
| Precio | Global o por vano/unidad. **Nunca por m²** | Por partida con metrado (m², cantidad) |
| IGV | Casi siempre sin mencionar o "(incluye I.G.V.)" | Desglosado: subtotal, descuento, nuevo subtotal, I.G.V. 18 %, total |
| Pago | 50 % / 50 % | Por hitos: 10/20/70, 20/30/50 o valorizaciones cada 15 días; reparto productos 70 % / instalación 30 % |
| Plazo | 1 a 18 días hábiles | 55 a 80 días hábiles |
| Garantía | 3 o 6 meses | 6 o 12 meses |
| Validez | 24 h (o no se indica) | 5 o 30 días hábiles |
| Página 2 | Croquis con F/flechas, medidas y precio por vano | Anexos de metrados por tipo, piso o departamento |
| Firmas | Cliente / Gerente General | Igual + a veces Orden de Servicio |

## 2. Estructura canónica (orden)

Frecuencia observada entre paréntesis (sobre los 28 documentos).

1. **Encabezado**: "VIDRIERÍA & ALUMINIO" · "GLASS & ALUMINUM COMPANY" · "PRESUPUESTO" · N.º · dirección · teléfonos · web (28/28; número solo en ~12/28).
2. **Cliente y dirección** (+ RUC / OBRA en empresas) y **fecha en letras**: "6 de febrero del 2026" (28/28).
3. **Título del servicio**: "Servicio de Venta" / "SERVICIO" / "COTIZACIÓN" (28/28). Recomendado: **"Suministro e instalación"**.
4. **Detalle de partidas** (28/28): por ambiente/piso como subtítulo, o en tabla.
5. **Inversión / Costo del presupuesto** (28/28): total; a veces descuento comercial y nuevo total.
6. **Tiempo de entrega / instalación** (27/28).
7. **Forma de pago** (28/28) y **métodos de pago** (21/28).
8. **Condiciones y política**: garantía, reclamos, plazo sujeto a materiales, validez (26/28).
9. **Firmas** Cliente / Gerente General (17/28).
10. **Pie bancario con RUC** (28/28).
11. **Página 2: croquis o anexo** con medidas y precio por pieza (20/28).

Nunca aparece en el corpus: "No incluye", cuenta de detracción, nombre del banco, Yape, correo electrónico,
horario de trabajo, condiciones de obra (andamios, energía). Si se agregan, es una **decisión nueva del dueño**.

## 3. Redacción de una partida

Plantilla canónica:

```
[NN] – [Producto] de sistema [Nova | Serie 20/25/62/80 | Sistema 31 | PVC]
       [corredizo | proyectante | batiente | pivotante | paños fijos] [N hojas]
       con cristal [incoloro | catedral llovizna | reflejante bronce]
       [templado | laminado | crudo] de [N] mm
       y perfiles de aluminio color [natural | negro | blanco | plateado | madera]
       [– accesorios] [– ambiente o código de plano V-01 / M-02 / P-01]
       Medidas: [ancho] × [alto] m
```

Ejemplos del corpus (corregidos):
- **Ventana**: "02 – Ventanas de sistema Nova con cristal incoloro de 6 mm y perfiles de aluminio color natural – Dormitorio 1."
- **Ventana antirruido**: "03 – Ventanas de sistema corredizo Serie 62 en aluminio color negro, con vidrio laminado de 8 mm y paños fijos, con reducción de ruido del 70 %."
- **Ventana PVC**: "Ventana de sistema PVC, diseñada para lograr una reducción de ruido de hasta un 80 %. Incluye accesorios, sellado y mano de obra."
- **Mampara**: "Mampara de sistema Nova corrediza – fija, con cristal incoloro laminado de 8 mm."
- **Puerta**: "Puerta de vidrio templado de 10 mm (P-01), incluye cerradura y brazo hidráulico."
- **Ducha**: "04 – Puertas de ducha con vidrio templado incoloro de 8 mm y accesorios de acero inoxidable."
- **Techo**: "Suministro e instalación de techo sol y sombra con policarbonato gris de 6 mm, estructura de marco de aluminio negro (8 × 4) y perfiles de aluminio color madera (5 × 2.5)."
- **Espejo**: "Suministro e instalación de espejos de 4 mm con biselado perimetral de 2 cm."
- **Vidrio suelto**: "12 – Cristales incoloros crudos de 6 mm, pulidos."
- **Desmontaje**: "Servicio de desmontaje y retiro de [ventanas/espejos] antiguos."
- **Obra (viñetas)**: "VENTANA · Sistema corredizo Serie 25 · Cristal laminado incoloro de 6 mm · Perfiles de aluminio Serie 25 color negro · Accesorios: garruchas, seguro y felpa."

Reglas: cantidad con 2 dígitos ("02"); "mm" separado del número ("8 mm"); no repetir atributos ("incoloro ... incoloro");
el ambiente va al final o como subtítulo; medidas siempre con unidad; el % de ruido solo para Serie 25 (50 %),
Serie 62 (70 %), Acústica y PVC (80 %).

## 4. Textos fijos (versión canónica)

**Forma de pago (hogar)**
- "Anticipo (50 %): al momento de la aprobación del presupuesto."
- "Saldo (50 %): se cancela el mismo día de la entrega del trabajo instalado."
  (Mostrar el monto calculado de cada parte.)

**Forma de pago (obra)**: por hitos, según el caso:
- "Anticipo inicial (20 %) · Entrega de materiales (30 %) · Valorizaciones parciales (50 %)", o
- "Anticipo (10 %) · Entrega de materiales (20 %) · Finiquito / valorizaciones parciales cada 15 días."
- "Productos: corresponde al 70 % del presupuesto. Servicio de instalación: 30 %."

**Métodos de pago**
- "Transferencias o depósitos: sin comisiones adicionales."
- "Tarjetas de crédito o débito: recargo del 5 % sobre el total."

**Tiempo**
- "Tiempo estimado de instalación: [N–N] días hábiles (*)."
- "(*) Son días hábiles los comprendidos de lunes a viernes, sin considerar feriados. Los sábados y domingos se entienden como días no hábiles."
- "El plazo estimado de entrega y/o instalación está sujeto a cambios según la disponibilidad de materiales y condiciones externas."

**Garantía y reclamos**
- "Los productos y servicios instalados tienen una garantía de [N] meses, que cubre defectos de fabricación y/o instalación realizada por nuestro personal."
- "La garantía no cubre daños causados por mal uso, accidentes, negligencia o instalaciones realizadas por terceros."
- "Todos los reclamos deben presentarse con una copia de la boleta o factura emitida."
- (2 docs) "No se aceptarán reclamos después de 30 días calendario desde la fecha de entrega de los productos."

**Validez**
- "El presupuesto tiene una validez de [24 horas | N días hábiles] desde su presentación."

**Firmas**: "Cliente" · "Juan Carlos Cueva Carrasco – Gerente General".

**Pie**: "GLASS & ALUMINUM COMPANY S.A.C. · Soles: 0011-0106-0100041622 · C.C.I.: 011-106-000100041622-20 · R.U.C. 20606432870".

## 5. Campos variables (para el formulario)

| Campo | Valores vistos |
|---|---|
| N.º | "03-23", "08-00021", "N.º 003-2025"… → unificar: `PRES-0001` (plan CRM) |
| Fecha | en letras |
| Cliente | tipo (persona/empresa/constructora/colegio/negocio), nombre, DNI/RUC, dirección, distrito, obra |
| Partida | cantidad, producto, sistema/serie, apertura, hojas, vidrio, tratamiento, espesor, color, accesorios, ambiente/código, ancho, alto, m², P.U., subtotal |
| Opciones | Opción 1 / Opción 2 (2 docs) |
| Descuento | "Descuento comercial" → nuevo total (8 docs) |
| IGV | desglosado / "(incluye I.G.V.)" / sin mención |
| Plazo | 1–2, 2–3, 3–5, 4–6, 6–8, 8–9, 10–12, 15–18 días hábiles; obra 55–80 |
| Pago | 50/50 · 10/20/70 · 20/30/50 · contado |
| Garantía | 3, 6 o 12 meses |
| Validez | 24 h · 2 días calendario · 5 o 30 días hábiles · (ausente) |
| Extras | partidas "EXTRA (sin costo)", notas |
| Anexo | croquis por vano con F / → ← / P, medidas y precio |

## 6. Reglas de cálculo

- Calcular en céntimos enteros; P.U. × cantidad = subtotal exacto; suma de partidas = subtotal.
- IGV 18 %: si el precio incluye IGV, subtotal = total / 1.18 redondeado a 2 decimales e IGV = total − subtotal (cuadra siempre).
- Anticipo y saldo = total × % (y saldo = total − anticipo para que sume exacto).
- El precio del croquis y el del texto salen del mismo dato (nunca escritos a mano dos veces).

Errores reales que esto evita: anticipo + saldo ≠ total (S/ 6,700 + 6,700 frente a 10,600); IGV igual al total;
redondeos de 1 céntimo; precio 928 en el texto y 929 en el croquis; "S/ 1.176.00".

## 7. Vocabulario (escritura correcta)

sistema Nova · Serie 20 / 25 / 62 / 80 · Sistema 31 · PVC · corrediza (doble/triple) · proyectante · batiente ·
pivotante (eje horizontal) · paño fijo · sobreluz · mampara · cortaviento · celosía · contómetro · cristal templado /
laminado / crudo · incoloro · catedral llovizna · reflejante bronce · arenado · empavonado · lámina de seguridad ·
espejo biselado · policarbonato · techo sol y sombra · perfiles · tubular · zócalo · tirador · chapa tipo bola ·
cerradura · brazo / freno hidráulico · garruchas · felpa · rejilla · alféizar · carpintería de aluminio · antirruido ·
acústica · valorizaciones · metrado · I.G.V. · C.C.I. · R.U.C.

Errores frecuentes a evitar: REFRENCIAL, SOL Y SOBRA, ESTRUCUTRA, sitema, luvia/lluvisna, ALUMNIO, VARRILLAS,
DORMITOERIO, LAMINASO, ASILO, PCV, "ante ruido", "Servicio de Ventana" (por "de Venta"), "sobre el tota",
"La presente presupuesto", "valoraciones" (por valorizaciones), fecha del archivo ≠ fecha del documento,
números de presupuesto copiados de otro documento.

## 8. Decisiones pendientes del dueño

1. **Garantía**: hoy depende de la plantilla usada (3 meses en la de mayo–jul 2026, 6 meses en la de feb/nov 2026, 12 en una obra). ¿Fija por producto?
2. **Validez**: 24 h, días hábiles o ninguna. ¿Hogar 24 h / obra 5 días hábiles?
3. **IGV**: ¿siempre "incluye IGV" con desglose, o sin desglose para hogar?
4. **Título**: "Servicio de Venta" frente a "Suministro e instalación" (recomendado).
5. **Teléfonos**: 998-225-739 / 974-278-303 (mayoría) frente a 996-537-435 (1 doc y la web).
6. **Nuevos textos que no existen en el corpus** (solo si el dueño los aprueba): "No incluye", detracción, Yape, correo.
7. **Numeración**: unificar en `PRES-0001` como dice `docs/06-presupuestos/plan-crm-presupuestos.md`.
