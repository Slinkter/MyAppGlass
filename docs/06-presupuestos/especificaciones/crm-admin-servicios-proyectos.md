# Spec: CRM admin de servicios y proyectos

> Estado: **borrador para revisar** · Fecha: 2026-12-17
> Fuentes: `AGENTS.md` §3–§4, `docs/10-planes/PENDIENTES.md` (P2, P3, P7, P10, P26, D1, D2), `docs/10-planes/PREGUNTAS-PENDIENTES.md` (B1–B5), `firestore.rules`, `storage.rules`, `apps/web/src/app/admin/servicios/page.tsx`, `apps/web/src/app/admin/proyectos/page.tsx`, `apps/web/src/features/admin/components/{Service,Project}*`, `apps/web/src/entities/{service,project}/`.
> Convención: **RN** = regla de negocio; **AC** = criterio de aceptación verificable. Lo que el dueño no definió queda **[PENDIENTE]** y no se inventa.

## 1. Problema

El catálogo público (servicios y proyectos), sus textos y sus fotos solo se pueden cambiar editando el código y volviendo a desplegar. El dueño pidió administrar servicios y proyectos «como un WordPress»: entrar con una de las 3 cuentas admin, corregir nombre, textos, imagen o álbum, publicar u ocultar y borrar sin tocar código (P7, P10). Un cliente o visitante nunca debe entrar al panel.

## 2. Objetivo y alcance

**Objetivo:** que un administrador mantenga servicios y proyectos publicados en minutos desde `/admin/servicios` y `/admin/proyectos`, con cambios guardados en Firestore sin editar código.

**Dentro:**

- CRUD de `services` y `projects`: alta, edición, publicar/ocultar y borrar con confirmación.
- Subida de portada y galería a Storage, con texto alternativo y sistema asociado.
- Campos propios del servicio (descripciones, características, especificaciones, fichas por sistema, FAQs) y del proyecto (cliente, ubicación, servicio vinculado, año, descripción, galería).
- Botón para dar de alta los 3 servicios nuevos aprobados (espejos, frenos hidráulicos, mantenimiento).
- Acceso restringido al custom claim admin.

**Fuera (no-objetivos):**

- Presupuestos formales y cotizador del cliente: tienen su propio spec.
- Inventario, clientes, reportes, ventas, blog y `sistemas_publicos`: otro alcance.
- Fotografía profesional: las fotos reales las sube un admin (P26, B3).
- Redirecciones de URLs antiguas y limpieza automática de Storage: **[PENDIENTE]**.

## 3. Usuarios y permisos

| Persona | Puede | No puede |
| --- | --- | --- |
| **Administrador** (custom claim `role: 'admin'`; cuentas autorizadas hoy: `luis.j.cueva@gmail.com`, `acueva@gyacompany.com`, `admin@gyacompany.com`) | Entrar a `/admin`, ver borradores, crear, editar, publicar/ocultar, borrar servicios y proyectos, subir y borrar imágenes | — |
| **Cliente con cuenta** (`role: 'cliente'`) | Ver el sitio público; crear una cotización cuando el dueño la abra | Entrar a `/admin` ni escribir servicios/proyectos |
| **Visitante anónimo** | Ver solo contenido publicado | Cualquier escritura o acceso al panel |

## 4. Historias de usuario

| ID | Historia | Prioridad |
| --- | --- | --- |
| HU-01 | Como administrador quiero entrar con mi cuenta y ver el listado de servicios y proyectos para saber qué hay publicado. | P0 |
| HU-02 | Como administrador quiero crear un servicio con título, slug, descripciones, portada, características, especificaciones, fichas, FAQs y galería para publicarlo sin tocar código. | P0 |
| HU-03 | Como administrador quiero editar un servicio existente y guardar sus cambios para corregir textos, fotos o el orden. | P0 |
| HU-04 | Como administrador quiero publicar u ocultar un servicio con un clic para retirarlo del sitio sin borrarlo. | P0 |
| HU-05 | Como administrador quiero eliminar un servicio con confirmación para dar de baja los que ya no ofrezco. | P0 |
| HU-06 | Como administrador quiero agregar o quitar fotos del álbum de un servicio o proyecto (con texto alternativo y sistema asociado) para mantener las imágenes al día. | P0 |
| HU-07 | Como administrador quiero crear un proyecto vinculado a un servicio con cliente, ubicación, año, descripción, portada y galería para mostrar una obra nueva. | P0 |
| HU-08 | Como administrador quiero editar, publicar/ocultar y eliminar proyectos para mantener el portafolio vigente. | P0 |
| HU-09 | Como administrador quiero un botón que cree los servicios aprobados que falten (espejos, frenos hidráulicos, mantenimiento) para no cargarlos a mano. | P1 |
| HU-10 | Como usuario sin claim admin quiero ser rechazado del panel y no poder escribir en la base ni en Storage para que el catálogo no se altere. | P0 |
| HU-11 | Como administrador quiero poder asignar o quitar el rol admin a una cuenta por correo para cambiar de responsable sin tocar el código. | P1 |
| HU-12 | Como visitante quiero ver solo servicios y proyectos publicados, y que lo publicado después del build sea accesible, para no encontrar borradores ni enlaces rotos. | P0 |

