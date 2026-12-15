"use client";

import React from "react";
import { HStack } from "@chakra-ui/react";
import RouterLink from "next/link";
import { Box, StackSeparator } from "@chakra-ui/react";
import NAV_ITEMS, { type NavItem } from "@/shared/config/nav-items";

import { useNavbarActiveSection, type NavbarSection } from "./hooks/useNavbarActiveSection";

export interface AuraDesktopNavProps {
  isScrolled?: boolean;
  /** Se conserva por compatibilidad: solo existe la variante "studio" (pastilla negra, texto en oración, vidrio). */
  variant?: "studio" | "default";
  /** Solo para vistas previas: fija la sección activa sin depender del scroll. */
  previewActive?: NavbarSection;
}

/** Escritorio: solo Inicio, Servicios y Proyectos. Ubicación se queda en el footer y en móvil. */
const DESKTOP_ITEMS: NavItem[] = NAV_ITEMS.filter((item) => item.href !== "/#ubicacion");

const getItemSectionKey = (item: NavItem): NavbarSection => {
  if (item.href === "/") return "inicio";
  if (item.href.includes("#servicios")) return "servicios";
  if (item.href.includes("#proyectos")) return "proyectos";
  return "";
};

/**
 * @component AuraDesktopNav
 * @description Navegación de escritorio minimalista: texto plano, todos los ítems con el mismo peso
 * y subrayado marino en la sección activa (scroll-spy). Sin píldora ni fondo.
 */
const AuraDesktopNav: React.FC<AuraDesktopNavProps> = ({ previewActive }) => {
  const { activeSection: liveSection, selectSection } = useNavbarActiveSection();
  const activeSection = previewActive ?? liveSection;

  return (
    <HStack
      as="nav"
      aria-label="Navegación principal"
      gap="6"
      justify="center"
      separator={<StackSeparator borderColor="border.strong" h="4" alignSelf="center" />}
    >
      {DESKTOP_ITEMS.map((item) => {
        const itemKey = getItemSectionKey(item);
        const isActive = itemKey !== "" && activeSection === itemKey;

        return (
          <RouterLink
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            transitionTypes={["nav-forward"]}
            onClick={() => {
              if (itemKey) selectSection(itemKey);
            }}
            style={{ textDecoration: "none" }}
          >
            <Box
              as="span"
              display="inline-flex"
              alignItems="center"
              minH="11"
              px="1"
              fontFamily="body"
              fontWeight="500"
              fontSize="sm"
              letterSpacing="nav"
              color={isActive ? "brand.marino" : "text.muted"}
              borderBottomWidth="2px"
              borderBottomColor={isActive ? "accent.coral" : "transparent"}
              transition="color 0.2s ease, border-color 0.2s ease"
              _hover={{ color: "brand.marino" }}
              _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "4px", borderRadius: "sm" }}
              _motionReduce={{ transition: "none" }}
            >
              {item.label}
            </Box>
          </RouterLink>
        );
      })}
    </HStack>
  );
};

export default AuraDesktopNav;
