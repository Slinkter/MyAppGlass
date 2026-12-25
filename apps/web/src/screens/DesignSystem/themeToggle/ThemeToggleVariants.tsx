"use client";

/**
 * @file ThemeToggleVariants.tsx
 * @description 10 variantes minimalistas funcionales del selector de tema (Claro / Titanio Oscuro).
 * Todas usan tokens semánticos del Aura Design System v2, targets táctiles >= 44px y
 * transiciones ligeras (`transform` / `opacity` / `background-color`).
 */

import React from "react";
import * as m from "motion/react-m";
import { Box, HStack, Text, chakra } from "@chakra-ui/react";
import { Moon, Sun } from "lucide-react";
import { glassSurface } from "@/shared/constants/glass";
import type { ThemeToggleVariantId } from "./themeToggleLabData";

export interface ThemeVariantProps {
  isDark: boolean;
  onToggle: () => void;
  onSelectMode: (mode: "light" | "dark") => void;
}

const ICON_SPRING = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

/* 01 · Cristal Circular */
const Variant01CristalCircular: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    w="11"
    h="11"
    borderRadius="full"
    display="inline-flex"
    alignItems="center"
    justifyContent="center"
    color="text.heading"
    cursor="pointer"
    transition="border-color 200ms ease, transform 200ms ease"
    _hover={{ borderColor: "border.strong", transform: "scale(1.04)" }}
    _active={{ transform: "scale(0.96)" }}
    {...glassSurface}
  >
    <m.span
      key={isDark ? "moon" : "sun"}
      initial={{ opacity: 0, rotate: -30, scale: 0.85 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={ICON_SPRING}
      style={{ display: "inline-flex" }}
    >
      {isDark ? <Moon size={18} strokeWidth={1.75} /> : <Sun size={18} strokeWidth={1.75} />}
    </m.span>
  </chakra.button>
);

/* 02 · Cápsula Segmentada */
const Variant02SegmentadoCapsula: React.FC<ThemeVariantProps> = ({ isDark, onSelectMode }) => (
  <HStack
    p="1"
    gap="0.5"
    borderRadius="full"
    {...glassSurface}
    role="group"
    aria-label="Selector de tema"
  >
    <chakra.button
      type="button"
      onClick={() => onSelectMode("light")}
      aria-label="Modo claro"
      aria-pressed={!isDark}
      w="9"
      h="9"
      borderRadius="full"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      cursor="pointer"
      bg={!isDark ? "brand.primary" : "transparent"}
      color={!isDark ? "white" : "text.muted"}
      transition="background-color 200ms ease, color 200ms ease"
    >
      <Sun size={16} strokeWidth={1.8} />
    </chakra.button>
    <chakra.button
      type="button"
      onClick={() => onSelectMode("dark")}
      aria-label="Modo oscuro"
      aria-pressed={isDark}
      w="9"
      h="9"
      borderRadius="full"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      cursor="pointer"
      bg={isDark ? "bg.surface" : "transparent"}
      color={isDark ? "text.heading" : "text.muted"}
      boxShadow={isDark ? "xs" : "none"}
      transition="background-color 200ms ease, color 200ms ease"
    >
      <Moon size={16} strokeWidth={1.8} />
    </chakra.button>
  </HStack>
);

/* 03 · Píldora Editorial */
const Variant03PildoraEditorial: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    minH="11"
    px="3.5"
    borderRadius="full"
    display="inline-flex"
    alignItems="center"
    gap="2"
    color="text.heading"
    cursor="pointer"
    transition="border-color 200ms ease, background-color 200ms ease"
    _hover={{ borderColor: "border.strong" }}
    {...glassSurface}
  >
    {isDark ? <Moon size={15} strokeWidth={1.8} /> : <Sun size={15} strokeWidth={1.8} />}
    <Text fontSize="xs" fontWeight="600" letterSpacing="0.02em">
      {isDark ? "Oscuro" : "Claro"}
    </Text>
  </chakra.button>
);

