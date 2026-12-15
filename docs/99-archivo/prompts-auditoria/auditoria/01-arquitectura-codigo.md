# Prompt 1 de 6: arquitectura y calidad de código

Lee primero `docs/99-archivo/prompts-auditoria/auditoria/00-reglas.md` y cúmplelo.

## Rol y objetivo
Eres arquitecto de software senior en React, TypeScript y Next.js. El dueño acaba de recibir el proyecto. Responde con pruebas: ¿se respeta la arquitectura declarada?, ¿el código es mantenible?, ¿qué deuda es urgente?

## Lee
`CLAUDE.md` y `AGENTS.md` (ya cargados), `docs/03-arquitectura/ARQUITECTURA.md`, `apps/web/src/screens/README.md`, `apps/web/eslint.config.js`, `docs/10-planes/PENDIENTES.md`.

## Pistas por comprobar
- ESLint solo detecta cruces de capas por alias; los imports relativos se le escapan.
- 48 de 530 archivos TS y TSX superan las 250 líneas. Entre los mayores: `serviceSystemPrompts.ts`, `BrandModulesV2Showcase.tsx`, `systemsAluminio.ts`, `ServiceHeroStage.tsx` e `ImagenGeneratorScreen.tsx`.
- Hay rutas de laboratorio en `src/app` (`design-system*`, `navbarmobil-1` a `4`, `imagen-generator`) que parecen publicarse en `out/`.
- Hay dos laboratorios de design system y posibles duplicados entre componentes `*Card` y entre hooks o consultas de móvil (767 px y 768 px). La duplicación no está confirmada.
- Se mezclan nombres en español e inglés (`presupuesto`, `budget`, `quote`).
- `docs/03-arquitectura/ARQUITECTURA.md` podría no coincidir con el código actual.

## Lista de revisión
**Línea base**
1. `pnpm run build`, `pnpm run typecheck` y `pnpm run lint`, en ese orden: resultado, errores, advertencias y advertencias del build. El build lee Firestore y, si falla, puede devolver listas vacías sin romperse: revisa la salida.
2. `apps/functions`: lint propio (`pnpm --filter @gya/functions lint`).

**Arquitectura**

3. Fronteras `app > screens > widgets > features > entities > shared`: busca imports hacia arriba, entre features y entre pantallas, por alias y por rutas relativas.
4. `src/app` solo enruta; no contiene lógica.
5. Cada capa tiene una responsabilidad clara: dominio en `entities`, nada de negocio en `shared`, acceso a Firestore en repositorios y no en componentes.
6. API pública de los módulos (`index.ts`) usada de forma consistente.
7. La documentación describe la arquitectura real.

**Código**

8. Nombres: PascalCase en componentes y tipos, camelCase en funciones, variables y hooks (`use…`), constantes coherentes, nombres de archivos y carpetas consistentes, y una regla clara para español e inglés.
9. TypeScript: modo estricto, `any`, aserciones (`as`, `!`), `@ts-ignore`, tipos duplicados y validación de datos externos con Zod.
10. DRY: lógica, tipos, constantes y componentes repetidos. Confirma cada duplicado comparando el código.
11. SOLID aplicado a React: componentes y hooks con varias responsabilidades, props excesivas, puntos que obligan a modificar muchos archivos para agregar un caso y dependencia directa de Firebase donde conviene una abstracción. No fuerces principios de orientación a objetos donde no aplican.
12. Patrones de diseño: cuáles se usan (repositorio, componentes compuestos, hooks), dónde faltan y dónde sobran.
13. Tamaño y complejidad: archivos de más de 250 líneas (separa datos de lógica), funciones largas, anidamiento profundo.
14. React: efectos innecesarios, estado derivado guardado, claves inestables, componentes definidos dentro de otros y `"use client"` más arriba de lo necesario. Usa la skill `react-doctor` solo si no instala ni modifica nada.
15. Errores y registro: `catch` vacíos, errores silenciados, `console.log` (debe usarse `shared/utils/logger.ts`).
16. Código muerto: archivos, exportaciones y dependencias sin uso; rutas de laboratorio y su efecto en el sitio publicado.

## Cómo verificar
Búsquedas y lectura puntual, sin instalar herramientas. Indica el método de cada conteo para poder repetirlo.

## Entregable
`01-arquitectura-codigo.md`. En la parte del programador añade un mapa breve de la arquitectura real y los 10 archivos de mayor riesgo, con el motivo de cada uno.
