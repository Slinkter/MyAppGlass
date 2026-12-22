"use client";
/**
 * @file ProjectCardContent.tsx
 * @description Tarjeta de proyecto (variante Fotografía a Sangre 4:5): imagen a formato completo,
 * píldora de año arriba a la izquierda, velo inferior legible, título Lora en blanco y acción circular.
 * Un solo enlace envuelve toda la tarjeta con `transitionTypes={["nav-forward"]}`.
 */

import React from "react";
import RouterLink from "next/link";
import * as m from "motion/react-m";
import { Box, Flex, Heading, Text, VStack } from "@chakra-ui/react";
import { ArrowUpRight, ImageOff } from "lucide-react";
import ResponsiveImage from "@shared/components/Image/ResponsiveImage";
import { ImageRevealSkeleton } from "@shared/components/Image/ImageReveal";
import { useImageReveal } from "@shared/components/Image/useImageReveal";

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PHOTO_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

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
 * @description Estructura visual de la tarjeta de proyecto (Fotografía a Sangre 4:5, coherente con ServiceCard).
 */
const ProjectCardContent: React.FC<ProjectCardContentProps> = React.memo(
  ({ image = "", residencial, address, year, client, href, isLCP, loading, fetchPriority }) => {
    const { loaded, onLoad, onError, reveal } = useImageReveal();
    const locationAndYear = [address, year].filter(Boolean).join(" · ");
    const showClient = Boolean(client) && client !== residencial;

    return (
      <m.article
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.24, ease: CARD_EASE }}
        style={{ width: "100%", height: "100%" }}
      >
        <Box
          role="group"
          position="relative"
          w="full"
          aspectRatio="4 / 5"
          borderRadius="card"
          overflow="hidden"
          bg="brand.ink"
          isolation="isolate"
          css={{
            contentVisibility: "auto",
            containIntrinsicSize: "auto 420px",
            "&:has(a:focus-visible)": {
              outline: "2px solid var(--chakra-colors-ring-primary)",
              outlineOffset: "2px",
            },
            "@media (hover: hover) and (pointer: fine)": {
              "&:hover [data-project-photo] img": { transform: "scale(1.05)" },
              "&:hover [data-project-cta]": { transform: "scale(1.08)" },
            },
            "@media (prefers-reduced-motion: reduce)": {
              "&:hover [data-project-photo] img": { transform: "none" },
              "&:hover [data-project-cta]": { transform: "none" },
            },
          }}
        >
          <RouterLink
            href={href}
            transitionTypes={["nav-forward"]}
            aria-label={`Ver la obra completa: ${residencial}${locationAndYear ? `, ${locationAndYear}` : ""}`}
            style={{ display: "block", width: "100%", height: "100%", color: "inherit", textDecoration: "none" }}
          >
            {/* Foto a sangre */}
            <Box data-project-photo="" position="relative" w="full" h="full">
              <ImageRevealSkeleton loaded={loaded} />
              <Box position="absolute" inset="0" {...reveal}>
                <ResponsiveImage
                  src={image}
                  alt={`Proyecto ${residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  loading={loading || (isLCP ? "eager" : "lazy")}
                  isLCP={isLCP}
                  fetchPriority={fetchPriority}
                  sizes="(min-width: 992px) 33vw, (min-width: 768px) 50vw, calc(100vw - 32px)"
                  onLoad={onLoad}
                  onError={onError}
                  fallback={
                    <Box
                      position="absolute"
                      inset="0"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      bg="brand.ink"
                      color="whiteAlpha.700"
                      role="img"
                      aria-label={`Foto no disponible: ${residencial}`}
                    >
                      <ImageOff size={32} aria-hidden="true" />
                    </Box>
                  }
                  transition={`transform 500ms ${PHOTO_EASE}`}
                />
              </Box>
            </Box>

            {/* Velo inferior para contraste sólido del texto blanco sobre cualquier fachada */}
            <Box
              position="absolute"
              inset="0"
              bgGradient="to-t"
              gradientFrom="blackAlpha.800"
              gradientVia="blackAlpha.300"
              gradientTo="blackAlpha.200"
              pointerEvents="none"
            />

            {/* Píldora de año arriba a la izquierda */}
            {Boolean(year) && (
              <Box position="absolute" top="4" left="4">
                <Box
                  px="3"
                  py="1"
                  borderRadius="full"
                  bg="blackAlpha.600"
                  color="white"
                  fontSize="xs"
                  fontWeight="600"
                  fontFamily="mono"
                >
                  {year}
                </Box>
              </Box>
            )}

            {/* Información y acción circular */}
            <Flex position="absolute" insetX="0" bottom="0" p="5" justify="space-between" align="end" gap="3">
              <VStack align="start" gap="1" minW="0">
                {Boolean(address) && (
                  <Text fontSize="xs" color="whiteAlpha.800" fontWeight="500" truncate maxW="full">
                    {address}
                  </Text>
                )}
                <Heading
                  as="h3"
                  fontFamily="heading"
                  fontSize={{ base: "xl", md: "2xl" }}
                  color="white"
                  lineHeight="1.15"
                  lineClamp={2}
                >
                  {residencial}
                </Heading>
                {showClient && (
                  <Text fontSize="xs" color="whiteAlpha.700" truncate maxW="full">
                    {client}
                  </Text>
                )}
              </VStack>

              <Flex
                data-project-cta=""
                boxSize="11"
                flexShrink={0}
                borderRadius="full"
                bg="white"
                color="brand.ink"
                align="center"
                justify="center"
                transition="transform 220ms ease"
                aria-hidden="true"
              >
                <ArrowUpRight size={18} />
              </Flex>
            </Flex>
          </RouterLink>
        </Box>
      </m.article>
    );
  },
);

ProjectCardContent.displayName = "ProjectCardContent";

export default ProjectCardContent;
