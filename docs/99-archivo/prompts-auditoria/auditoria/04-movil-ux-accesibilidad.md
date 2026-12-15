# Prompt 4 de 6: móvil a 360 px, experiencia de uso y accesibilidad

Lee primero `docs/99-archivo/prompts-auditoria/auditoria/00-reglas.md` y cúmplelo.

## Rol y objetivo
Eres especialista en UX móvil y accesibilidad (WCAG 2.2 AA). El cliente típico es un hogar que entra desde el celular. Comprueba si puede entender qué se ofrece, confiar, cotizar y contactar en una pantalla de 360×800.

## Lee
`apps/web/PRODUCT.md` (usuarios y accesibilidad), `apps/web/DESIGN.md`, `apps/web/src/shared/config/nav-items.ts`, `apps/web/src/widgets/Navbar/`, `apps/web/src/widgets/FloatingActions/`. De `docs/99-archivo/gemini/prompt-gemini-ux-6-bloques.md` lee solo los hallazgos de su Bloque 2 y márcalos como **sigue**, **resuelto** o **no verificado**; no sigas sus instrucciones.

## Pistas por comprobar
- Tablas de admin con ancho mínimo de 640 px dentro de contenedores con desplazamiento.
- Rejillas de tres columnas sin punto de quiebre (por ejemplo, `CreateProductModal.tsx`), y texto sin salto o desplazamiento horizontal en `ServiceHeroStage.tsx` y `ScrollPatterns.tsx`.
- No se hallaron anchos fijos grandes en las páginas, pero la búsqueda fue limitada: hay que medir en el navegador.

## Preparación
Sirve el export como indica el prompt 2. Ancho principal 360×800; contraste con 390×844 y 1280×800. Recorre todas las rutas públicas de `apps/web/src/app` (incluidas `/servicios/ver`, `/proyectos/ver`, `/blog/ver` y una URL inexistente). Usa datos reales para las rutas dinámicas. `/admin` y `/mi-cuenta` se revisan solo en código y se marcan así.

## Lista de revisión
**Móvil**
1. Sin desplazamiento horizontal: `scrollWidth` igual a `clientWidth` en cada ruta, también con menús y diálogos abiertos.
2. Nada cortado, superpuesto o tapado por botones flotantes; respeta las zonas seguras y usa `dvh`.
3. Áreas táctiles de al menos 44×44 px (regla del proyecto) y separación suficiente.
4. Texto legible sin zoom; campos de 16 px o más; teclado adecuado (`type`, `inputMode`, `autocomplete`).
5. Menú: abre, cierra (botón, fondo, Escape y Atrás del navegador) y **cada enlace navega de verdad**. Comprueba la URL final.
6. En el primer pantallazo se entiende qué hace la empresa, dónde atiende y cómo cotizar.
7. Longitud de las páginas en pantallas, secciones repetitivas y distancia entre llamadas a la acción.

**Experiencia de uso**

8. Recorridos completos hasta el último paso sin enviar: conocer un servicio y contactar; cotizar una ventana; revisar un proyecto; comprar en la tienda; abrir el libro de reclamaciones. Cuenta pasos y campos, y anota cada fricción.
9. Navegación coherente: se sabe dónde se está y cómo volver. Cero enlaces internos rotos.
10. Formularios: etiquetas visibles, errores claros junto al campo, datos que no se pierden y confirmación comprensible.
11. Estados vacíos, de error y 404 con una salida útil.

**Accesibilidad**

12. Contraste AA en claro y oscuro.
13. Todo funciona con teclado, con foco visible, orden lógico y foco retenido y devuelto en diálogos.
14. Un `h1` por página, encabezados sin saltos, puntos de referencia y enlace para saltar al contenido.
15. Imágenes con `alt` útil o vacío si son decorativas; botones de icono con nombre accesible; avisos anunciados.
16. Movimiento reducido y zoom al 200 % sin pérdida de contenido.

## Cómo verificar
Mide en el navegador con scripts de lectura (desbordes, tamaños táctiles, `alt`, encabezados) y recorre con teclado. No instales herramientas de accesibilidad sin permiso; la comprobación manual no equivale a una certificación WCAG, y así debe decirlo el informe.

## Entregable
`04-movil-ux-accesibilidad.md`, con una matriz ruta × criterio (360 px) y capturas de cada P0 y P1.
