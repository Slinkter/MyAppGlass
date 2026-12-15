# ADR 0004: Firebase serverless

Estado: vigente · Fecha: 2026-12-15 · Fuentes: AGENTS.md §5, docs/08-seguridad-y-backend/

## Contexto

La empresa es pequeña (4 personas) y necesita costo y operación mínimos.

## Decisión

Firestore, Auth, Storage y Hosting para la web; Firebase Functions v2 (Node 22) para reclamos, contacto, estado y los callables del panel. Admin = custom claim `role: 'admin'`.

## Consecuencias

Las reglas y los despliegues no se tocan sin pedido. Las functions mandan en el contrato OpenAPI; la web se adapta.
