---
name: diagnostico-web
description: Use para diagnosticar el sitio público de G&A navegándolo en un navegador real (UX o UI), medir, y entregar un informe con cambios propuestos para que Luis apruebe. No edita código.
---

# Diagnóstico web con aprobación

Los agentes `auditor-ux` y `auditor-ui` siguen este procedimiento. **Solo observan y reportan**: ningún cambio de código sin aprobación de Luis.

## Preparación
- Sitio en `http://localhost:3000` (si no responde, dilo y detente; no levantes ni detengas servidores).
- Alcance: páginas públicas (`/`, `/servicios/...`, `/proyectos`, `/presupuesto`, `/contacto`, `/blog`, `/vidrieria/...`). No entres a `/admin`.
- Viewports: **360x800**, **768x1024**, **1280x800**. Revisa cada ruta en los tres.
- Descubre rutas desde la navegación y `apps/web/src/app/sitemap.ts`; no inventes URLs.

## Mediciones (con `browser_evaluate`)
- Desborde horizontal: `document.documentElement.scrollWidth > innerWidth`.
- Targets táctiles: botones y enlaces interactivos con alto o ancho < 44 px.
- Errores y avisos de consola (`browser_console_messages`) y solicitudes fallidas.
- Imágenes sin `alt`, encabezados mal ordenados (h1 único, sin saltos), enlaces sin texto.
- Foco por teclado: recorre con Tab; cada elemento enfocado debe verse.
- Contraste: calcula la razón de color de texto sobre su fondo en los elementos clave (AA: 4,5 texto normal, 3 texto grande).

## Reglas del negocio y la marca a verificar
- Trato de usted; "antirruido" y "vidrio y aluminio" (singular); la empresa no fabrica; sin proveedores ni "Vidriería Chalo Reyes" visibles; datos de contacto solo de `companyData`.
- Marca v2: marino `#0B1F4B`, coral `#FF5A5F` único acento (una vez por bloque, nunca texto pequeño en coral ni texto blanco sobre coral), azul hielo `#DCEBF5`, Lora (títulos) e Inter (texto). Sin degradados ni emojis en componentes.
- Zona: La Molina, Surco, San Borja, San Isidro y Miraflores.

## Informe
Guárdalo en `docs/12-auditorias/AAAA-MM-DD-<ux|ui>.md` (única escritura permitida) con:

1. **Resumen** (5 líneas): qué se revisó (rutas, viewports), nota general y los 3 hallazgos más importantes.
2. **Tabla de hallazgos**, ordenada por severidad:

| ID | Severidad | Dónde (ruta · viewport) | Evidencia | Cambio propuesto | Archivos probables | Aprobar |
|---|---|---|---|---|---|---|
| UX-01 | alta / media / baja | `/` · 360 | qué se vio y cómo se midió | qué cambiar, concreto | rutas en `apps/web/src/...` | [ ] |

3. **Lo que está bien** (para no tocarlo).
4. **Pruebas hechas** (lista) y **no hechas** (con motivo).
5. **Preguntas para Luis** (máximo 3).

Reglas del informe: cada hallazgo con evidencia reproducible; cambios pequeños y concretos; sin inventar datos de la empresa; si una propuesta toca contenido público, márcala "requiere visto bueno del dueño".
