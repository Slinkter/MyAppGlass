"use client";

import React from "react";
import * as m from "motion/react-m";
import { Box, Flex, Heading, HStack, Text, VStack, chakra } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight, ImageOff, Maximize2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import type { NormalizedPhoto } from "./projectPhotos";

const STAGE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface ProjectGalleryStageProps {
  title: string;
  photos: NormalizedPhoto[];
  activePhoto: NormalizedPhoto | null;
  safeIdx: number;
  onSelectPhoto: (index: number) => void;
  onStepPhoto: (delta: number) => void;
  onOpenLightbox: () => void;
}

export const ProjectGalleryStage: React.FC<ProjectGalleryStageProps> = ({
  title,
  photos,
  activePhoto,
  safeIdx,
  onSelectPhoto,
  onStepPhoto,
  onOpenLightbox,
}) => {
  if (!activePhoto) {
    /* Placeholder de marca cuando el proyecto aún no tiene fotografías cargadas */
    return (
      <Flex
        direction="column"
        align="center"
        justify="center"
        gap="3"
        w="full"
        aspectRatio={{ base: "4 / 3", md: "16 / 9" }}
        maxH={{ md: "520px" }}
        p="8"
        textAlign="center"
        borderRadius="modal"
        borderWidth="1px"
        borderColor="border.default"
        bg="brand.ink"
        color="white"
        _dark={{ bg: "titanio.800", borderColor: "titanio.borderStrong" }}
        role="img"
        aria-label={`Fotografías de ${title} próximamente`}
      >
        <Flex
          boxSize="14"
          borderRadius="full"
          bg="whiteAlpha.150"
          align="center"
          justify="center"
          color="whiteAlpha.800"
        >
          <ImageOff size={26} aria-hidden="true" />
        </Flex>
        <VStack gap="1">
          <Text
            fontSize="xs"
            fontFamily="mono"
            color="whiteAlpha.700"
            letterSpacing="0.14em"
            textTransform="uppercase"
          >
            {companyData.razonSocial}
          </Text>
          <Heading as="h2" fontFamily="heading" fontSize={{ base: "xl", md: "2xl" }} color="white">
            {title}
          </Heading>
          <Text fontSize="sm" color="whiteAlpha.800" maxW="md">
            Galería fotográfica en actualización. Puede consultar la ubicación de esta obra en la pestaña Mapa.
          </Text>
        </VStack>
      </Flex>
    );
  }

  return (
    <VStack align="stretch" gap="3.5">
      {/* Visor principal estilo Cinema */}
      <Box
        position="relative"
        w="full"
        aspectRatio={{ base: "4 / 3", md: "16 / 9" }}
        maxH={{ md: "620px" }}
        borderRadius="modal"
        overflow="hidden"
        bg="brand.ink"
        borderWidth="1px"
        borderColor="border.default"
      >
        <m.img
          key={activePhoto.id}
          src={activePhoto.src}
          alt={activePhoto.alt}
          fetchPriority="high"
          decoding="async"
          initial={{ opacity: 0.35, scale: 1.015 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.32, ease: STAGE_EASE }}
          onClick={onOpenLightbox}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            cursor: "zoom-in",
          }}
        />

        <Box
          position="absolute"
          inset="0"
          bgGradient="to-t"
          gradientFrom="blackAlpha.700"
          gradientVia="transparent"
          gradientTo="transparent"
          pointerEvents="none"
        />

        <Flex
          position="absolute"
          insetX={{ base: "3", md: "5" }}
          bottom={{ base: "3", md: "4" }}
          justify="space-between"
          align="center"
          gap="3"
        >
          <Box
            px="3"
            py="1.5"
            borderRadius="full"
            bg="blackAlpha.700"
            color="white"
            fontSize="xs"
            fontFamily="mono"
            fontWeight="600"
          >
            {safeIdx + 1} / {photos.length}
          </Box>

          <HStack gap="2">
            {photos.length > 1 && (
              <>
                <Button
                  variant="outline"
                  size="xs"
                  minH="11"
                  minW="11"
                  borderRadius="full"
                  bg="bg.surface"
                  onClick={() => onStepPhoto(-1)}
                  aria-label="Fotografía anterior"
                >
                  <ChevronLeft size={17} />
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  minH="11"
                  minW="11"
                  borderRadius="full"
                  bg="bg.surface"
                  onClick={() => onStepPhoto(1)}
                  aria-label="Siguiente fotografía"
                >
                  <ChevronRight size={17} />
                </Button>
              </>
            )}
            <Button
              variant="outline"
              size="xs"
              minH="11"
              minW="11"
              borderRadius="full"
              bg="bg.surface"
              onClick={onOpenLightbox}
              aria-label="Ver fotografía a pantalla completa"
            >
              <Maximize2 size={15} />
            </Button>
          </HStack>
        </Flex>
      </Box>

      {/* Tira horizontal scrollable de miniaturas */}
      {photos.length > 1 && (
        <HStack
          gap="2.5"
          overflowX="auto"
          pb="1.5"
          css={{ scrollSnapType: "x proximity", scrollbarWidth: "thin" }}
          aria-label="Miniaturas de la obra"
        >
          {photos.map((p, idx) => {
            const isCurrent = idx === safeIdx;
            return (
              <chakra.button
                key={p.id}
                type="button"
                flexShrink={0}
                w={{ base: "24", md: "32" }}
                aspectRatio="4 / 3"
                borderRadius="field"
                overflow="hidden"
                borderWidth="2px"
                borderColor={isCurrent ? "brand.coral" : "border.default"}
                opacity={isCurrent ? 1 : 0.65}
                cursor="pointer"
                bg="bg.subtle"
                transition="opacity 180ms ease, border-color 180ms ease, transform 180ms ease"
                _hover={{ opacity: 1, transform: "translateY(-2px)" }}
                _focusVisible={{
                  outline: "2px solid",
                  outlineColor: "ring.primary",
                  outlineOffset: "2px",
                }}
                css={{ scrollSnapAlign: "start" }}
                aria-label={`Ver fotografía ${idx + 1} de ${photos.length}`}
                aria-current={isCurrent ? "true" : undefined}
                onClick={() => onSelectPhoto(idx)}
              >
                <chakra.img
                  src={p.thumbSrc}
                  alt={p.alt}
                  w="full"
                  h="full"
                  objectFit="cover"
                  loading="lazy"
                />
              </chakra.button>
            );
          })}
        </HStack>
      )}
    </VStack>
  );
};
