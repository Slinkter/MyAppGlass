"use client";

import React from "react";
import { Box, Flex, Heading, HStack, VStack } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { TRANSITIONS } from "@/shared/constants/motion";
import BackButton from "@shared/components/navigation/BackButton";
import type { ServicePageSystem } from "@/entities/service/model";

type OpeningFilter = "todos" | "corrediza" | "proyectante" | "batiente";

const classifySystemOpening = (label: string): Exclude<OpeningFilter, "todos"> => {
  const norm = label.toLowerCase();
  if (norm.includes("proyectante") || norm.includes("3831") || norm.includes("serie 42") || norm.includes("vpr")) {
    return "proyectante";
  }
  if (norm.includes("batiente") || norm.includes("mbt") || norm.includes("serie 35") || norm.includes("serie 36")) {
    return "batiente";
  }
  return "corrediza";
};

interface SystemSelectorProps {
  systems: ServicePageSystem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export const SystemSelector = React.memo(({ systems, activeIndex, onSelect }: SystemSelectorProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [openingFilter, setOpeningFilter] = React.useState<OpeningFilter>("todos");
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const showCategoryFilters = systems.length > 7;

  const indexedSystems = React.useMemo(
    () =>
      systems
        .map((system, index) => ({
          system,
          index,
          category: classifySystemOpening(system.label),
        }))
        .filter((item) => openingFilter === "todos" || item.category === openingFilter),
    [systems, openingFilter],
  );

  const updateScrollButtons = React.useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [indexedSystems.length, updateScrollButtons]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    if (!activeBtn) return;
    // Desplaza solo el carril horizontal sin mover el scroll vertical de la ventana.
    const targetLeft =
      activeBtn.offsetLeft - (container.clientWidth - activeBtn.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeIndex, openingFilter]);

  const scrollStrip = (direction: -1 | 1) => {
    containerRef.current?.scrollBy({ left: direction * 240, behavior: "smooth" });
  };

  if (!systems || systems.length <= 1) return null;

  return (
    <VStack align="stretch" gap="2.5" w="full" maxW="full">
      {showCategoryFilters && (
        <HStack gap="1.5" flexWrap="wrap" role="group" aria-label="Filtrar sistemas por tipo de apertura">
          {(
            [
              { id: "todos", label: `Todos (${systems.length})` },
              { id: "corrediza", label: "Corredizas" },
              { id: "proyectante", label: "Proyectantes" },
              { id: "batiente", label: "Batientes" },
            ] as const
          ).map((tab) => {
            const count =
              tab.id === "todos"
                ? systems.length
                : systems.filter((s) => classifySystemOpening(s.label) === tab.id).length;
            if (tab.id !== "todos" && count === 0) return null;
            return (
              <Button
                key={tab.id}
                variant={openingFilter === tab.id ? "primary" : "outline"}
                size="xs"
                minH="11"
                borderRadius="full"
                px="3.5"
                aria-pressed={openingFilter === tab.id}
                onClick={() => {
                  setOpeningFilter(tab.id);
                  if (tab.id !== "todos") {
                    const currentCat = systems[activeIndex]
                      ? classifySystemOpening(systems[activeIndex].label)
                      : null;
                    if (currentCat !== tab.id) {
                      const firstMatchIdx = systems.findIndex(
                        (s) => classifySystemOpening(s.label) === tab.id,
                      );
                      if (firstMatchIdx !== -1) onSelect(firstMatchIdx);
                    }
                  }
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </HStack>
      )}

      <Flex align="center" gap="1.5" maxW="full" minW={0}>
        {canScrollLeft && (
          <Button
            variant="outline"
            size="sm"
            minW="11"
            minH="11"
            px="0"
            borderRadius="full"
            aria-label="Desplazar sistemas a la izquierda"
            onClick={() => scrollStrip(-1)}
            flexShrink={0}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>
        )}

        <HStack
          ref={containerRef}
          onScroll={updateScrollButtons}
          bg="surface.container"
          p="1.5"
          borderRadius="full"
          borderWidth="1px"
          borderColor="border.default"
          maxW="full"
          overflowX="auto"
          gap="1"
          role="group"
          aria-label="Sistemas disponibles"
          css={{
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          }}
        >
          {indexedSystems.map(({ system, index }) => {
            const isActive = activeIndex === index;
            return (
              <Button
                key={system.label}
                data-index={index}
                onClick={() => onSelect(index)}
                size="sm"
                minH="11"
                variant={isActive ? "primary" : "ghost"}
                aria-pressed={isActive}
                borderRadius="full"
                px="4"
                flexShrink={0}
                fontWeight={isActive ? "700" : "500"}
                transition={TRANSITIONS.interactive}
              >
                {system.label}
              </Button>
            );
          })}
        </HStack>

        {canScrollRight && (
          <Button
            variant="outline"
            size="sm"
            minW="11"
            minH="11"
            px="0"
            borderRadius="full"
            aria-label="Desplazar sistemas a la derecha"
            onClick={() => scrollStrip(1)}
            flexShrink={0}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        )}
      </Flex>
    </VStack>
  );
});
SystemSelector.displayName = "SystemSelector";

interface ServiceHeaderProps {
  title: string;
}

const ServiceHeader: React.FC<ServiceHeaderProps> = ({ title }) => {
  return (
    <Box w="full">
      <VStack gap="2.5" align="stretch">
        {/* En móvil el botón es un ícono flotante (ver BackButton): la fila solo existe en escritorio. */}
        <HStack justify="space-between" align="center" gap="3" flexWrap="wrap" display={{ base: "none", md: "flex" }}>
          <BackButton to="/#servicios" />
        </HStack>

        <Heading
          as="h1"
          fontFamily="heading"
          fontWeight="700"
          fontSize={{ base: "3xl", md: "4xl", lg: "5xl" }}
          lineHeight="1.1"
          letterSpacing="-0.02em"
          color="text.heading"
          // Móvil: el nombre ya aparece sobre la foto (etiqueta y título del sistema), así que el h1
          // queda solo para lectores de pantalla y buscadores y la foto sube.
          position={{ base: "absolute", md: "static" }}
          w={{ base: "1px", md: "auto" }}
          h={{ base: "1px", md: "auto" }}
          overflow={{ base: "hidden", md: "visible" }}
          clipPath={{ base: "inset(50%)", md: "none" }}
          whiteSpace={{ base: "nowrap", md: "normal" }}
        >
          {title}
        </Heading>
      </VStack>
    </Box>
  );
};

export default ServiceHeader;
