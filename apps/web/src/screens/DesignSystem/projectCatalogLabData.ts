/**
 * @file projectCatalogLabData.ts
 * @description Fotos reales locales de Residencial Palmer (/proyectos/14) y catálogo de las
 * 10 variantes modernas de galería/álbum para `/design-system/catalogo-proyecto`.
 */

export interface LabAlbumPhoto {
  id: string;
  code: string;
  src: string;
  alt: string;
}

export const PALMER_PHOTOS: readonly LabAlbumPhoto[] = [
  { id: "cover", code: "PLM-01", src: "/images/opt/projects-14-cover-616455-800.webp", alt: "Residencial Palmer — Fachada principal" },
  { id: "p01", code: "PLM-02", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer01-a0bec4-800.webp", alt: "Residencial Palmer — Vista de obra 01" },
  { id: "p02", code: "PLM-03", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer02-2c6ebe-800.webp", alt: "Residencial Palmer — Vista de obra 02" },
  { id: "p04", code: "PLM-04", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer04-ea0e14-800.webp", alt: "Residencial Palmer — Vista de obra 03" },
  { id: "p05", code: "PLM-05", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer05-c79422-800.webp", alt: "Residencial Palmer — Vista de obra 04" },
  { id: "p06", code: "PLM-06", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer06-203c0d-800.webp", alt: "Residencial Palmer — Vista de obra 05" },
  { id: "p08", code: "PLM-07", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer08-62a625-800.webp", alt: "Residencial Palmer — Vista de obra 06" },
  { id: "p09", code: "PLM-08", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer09-4f8360-800.webp", alt: "Residencial Palmer — Vista de obra 07" },
  { id: "p10", code: "PLM-09", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer10-f409f9-800.webp", alt: "Residencial Palmer — Vista de obra 08" },
  { id: "p11", code: "PLM-10", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer11-3c8ca8-800.webp", alt: "Residencial Palmer — Vista de obra 09" },
  { id: "p12", code: "PLM-11", src: "/images/opt/projects-14-gallery-projects-obrapalmer-palmer12-b4357b-800.webp", alt: "Residencial Palmer — Vista de obra 10" },
] as const;

export type ProjectCatalogVariantId =
  | "bento-editorial"
  | "escenario-filmstrip"
  | "split-miniaturas"
  | "masonry-arquitectura"
  | "carrusel-snap"
  | "grilla-4-5"
  | "revista-asimetrica"
  | "contact-sheet"
  | "visor-grilla-lateral"
  | "dos-columnas-grandes";

export interface ProjectCatalogVariantMeta {
  id: ProjectCatalogVariantId;
  number: string;
  name: string;
  tag: string;
  summary: string;
  recommended?: boolean;
}

export const PROJECT_CATALOG_VARIANTS: readonly ProjectCatalogVariantMeta[] = [
  {
    id: "bento-editorial",
    number: "01",
    name: "Bento Editorial 2×2",
    tag: "Recomendada · Equilibrada",
    summary: "Portada protagonista 2×2 a la izquierda y mosaico limpio 4:3 a la derecha con contador y apertura a pantalla completa.",
    recommended: true,
  },
  {
    id: "escenario-filmstrip",
    number: "02",
    name: "Escenario + Filmstrip",
    tag: "Sin scroll largo",
    summary: "Visor 16:10 protagonista con flechas y contador, acompañado por una tira horizontal de miniaturas clicables debajo.",
  },
  {
    id: "split-miniaturas",
    number: "03",
    name: "Split + Columna Lateral",
    tag: "Coherente con Servicios",
    summary: "Foto principal 4:3 a la izquierda y columna vertical de miniaturas a la derecha, igual que /servicios/ventana.",
  },
  {
    id: "masonry-arquitectura",
    number: "04",
    name: "Masonry Arquitectónico",
    tag: "Proporción natural",
    summary: "Columnas fluidas que respetan el encuadre real de cada fotografía vertical u horizontal sin recortes agresivos.",
  },
  {
    id: "carrusel-snap",
    number: "05",
    name: "Carrusel Cinemático",
    tag: "Horizontal · Snap",
    summary: "Deslizamiento horizontal fluido donde se asoma la siguiente toma a la derecha, con controles anterior/siguiente.",
  },
  {
    id: "grilla-4-5",
    number: "06",
    name: "Grilla 4:5 a Sangre",
    tag: "Coherente con Cards",
    summary: "Tres columnas uniformes en formato vertical 4:5 con índice discreto en esquina y zoom suave al pasar el puntero.",
  },
  {
    id: "revista-asimetrica",
    number: "07",
    name: "Revista Asimétrica",
    tag: "Ritmo editorial",
    summary: "Apertura panorámica 21:9, seguida por un par de fotos medianas 4:3 y una fila compacta de detalles.",
  },
  {
    id: "contact-sheet",
    number: "08",
    name: "Hoja de Contacto",
    tag: "Estética técnica",
    summary: "Cuadrícula precisa de 4 columnas con marcos uniformes y códigos de toma en monoespaciada (PLM-01…PLM-11).",
  },
  {
    id: "visor-grilla-lateral",
    number: "09",
    name: "Visor 70 % + Grilla 30 %",
    tag: "Exploración rápida",
    summary: "Escenario principal grande a la izquierda y cuadrícula 2×N clicable a la derecha para saltar entre tomas.",
  },
  {
    id: "dos-columnas-grandes",
    number: "10",
    name: "2 Columnas de Estudio",
    tag: "Alto impacto visual",
    summary: "Dos columnas amplias con respiro generoso y cero ruido visual; cada fotografía respira como lámina de portafolio.",
  },
] as const;
