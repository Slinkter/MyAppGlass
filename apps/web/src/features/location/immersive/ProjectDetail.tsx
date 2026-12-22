"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Box, Flex, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import RouterLink from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Route,
  X,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { TOUCH_MIN } from "@/shared/constants/layout";
import { type LocationProject } from "../useLocationData";
import { Cover } from "./Cover";
import { floatingCardAnchor, floatingCardSurface } from "./floatingPanelStyles";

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

export interface ProjectDetailProps {
  project: LocationProject;
  onClose: () => void;
}

/**
 * Tarjeta flotante de la obra seleccionada sobre el mapa.
 * - No apila desenfoque sobre desenfoque: los controles sobre la foto usan una capa de atenuación `overlay.dim` sin `backdrop-filter` anidado.
 */
export const ProjectDetail: React.FC<ProjectDetailProps> = React.memo(({ project, onClose }) => {
  const href = project.href ?? `/proyectos/ver?id=${project.id}`;
  const gallery = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const src of [project.image, ...(project.photosObra ?? []).map((p) => p.image)]) {
      if (src && !seen.has(src)) {
        seen.add(src);
        list.push(src);
      }
    }
    return list;
  }, [project.image, project.photosObra]);

  const [photoState, setPhotoState] = useState<{ id: LocationProject["id"]; idx: number }>({
    id: project.id,
    idx: 0,
  });
  const photoIdx = photoState.id === project.id ? photoState.idx : 0;
  const activePhoto = gallery[Math.min(photoIdx, Math.max(0, gallery.length - 1))] ?? project.image;

  const handlePrevPhoto = useCallback(() => {
    setPhotoState((prev) => {
      const curr = prev.id === project.id ? prev.idx : 0;
      return { id: project.id, idx: curr === 0 ? gallery.length - 1 : curr - 1 };
    });
  }, [project.id, gallery.length]);

  const handleNextPhoto = useCallback(() => {
    setPhotoState((prev) => {
      const curr = prev.id === project.id ? prev.idx : 0;
      return { id: project.id, idx: curr === gallery.length - 1 ? 0 : curr + 1 };
    });
  }, [project.id, gallery.length]);

  return (
    <Box
      as="section"
      aria-label={`Detalle de la obra ${project.name}`}
      {...floatingCardAnchor}
      {...floatingCardSurface}
      overflow="hidden"
      p={{ base: "3", md: "0" }}
    >
      {/* Vista compacta en móvil (base): flujo normal arriba del mapa sin colisión con controles */}
      <HStack gap="2.5" align="center" display={{ base: "flex", md: "none" }} minW={0}>
        <Box
          position="relative"
          overflow="hidden"
          bg="bg.subtle"
          flexShrink={0}
          w="48px"
          h="48px"
          borderRadius="card"
        >
          <Cover key={activePhoto} src={activePhoto} alt={`Portada de ${project.name}`} />
        </Box>
        <Box minW={0} flex="1">
          <Heading as="h3" fontSize="sm" color="text.heading" fontWeight="700" lineClamp={1}>
            {project.residencial || project.name}
          </Heading>
          <Text fontSize="xs" color="text.muted" lineClamp={2} mt="0.5">
            {[project.address, `${project.distanceKm.toLocaleString("es-PE")} km`].filter(Boolean).join(" · ")}
          </Text>
        </Box>
        <HStack gap="2" flexShrink={0}>
          <Button
            asChild
            variant="primary"
            minW={TOUCH_MIN}
            minH={TOUCH_MIN}
            h={TOUCH_MIN}
            w={TOUCH_MIN}
            p="0"
            borderRadius="full"
            css={PRESS_CSS}
          >
            <RouterLink
              href={href}
              transitionTypes={["nav-forward"]}
              aria-label={`Ver la obra ${project.name}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                minWidth: "44px",
                minHeight: "44px",
              }}
            >
              <ArrowUpRight size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
            </RouterLink>
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            aria-label="Cerrar detalle de la obra"
            minW={TOUCH_MIN}
            minH={TOUCH_MIN}
            h={TOUCH_MIN}
            w={TOUCH_MIN}
            p="0"
            borderRadius="full"
            css={PRESS_CSS}
          >
            <X size={17} aria-hidden="true" style={{ flexShrink: 0 }} />
          </Button>
        </HStack>
      </HStack>

      {/* Vista completa en tablet y escritorio (md+) */}
      <Box display={{ base: "none", md: "block" }}>
        <Box position="relative" h="188px" bg="bg.subtle" overflow="hidden">
          <Box key={activePhoto} position="absolute" inset={0} animation="fadeIn 200ms ease-out">
            <Cover src={activePhoto} alt={`Foto de ${project.name}`} />
          </Box>

          {/* Atenuación inferior del 35% sobre la foto para que los controles se lean */}
          <Box
            position="absolute"
            inset={0}
            background="overlay.dim"
            pointerEvents="none"
            zIndex={1}
          />

          {/* Controles de galería sobre la foto, sin desenfoque anidado */}
          {gallery.length > 1 && (
            <Flex
              position="absolute"
              insetX="2.5"
              bottom="2.5"
              justify="space-between"
              align="center"
              zIndex={2}
            >
              <Button
                variant="outline"
                size="xs"
                minW={TOUCH_MIN}
                minH={TOUCH_MIN}
                h={TOUCH_MIN}
                w={TOUCH_MIN}
                p="0"
                borderRadius="full"
                bg="bg.surface"
                css={PRESS_CSS}
                onClick={handlePrevPhoto}
                aria-label="Foto anterior"
              >
                <ChevronLeft size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
              </Button>
              <Box px="2.5" py="0.5" borderRadius="full" bg="bg.surface">
                <Text fontSize="xs" fontWeight="700" color="text.heading">
                  {photoIdx + 1} / {gallery.length}
                </Text>
              </Box>
              <Button
                variant="outline"
                size="xs"
                minW={TOUCH_MIN}
                minH={TOUCH_MIN}
                h={TOUCH_MIN}
                w={TOUCH_MIN}
                p="0"
                borderRadius="full"
                bg="bg.surface"
                css={PRESS_CSS}
                onClick={handleNextPhoto}
                aria-label="Siguiente foto"
              >
                <ChevronRight size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
              </Button>
            </Flex>
          )}

          <Box position="absolute" top="2.5" right="2.5" zIndex={2}>
            <Button
              variant="outline"
              onClick={onClose}
              aria-label="Cerrar detalle de la obra"
              minW={TOUCH_MIN}
              minH={TOUCH_MIN}
              h={TOUCH_MIN}
              w={TOUCH_MIN}
              p="0"
              borderRadius="full"
              bg="bg.surface"
              css={PRESS_CSS}
            >
              <X size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
            </Button>
          </Box>
        </Box>

        <VStack align="stretch" gap="3.5" p="5">
          <Box minW={0}>
            <HStack justify="space-between" align="center" gap="2">
              <Text
                fontSize="xs"
                fontWeight="700"
                letterSpacing="0.12em"
                textTransform="uppercase"
                color="text.muted"
                truncate
              >
                {[project.address, project.year].filter(Boolean).join(" · ")}
              </Text>
              <HStack gap="1" color="text.accent" flexShrink={0}>
                <Route size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
                <Text fontSize="xs" fontWeight="700">
                  {project.distanceKm.toLocaleString("es-PE")} km
                </Text>
              </HStack>
            </HStack>

            <Heading
              as="h3"
              fontSize="lg"
              color="text.heading"
              fontWeight="700"
              letterSpacing="tight"
              mt="1"
              lineClamp={1}
            >
              {project.residencial || project.name}
            </Heading>
            {project.residencial && project.name !== project.residencial && (
              <Text fontSize="xs" color="text.muted" truncate mt="0.5">
                {project.name}
              </Text>
            )}
          </Box>

          <Button asChild variant="primary" size="sm" minH={TOUCH_MIN} minW={TOUCH_MIN} h={TOUCH_MIN} borderRadius="full" w="full" css={PRESS_CSS}>
            <RouterLink
              href={href}
              transitionTypes={["nav-forward"]}
              aria-label={`Ver detalles de la obra ${project.name}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                height: "100%",
                minHeight: "44px",
              }}
            >
              Ver obra completa
              <ArrowUpRight size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
            </RouterLink>
          </Button>
        </VStack>
      </Box>
    </Box>
  );
});
ProjectDetail.displayName = "ProjectDetail";
