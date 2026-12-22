"use client";

import React from "react";
import RouterLink from "next/link";
import * as m from "motion/react-m";
import { Box, Flex, Heading, Text, VStack } from "@chakra-ui/react";
import { ArrowUpRight, ImageOff } from "lucide-react";
import ResponsiveImage from "@shared/components/Image/ResponsiveImage";
import { ImageRevealSkeleton } from "@shared/components/Image/ImageReveal";
import { useImageReveal } from "@shared/components/Image/useImageReveal";

export interface ServiceCardProps {
  image: string;
  name: string;
  category?: string;
  description?: string;
  plink: string;
  index?: number;
  onLoadComplete?: () => void;
  loading?: "lazy" | "eager";
  isLCP?: boolean;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PHOTO_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * @component ServiceCard
 * @description Tarjeta de servicio (variante Fotografía a Sangre 4:5): imagen a formato completo
 * con velo inferior legible, título Lora en blanco y acción circular.
 */
const ServiceCard: React.FC<ServiceCardProps> = React.memo(({
  image,
  name,
  category,
  plink,
  onLoadComplete,
  loading = "lazy",
  isLCP = false,
}) => {
  const { loaded, onLoad, onError, reveal } = useImageReveal();

  const handleLoad = React.useCallback(() => {
    onLoad();
    onLoadComplete?.();
  }, [onLoad, onLoadComplete]);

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
            "&:hover [data-service-photo] img": { transform: "scale(1.05)" },
            "&:hover [data-service-cta]": { transform: "scale(1.08)" },
          },
          "@media (prefers-reduced-motion: reduce)": {
            "&:hover [data-service-photo] img": { transform: "none" },
            "&:hover [data-service-cta]": { transform: "none" },
          },
        }}
      >
        <RouterLink
          href={plink}
          transitionTypes={["nav-forward"]}
          aria-label={`Ver servicio de ${name}`}
          style={{ display: "block", width: "100%", height: "100%", textDecoration: "none" }}
        >
          <Box data-service-photo="" position="relative" w="full" h="full">
            <ImageRevealSkeleton loaded={loaded} />
            <Box position="absolute" inset="0" {...reveal}>
              <ResponsiveImage
                src={image}
                alt={`Servicio de ${name} - Glass & Aluminum Company S.A.C.`}
                w="full"
                h="full"
                objectFit="cover"
                loading={isLCP ? "eager" : loading}
                isLCP={isLCP}
                fetchPriority={isLCP ? "high" : "auto"}
                sizes="(min-width: 992px) 33vw, (min-width: 768px) 50vw, calc(100vw - 32px)"
                onLoad={handleLoad}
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
                    aria-label={`Foto no disponible: ${name}`}
                  >
                    <ImageOff size={32} aria-hidden="true" />
                  </Box>
                }
                transition={`transform 500ms ${PHOTO_EASE}`}
              />
            </Box>
          </Box>

          {/* Velo inferior para contraste sólido del texto blanco sobre cualquier foto */}
          <Box
            position="absolute"
            inset="0"
            bgGradient="to-t"
            gradientFrom="blackAlpha.800"
            gradientVia="blackAlpha.300"
            gradientTo="transparent"
            pointerEvents="none"
          />

          <Flex position="absolute" insetX="0" bottom="0" p="5" justify="space-between" align="end" gap="3">
            <VStack align="start" gap="1" minW="0">
              {category && (
                <Text fontSize="xs" color="whiteAlpha.800" fontWeight="500" truncate maxW="full">
                  {category}
                </Text>
              )}
              <Heading as="h3" fontFamily="heading" fontSize={{ base: "xl", md: "2xl" }} color="white" lineHeight="1.15">
                {name}
              </Heading>
            </VStack>

            <Flex
              data-service-cta=""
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
});

ServiceCard.displayName = "ServiceCard";
export default ServiceCard;
