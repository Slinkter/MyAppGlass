/**
 * @file nav-items.ts
 * @description Configuration for the main application navigation structure.
 * @module data
 */

/**
 * NavItem interface representing a navigation link.
 */
export interface NavItem {
  label: string;
  href: string;
  /** Si es true, el ítem abre el acordeón de servicios en la navbar móvil. */
  isAccordion?: boolean;
}

/**
 * Array of navigation items for the main navigation bar.
 * Defines the primary routes available in the application header.
 */
const NAV_ITEMS: NavItem[] = [
  {
    label: "Inicio",
    href: "/",
  },
  {
    label: "Servicios",
    href: "/#servicios",
  },
  {
    label: "Proyectos",
    href: "/#proyectos",
  },
  {
    label: "Ubicación",
    href: "/#ubicacion",
  },
];

/**
 * Acceso a la cuenta del cliente: una sola ruta para escritorio, móvil y footer.
 * Se mantiene fuera de NAV_ITEMS para que la barra principal priorice a constructoras.
 */
export const ACCOUNT_NAV_ITEM: NavItem = {
  label: "Mi cuenta",
  href: "/mi-cuenta",
};

export const CONTACT_NAV_ITEM: NavItem = {
  label: "Contacto",
  href: "/contacto",
};

/**
 * Servicios destacados compartidos entre el menú móvil y el pie de página,
 * siguiendo el mismo orden y nombres canónicos de `OFFICIAL_SERVICE_SLUGS`.
 */
export const FEATURED_SERVICE_SLUGS = [
  "ventana",
  "mampara",
  "ducha",
  "parapeto",
  "baranda",
  "techo",
] as const;

export const FEATURED_SERVICE_NAV_ITEMS: NavItem[] = [
  { label: "Ventana", href: "/servicios/ventana" },
  { label: "Mampara", href: "/servicios/mampara" },
  { label: "Box de Ducha", href: "/servicios/ducha" },
  { label: "Parapeto", href: "/servicios/parapeto" },
  { label: "Baranda", href: "/servicios/baranda" },
  { label: "Techo", href: "/servicios/techo" },
];

/**
 * Enlaces para la columna principal del footer: incluye las 4 secciones principales,
 * Contacto y Mi cuenta.
 */
export const FOOTER_EXPLORE_ITEMS: NavItem[] = [
  ...NAV_ITEMS,
  CONTACT_NAV_ITEM,
  ACCOUNT_NAV_ITEM,
];

/**
 * Arquitectura de información de la navbar móvil: 6 enlaces primarios,
 * donde "Servicios" despliega el acordeón y "Mi cuenta" va como ítem 06.
 */
export const MOBILE_NAV_ITEMS: NavItem[] = [
  { label: "Inicio", href: "/" },
  { label: "Servicios", href: "/#servicios", isAccordion: true },
  { label: "Proyectos", href: "/#proyectos" },
  { label: "Ubicación", href: "/#ubicacion" },
  { label: "Contacto", href: "/contacto" },
  ACCOUNT_NAV_ITEM,
];

export default NAV_ITEMS;