/* 04 · Marco de Aluminio */
const Variant04MarcoAluminio: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    w="11"
    h="11"
    borderRadius="card"
    bg="surface.card"
    borderWidth="1px"
    borderColor="border.default"
    display="inline-flex"
    alignItems="center"
    justifyContent="center"
    color="text.heading"
    cursor="pointer"
    transition="border-color 200ms ease, background-color 200ms ease"
    _hover={{ borderColor: "brand.primary", bg: "bg.tint" }}
  >
    {isDark ? <Moon size={17} strokeWidth={1.65} /> : <Sun size={17} strokeWidth={1.65} />}
  </chakra.button>
);

/* 05 · Track Solar / Lunar */
const Variant05TrackSolarLunar: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    role="switch"
    aria-checked={isDark}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    onClick={onToggle}
    position="relative"
    w="16"
    h="9"
    my="1"
    px="2"
    borderRadius="full"
    bg="bg.subtle"
    borderWidth="1px"
    borderColor="border.default"
    display="inline-flex"
    alignItems="center"
    justifyContent="space-between"
    cursor="pointer"
    transition="border-color 200ms ease"
    _hover={{ borderColor: "border.strong" }}
  >
    <Box color={!isDark ? "text.heading" : "text.muted"} zIndex={1} display="inline-flex">
      <Sun size={13} strokeWidth={2} />
    </Box>
    <Box color={isDark ? "text.heading" : "text.muted"} zIndex={1} display="inline-flex">
      <Moon size={13} strokeWidth={2} />
    </Box>
    <Box
      position="absolute"
      top="1"
      left="1"
      w="6.5"
      h="6.5"
      borderRadius="full"
      bg="surface.card"
      borderWidth="1px"
      borderColor="border.subtle"
      boxShadow="xs"
      transform={isDark ? "translateX(28px)" : "translateX(0px)"}
      transition="transform 220ms cubic-bezier(0.22, 1, 0.36, 1)"
    />
  </chakra.button>
);

/* 06 · Minimal Ghost */
const Variant06MinimalGhost: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    w="11"
    h="11"
    borderRadius="full"
    bg="transparent"
    color="text.heading"
    display="inline-flex"
    alignItems="center"
    justifyContent="center"
    cursor="pointer"
    transition="background-color 180ms ease, transform 180ms ease"
    _hover={{ bg: "bg.subtle" }}
    _active={{ transform: "scale(0.94)" }}
  >
    {isDark ? <Moon size={19} strokeWidth={1.6} /> : <Sun size={19} strokeWidth={1.6} />}
  </chakra.button>
);

/* 07 · Círculo Marino Invertido */
const Variant07CirculoMarino: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    w="11"
    h="11"
    borderRadius="full"
    bg={isDark ? "bg.tint" : "brand.primary"}
    color={isDark ? "text.heading" : "white"}
    boxShadow="sm"
    display="inline-flex"
    alignItems="center"
    justifyContent="center"
    cursor="pointer"
    transition="transform 200ms ease, opacity 200ms ease"
    _hover={{ transform: "scale(1.05)" }}
    _active={{ transform: "scale(0.95)" }}
  >
    {isDark ? <Sun size={18} strokeWidth={1.85} /> : <Moon size={18} strokeWidth={1.85} />}
  </chakra.button>
);

/* 08 · Punto Editorial Suizo */
const Variant08PuntoEditorial: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    minH="11"
    px="4"
    borderRadius="full"
    bg="surface.card"
    borderWidth="1px"
    borderColor="border.default"
    display="inline-flex"
    alignItems="center"
    gap="2.5"
    cursor="pointer"
    transition="border-color 200ms ease"
    _hover={{ borderColor: "border.strong" }}
  >
    <Box
      w="2"
      h="2"
      borderRadius="full"
      bg={isDark ? "brand.ice" : "brand.primary"}
      transition="background-color 200ms ease"
    />
    <Text fontSize="xs" fontWeight="600" letterSpacing="0.06em" textTransform="uppercase" color="text.heading">
      {isDark ? "Oscuro" : "Claro"}
    </Text>
  </chakra.button>
);