## 5. Reglas de negocio (RN)

- **RN-01 · Acceso solo admin.** Entrar a `/admin/*` y escribir en `services`, `projects` y Storage exige sesión con custom claim `role == 'admin'`. `users/{uid}.role` es informativo (D2; `isAdmin()` en `firestore.rules` y `storage.rules`).
- **RN-02 · Administradores autorizados.** Los únicos admin son los 3 correos designados por el dueño (`luis.j.cueva@gmail.com`, `acueva@gyacompany.com`, `admin@gyacompany.com`); cualquier otro `@gyacompany.com` no es admin (D1). El claim se asigna con `setAdminRole` o `scripts/set-admin-claim.mjs` (P2, P3).
- **RN-03 · Lectura pública.** `services` y `projects` se leen sin sesión; en el sitio público solo se muestran los documentos con `published: true`. Los borradores (`published: false`) solo se ven en el panel.
- **RN-04 · Campos obligatorios del servicio.** El formulario exige título, slug, descripción corta, descripción completa e imagen de portada. El slug se propone desde el título y se puede editar a mano (`ServiceFormModal`, `useAutoSlug`).
- **RN-05 · Campos obligatorios del proyecto.** Título, slug, cliente, ubicación, servicio vinculado, descripción y foto de portada (`projectFormValidation.ts`). El servicio vinculado se elige de los servicios existentes.
- **RN-06 · Listas y nulos.** En el servicio, las filas incompletas de especificaciones, fichas por sistema y FAQs no se guardan. En el proyecto, `completedAt` (año/fecha) es texto opcional: vacío no se guarda.
- **RN-07 · Orden.** Los servicios se listan por `order` ascendente (`getServices`).
- **RN-08 · Publicar/ocultar.** Es cambiar `published` sin borrar el documento; la UI avisa el resultado.
- **RN-09 · Eliminar.** Exige confirmación (`ConfirmDeleteDialog`) y borra el documento de Firestore. Hoy **no** borra las imágenes de Storage **[PENDIENTE: definir si se limpian]**.
- **RN-10 · Imágenes.** Se suben a Storage en `services/{id}/…` y `projects/{id}/…`; lectura pública; escritura y borrado solo admin, tipo `image/*` y tamaño < 10 MB (`storage.rules`).
- **RN-11 · Export estático.** Lo publicado después del build se alcanza por `/servicios/ver?slug=` y `/proyectos/ver?id=`; las rutas amigables y `sitemap.xml` se regeneran con un nuevo build (AGENTS.md §4).
- **RN-12 · Tono y datos.** Trato de usted; «antirruido» (doble r) y «vidrio y aluminio» (singular); la empresa no fabrica (compra y ensambla/instala); el cliente no ve proveedores, sus fotos ni planos; zona de atención La Molina, Surco, San Borja, San Isidro y Miraflores; garantía 3 meses; identidad y contacto solo de `companyData` (AGENTS.md §3).
- **RN-13 · Sin inventar datos.** Lo que falte (precio, plazo, espesor, garantía) queda con marcador visible y se pregunta (B1, B5).
- **RN-14 · Servicios nuevos aprobados.** Espejos, frenos hidráulicos y mantenimiento existen en `approvedNewServices.ts`; el botón «Sincronizar servicios aprobados» crea solo los que faltan, sin duplicar. Sus fotos reales están pendientes (B3).
- **RN-15 · Cliente sin panel.** Un cliente o visitante no accede a `/admin/*` ni a los datos privados; su única acción pública será cotizar cuando el dueño la abra (ver `cotizador-cliente.md`).

## 6. Criterios de aceptación (AC)

