# Inventario inicial (temporal)

Estado: borrador temporal. Fecha: 2026-12-15. Fuente: repo en rama refactor/ai-first-docs-design-system.

## Línea base
- typegen (apps/web) hace falta antes de typecheck en un clon limpio: sin él, 'field' no figura en las variantes de Chakra y tsc falla en DesignSystem/FormStatesSection y MobileUxSection.
- Con typegen: typecheck OK, lint OK, build OK.

## Raíz
```
total 532
drwxr-xr-x 1 luisj 197609      0 2026-12-15 ./
drwxr-xr-x 1 luisj 197609      0 2026-10-16 ../
drwxr-xr-x 1 luisj 197609      0 2026-11-07 .agents/
drwxr-xr-x 1 luisj 197609      0 2026-11-09 .claude/
drwxr-xr-x 1 luisj 197609      0 2026-11-09 .firebase/
-rw-r--r-- 1 luisj 197609     60 2026-08-21 .firebaserc
drwxr-xr-x 1 luisj 197609      0 2026-11-07 .gemini/
drwxr-xr-x 1 luisj 197609      0 2026-12-15 .git/
drwxr-xr-x 1 luisj 197609      0 2026-08-21 .github/
-rw-r--r-- 1 luisj 197609   3060 2026-12-15 .gitignore
drwxr-xr-x 1 luisj 197609      0 2026-11-09 .impeccable/
-rw-r--r-- 1 luisj 197609    454 2026-11-07 .mcp.json
drwxr-xr-x 1 luisj 197609      0 2026-11-12 .opencode/
drwxr-xr-x 1 luisj 197609      0 2026-11-07 .vscode/
-rw-r--r-- 1 luisj 197609  13291 2026-12-15 AGENTS.md
-rw-r--r-- 1 luisj 197609   1073 2026-11-12 CHANGELOG.md
-rw-r--r-- 1 luisj 197609   5917 2026-12-15 CLAUDE.md
-rw-r--r-- 1 luisj 197609   4714 2026-11-12 README.md
drwxr-xr-x 1 luisj 197609      0 2026-11-07 apps/
drwxr-xr-x 1 luisj 197609      0 2026-12-15 docs/
-rw-r--r-- 1 luisj 197609   4216 2026-11-07 firebase.json
-rw-r--r-- 1 luisj 197609  13762 2026-12-15 firestore.rules
drwxr-xr-x 1 luisj 197609      0 2026-11-07 gcp/
-rw-r--r-- 1 luisj 197609   1226 2026-12-15 package.json
drwxr-xr-x 1 luisj 197609      0 2026-11-07 packages/
-rw-r--r-- 1 luisj 197609 427621 2026-12-15 pnpm-lock.yaml
-rw-r--r-- 1 luisj 197609    316 2026-11-09 pnpm-workspace.yaml
drwxr-xr-x 1 luisj 197609      0 2026-12-15 scripts/
-rw-r--r-- 1 luisj 197609   2485 2026-12-15 storage.rules
drwxr-xr-x 1 luisj 197609      0 2026-11-07 tests/
-rw-r--r-- 1 luisj 197609    258 2026-11-07 tsconfig.base.json
```

