"use client";
/**
 * @file ProjectCardContent.tsx
 * @description Tarjeta de proyecto: foto arriba, texto debajo y botón "Ver obra completa".
 * Mismo diseño que el card de obra del mapa de Ubicación, sin el botón de cerrar.
 * Un solo enlace envuelve toda la tarjeta: hay un único destino por teclado y el clic en foto,
 * texto o botón navega. El "botón" es un `span` con la receta de botón (no puede haber un control
 * interactivo dentro de un enlace).
 */

import React from "react";
import RouterLink from "next/link";
import { Box, Heading, Text, VStack } from "@chakra-ui/react";
import { ArrowUpRight, ImageOff } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { TOUCH_MIN } from "@/shared/constants/layout";
import ResponsiveImage from "@shared/components/Image/ResponsiveImage";
import { ImageRevealSkeleton } from "@shared/components/Image/ImageReveal";
import { useImageReveal } from "@shared/components/Image/useImageReveal";

/** Curva de desaceleración suave del sistema de movimiento de las cards. */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Alto de la foto; igual que el card del mapa de Ubicación. */
const PHOTO_HEIGHT = "188px";

interface ProjectCardContentProps {
  image?: string;
  /** Título del proyecto (residencial u obra). */
  residencial: string;
  address: string;
  year: string | number;
  /** Nombre del cliente; se muestra bajo el título solo si es distinto de este. */
  client?: string;
  /** Destino del enlace "Ver obra completa". */
  href: string;
  isLCP?: boolean;
  loading?: "lazy" | "eager";
  fetchPriority?: "auto" | "high" | "low";
}

/**
 * @component ProjectCardContent
 * @description Estructura visual de la tarjeta de proyecto. La raíz es un `article`; el hover (con puntero real)
 * eleva la tarjeta y hace zoom suave a la foto.
 */
const ProjectCardContent: React.FC<ProjectCardContentProps> = React.memo(
  ({ image = "", residencial, address, year, client, href, isLCP, loading, fetchPriority }) => {
    const { loaded, onLoad, onError, reveal } = useImageReveal();
    const locationAndYear = [address, year].filter(Boolean).join(" · ");
    const showClient = Boolean(client) && client !== residencial;

    return (
      <Box
        as="article"
        position="relative"
        w="full"
        borderRadius="card"
        borderWidth="1px"
        borderColor="border.default"
        bg="bg.surface"
        overflow="hidden"
        isolation="isolate"
        boxShadow="sm"
        css={{
          contentVisibility: "auto",
          // Mismo alto aproximado que los skeletons: evita el salto al recorrer la lista.
          containIntrinsicSize: "auto 360px",
          // Foco de teclado visible alrededor de toda la tarjeta (el enlace cubre el card).
          "&:has(a:focus-visible)": {
            outline: "2px solid var(--chakra-colors-ring-primary)",
            outlineOffset: "2px",
          },
          // Elevación y zoom de la foto solo con puntero real: en táctil el hover queda "pegado".
          "@media (hover: hover) and (pointer: fine)": {
            "&:hover": { transform: "translateY(-4px) translateZ(0)", boxShadow: "var(--chakra-shadows-cardLift)" },
            "&:hover [data-project-photo] img": { transform: "scale(1.04)" },
            // Con el puntero encima, pulsar debe ganar al hover (mayor especificidad que `&:hover`).
            "&:hover:active": { transform: "scale(0.98) translateZ(0)", transition: "transform 100ms ease-out" },
          },
          // Respuesta al pulsar: instantánea (100 ms) y sin esperar a soltar (táctil y teclado).
          "&:active": { transform: "scale(0.98) translateZ(0)", transition: "transform 100ms ease-out" },
          // Movimiento reducido: sin desplazamientos ni zoom; el feedback pasa a un fundido de borde.
          "@media (prefers-reduced-motion: reduce)": {
            transition: "border-color 200ms ease, box-shadow 200ms ease",
            "&:hover, &:active, &:hover:active": { transform: "none", borderColor: "var(--chakra-colors-border-strong)" },
            "&:hover [data-project-photo] img": { transform: "none" },
          },
        }}
        // Las transiciones parten del valor actual, así que se pueden interrumpir a mitad (hover → pulsar).
        transition={`transform 0.35s ${EASE}, box-shadow 0.35s ${EASE}`}
      >
        {/* Un solo enlace envuelve toda la tarjeta: el clic en foto, texto o botón navega y no depende de
            hit-testing de pseudo-elementos (que fallaba al pulsar con la tarjeta en movimiento). */}
        <RouterLink
          href={href}
          transitionTypes={["nav-forward"]}
          aria-label={`Ver la obra completa: ${residencial}${locationAndYear ? `, ${locationAndYear}` : ""}`}
          style={{ display: "block", color: "inherit", textDecoration: "none" }}
        >
        {/* Foto */}
        <Box data-project-photo="" position="relative" h={PHOTO_HEIGHT} bg="bg.subtle" overflow="hidden">
          <ImageRevealSkeleton loaded={loaded} />
          <Box position="absolute" inset={0} {...reveal}>
            <ResponsiveImage
              src={image}
              alt={`Proyecto ${residencial}`}
              w="full"
              h="full"
              objectFit="cover"
              loading={loading || (isLCP ? "eager" : "lazy")}
              isLCP={isLCP}
              fetchPriority={fetchPriority}
              // Grilla: 1 columna en móvil (ancho menos paddings), 2 desde md, 3 desde lg.
              sizes="(min-width: 992px) 33vw, (min-width: 768px) 50vw, calc(100vw - 32px)"
              onLoad={onLoad}
              onError={onError}
              fallback={
                <Box
                  position="absolute"
                  inset={0}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  bg="bg.subtle"
                  color="text.muted"
                  role="img"
                  aria-label={`Foto no disponible: ${residencial}`}
                >
                  <ImageOff size={32} aria-hidden="true" />
                </Box>
              }
              transition={`transform 0.55s ${EASE}`}
            />
          </Box>
        </Box>

        {/* Texto y botón */}
        <VStack align="stretch" gap="3.5" p="5">
          <Box minW={0}>
            <Text
              fontSize="xs"
              fontWeight="700"
              letterSpacing="0.12em"
              textTransform="uppercase"
              color="text.muted"
              truncate
            >
              {locationAndYear}
            </Text>
            <Heading
              as="h3"
              fontSize="lg"
              color="text.heading"
              fontWeight="700"
              letterSpacing="tight"
              mt="1"
              lineClamp={1}
            >
              {residencial}
            </Heading>
            {showClient && (
              <Text fontSize="xs" color="text.muted" truncate mt="0.5">
                {client}
              </Text>
            )}
          </Box>

          {/* Aspecto de botón sobre un `span`: dentro de un enlace no puede haber otro control interactivo. */}
          <Button
            asChild
            variant="primary"
            size="sm"
            minH={TOUCH_MIN}
            minW={TOUCH_MIN}
            h={TOUCH_MIN}
            borderRadius="full"
            w="full"
          >
            <span>
              Ver obra completa
              <ArrowUpRight size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
            </span>
          </Button>
        </VStack>
        </RouterLink>
      </Box>
    );
  },
);

ProjectCardContent.displayName = "ProjectCardContent";

export default ProjectCardContent;
