/**
 * @file projectCardLabData.ts
 * @description Obras reales entregadas de muestra y catálogo de las 10 variantes modernas para
 * el laboratorio `/design-system/card-proyecto`.
 */

export interface LabProjectItem {
  id: string;
  residencial: string;
  client: string;
  address: string;
  year: string;
  scope: string;
  photo: string;
  secondaryPhoto: string;
}

export const LAB_PROJECTS: readonly LabProjectItem[] = [
  {
    id: "14",
    residencial: "Residencial Palmer",
    client: "Grupo DYM Constructora S.A.C.",
    address: "Breña, Lima",
    year: "2025",
    scope: "Ventanas, mamparas y barandas",
    photo: "/images/opt/projects-14-cover-616455-800.webp",
    secondaryPhoto: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer01-a0bec4-800.webp",
  },
  {
    id: "12",
    residencial: "Edificio Multifamiliar Los Álamos",
    client: "Obra entregada",
    address: "Lima",
    year: "2024",
    scope: "Carpintería integral en aluminio",
    photo: "/images/opt/projects-12-cover-886ad8-800.webp",
    secondaryPhoto: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer05-c79422-800.webp",
  },
  {
    id: "11",
    residencial: "Torre Residencial Mirador",
    client: "Obra entregada",
    address: "Lima",
    year: "2024",
    scope: "Fachada de ventanas y balcones",
    photo: "/images/opt/projects-11-cover-5e83c0-800.webp",
    secondaryPhoto: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer09-4f8360-800.webp",
  },
] as const;

export type ProjectCardVariantId =
  | "sangre-editorial"
  | "monografia-estudio"
  | "dossier-split"
  | "marco-obra"
  | "placa-flotante"
  | "ficha-coral"
  | "doble-vista-hover"
  | "superficie-hielo"
  | "galeria-sin-borde"
  | "cartel-marino";

export interface ProjectCardVariantMeta {
  id: ProjectCardVariantId;
  number: string;
  name: string;
  tag: string;
  summary: string;
  recommended?: boolean;
}

export const PROJECT_CARD_VARIANTS: readonly ProjectCardVariantMeta[] = [
  {
    id: "sangre-editorial",
    number: "01",
    name: "Fotografía a Sangre 4:5",
    tag: "Recomendada · Coherente con Servicios",
    summary: "Hermana directa del ServiceCard: foto vertical 4:5 a sangre, año arriba, velo inferior legible, título Lora y acción circular.",
    recommended: true,
  },
  {
    id: "monografia-estudio",
    number: "02",
    name: "Monografía de Estudio",
    tag: "Arquitectura · 4:3",
    summary: "Cabecera sobria con año en monoespaciada y ubicación, fotografía limpia en el centro y título Lora al pie.",
  },
  {
    id: "dossier-split",
    number: "03",
    name: "Dossier Split 50/50",
    tag: "Editorial horizontal",
    summary: "Fachada a la izquierda y ficha estructurada a la derecha con alcance, cliente y botón píldora.",
  },
  {
    id: "marco-obra",
    number: "04",
    name: "Marco de Obra",
    tag: "Radios concéntricos",
    summary: "Respiro perimetral de 12 px que enmarca el edificio, datos limpios debajo y CTA completo en píldora.",
  },
  {
    id: "placa-flotante",
    number: "05",
    name: "Placa Flotante",
    tag: "Profundidad editorial",
    summary: "Tarjeta de datos superpuesta 28 px sobre la base de la foto con borde fino y contraste sólido.",
  },
  {
    id: "ficha-coral",
    number: "06",
    name: "Ficha con Línea Coral",
    tag: "Acento marca v2",
    summary: "Línea superior de 2 px que se enciende en coral al pasar el puntero, metadatos en mono y separador técnico.",
  },
  {
    id: "doble-vista-hover",
    number: "07",
    name: "Doble Vista en Hover",
    tag: "Exterior → Detalle",
    summary: "En reposo muestra la fachada completa; al pasar el puntero revela una toma interior/detalle de la misma obra.",
  },
  {
    id: "superficie-hielo",
    number: "08",
    name: "Superficie Azul Hielo",
    tag: "Paleta v2",
    summary: "Fondo teñido en azul hielo (#DCEBF5 en claro / Titanio elevado en oscuro) con foto empotrada y acción píldora.",
  },
  {
    id: "galeria-sin-borde",
    number: "09",
    name: "Galería sin Borde",
    tag: "Ultra limpio · 16:10",
    summary: "Sin contenedor ni sombra en reposo: solo fotografía panorámica, título Lora y barra coral expansiva en hover.",
  },
  {
    id: "cartel-marino",
    number: "10",
    name: "Cartel Marino",
    tag: "Alto contraste",
    summary: "Foto vertical 4:5 arriba y base sólida en azul marino (#0B1F4B) donde el título blanco resalta al máximo.",
  },
] as const;
