"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import RouterLink from "next/link";
import { Box, HStack } from "@chakra-ui/react";
import NAV_ITEMS, { type NavItem } from "@/shared/config/navItems";

import { scrollHome } from "./hooks/scrollHome";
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
 * @description Navegación de escritorio: una píldora marino se desliza hasta la sección activa (scroll-spy).
 */
const AuraDesktopNav: React.FC<AuraDesktopNavProps> = ({ previewActive }) => {
  const { activeSection: liveSection, selectSection } = useNavbarActiveSection();
  const activeSection = previewActive ?? liveSection;

  const navRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const el = nav.querySelector<HTMLElement>('[aria-current="page"]');
      setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [activeSection]);

  return (
    <HStack
      ref={navRef}
      position="relative"
      as="nav"
      aria-label="Navegación principal"
      gap="1"
      justify="center"
    >
      {pill && (
        <Box
          aria-hidden="true"
          position="absolute"
          left="0"
          top="0"
          h="full"
          borderRadius="full"
          bg="text.heading"
          style={{ width: pill.w, transform: `translateX(${pill.x}px)` }}
          transition="transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), width 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
          _motionReduce={{ transition: "none" }}
        />
      )}
      {DESKTOP_ITEMS.map((item) => {
        const itemKey = getItemSectionKey(item);
        const isActive = itemKey !== "" && activeSection === itemKey;

        return (
          <RouterLink
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            transitionTypes={["nav-forward"]}
            onClick={(e) => {
              if (item.href === "/") scrollHome(e);
              if (itemKey) selectSection(itemKey);
            }}
            style={{ textDecoration: "none" }}
          >
            <Box
              as="span"
              display="inline-flex"
              position="relative"
              justifyContent="center"
              alignItems="center"
              minH="11"
              px="5"
              borderRadius="full"
              bg={isActive && !pill ? "text.heading" : undefined}
              fontWeight="600"
              fontSize="sm"
              letterSpacing="nav"
              color={isActive ? "bg.surface" : "text.heading"}
              transition="color 0.35s ease"
              _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px", borderRadius: "full" }}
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
