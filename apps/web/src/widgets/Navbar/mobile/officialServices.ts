export interface ServiceItemDef {
  slug: string;
  name: string;
  category: string;
}

/**
 * Lista canónica de los 13 servicios oficiales vigentes en /servicios/[serviceSlug].
 * Fuente de verdad: serviceMappers.ts (SERVICE_SEO_FALLBACKS).
 */
export const OFFICIAL_SERVICE_SLUGS: readonly ServiceItemDef[] = [
  { slug: "ventana", name: "Ventana", category: "Sistema Nova · Series 20, 25, 62 y proyectantes" },
  { slug: "mampara", name: "Mampara", category: "Corredizas y batientes" },
  { slug: "ducha", name: "Box de Ducha", category: "Vidrio templado 6, 8 y 10 mm" },
  { slug: "parapeto", name: "Parapeto", category: "Antepechos y muro cortina" },
  { slug: "baranda", name: "Baranda", category: "Vidrio templado y accesorios" },
  { slug: "balcones", name: "Balcón", category: "Cerramiento y baranda" },
  { slug: "techo", name: "Techo", category: "Aluminio y policarbonato" },
  { slug: "pvidrio", name: "Puerta de Vidrio", category: "Templado 8 y 10 mm" },
  { slug: "pserie", name: "Puerta en Serie", category: "Series 35 y 36" },
  { slug: "celosias", name: "Celosía", category: "Lamas fijas y móviles" },
  { slug: "espejos", name: "Espejo", category: "Flotante y marco aluminio" },
  { slug: "frenos-hidraulicos", name: "Freno Hidráulico", category: "Freno de piso y bisagra aérea" },
  { slug: "mantenimiento", name: "Mantenimiento", category: "Garruchas, felpas y calibración" },
] as const;
