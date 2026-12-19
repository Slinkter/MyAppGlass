# Auditoría UX posterior a los cambios (2026-12-19)

Sitio: `http://localhost:3200` (export estático del último build). Solo observación: no se editó código ni se envió ningún formulario.
Capturas en `/Users/ljcr/Documents/GitHub/MyAppGlass/.playwright-mcp/` (prefijo `ux-m-` = 360 px, `ux-d-` = 1280 px).

## 1. Resumen

- Revisado en 360x800 y 1280x800: `/`, menú móvil, `/#servicios`, `/#proyectos`, `/proyectos/14` (Palmer), `/servicios/ventana`, `/#ubicacion`, `/contacto` (formulario, captcha y seguimiento), `/libro-de-reclamacion`, `/blog` y un artículo. No se probó 768 px (el encargo pedía 360 y 1280).
- Nota general: móvil sólido y claro en 5 segundos (qué hace la empresa, dónde y botón de WhatsApp). Validación del formulario de contacto bien resuelta. Sin desborde horizontal real, sin errores de consola salvo el CORS esperable de `checkStatus` desde localhost. El error de hidratación del captcha ya no aparece en `/contacto`.
- Los tres hallazgos más importantes: (1) en 1280 px no hay menú de navegación visible; (2) el blog afirma "más de 12 años de trayectoria", "certificados por Indecopi" y usa "GYA Company" y trato de tú; (3) la página de servicio mezcla "Solo La Molina" con la zona de cinco distritos y usa tuteo en el CTA.
- Cambios recientes: radios de card, modal y botones en píldora correctos (botones 9999 px, campos 12 px, alto 48 px). Excepción: el campo del captcha tiene 16 px. Sin restos de purple o blue visibles. No se pudo comprobar la variante `danger` (no hay acción destructiva en el sitio público).

## 2. Hallazgos

