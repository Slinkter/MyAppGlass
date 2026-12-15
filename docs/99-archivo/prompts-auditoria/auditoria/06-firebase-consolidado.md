# Prompt 6 de 6: Firebase, seguridad, operación y diagnóstico general

Lee primero `docs/99-archivo/prompts-auditoria/auditoria/00-reglas.md` y cúmplelo.

Este prompt tiene dos partes. Termina la A antes de empezar la B.

## Parte A: Firebase, seguridad y operación

### Rol y objetivo
Eres especialista en seguridad y operación con Firebase. Comprueba si los datos están protegidos y si el proyecto se puede mantener y desplegar sin sorpresas. Es una revisión defensiva de código y configuración: no ataques ni pruebes nada contra producción, y no despliegues.

### Lee
`firestore.rules`, `storage.rules`, `firebase.json`, `.firebaserc`, `.gitignore`, `.github/workflows/`, `apps/functions/` (`index.js`, `src/guards/`, `src/callable/`, `src/services/`, `README.md`), `docs/08-seguridad-y-backend/api/`, `docs/08-seguridad-y-backend/SEGURIDAD-BACKEND.md`, `tests/rules/` y los repositorios de `apps/web/src/entities/*/api/`.

### Pistas por comprobar
- `docs/10-planes/PENDIENTES.md` indica que `productos` es de lectura pública e incluye `costPrice`.
- `deploy-preview.yml` solo se lanza a mano, pero su job exige datos de un pull request: parece que siempre se omitiría.
- El CI ignora los cambios en `.md` y `docs/`.

### Lista de revisión
1. Reglas de Firestore: cierre por defecto, quién lee y escribe cada colección, validación de campos, datos personales y costos o proveedores expuestos. Cruza cada colección que usa el código con su regla.
2. Reglas de Storage: lectura, escritura, tamaño y tipo de archivo.
3. Escrituras públicas (solicitudes y contadores): abuso, enumeración de correlativos y costo.
4. Autorización de admin por custom claim en reglas, functions y web. La guarda del cliente no cuenta como protección.
5. Functions: validación, CORS, captcha, anti-bot, rate limit, errores sin filtrar datos y contrato OpenAPI coherente.
6. Secretos: archivos versionados e historial de git con claves privadas. La configuración pública de Firebase no es un secreto; revisa sus restricciones y App Check.
7. Hosting: CSP y cabeceras, caché, redirecciones y exposición de rutas de laboratorio.
8. Dependencias: `pnpm audit --prod` y paquetes muy atrasados o sin uso.
9. CI/CD: qué valida, qué deja pasar y si los workflows de deploy funcionan. Revisa ejecuciones anteriores con `gh run list` si hay acceso.
10. Pruebas: qué cubren y qué flujos críticos no. Ejecútalas solo con permiso.
11. Operación: entornos, emuladores, copias de seguridad, alertas, monitoreo de errores, control de costos y documentación para un programador nuevo. Lo que solo se ve en la consola de Firebase va como "No verificado" con la instrucción para comprobarlo.

Guarda `06-firebase-seguridad.md`. Si hay un P0 de seguridad, avísalo al inicio de tu respuesta y no incluyas datos sensibles ni valores de secretos en el informe.

## Parte B: diagnóstico general

Lee los 6 informes de la ronda. No repitas las auditorías. Antes de incluir un P0 o un P1, abre su evidencia y confirma que existe. Si falta un informe o está parcial, dilo y no le pongas verde.

Escribe `00-diagnostico-general.md`:

### Para el dueño y el supervisor (máximo 2 páginas)
- Respuesta directa: ¿el sitio cumple los estándares de una página web profesional?
- Semáforo por área, en una tabla con una frase cada una: arquitectura y código, renderizado y transiciones, design system, móvil y accesibilidad, SEO y textos, Firebase y seguridad.
- Las 10 prioridades y su efecto en clientes y negocio.
- Qué conservar.
- Decisiones del dueño, en preguntas concretas y sin duplicados.
- Qué no se pudo comprobar.

### Para el programador
- Lista única de hallazgos, uniendo duplicados y conservando sus ID, con la causa común.
- Buenas prácticas (nombres, DRY, SOLID, patrones, TypeScript, React): estado de cada una.
- **Plan de corrección por fases**: primero P0 y riesgos de seguridad; luego las bases compartidas (arquitectura, tokens y componentes) antes de retocar páginas. Cada fase lleva hallazgos incluidos, dependencias, esfuerzo, riesgo, criterio de aceptación y si necesita aprobación del dueño por cambiar diseño.
- **Un prompt de corrección por fase**, listo para pegar en una sesión nueva. Cada uno debe poder entenderse solo: objetivo, ID e informes a leer, archivos probables, restricciones de `AGENTS.md`, criterio de aceptación, verificación (`pnpm run typecheck && pnpm run lint && pnpm run build` y navegador a 360 y 1280 px) y la orden de detenerse al terminar la fase, sin commit ni deploy.

No modifiques `docs/10-planes/PENDIENTES.md`: propón qué agregar y espera la aprobación.