## docs/ (tamaño en bytes, fecha, ruta)
```
7962	2026-11-12	docs/01_ARCHITECTURE.md
3627	2026-11-12	docs/02_AI_HANDOFF.md
10367	2026-11-12	docs/03_ENTITIES.md
73279	2026-12-15	docs/05_CHANGELOG.md
5084	2026-11-12	docs/06_DOCS_DEVELOPMENT.md
9080	2026-11-12	docs/07_BACKEND_IMPLEMENTATION.md
9763	2026-11-07	docs/08_DOCS_SECURITY_BACKEND.md
3467	2026-11-12	docs/10_SEO_JERARQUIA.md
10568	2026-11-12	docs/11_MANUAL_SEO_LOCAL.md
4270	2026-11-12	docs/14_PLAN_ESTRATEGICO_SEO_Y_METRICAS.md
4796	2026-11-12	docs/ESTADO-GENERAL.md
28258	2026-12-15	docs/PENDIENTES.md
4764	2026-11-12	docs/README.md
1493	2026-12-15	docs/SIMULACION_BACKEND.md
5977	2026-11-12	docs/SKILLS.md
1706	2026-11-09	docs/_material/diplomado/GOL.md
74349	2026-11-09	docs/_material/diplomado/Material sesión 01-20261030/01. Descubre/Sesion01_AI_Frontend_Engineering_v1.md
2365226	2026-11-09	docs/_material/diplomado/Material sesión 01-20261030/01. Descubre/Sesion01_AI_Frontend_Engineering_v1.pdf
35407	2026-11-09	docs/_material/diplomado/Material sesión 01-20261030/02. Explora/Sesion01_codigo_talleres.zip
1172	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/README.md
5027	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-1-wireframes-figma-ai/README.md
2386	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-1-wireframes-figma-ai/final/01-brief-pantallas.md
4029	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-1-wireframes-figma-ai/final/02-prompts.md
2781	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-1-wireframes-figma-ai/final/03-revision-hitl.md
17390	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-1-wireframes-figma-ai/final/wireframe-referencia.html
5682	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/README.md
2067	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/CLAUDE.md
8151	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/catalogo.html
4063	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/componentes.html
1543	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/docs/bitacora-hitl.md
1937	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/docs/historias-de-usuario.md
138805	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/docs/wireframes/01-catalogo.png
114160	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/docs/wireframes/02-horario.png
7162	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/reserva.html
6606	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/styles/components.css
5531	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/final/turnoya/styles/tokens.css
3848	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/guia-instalacion-windows.md
4466	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/prompts.md
3221	2026-11-09	docs/_material/diplomado/Material sesión 02-20261103/02. Explora/Sesion02_codigo_talleres/Sesion02_codigo_talleres/sesion02/taller-2-claude-code/verificar-entorno.ps1
9567	2026-11-09	docs/_material/diplomado/README.md
5236364	2026-11-09	docs/_material/diplomado/brochure dip ISIA.pdf
8774	2026-11-09	docs/_material/diplomado/brochure-isia.md
9979	2026-11-09	docs/_material/diplomado/brochure_dip_ISIA.md
8749	2026-11-09	docs/_material/diplomado/taller-1-wireframes-cotizador-ventana/01-brief-pantallas.md
9174	2026-11-09	docs/_material/diplomado/taller-1-wireframes-cotizador-ventana/02-prompts.md
3298	2026-11-09	docs/_material/diplomado/taller-1-wireframes-cotizador-ventana/03-revision-hitl.md
6149	2026-11-09	docs/_material/diplomado/taller-1-wireframes-cotizador-ventana/04-reglas-de-precio.md
6413	2026-12-15	docs/api/README.md
16899	2026-11-07	docs/api/openapi.json
9874	2026-12-15	docs/auditorias/2026-11-30/01-arquitectura-codigo.md
9366	2026-12-15	docs/auditorias/2026-11-30/02-renderizado-transiciones.md
7941	2026-12-15	docs/auditorias/2026-11-30/03-design-system.md
8012	2026-12-15	docs/auditorias/2026-11-30/04-movil-ux-accesibilidad.md
140816	2026-12-15	docs/auditorias/2026-11-30/capturas/ds-servicio-oscuro.png
77169	2026-12-15	docs/auditorias/2026-11-30/capturas/rend-.png
33386	2026-12-15	docs/auditorias/2026-11-30/capturas/rend-menu-servicios.png
29504	2026-12-15	docs/auditorias/2026-11-30/capturas/rend-menu.png
136716	2026-12-15	docs/auditorias/2026-11-30/capturas/rend-presupuesto.png
782760	2026-12-15	docs/auditorias/2026-11-30/capturas/rend-proyectos_14.png
188525	2026-12-15	docs/auditorias/2026-11-30/capturas/ux-contacto-360.png
226148	2026-12-15	docs/auditorias/2026-11-30/capturas/ux-cotizador-linea.png
156550	2026-12-15	docs/auditorias/2026-11-30/capturas/ux-inicio-servicios-600ms.png
229786	2026-12-15	docs/auditorias/2026-11-30/capturas/ux-inicio-servicios-6s.png
48427	2026-12-15	docs/auditorias/2026-11-30/design-system.json
4032	2026-12-15	docs/auditorias/2026-11-30/landing.json
12885	2026-12-15	docs/auditorias/2026-11-30/mediciones-rendimiento.json
15920	2026-12-15	docs/auditorias/INFORME-UI-UX-MD3.md
16292	2026-11-09	docs/auditorias/INVENTARIO-COMPONENTES.md
2708	2026-11-12	docs/auditorias/PROMPTS-AGENTES.md
5773	2026-11-12	docs/auditorias/REPORTE-CLAUDE-OPUS.md
41492	2026-11-09	docs/auditorias/audit-design-system-baseline.json
33958	2026-11-09	docs/auditorias/audit-design-system-ola-a.json
30432	2026-11-09	docs/auditorias/audit-design-system-studio.json
34227	2026-11-09	docs/auditorias/audit-design-system-verif-puerta2.json
31210	2026-11-09	docs/auditorias/audit-design-system-verif-vidrio.json
4761	2026-11-09	docs/auditorias/audit-landing-baseline.json
5183	2026-11-09	docs/auditorias/audit-landing-v2.json
4025	2026-11-12	docs/auditorias/audit-landing.json
3486	2026-11-09	docs/auditorias/audit-performance-prompt05.json
8869	2026-12-15	docs/claude/PREGUNTAS-PENDIENTES.md
5356	2026-12-15	docs/claude/prompts/auditoria/00-reglas.md
3998	2026-12-15	docs/claude/prompts/auditoria/01-arquitectura-codigo.md
4647	2026-12-15	docs/claude/prompts/auditoria/02-renderizado-transiciones.md
4012	2026-12-15	docs/claude/prompts/auditoria/03-design-system.md
3764	2026-12-15	docs/claude/prompts/auditoria/04-movil-ux-accesibilidad.md
4438	2026-12-15	docs/claude/prompts/auditoria/05-seo-copywriting.md
4615	2026-12-15	docs/claude/prompts/auditoria/06-firebase-consolidado.md
6687	2026-12-15	docs/claude/specs/catalogo-13-servicios/00-INDICE.md
5790	2026-12-15	docs/claude/specs/catalogo-13-servicios/01-FASE-0-preparacion.md
9918	2026-12-15	docs/claude/specs/catalogo-13-servicios/02-FASE-1-fichas-tecnicas.md
5726	2026-12-15	docs/claude/specs/catalogo-13-servicios/03-FASE-2-firestore-servicios.md
8414	2026-12-15	docs/claude/specs/catalogo-13-servicios/04-FASE-3-frontend-servicios.md
6513	2026-12-15	docs/claude/specs/catalogo-13-servicios/05-FASE-4-blog-firestore.md
3249	2026-12-15	docs/claude/specs/catalogo-13-servicios/06-FASE-5-qa-publicacion.md
9265	2026-11-12	docs/claude/specs/cotizador-presupuesto/plan.md
35894	2026-11-12	docs/claude/specs/cotizador-presupuesto/spec.md
10271	2026-11-12	docs/claude/specs/cotizador-presupuesto/tasks.md
8499	2026-12-15	docs/claude/specs/dashboard-proveedores/entrevista.md
7300	2026-12-15	docs/claude/specs/dashboard-proveedores/flujos.md
22053	2026-12-15	docs/claude/specs/dashboard-proveedores/pantallas.md
14822	2026-12-15	docs/claude/specs/dashboard-proveedores/plan.md
38033	2026-12-15	docs/claude/specs/dashboard-proveedores/sistemas-aluminio.md
9026	2026-12-15	docs/claude/specs/dashboard-proveedores/sistemas-otros.md
14236	2026-12-15	docs/claude/specs/dashboard-proveedores/sistemas-templado-acero.md
11260	2026-12-15	docs/claude/specs/dashboard-proveedores/spec.md
11262	2026-12-15	docs/claude/specs/dashboard-proveedores/tasks.md
10471	2026-11-12	docs/claude/tareas.md
39533	2026-12-15	docs/contenido/blog/articulos-nuevos.json
8908	2026-12-15	docs/contenido/servicios/RENDERS-PENDIENTES.md
7925	2026-12-15	docs/contenido/servicios/REVISION.md
3771	2026-12-15	docs/contenido/servicios/balcones.json
5544	2026-12-15	docs/contenido/servicios/baranda.json
3409	2026-12-15	docs/contenido/servicios/celosias.json
5967	2026-12-15	docs/contenido/servicios/ducha.json
3289	2026-12-15	docs/contenido/servicios/espejos.json
6210	2026-12-15	docs/contenido/servicios/frenos-hidraulicos.json
9458	2026-12-15	docs/contenido/servicios/mampara.json
3490	2026-12-15	docs/contenido/servicios/mantenimiento.json
5379	2026-12-15	docs/contenido/servicios/parapeto.json
5228	2026-12-15	docs/contenido/servicios/pserie.json
4945	2026-12-15	docs/contenido/servicios/pvidrio.json
3533	2026-12-15	docs/contenido/servicios/techo.json
18832	2026-12-15	docs/contenido/servicios/ventana.json
10558	2026-11-12	docs/gemini/INFORME-AUDITORIA-Y-REMEDIACION-UI-UX.md
16584	2026-11-12	docs/gemini/INFORME_TECNICO_VALIDACION_Y_MEJORAS_COTIZADOR.md
8274	2026-11-12	docs/gemini/PLAN-TRABAJO-CRM-Y-DISENO.md
14671	2026-12-15	docs/gemini/data/proveedores/catalogo-proveedores-servicios.ts
214523	2026-12-15	docs/gemini/data/proveedores/productos-proveedores.json
14247	2026-11-12	docs/gemini/prompt-gemini-ux-6-bloques.md
867	2026-11-12	docs/gya/README.md
11647	2026-11-12	docs/gya/catalogo/CATALOGO.md
6790	2026-11-09	docs/gya/catalogo/proveedores.md
2827	2026-11-12	docs/gya/catalogo/rol-vendedor.md
6395	2026-11-09	docs/gya/catalogo/servicios/ducha.md
7220	2026-11-09	docs/gya/catalogo/servicios/frenos.md
10675	2026-11-09	docs/gya/catalogo/servicios/mampara.md
9428	2026-11-09	docs/gya/catalogo/servicios/pvidrio.md
2062	2026-11-12	docs/gya/conceptos-presupuesto.md
2740	2026-11-12	docs/gya/data/company.json
5453	2026-11-09	docs/gya/data/presupuestos-reales.json
15175	2026-11-09	docs/gya/fotos-referencia/bbva.png
79102	2026-11-09	docs/gya/fotos-referencia/techo-policarbonato-blanco.png
797029	2026-11-09	docs/gya/fotos-referencia/techo-policarbonato-madera.png
619336	2026-11-09	docs/gya/fotos-referencia/techo-terraza.png
135009	2026-11-09	docs/gya/fotos-referencia/ventana-corrediza-negra.png
301003	2026-11-09	docs/gya/fotos-referencia/ventana-pvc-abatible.png
235572	2026-11-09	docs/gya/fotos-referencia/ventana-serie25-dormitorio.png
484781	2026-11-09	docs/gya/fotos-referencia/ventana-serie25-piso-techo.png
387162	2026-11-09	docs/gya/fotos-referencia/ventanas-departamento.png
10642	2026-12-15	docs/gya/presupuestos/GUIA-REDACCION.md
63660	2026-12-15	docs/gya/presupuestos/REPORTE-CORPUS.md
40391	2026-11-12	docs/imagereferencia/1.jpg
63371	2026-11-12	docs/imagereferencia/2.jpg
44299	2026-11-12	docs/imagereferencia/3.jpg
65722	2026-11-12	docs/imagereferencia/4-navbar.jpg
77371	2026-11-12	docs/imagereferencia/5.jpg
35080	2026-11-12	docs/imagereferencia/6-card.jpg
112192	2026-11-12	docs/imagereferencia/8-proyectos.jpg
18959	2026-12-15	docs/manual de marca v2.md
55050	2026-11-12	docs/marca/BRAND-KIT.html
5810	2026-11-12	docs/marca/ENTREGABLES-MARCA.md
55310	2026-11-12	docs/marca/MANUAL-DE-MARCA.html
19303	2026-11-12	docs/marca/MANUAL-DE-MARCA.md
3533	2026-11-12	docs/marca/PROMPT-BRANDING.md
12402	2026-11-12	docs/marca/PROMPT-CONSULTOR-MARCA.md
15777	2026-11-12	docs/marca/PROPUESTA-MEJORAS.md
53803	2026-11-12	docs/marca/UI-KIT.html
4361	2026-12-15	docs/negocio/reglas-de-contenido.md
15164	2026-11-12	docs/opencode/PLAN-FSD-Y-AGENTES.md
21363	2026-12-15	docs/plan-crm-presupuestos.md
53581	2026-11-12	docs/presupuestos_generados/carolina/01_home_la_molina.png
254848	2026-11-12	docs/presupuestos_generados/carolina/02_footer_enlace_presupuesto.png
71015	2026-11-12	docs/presupuestos_generados/carolina/03_cotizador_inicio.png
72756	2026-11-12	docs/presupuestos_generados/carolina/04_datos_y_configuracion_ventana.png
52953	2026-11-12	docs/presupuestos_generados/carolina/05_carrito_con_render2d_y_totales.png
116071	2026-11-12	docs/presupuestos_generados/carolina/06_presupuesto_formal_carolina_rivas.png
187239	2026-11-12	docs/presupuestos_generados/carolina/presupuesto_formal_a4_carolina_rivas.pdf
99234	2026-11-12	docs/presupuestos_generados/carolina/presupuesto_formal_a4_carolina_rivas.png
72569	2026-11-12	docs/presupuestos_generados/footer_con_presupuesto.png
5725	2026-11-12	docs/presupuestos_generados/header_sin_presupuesto.png
95797	2026-11-12	docs/presupuestos_generados/hoja_presupuesto_4_hojas_carlos_mendoza.png
94223	2026-11-12	docs/presupuestos_generados/hoja_presupuesto_formal_a4.png
247770	2026-11-12	docs/presupuestos_generados/pagina_presupuesto_completa.png
177976	2026-11-12	docs/presupuestos_generados/presupuesto_formal_4_hojas_carlos_mendoza.pdf
173140	2026-11-12	docs/presupuestos_generados/presupuesto_formal_a4_carlos_mendoza.pdf
106337	2026-11-12	docs/presupuestos_generados/presupuesto_pantalla_cotizador.png
265506	2026-11-12	docs/presupuestos_generados/presupuesto_simulacion_nova.pdf
72091	2026-11-12	docs/proveedores/GUIA_PREGUNTAS_RESPUESTAS_VIDRIO_ALUMINIO.md
1202812	2026-11-12	docs/proveedores/corporacion_corrales_base_conocimiento.md
39499	2026-11-12	docs/proveedores/eduhg_base_conocimiento.md
4395	2026-11-12	docs/proveedores/favitem_base_conocimiento.md
574194	2026-11-12	docs/proveedores/hpd_glass_base_conocimiento.md
35354	2026-12-15	docs/proveedores/matriz-hechos.md
8672	2026-11-07	docs/skills-lock.json
```