| ID | Severidad | Dónde (ruta · viewport) | Evidencia | Cambio propuesto | Archivos probables | Aprobar |
|---|---|---|---|---|---|---|
| UX-01 | alta | `/`, `/contacto`, `/proyectos/14` · 1280 | `[aria-label="Abrir menú de navegación"]` mide 0x0; solo se ve el interruptor de modo oscuro y, en el hero, "Servicios/Proyectos/WhatsApp". Contacto, Ubicación y Mi cuenta solo salen en el pie. Captura `ux-d-inicio.png`, `ux-d-contacto.png` | Barra de navegación visible en escritorio (Inicio, Servicios, Proyectos, Ubicación, Contacto) o mostrar el botón de menú también en 1280. Requiere visto bueno del dueño (cambio de diseño público) | `apps/web/src/widgets/...` (navbar), `apps/web/src/app/layout.tsx` | [ ] |
| UX-02 | alta | `/blog/vidriería-en-la-molina-guia` (y otros artículos) · 360 | Texto: "más de 12 años de trayectoria" (la empresa se fundó en 2021), "materiales certificados por Indecopi", firma "GYA Company" (regla: nombre completo, sin nombre corto) | Quitar o reescribir esas frases con datos reales; firmar como Glass & Aluminum Company S.A.C. Requiere visto bueno del dueño | contenido del blog (Firestore o datos locales del blog) | [ ] |
| UX-03 | alta | `/blog` y artículos · 360 | Tuteo: "Explora", "Descubre", "para tu Hogar", "Si buscas", "Solicita tu cotización", "descanso de tu familia" (5 coincidencias en un artículo; títulos en la lista) | Pasar todo a trato de usted | contenido del blog | [ ] |
| UX-04 | alta | `/servicios/ventana` · 360 | "¿Te interesa Nova? Solicita medidas y cotización sin compromiso." (tuteo). Además la ficha dice "Cobertura: Solo La Molina" y más abajo "Atendemos obras en La Molina, Surco, San Borja, San Isidro y Miraflores" | Cambiar a "¿Le interesa Nova? Solicite…". Unificar cobertura con la regla del dueño (cinco distritos) | `apps/web/src/features/services/components/ServicePageLayout.tsx` y datos del servicio | [ ] |
| UX-05 | media | `/#ubicacion`, `/` · 360 | Lista "Proyectos entregados" con Breña, Surquillo, Magdalena, Ate, San Miguel, Lince y San Juan de Miraflores; la regla dice que fuera de los cinco distritos solo van casos cercanos y la hero promete "Estamos en La Molina" | Decidir si se muestran. Si se mantienen, rotularlos como "obras entregadas" sin sugerir cobertura | `apps/web/src/screens/Home/...`, datos de proyectos | [ ] |
| UX-06 | media | `/#ubicacion` y `/proyectos/14` (pestaña Ubicación) · 360 | El mapa muestra "Error al cargar el mapa — Google Maps API Key no configurada" y "No se pudo establecer conexión con Google Maps". Puede ser propio de localhost, pero en caso de fallo el cliente ve un mensaje técnico y pierde el "Cómo llegar" alternativo. Captura `ux-m-ubicacion.png` | Si falla el mapa, mostrar la dirección y el enlace "Cómo llegar" en lugar del mensaje técnico. Confirmar que la clave está en producción | `apps/web/src/entities/project/ui/modal/MapViewer.tsx` | [ ] |
| UX-07 | media | `/contacto` · 360 (seguimiento) | Con un código inexistente aparece el aviso "No encontrado / Failed to fetch" (inglés y técnico; un fallo de red se rotula como "no encontrado"). Consola: CORS de `checkStatus` (esperable en localhost). El placeholder dice "Ej. resend-id-... o código oficial" y nombra al proveedor de correo | Distinguir error de red ("No pudimos consultar el estado, intente de nuevo o escríbanos por WhatsApp") de "no encontrado". Cambiar el placeholder a un ejemplo del código real | `apps/web/src/features/.../checkStatusAction`, componente de seguimiento | [ ] |
| UX-08 | media | `/contacto`, `/libro-de-reclamacion` · 360 | El campo del captcha mide 16 px de radio y el resto 12 px (escala `field`) | Aplicar la receta `field` al input del captcha | componente del captcha en `apps/web/src/features/...` | [ ] |
| UX-09 | media | `/libro-de-reclamacion` · 360 | Los 6 campos de datos personales no llevan `autocomplete` (nombre, domicilio, correo, teléfono); el número de documento no tiene `inputmode`. Formulario largo de 13 campos más la carga de archivos | Añadir `autocomplete` (`name`, `street-address`, `email`, `tel`) e `inputMode="numeric"` al documento | `apps/web/src/features/reclamaciones/...` | [ ] |
| UX-10 | media | `/contacto` · 360 | El mensaje de error del formulario mezcla enlaces en navy y en rojo (captura `ux-m-contacto-errores.png`); el botón flotante de menú (esquina inferior derecha) se superpone al borde del campo Teléfono | Un solo estilo para los enlaces del resumen de errores; reservar margen inferior o ocultar el botón flotante mientras haya foco en un campo | componente de error del formulario, `FloatingMenuButton` | [ ] |
| UX-11 | media | `/` (Beneficios) · 360 y 1280 | "Reciba una estimación rápida y precisa por WhatsApp", "Promociones… actualizadas cada mes", "respuesta en menos de 24 horas" (pie del formulario: "24 horas hábiles"). Son promesas no verificables o inconsistentes | Confirmar con el dueño y unificar el plazo ("24 horas hábiles" en todo) | `apps/web/src/screens/Home/...`, `ContactForm` | [ ] |
| UX-12 | baja | `/#servicios`, pie y menú · 360 | Tres listas de servicios distintas: menú (Ventana, Mampara, Box de Ducha, Parapeto, Puerta de Vidrio, Puerta en Serie), pie (Ventana, Mampara, Baranda, Techo, Box de Ducha) y sección (13 servicios) | Unificar el orden y los nombres | navbar, footer, datos de servicios | [ ] |
| UX-13 | baja | `/servicios/ventana` · 360 | La pestaña "Serie 3831" parece un código de catálogo de proveedor; si se refiere al sistema propio, aclarar el nombre | Confirmar con el dueño si debe verse | datos del servicio | [ ] |
| UX-14 | baja | `/proyectos/14` · 1280 | La grilla de la galería deja un hueco de unos 170 px entre las filas (captura `ux-d-proyecto.png`) | Revisar `grid-auto-rows`/`row-span` de la galería | `apps/web/src/entities/project/ui/...` | [ ] |
| UX-15 | baja | `/proyectos/14` · 360 y 1280 | La ficha lista el nombre de la constructora cliente ("GRUPO DYM CONSTRUCTORA S.A.C."). No es un error, pero publica un cliente | Confirmar que cuenta con la autorización de cada constructora | datos de proyectos | [ ] |
| UX-16 | baja | `/` · 360 | 13 imágenes de proyectos sin atributo `alt` (hrefs de Firebase Storage); varios enlaces de tarjeta sin texto propio (solo hijos `p`) | Pasar `alt="Proyecto <nombre>"` a las tarjetas | `apps/web/src/entities/project/ui/ProjectsList.tsx` | [ ] |
| UX-17 | baja | `/libro-de-reclamacion` · 360 | Rótulo en inglés "INDECOPI COMPLIANT"; `/blog` salta de h1 a h3 | Traducir ("Conforme a Indecopi") y usar h2 | pantallas de libro y blog | [ ] |
| UX-18 | baja | `/` (JSON-LD) | El código de la página incluye `WebPage` "Cotizador de Presupuestos Online" con URL `/presupuesto` y el "Simulador Visual de Ambientes con IA", que el sitio público no promociona. La regla del dueño dice que `/presupuesto` no se promociona en SEO | Quitar `/presupuesto` del JSON-LD. Requiere visto bueno del dueño | `apps/web/src/shared/utils/seo-utils.ts` | [ ] |

