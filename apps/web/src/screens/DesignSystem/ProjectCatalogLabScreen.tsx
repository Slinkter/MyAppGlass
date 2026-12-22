"use client";

/**
 * @file ProjectCatalogLabScreen.tsx
 * @description Laboratorio aislado (`/design-system/catalogo-proyecto`) para comparar 10 variantes
 * modernas del catálogo/álbum de obra de `/proyectos/14` (Residencial Palmer) sin afectar el sitio actual.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import RouterLink from "next/link";
import * as m from "motion/react-m";
import { Box, Container, Flex, Grid, Heading, HStack, SimpleGrid, Text, VStack, chakra } from "@chakra-ui/react";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  PALMER_PHOTOS,
  PROJECT_CATALOG_VARIANTS,
  type ProjectCatalogVariantId,
} from "./projectCatalogLabData";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ProjectCatalogLabScreen: React.FC = () => {
  const [variant, setVariant] = useState<ProjectCatalogVariantId>("bento-editorial");
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const activeMeta = useMemo(
    () => PROJECT_CATALOG_VARIANTS.find((v) => v.id === variant) ?? PROJECT_CATALOG_VARIANTS[0],
    [variant],
  );

  const photos = PALMER_PHOTOS;
  const activePhoto = photos[activeIdx] ?? photos[0];
  const lightboxPhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  const stepActive = useCallback(
    (delta: number) => setActiveIdx((i) => (i + delta + photos.length) % photos.length),
    [photos.length],
  );

  const stepLightbox = useCallback(
    (delta: number) => setLightboxIdx((i) => (i === null ? null : (i + delta + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, stepLightbox]);

  const scrollCarousel = useCallback((dir: number) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 420, behavior: "smooth" });
  }, []);

  const renderGallery = () => {
    switch (variant) {
      /* 01 · Bento Editorial 2×2 */
      case "bento-editorial":
        return (
          <SimpleGrid columns={{ base: 2, md: 4 }} gap="3" gridAutoFlow="dense">
            {photos.map((photo, idx) => {
              const isHero = idx === 0;
              return (
                <m.button
                  key={photo.id}
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  onClick={() => setLightboxIdx(idx)}
                  style={{
                    gridColumn: isHero ? "span 2" : undefined,
                    gridRow: isHero ? "span 2" : undefined,
                    padding: 0,
                    border: 0,
                    background: "none",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <Box
                    position="relative"
                    w="full"
                    h="full"
                    aspectRatio={isHero ? { base: "4 / 3", md: "auto" } : "4 / 3"}
                    borderRadius="card"
                    overflow="hidden"
                    bg="bg.subtle"
                    borderWidth="1px"
                    borderColor="border.default"
                  >
                    <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                    <Box
                      position="absolute"
                      bottom="2.5"
                      left="2.5"
                      px="2.5"
                      py="0.5"
                      borderRadius="full"
                      bg="blackAlpha.600"
                      color="white"
                      fontSize="xs"
                      fontFamily="mono"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </Box>
                  </Box>
                </m.button>
              );
            })}
          </SimpleGrid>
        );

      /* 02 · Escenario + Filmstrip */
      case "escenario-filmstrip":
        return (
          <VStack align="stretch" gap="3">
            <Box position="relative" aspectRatio="16 / 10" borderRadius="modal" overflow="hidden" bg="brand.ink">
              <m.img
                key={activePhoto.id}
                src={activePhoto.src}
                alt={activePhoto.alt}
                initial={{ opacity: 0.35, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <HStack position="absolute" insetX="4" bottom="4" justify="space-between">
                <HStack gap="2">
                  <Button variant="outline" size="sm" minH="10" borderRadius="full" bg="bg.surface" onClick={() => stepActive(-1)} aria-label="Foto anterior">
                    <ChevronLeft size={16} />
                  </Button>
                  <Button variant="outline" size="sm" minH="10" borderRadius="full" bg="bg.surface" onClick={() => stepActive(1)} aria-label="Siguiente foto">
                    <ChevronRight size={16} />
                  </Button>
                </HStack>
                <HStack gap="2">
                  <Box px="3" py="1.5" borderRadius="full" bg="blackAlpha.700" color="white" fontSize="xs" fontFamily="mono">
                    {activeIdx + 1} / {photos.length}
                  </Box>
                  <Button variant="outline" size="sm" minH="10" borderRadius="full" bg="bg.surface" onClick={() => setLightboxIdx(activeIdx)} aria-label="Ampliar foto">
                    <Maximize2 size={15} />
                  </Button>
                </HStack>
              </HStack>
            </Box>

            <HStack gap="2.5" overflowX="auto" pb="1">
              {photos.map((photo, idx) => (
                <chakra.button
                  key={photo.id}
                  type="button"
                  flexShrink={0}
                  w="24"
                  aspectRatio="4 / 3"
                  borderRadius="field"
                  overflow="hidden"
                  borderWidth="2px"
                  borderColor={idx === activeIdx ? "brand.coral" : "border.default"}
                  opacity={idx === activeIdx ? 1 : 0.65}
                  cursor="pointer"
                  onClick={() => setActiveIdx(idx)}
                  transition="opacity 180ms ease, border-color 180ms ease"
                  _hover={{ opacity: 1 }}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                </chakra.button>
              ))}
            </HStack>
          </VStack>
        );

      /* 03 · Split + Columna Lateral (coherente con /servicios/ventana) */
      case "split-miniaturas":
        return (
          <Grid templateColumns={{ base: "1fr", md: "minmax(0, 1fr) 116px" }} gap="4" alignItems="start">
            <Box
              position="relative"
              aspectRatio="4 / 3"
              borderRadius="modal"
              overflow="hidden"
              bg="brand.ink"
              cursor="pointer"
              onClick={() => setLightboxIdx(activeIdx)}
            >
              <m.img
                key={activePhoto.id}
                src={activePhoto.src}
                alt={activePhoto.alt}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.28, ease: EASE }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <Box position="absolute" bottom="3" right="3" px="3" py="1" borderRadius="full" bg="blackAlpha.700" color="white" fontSize="xs" fontFamily="mono">
                {activePhoto.code} · {activeIdx + 1}/{photos.length}
              </Box>
            </Box>

            <VStack align="stretch" gap="2" maxH={{ md: "520px" }} overflowY="auto" pr="1">
              {photos.map((photo, idx) => (
                <chakra.button
                  key={photo.id}
                  type="button"
                  w="full"
                  aspectRatio="4 / 3"
                  borderRadius="field"
                  overflow="hidden"
                  borderWidth="2px"
                  borderColor={idx === activeIdx ? "brand.primary" : "border.default"}
                  opacity={idx === activeIdx ? 1 : 0.65}
                  cursor="pointer"
                  flexShrink={0}
                  onClick={() => setActiveIdx(idx)}
                  _hover={{ opacity: 1 }}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                </chakra.button>
              ))}
            </VStack>
          </Grid>
        );

      /* 04 · Masonry Arquitectónico */
      case "masonry-arquitectura":
        return (
          <Box css={{ columnCount: 2, columnGap: "16px", "@media (min-width: 768px)": { columnCount: 3 } }}>
            {photos.map((photo, idx) => (
              <Box key={photo.id} mb="4" css={{ breakInside: "avoid" }}>
                <chakra.button
                  type="button"
                  w="full"
                  display="block"
                  borderRadius="card"
                  overflow="hidden"
                  borderWidth="1px"
                  borderColor="border.default"
                  bg="bg.subtle"
                  cursor="pointer"
                  onClick={() => setLightboxIdx(idx)}
                  transition="transform 240ms ease"
                  _hover={{ transform: "translateY(-3px)" }}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="auto" display="block" />
                </chakra.button>
              </Box>
            ))}
          </Box>
        );

      /* 05 · Carrusel Cinemático (Snap Peek) */
      case "carrusel-snap":
        return (
          <VStack align="stretch" gap="3">
            <HStack justify="space-between">
              <Text fontSize="xs" fontFamily="mono" color="text.muted">
                Deslice horizontalmente · {photos.length} fotografías
              </Text>
              <HStack gap="2">
                <Button variant="outline" size="xs" minH="9" borderRadius="full" onClick={() => scrollCarousel(-1)} aria-label="Desplazar izquierda">
                  <ChevronLeft size={15} />
                </Button>
                <Button variant="outline" size="xs" minH="9" borderRadius="full" onClick={() => scrollCarousel(1)} aria-label="Desplazar derecha">
                  <ChevronRight size={15} />
                </Button>
              </HStack>
            </HStack>

            <HStack
              ref={carouselRef}
              gap="4"
              overflowX="auto"
              pb="2"
              css={{ scrollSnapType: "x mandatory", scrollbarWidth: "thin" }}
            >
              {photos.map((photo, idx) => (
                <chakra.button
                  key={photo.id}
                  type="button"
                  flexShrink={0}
                  w={{ base: "82%", md: "58%" }}
                  aspectRatio="4 / 3"
                  borderRadius="modal"
                  overflow="hidden"
                  position="relative"
                  bg="brand.ink"
                  cursor="pointer"
                  css={{ scrollSnapAlign: "start" }}
                  onClick={() => setLightboxIdx(idx)}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                  <Box position="absolute" bottom="3" left="3" px="3" py="1" borderRadius="full" bg="blackAlpha.700" color="white" fontSize="xs" fontFamily="mono">
                    {photo.code}
                  </Box>
                </chakra.button>
              ))}
            </HStack>
          </VStack>
        );

      /* 06 · Grilla 4:5 Fotografía a Sangre */
      case "grilla-4-5":
        return (
          <SimpleGrid columns={{ base: 2, md: 3 }} gap="4">
            {photos.map((photo, idx) => (
              <m.button
                key={photo.id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.22, ease: EASE }}
                onClick={() => setLightboxIdx(idx)}
                style={{ padding: 0, border: 0, background: "none", cursor: "pointer", textAlign: "left" }}
              >
                <Box position="relative" aspectRatio="4 / 5" borderRadius="card" overflow="hidden" bg="brand.ink">
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                  <Box
                    position="absolute"
                    inset="0"
                    bgGradient="to-t"
                    gradientFrom="blackAlpha.700"
                    gradientVia="transparent"
                    gradientTo="transparent"
                    pointerEvents="none"
                  />
                  <HStack position="absolute" insetX="3.5" bottom="3" justify="space-between" color="white">
                    <Text fontSize="xs" fontFamily="mono" fontWeight="600">
                      {photo.code}
                    </Text>
                    <Maximize2 size={14} aria-hidden="true" />
                  </HStack>
                </Box>
              </m.button>
            ))}
          </SimpleGrid>
        );

      /* 07 · Revista Asimétrica */
      case "revista-asimetrica":
        return (
          <VStack align="stretch" gap="4">
            <chakra.button
              type="button"
              w="full"
              aspectRatio={{ base: "16 / 10", md: "21 / 9" }}
              borderRadius="modal"
              overflow="hidden"
              bg="brand.ink"
              cursor="pointer"
              onClick={() => setLightboxIdx(0)}
            >
              <chakra.img src={photos[0].src} alt={photos[0].alt} w="full" h="full" objectFit="cover" />
            </chakra.button>

            <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
              {photos.slice(1, 3).map((photo, i) => (
                <chakra.button
                  key={photo.id}
                  type="button"
                  aspectRatio="4 / 3"
                  borderRadius="card"
                  overflow="hidden"
                  bg="bg.subtle"
                  cursor="pointer"
                  onClick={() => setLightboxIdx(i + 1)}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                </chakra.button>
              ))}
            </SimpleGrid>

            <SimpleGrid columns={{ base: 2, md: 4 }} gap="3">
              {photos.slice(3).map((photo, i) => (
                <chakra.button
                  key={photo.id}
                  type="button"
                  aspectRatio="1 / 1"
                  borderRadius="card"
                  overflow="hidden"
                  bg="bg.subtle"
                  cursor="pointer"
                  onClick={() => setLightboxIdx(i + 3)}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                </chakra.button>
              ))}
            </SimpleGrid>
          </VStack>
        );

      /* 08 · Hoja de Contacto Técnica */
      case "contact-sheet":
        return (
          <SimpleGrid columns={{ base: 2, md: 4 }} gap="4">
            {photos.map((photo, idx) => (
              <chakra.button
                key={photo.id}
                type="button"
                textAlign="left"
                bg="bg.surface"
                p="2"
                borderRadius="card"
                borderWidth="1px"
                borderColor="border.default"
                cursor="pointer"
                transition="border-color 200ms ease"
                _hover={{ borderColor: "brand.coral" }}
                onClick={() => setLightboxIdx(idx)}
              >
                <Box aspectRatio="4 / 3" borderRadius="field" overflow="hidden" bg="bg.subtle">
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                </Box>
                <HStack justify="space-between" pt="2" px="1">
                  <Text fontSize="xs" fontFamily="mono" fontWeight="600" color="text.heading">
                    {photo.code}
                  </Text>
                  <Text fontSize="xs" color="text.muted">
                    #{idx + 1}
                  </Text>
                </HStack>
              </chakra.button>
            ))}
          </SimpleGrid>
        );

      /* 09 · Visor 70 % + Grilla 30 % */
      case "visor-grilla-lateral":
        return (
          <Grid templateColumns={{ base: "1fr", lg: "2.2fr 1fr" }} gap="4" alignItems="start">
            <Box
              position="relative"
              aspectRatio="4 / 3"
              borderRadius="modal"
              overflow="hidden"
              bg="brand.ink"
              cursor="pointer"
              onClick={() => setLightboxIdx(activeIdx)}
            >
              <m.img
                key={activePhoto.id}
                src={activePhoto.src}
                alt={activePhoto.alt}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.28, ease: EASE }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <Box position="absolute" bottom="4" left="4" px="3" py="1" borderRadius="full" bg="blackAlpha.700" color="white" fontSize="xs">
                {activePhoto.alt}
              </Box>
            </Box>

            <SimpleGrid columns={{ base: 4, lg: 2 }} gap="2.5" maxH={{ lg: "520px" }} overflowY="auto">
              {photos.map((photo, idx) => (
                <chakra.button
                  key={photo.id}
                  type="button"
                  aspectRatio="4 / 3"
                  borderRadius="field"
                  overflow="hidden"
                  borderWidth="2px"
                  borderColor={idx === activeIdx ? "brand.coral" : "border.default"}
                  opacity={idx === activeIdx ? 1 : 0.7}
                  cursor="pointer"
                  onClick={() => setActiveIdx(idx)}
                  _hover={{ opacity: 1 }}
                >
                  <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                </chakra.button>
              ))}
            </SimpleGrid>
          </Grid>
        );

      /* 10 · 2 Columnas Grandes de Estudio */
      case "dos-columnas-grandes":
        return (
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="6">
            {photos.map((photo, idx) => (
              <m.button
                key={photo.id}
                type="button"
                whileHover={{ y: -3 }}
                transition={{ duration: 0.24, ease: EASE }}
                onClick={() => setLightboxIdx(idx)}
                style={{ padding: 0, border: 0, background: "none", cursor: "pointer", textAlign: "left" }}
              >
                <VStack align="stretch" gap="2">
                  <Box aspectRatio="4 / 3" borderRadius="modal" overflow="hidden" bg="bg.subtle">
                    <chakra.img src={photo.src} alt={photo.alt} w="full" h="full" objectFit="cover" />
                  </Box>
                  <HStack justify="space-between" px="1">
                    <Text fontSize="xs" color="text.muted">
                      {photo.alt}
                    </Text>
                    <Text fontSize="xs" fontFamily="mono" color="text.muted">
                      {photo.code}
                    </Text>
                  </HStack>
                </VStack>
              </m.button>
            ))}
          </SimpleGrid>
        );
    }
  };

  return (
    <Box bg="bg.canvas" minH="100dvh" py={{ base: "6", lg: "10" }}>
      <Container maxW="7xl" px={{ base: "4", lg: "8" }}>
        <Flex
          justify="space-between"
          align={{ base: "start", lg: "center" }}
          direction={{ base: "column", lg: "row" }}
          gap="4"
          mb="8"
        >
          <VStack align="start" gap="1.5">
            <HStack gap="2" wrap="wrap">
              <Badge variant="chipInk">Laboratorio Álbum de Obra</Badge>
              <Badge variant="chip">Residencial Palmer · Breña (11 fotos)</Badge>
            </HStack>
            <Heading as="h1" fontFamily="heading" fontSize={{ base: "2xl", lg: "3xl" }} color="text.heading">
              10 variantes para el catálogo de /proyectos/14
            </Heading>
            <Text fontSize="sm" color="text.muted" maxW="2xl">
              Elige una propuesta a la izquierda para previsualizar el álbum real de Palmer sin afectar la página publicada. Haz clic en cualquier foto para probar el visor ampliado.
            </Text>
          </VStack>

          <HStack gap="2" wrap="wrap">
            <Button asChild variant="outline" size="sm" minH="11">
              <RouterLink href="/proyectos/14">
                Ver /proyectos/14 real
                <ExternalLink size={15} aria-hidden="true" />
              </RouterLink>
            </Button>
            <Button asChild variant="ghost" size="sm" minH="11">
              <RouterLink href="/design-system">
                <ArrowLeft size={15} aria-hidden="true" />
                Design System
              </RouterLink>
            </Button>
          </HStack>
        </Flex>

        <Grid templateColumns={{ base: "1fr", lg: "300px minmax(0, 1fr)" }} gap="6" alignItems="start">
          {/* Selector de las 10 variantes */}
          <VStack
            align="stretch"
            gap="1.5"
            p="3"
            bg="bg.surface"
            borderRadius="card"
            borderWidth="1px"
            borderColor="border.default"
          >
            {PROJECT_CATALOG_VARIANTS.map((item) => {
              const isSelected = item.id === variant;
              return (
                <chakra.button
                  key={item.id}
                  type="button"
                  onClick={() => setVariant(item.id)}
                  textAlign="left"
                  w="full"
                  p="3"
                  borderRadius="field"
                  borderWidth="1px"
                  borderColor={isSelected ? "brand.primary" : "transparent"}
                  bg={isSelected ? "bg.subtle" : "transparent"}
                  cursor="pointer"
                  transition="background-color 150ms ease, border-color 150ms ease"
                  _hover={{ bg: "bg.subtle" }}
                  _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
                  aria-pressed={isSelected}
                >
                  <HStack justify="space-between" align="center" mb="0.5">
                    <HStack gap="2" minW="0">
                      <Text fontSize="xs" fontWeight="700" fontFamily="mono" color={isSelected ? "text.heading" : "text.muted"}>
                        {item.number}
                      </Text>
                      <Text fontSize="sm" fontWeight="600" color="text.heading" truncate>
                        {item.name}
                      </Text>
                    </HStack>
                    {item.recommended && <Badge variant="chipSuccess">Top</Badge>}
                  </HStack>
                  <Text fontSize="xs" color="text.muted" lineClamp={2}>
                    {item.summary}
                  </Text>
                </chakra.button>
              );
            })}
          </VStack>

          {/* Escenario de previsualización */}
          <VStack align="stretch" gap="5" minW="0">
            <Box p="5" bg="bg.surface" borderRadius="card" borderWidth="1px" borderColor="border.default">
              <HStack gap="2" wrap="wrap" mb="1.5">
                <Badge variant="chipInk">Variante {activeMeta.number}</Badge>
                <Badge variant="chip">{activeMeta.tag}</Badge>
              </HStack>
              <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading">
                {activeMeta.name}
              </Heading>
              <Text fontSize="sm" color="text.muted" mt="1">
                {activeMeta.summary}
              </Text>
            </Box>

            <Box p={{ base: "4", md: "6" }} bg="bg.surface" borderRadius="modal" borderWidth="1px" borderColor="border.default">
              <HStack justify="space-between" mb="4" wrap="wrap" gap="2">
                <VStack align="start" gap="0.5">
                  <Text fontSize="xs" color="text.muted" fontFamily="mono">
                    BREÑA, LIMA · OBRA ENTREGADA
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="2xl" color="text.heading">
                    Residencial Palmer
                  </Heading>
                </VStack>
                <Badge variant="chip">{photos.length} fotografías</Badge>
              </HStack>

              {renderGallery()}
            </Box>
          </VStack>
        </Grid>
      </Container>

      {/* Lightbox interactivo */}
      {lightboxPhoto && lightboxIdx !== null && (
        <Flex
          position="fixed"
          inset="0"
          zIndex="overlay"
          bg="blackAlpha.900"
          align="center"
          justify="center"
          p={{ base: "4", md: "8" }}
          onClick={() => setLightboxIdx(null)}
        >
          <Box
            position="relative"
            maxW="5xl"
            w="full"
            onClick={(e) => e.stopPropagation()}
          >
            <HStack justify="space-between" mb="3" color="white">
              <Text fontSize="sm" fontFamily="mono">
                {lightboxPhoto.code} · {lightboxIdx + 1} / {photos.length}
              </Text>
              <Button variant="outline" size="sm" minH="10" borderRadius="full" bg="bg.surface" onClick={() => setLightboxIdx(null)} aria-label="Cerrar visor">
                <X size={16} />
              </Button>
            </HStack>
            <Box position="relative" borderRadius="card" overflow="hidden" bg="black" maxH="78dvh">
              <chakra.img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                w="full"
                maxH="78dvh"
                objectFit="contain"
              />
            </Box>
            <HStack justify="center" gap="3" mt="4">
              <Button variant="outline" size="sm" minH="10" borderRadius="full" bg="bg.surface" onClick={() => stepLightbox(-1)}>
                <ChevronLeft size={16} /> Anterior
              </Button>
              <Button variant="outline" size="sm" minH="10" borderRadius="full" bg="bg.surface" onClick={() => stepLightbox(1)}>
                Siguiente <ChevronRight size={16} />
              </Button>
            </HStack>
          </Box>
        </Flex>
      )}
    </Box>
  );
};

export default ProjectCatalogLabScreen;
