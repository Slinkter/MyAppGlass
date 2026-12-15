# ADR 0003: Export estático de Next.js

Estado: vigente · Fecha: 2026-12-15 · Fuentes: AGENTS.md §4

## Contexto

El hosting es Firebase Hosting; no hay servidor Node.

## Decisión

`output: 'export'` con build `--webpack`. Sin route handlers, server actions ni SSR. Rutas dinámicas con `generateStaticParams`; lo publicado después del build se cubre con `/servicios/ver?slug=` y `/proyectos/ver?id=`. Imágenes con loader propio.

## Consecuencias

Todo dato dinámico se lee desde el cliente (Firestore) o lo atienden las functions.
