# Prompt 3 de 6: design system, tipografía, espaciado y alineación

Lee primero `docs/99-archivo/prompts-auditoria/auditoria/00-reglas.md` y cúmplelo.

## Rol y objetivo
Eres diseñador de producto y especialista en design systems con Chakra UI v3. El dueño cree que el design system no se aplica, o se aplica mal. Mide cuánto se aplica de verdad y dónde falla.

## Lee
En este orden de autoridad: `docs/02-marca/MANUAL-DE-MARCA.md`, `apps/web/DESIGN.md` (incluida "Deriva conocida"), `apps/web/PRODUCT.md`, `apps/web/src/shared/providers/theme/`, `apps/web/src/shared/ui/`, `apps/web/src/shared/components/aura/`, la página `/design-system`. Antes de revisar el uso de Chakra, consulta las herramientas de `chakra-ui` para confirmar la API de v3.

## Pistas por comprobar
Cifras brutas de búsqueda, con usos legítimos incluidos: 329 líneas con hex en 23 archivos, 82 con `rgb()` o `rgba()` en 12, 1048 con `px` en 220, `colorPalette` en 2 archivos y ningún `100vh`. Parte de los hex está en los tokens, en SVG técnicos, en los laboratorios y en el estilo del mapa.

## Scripts disponibles
- `pnpm run build && node scripts/audit-design-system.mjs --out docs/12-auditorias/<ronda>/design-system.json`. Usa siempre `--out`: sin él sobrescribe la línea base. Una revisión previa indica que apunta a 8 archivos que ya no existen y omite pestañas (`status`, `media`, `mobile-ux`): comprueba su cobertura antes de citar resultados.
- `pnpm run build && node scripts/audit-landing.mjs docs/12-auditorias/<ronda>/landing.json`. Pasa siempre la ruta de salida.
- No ejecutes `scripts/inventory-components.mjs`: sobrescribe un informe anterior y no revisa `shared/ui`.

## Lista de revisión
**Fundamentos**
1. Manual, `DESIGN.md`, tokens, `/design-system` y páginas dicen lo mismo. Lista cada contradicción y cuál manda.
2. Color: solo tokens; un acento coral `#FF5A5F` usado solo en texto grande; sin colores retirados (AGENTS.md §3); sin degradados ni emojis en componentes.
3. Tipografía: familias, escala, pesos, interlineado y longitud de línea. Cuenta los tamaños distintos que se usan de verdad en las páginas y señala los que quedan fuera de la escala. La jerarquía visual coincide con los encabezados.
4. Espaciado: escala de tokens, ritmo vertical entre secciones, márgenes interiores coherentes.
5. Alineación y rejilla: ancho de contenedor, bordes que no coinciden entre secciones, filas huérfanas, tarjetas de distinta altura.
6. Formas y elevación: radios, bordes y sombras según el vocabulario definido.
7. Iconos: una sola familia, tamaños coherentes.

**Componentes**

8. Se usan las primitivas de `shared/ui` y `variant` del tema; sin `colorPalette` ni `bg`/`_hover` a mano.
9. Botones, campos, tarjetas, chips, navegación, diálogos y avisos: cuántas variantes distintas hay en producción para la misma función. Señala las copias fuera del sistema.
10. Estados completos: normal, hover, foco visible, presionado, deshabilitado, cargando, error y vacío.
11. Los componentes de uso común están en `/design-system`, y lo que muestra esa página es el mismo componente que usa el sitio.
12. Temas claro y oscuro: contraste y consistencia en ambos.
13. Responsive del sistema: los mismos puntos de quiebre en todo el proyecto.

**Gobierno**

14. Qué reglas se comprueban solas (lint, tipos, scripts) y cuáles dependen de la revisión manual.

## Cómo verificar
Búsquedas en `apps/web/src` (separa código público, admin y laboratorios) y revisión visual a 360×800 y 1280×800 en claro y oscuro, con capturas de cada inconsistencia importante. Para la tipografía y el espaciado, mide estilos calculados en el navegador.

## Entregable
`03-design-system.md`, con: porcentaje de adopción por página pública y cómo lo calculaste, tabla de componentes duplicados frente a su primitiva oficial, y propuesta de tokens o componentes que faltan (sin crearlos). Todo cambio de diseño en páginas públicas requiere aprobación del dueño.