## 3. Lo que está bien (no tocar)

- Hero en móvil: qué hace la empresa, "Estamos en La Molina" y tres CTA (Servicios, Proyectos, WhatsApp) sin desplazarse; botones en píldora con 44-56 px de alto.
- Menú móvil: diálogo con foco, "Servicios" desplegable, WhatsApp fijo abajo con el número 974 278 303. Botón regresar flotante (56x56, `aria-label="Regresar"`) abajo a la izquierda en el detalle de proyecto y servicio.
- Redirecciones `/servicios` y `/proyectos` a `/#servicios` y `/#proyectos` correctas; "Ver todos los servicios" lleva al mismo lugar.
- Formulario de contacto: etiquetas asociadas, `type="email"`/`tel`, `autocomplete` correcto, mensajes en línea y resumen de errores accionable ("Formato de correo electrónico inválido", "El mensaje debe tener al menos 10 caracteres", términos y captcha). Captcha sin error de hidratación, con `inputmode="numeric"`, tras el arreglo reciente. No se envió.
- WhatsApp en las páginas de servicio con texto precargado según el sistema y las medidas elegidas.
- Garantía de 3 meses, dirección, correo y horario coinciden con `companyData`. No se vieron proveedores ni medidas de vanos de clientes. `/presupuesto` no aparece en menú, pie ni enlaces.
- Cero desborde horizontal (scrollWidth 349 ≤ 360 en móvil).

## 4. Pruebas hechas y no hechas

Hechas: recorrido en 360 y 1280 de inicio, menú, servicios, proyectos y detalle (galería y pestaña Ubicación), servicio Ventana, ubicación, contacto (campos vacíos, correo inválido, mensaje corto, captcha incorrecto, términos sin marcar), seguimiento con código falso, libro de reclamaciones (estructura de campos), blog y artículo. Mediciones: desborde, targets táctiles, `alt`, encabezados, enlaces, consola, radios.

No hechas: 768 px (no pedido); envío real de formularios (prohibido); verificación visual de la variante `danger` (no hay acción de ese tipo en el sitio público); envío en libro de reclamaciones; recorrido completo con Tab y contraste calculado; los 13 servicios y los blogs uno a uno; `/mi-cuenta` y `/tienda`.

## 5. Preguntas para Luis

1. ¿Las obras fuera de los cinco distritos (Breña, Ate, Lince, etc.) se muestran como obras entregadas? ¿Y se publican los nombres de las constructoras?
2. ¿Aprueba corregir el blog (años de trayectoria, Indecopi, "GYA Company", tuteo) y retirar `/presupuesto` del JSON-LD?
3. En escritorio, ¿desea una barra de navegación visible o mantener el menú oculto?
