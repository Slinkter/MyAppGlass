"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { Store } from "lucide-react";
import { TOUCH_MIN } from "@/shared/constants/layout";
import { STORE_ID, type LocationProject } from "../useLocationData";
import { Cover } from "./Cover";

/** Respuesta al pulsar: 100 ms, instantánea; con movimiento reducido solo cambia el borde. */
const PRESS_CSS = {
  "&:active": { transform: "scale(0.97)", transition: "transform 100ms ease-out" },
  "@media (hover: hover) and (pointer: fine)": {
    "&:hover:active": { transform: "scale(0.97)", transition: "transform 100ms ease-out" },
  },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "background-color 200ms ease, border-color 200ms ease",
    "&:active, &:hover:active": { transform: "none", borderColor: "var(--chakra-colors-border-strong)" },
  },
} as const;

/**
 * Ítem interno del dock: sin `backdrop-filter` propio para no apilar desenfoque sobre desenfoque
 * ni sobrecargar el render sobre el mapa. Precalculado para evitar objetos nuevos en cada render.
 */
const ITEM_STYLE_BASE = {
  flexShrink: 0,
  minH: TOUCH_MIN,
  scrollSnapAlign: "center",
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  gap: "2.5",
  p: "1.5",
  pr: "3",
  textAlign: "left",
  overflow: "hidden",
  cursor: "pointer",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "card",
  transition: "border-color 0.2s ease, background-color 0.2s ease",
  css: {
    ...PRESS_CSS,
    "@media (hover: hover) and (pointer: fine)": {
      ...PRESS_CSS["@media (hover: hover) and (pointer: fine)"],
      "&:hover": { background: "color-mix(in srgb, var(--chakra-colors-bg-surface) 70%, transparent)" },
    },
  },
  _focusVisible: { outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" },
} as const;

const ITEM_STYLE_ACTIVE = {
  ...ITEM_STYLE_BASE,
  bg: "bg.surface",
  borderColor: "brand.primary",
  boxShadow: "sm",
} as const;

const ITEM_STYLE_INACTIVE = {
  ...ITEM_STYLE_BASE,
  bg: "transparent",
  borderColor: "transparent",
  boxShadow: "none",
} as const;

interface StorePillProps {
  active: boolean;
  onSelectStore: () => void;
}

const StorePill = React.memo(({ active, onSelectStore }: StorePillProps) => (
  <Box
    as="button"
    data-project-id={STORE_ID}
    onClick={onSelectStore}
    aria-pressed={active}
    aria-current={active ? "true" : undefined}
    aria-label="Sede Principal en La Molina"
    w="auto"
    minW={{ base: "178px", md: "192px" }}
    maxW={{ base: "240px", md: "260px" }}
    {...(active ? ITEM_STYLE_ACTIVE : ITEM_STYLE_INACTIVE)}
  >
    <Flex
      w="40px"
      h="40px"
      flexShrink={0}
      borderRadius="lg"
      bg={active ? "brand.marino" : "bg.subtle"}
      color={active ? "white" : "text.heading"}
      _dark={{
        bg: active ? "white" : "bg.subtle",
        color: active ? "brand.marino" : "text.heading",
      }}
      align="center"
      justify="center"
    >
      <Store size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
    </Flex>
    <Box minW={0} flex="1">
      <Text fontSize="xs" fontWeight="700" color="text.heading" whiteSpace="nowrap">
        Sede Principal
      </Text>
      <Text fontSize="xs" color="text.muted" whiteSpace="nowrap">
        La Molina
      </Text>
    </Box>
  </Box>
));
StorePill.displayName = "StorePill";

interface CardProps {
  project: LocationProject;
  active: boolean;
  onSelect: (id: LocationProject["id"]) => void;
}

const ProjectCard = React.memo(({ project, active, onSelect }: CardProps) => (
  <Box
    as="button"
    data-project-id={String(project.id)}
    onClick={() => onSelect(project.id)}
    aria-pressed={active}
    aria-current={active ? "true" : undefined}
    aria-label={`${project.name}, ${project.address}${project.year ? `, ${project.year}` : ""}`}
    w="auto"
    minW={{ base: "205px", md: "225px" }}
    maxW={{ base: "280px", md: "340px" }}
    {...(active ? ITEM_STYLE_ACTIVE : ITEM_STYLE_INACTIVE)}
  >
    <Box
      position="relative"
      overflow="hidden"
      bg="bg.subtle"
      flexShrink={0}
      w="40px"
      h="40px"
      borderRadius="lg"
      aria-hidden="true"
    >
      <Cover src={project.image} alt="" />
    </Box>
    <Box minW={0} flex="1">
      <Text fontSize="xs" fontWeight="700" color="text.heading" truncate>
        {project.residencial || project.name}
      </Text>
      <Text fontSize="xs" color="text.muted" truncate>
        {[project.address, `${project.distanceKm.toLocaleString("es-PE")} km`].filter(Boolean).join(" · ")}
      </Text>
    </Box>
  </Box>
));
ProjectCard.displayName = "ProjectCard";

export interface ProjectCarouselProps {
  projects: LocationProject[];
  selectedId: string | number | null;
  onSelect: (id: string | number | null) => void;
}

/**
 * Dock de obras entregadas, en una sola superficie:
 * - En móvil (`base`) vive en flujo normal bajo el mapa para evitar roces con el pie legal de Google Maps.
 * - En tablet y escritorio (`md+`) flota elevado sobre el borde inferior (`bottom: 9`, 36 px)
 *   dejando visibles el logo y los enlaces legales del mapa.
 */
export const ProjectCarousel: React.FC<ProjectCarouselProps> = React.memo(({ projects, selectedId, onSelect }) => {
  const listRef = useRef<HTMLDivElement>(null);

  // Centra la cápsula activa DENTRO del dock sin mover la página.
  useEffect(() => {
    const list = listRef.current;
    if (!list || selectedId === null) return;
    const card = list.querySelector<HTMLElement>(`[data-project-id="${CSS.escape(String(selectedId))}"]`);
    if (!card) return;
    const l = list.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const left = list.scrollLeft + (c.left - l.left) - (l.width - c.width) / 2;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [selectedId]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button"));
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i === -1) return;
    e.preventDefault();
    items[Math.min(items.length - 1, Math.max(0, i + (e.key === "ArrowRight" ? 1 : -1)))]?.focus();
  }, []);

  const handleSelectStore = useCallback(() => onSelect(STORE_ID), [onSelect]);

  return (
    <Box
      position={{ base: "relative", md: "absolute" }}
      left={{ base: "auto", md: "3", lg: "5" }}
      right={{ base: "auto", md: "3", lg: "5" }}
      bottom={{ base: "auto", md: "9", lg: "9" }}
      zIndex={2}
      bg={{ base: "bg.surface", md: "bg.surface/88" }}
      backdropFilter={{ base: "none", md: "blur(24px) saturate(1.4)" }}
      borderWidth={{ base: "0", md: "1px" }}
      borderTopWidth="1px"
      borderColor="border.default"
      borderRadius={{ base: "none", md: "card" }}
      boxShadow={{ base: "none", md: "lg" }}
      p={{ base: "2", md: "1.5" }}
      css={{
        "@media (min-width: 768px)": {
          WebkitBackdropFilter: "blur(24px) saturate(1.4)",
        },
        "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": {
          backdropFilter: "none",
          WebkitBackdropFilter: "none",
          background: "var(--chakra-colors-bg\\.surface)",
        },
      }}
    >
      <Box
        ref={listRef}
        role="region"
        aria-label="Ubicaciones: sede principal y obras entregadas"
        onKeyDown={handleKeyDown}
        display="flex"
        alignItems="center"
        gap="1.5"
        overflowX="auto"
        scrollSnapType="x mandatory"
        overscrollBehaviorX="contain"
        scrollPaddingInline="2"
        css={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
        scrollBehavior="auto"
      >
        <StorePill active={selectedId === STORE_ID || selectedId === null} onSelectStore={handleSelectStore} />
        <Box w="1px" h="7" bg="border.default" flexShrink={0} aria-hidden="true" />
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} active={p.id === selectedId} onSelect={onSelect} />
        ))}
      </Box>
    </Box>
  );
});

ProjectCarousel.displayName = "ProjectCarousel";

export default ProjectCarousel;