/* 09 · Split Claro / Oscuro */
const Variant09SplitTexto: React.FC<ThemeVariantProps> = ({ isDark, onSelectMode }) => (
  <HStack
    p="1"
    gap="1"
    borderRadius="full"
    bg="bg.subtle"
    borderWidth="1px"
    borderColor="border.default"
    role="group"
    aria-label="Cambiar apariencia"
  >
    <chakra.button
      type="button"
      onClick={() => onSelectMode("light")}
      aria-pressed={!isDark}
      minH="9"
      px="3"
      borderRadius="full"
      display="inline-flex"
      alignItems="center"
      gap="1.5"
      cursor="pointer"
      bg={!isDark ? "surface.card" : "transparent"}
      color={!isDark ? "text.heading" : "text.muted"}
      boxShadow={!isDark ? "xs" : "none"}
      transition="background-color 180ms ease, color 180ms ease"
    >
      <Sun size={14} strokeWidth={1.8} />
      <Text fontSize="xs" fontWeight="600">Claro</Text>
    </chakra.button>
    <chakra.button
      type="button"
      onClick={() => onSelectMode("dark")}
      aria-pressed={isDark}
      minH="9"
      px="3"
      borderRadius="full"
      display="inline-flex"
      alignItems="center"
      gap="1.5"
      cursor="pointer"
      bg={isDark ? "surface.card" : "transparent"}
      color={isDark ? "text.heading" : "text.muted"}
      boxShadow={isDark ? "xs" : "none"}
      transition="background-color 180ms ease, color 180ms ease"
    >
      <Moon size={14} strokeWidth={1.8} />
      <Text fontSize="xs" fontWeight="600">Oscuro</Text>
    </chakra.button>
  </HStack>
);

/* 10 · Micro-Dock de Cristal */
const Variant10MicroDockCristal: React.FC<ThemeVariantProps> = ({ isDark, onToggle }) => (
  <chakra.button
    type="button"
    onClick={onToggle}
    aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    minH="11"
    pl="3"
    pr="2"
    gap="2.5"
    display="inline-flex"
    alignItems="center"
    borderRadius="full"
    boxShadow="cardLift"
    cursor="pointer"
    transition="transform 200ms ease, border-color 200ms ease"
    _hover={{ transform: "translateY(-1px)", borderColor: "border.strong" }}
    {...glassSurface}
  >
    <Text fontSize="2xs" fontWeight="700" letterSpacing="0.1em" textTransform="uppercase" color="text.muted">
      Tema
    </Text>
    <Box
      w="7"
      h="7"
      borderRadius="full"
      bg={isDark ? "bg.subtle" : "bg.tint"}
      color="text.heading"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
    >
      {isDark ? <Moon size={14} strokeWidth={1.85} /> : <Sun size={14} strokeWidth={1.85} />}
    </Box>
  </chakra.button>
);

export const THEME_VARIANT_COMPONENTS: Record<ThemeToggleVariantId, React.ComponentType<ThemeVariantProps>> = {
  "cristal-circular": Variant01CristalCircular,
  "segmentado-capsula": Variant02SegmentadoCapsula,
  "pildora-editorial": Variant03PildoraEditorial,
  "marco-aluminio": Variant04MarcoAluminio,
  "track-solar-lunar": Variant05TrackSolarLunar,
  "minimal-ghost": Variant06MinimalGhost,
  "circulo-marino": Variant07CirculoMarino,
  "punto-editorial": Variant08PuntoEditorial,
  "split-texto": Variant09SplitTexto,
  "micro-dock-cristal": Variant10MicroDockCristal,
};
