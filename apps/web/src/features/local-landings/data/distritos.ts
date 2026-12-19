/**
 * @file distritos.ts
 * @description Distritos con landing hiperlocal de vidriería y aluminio (plan SEO 5.3 / F8.1-F8.3).
 * Los datos de contacto NO se duplican aquí: se leen de `companyData`.
 */

export interface LocalLandingDistrito {
  slug: string;
  nombre: string;
  intro: string;
  servicios: string[];
}

export const LOCAL_LANDING_DISTRITOS: LocalLandingDistrito[] = [
  {
    slug: "la-molina",
    nombre: "La Molina",
    intro:
      "Ensamblamos e instalamos vidriería y carpintería de aluminio para viviendas y locales de La Molina, desde nuestro taller en Av. Los Fresnos.",
    servicios: [
      "Ventanas corredizas y proyectantes",
      "Mamparas de baño y de ducha",
      "Puertas, barandas y cerramientos de vidrio",
      "Vidrio laminado y templado",
    ],
  },
];

export const getLocalLandingDistrito = (slug: string): LocalLandingDistrito | undefined =>
  LOCAL_LANDING_DISTRITOS.find((d) => d.slug === slug);