- **AC-01 (HU-01, RN-01).** Dado un admin con claim `role=admin`, cuando abre `/admin/servicios` o `/admin/proyectos`, entonces ve el listado y el botón de crear. Sin sesión es redirigido al login; con sesión sin claim ve acceso denegado.
- **AC-02 (HU-10, RN-01).** Dado un usuario con `role=cliente` (o anónimo), cuando intenta crear, editar o borrar en `services`/`projects` o subir a Storage, entonces Firestore/Storage responde `permission-denied` y el dato no cambia.
- **AC-03 (HU-11, RN-02).** Dado un admin, cuando ejecuta `setAdminRole` con un correo y `admin: true`, entonces la cuenta recibe el claim `role=admin`; con `false` lo pierde; un correo inválido devuelve error.
- **AC-04 (HU-02, RN-04).** Dado el modal de nuevo servicio, cuando se envía sin título, slug, descripción corta, descripción completa o portada, entonces se muestra el mensaje de error y no se guarda nada.
- **AC-05 (HU-02, RN-04).** Dados los campos obligatorios completos, cuando se guarda, entonces se crea el documento en `services` con fecha de creación y actualización, aparece en la lista y solo se publica si `published: true`.
- **AC-06 (HU-03).** Dado un servicio existente, cuando se edita un campo y se guarda, entonces el documento se actualiza y la lista muestra el cambio; si se cancela, no hay cambios.
- **AC-07 (HU-04, RN-08).** Dado un servicio publicado, cuando se pulsa ocultar, entonces `published` pasa a `false` y deja de mostrarse en el sitio público sin borrarse; al publicar vuelve a mostrarse.
- **AC-08 (HU-05, RN-09).** Dado un servicio, cuando se pulsa eliminar, entonces se pide confirmación con su nombre; si se cancela no ocurre nada; si se confirma se borra el documento y desaparece de la lista y del sitio.
- **AC-09 (HU-06, RN-10).** Dado un archivo de imagen válido menor a 10 MB, cuando el admin lo sube, entonces se guarda en Storage y aparece en la portada o galería; un archivo que no es imagen o supera 10 MB es rechazado.
- **AC-10 (HU-07, RN-05).** Dado el formulario de nuevo proyecto, cuando falta título, slug, cliente, ubicación, servicio vinculado, descripción o portada, entonces se indica el error y no se guarda; con todo completo se crea y se lista.
- **AC-11 (HU-08).** Dado un proyecto existente, cuando se edita, publica/oculta o elimina, entonces se comporta igual que los servicios (AC-06 a AC-08) y lo publicado aparece en `/proyectos`.
- **AC-12 (HU-12, RN-03, RN-11).** Dado un servicio o proyecto con `published: false`, cuando un visitante anónimo recorre `/servicios` o `/proyectos` y la URL directa, entonces no lo ve ni aparece en el listado; con `published: true` sí aparece, y si se publicó después del build se abre por `/servicios/ver?slug=` o `/proyectos/ver?id=`.
- **AC-13 (HU-09, RN-14).** Dados los servicios aprobados faltantes, cuando el admin pulsa sincronizar, entonces se crean solo los que faltan y se informa cuántos se crearon; una segunda pulsación no duplica.
- **AC-14 (RN-12).** Dado un texto nuevo que se guarda y publica, entonces no contiene «fabricación», usa «antirruido» y «vidrio y aluminio», y no nombra proveedores.
- **AC-15 (RN-06).** Dadas filas vacías en especificaciones, fichas o FAQs, o `completedAt` vacío, cuando se guarda, entonces no se guardan filas vacías.

## 7. Requisitos por prioridad

| Prioridad | Requisito | AC |
| --- | --- | --- |
| P0 | CRUD de servicios y proyectos desde el panel | AC-04 a AC-11 |
| P0 | Publicar u ocultar sin borrar | AC-07, AC-12 |
| P0 | Permisos: solo claim admin escribe y entra | AC-01, AC-02 |
| P0 | Imágenes en Storage con límites de tipo y tamaño | AC-09 |
| P1 | Sincronizar servicios aprobados | AC-13 |
| P1 | Asignar/quitar admin por correo (`setAdminRole`) | AC-03 |
| P2 | Limpiar imágenes de Storage al eliminar | [PENDIENTE] |
| P2 | Redirección de slug anterior al cambiarlo | [PENDIENTE] |
| P2 | Rebuild automático al publicar | [PENDIENTE] |

## 8. Métricas de éxito

- Tiempo para editar un servicio o proyecto sin ayuda técnica: menos de 3 minutos (hoy exige cambiar código y desplegar).
- 0 escrituras exitosas en `services`/`projects`/Storage desde cuentas sin claim admin.
- 100 % de los 3 servicios aprobados dados de alta desde el panel cuando el dueño lo pida.
- 0 enlaces rotos al contenido publicado después del build (rutas `/servicios/ver` y `/proyectos/ver`).

## 9. Preguntas abiertas

- ¿Al eliminar un servicio o proyecto se borran también sus imágenes de Storage? Hoy solo se borra el documento y las imágenes quedan huérfanas. **[PENDIENTE]**
- ¿Se debe redirigir la URL anterior cuando cambia el slug de algo publicado? (Relacionado con P8.) **[PENDIENTE]**
- ¿El `slug` debe ser único? Hoy no se valida unicidad. **[PENDIENTE]**
- ¿Basta el campo `order` o se quiere reordenar arrastrando? **[PENDIENTE]**
- Fotos reales de espejos, frenos hidráulicos y mantenimiento (B3): ¿las sube el dueño o cualquier admin?
- ¿Se deben responder B1 y B5 antes de publicar los 3 servicios nuevos?

## 10. Dependencias y estado actual

- **Ya implementado:** páginas `/admin/servicios` y `/admin/proyectos`, tablas, modales, confirmación de borrado, reglas de Firestore/Storage y botón de sincronización.
- **Depende de:** claim admin asignado en producción; build para sitemap y rutas amigables.
- **Riesgos:** borrado deja archivos huérfanos en Storage; cambiar un slug rompe enlaces; el emulador no está probado en este equipo (falta Java).
