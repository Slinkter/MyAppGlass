/**
 * @file serviceCardLabData.ts
 * @description Datos reales de muestra (Ventana, Mampara, Box de Ducha) y catálogo de las
 * 10 variantes modernas para el laboratorio `/design-system/card-servicio`.
 */

export interface LabServiceItem {
  slug: string;
  name: string;
  category: string;
  description: string;
  systems: readonly string[];
  photo: string;
  secondaryPhoto: string;
}

export const LAB_SERVICES: readonly LabServiceItem[] = [
  {
    slug: "ventana",
    name: "Ventana",
    category: "Carpintería de aluminio",
    description: "Ensamblaje e instalación en aluminio 6063-T5 con vidrio crudo, laminado o templado.",
    systems: ["Nova", "Serie 25", "Serie 35", "Serie 62"],
    photo: "/images/opt/services-ventana-gallery-services-products-01-ventanas-nova-a5-c5b559-1600.webp",
    secondaryPhoto: "/images/opt/services-ventana-gallery-services-products-01-ventanas-serie-img-0304-7c6fdf-1600.webp",
  },
  {
    slug: "mampara",
    name: "Mampara",
    category: "Grandes vanos",
    description: "Hojas corredizas y batientes para terrazas, balcones y divisiones interiores.",
    systems: ["Nova", "Serie 25", "Serie 62"],
    photo: "/images/opt/services-mampara-cover-bf1802-800.webp",
    secondaryPhoto: "/images/opt/services-mampara-gallery-services-products-02-mampara-m-serie01-76f07a-800.webp",
  },
  {
    slug: "ducha",
    name: "Box de Ducha",
    category: "Vidrio templado",
    description: "Cerramientos en vidrio templado de 6, 8 y 10 mm con herrajes y sellos limpios.",
    systems: ["Corredizo", "Batiente", "Paño fijo"],
    photo: "/images/opt/services-ducha-cover-162fc3-800.webp",
    secondaryPhoto: "/images/opt/services-ducha-gallery-services-products-03-ducha-ducha01-d950ea-800.webp",
  },
] as const;

export type ServiceCardVariantId =
  | "editorial-marino"
  | "marco-aluminio"
  | "sangre-velo"
  | "split-horizontal"
  | "ficha-arquitectonica"
  | "superficie-hielo"
  | "doble-foto-hover"
  | "panel-superpuesto"
  | "estudio-sin-borde"
  | "catalogo-chips";

export interface ServiceCardVariantMeta {
  id: ServiceCardVariantId;
  number: string;
  name: string;
  tag: string;
  summary: string;
  recommended?: boolean;
}

export const SERVICE_CARD_VARIANTS: readonly ServiceCardVariantMeta[] = [
  {
    id: "editorial-marino",
    number: "01",
    name: "Editorial Marino",
    tag: "Recomendada · Atemporal",
    summary: "Foto 4:3 a sangre arriba y base silenciosa con título Lora, 1 línea de contexto y flecha que se desliza.",
    recommended: true,
  },
  {
    id: "marco-aluminio",
    number: "02",
    name: "Marco de Aluminio",
    tag: "Identidad de producto",
    summary: "Respiro interior de 12 px alrededor de la foto con radios concéntricos: evoca un perfil enmarcando el vidrio.",
  },
  {
    id: "sangre-velo",
    number: "03",
    name: "Fotografía a Sangre",
    tag: "Galería 4:5",
    summary: "La obra ocupa el 100 % del formato vertical con velo inferior legible, título en blanco y acción circular.",
  },
  {
    id: "split-horizontal",
    number: "04",
    name: "Dividida Horizontal",
    tag: "Split 45/55",
    summary: "Foto a la izquierda y ficha compacta a la derecha; ideal para lectura rápida en escritorio.",
  },
  {
    id: "ficha-arquitectonica",
    number: "05",
    name: "Ficha Arquitectónica",
    tag: "Precisión técnica",
    summary: "Línea superior de acento en hover, sistemas en tipografía monoespaciada discreta y divisor fino.",
  },
  {
    id: "superficie-hielo",
    number: "06",
    name: "Superficie Azul Hielo",
    tag: "Paleta v2",
    summary: "Fondo teñido en azul hielo (#DCEBF5 en claro / elevado en Titanio Oscuro) con botón píldora inferior.",
  },
  {
    id: "doble-foto-hover",
    number: "07",
    name: "Doble Foto en Hover",
    tag: "Micro-interacción",
    summary: "En reposo muestra la portada; al pasar el puntero revela suavemente una segunda foto real del servicio.",
  },
  {
    id: "panel-superpuesto",
    number: "08",
    name: "Panel Superpuesto",
    tag: "Profundidad editorial",
    summary: "La caja de título se monta 28 px sobre el borde inferior de la foto con borde limpio y sin sombras pesadas.",
  },
  {
    id: "estudio-sin-borde",
    number: "09",
    name: "Estudio sin Borde",
    tag: "Ultra limpio",
    summary: "Sin contenedor ni caja en reposo: solo la fotografía 4:3, tipografía Lora y una línea coral que nace en hover.",
  },
  {
    id: "catalogo-chips",
    number: "10",
    name: "Catálogo con Sistemas",
    tag: "Orientación rápida",
    summary: "Muestra los sistemas disponibles (Nova, Serie 25, Serie 62) como etiquetas silenciosas antes de entrar.",
  },
] as const;
