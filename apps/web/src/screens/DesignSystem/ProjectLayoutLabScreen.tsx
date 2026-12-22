"use client";

/**
 * @file ProjectLayoutLabScreen.tsx
 * @description Laboratorio completo (`/design-system/layout-proyecto`) con 10 variantes de layout
 * + estilo visual (Glassmorphism, Dark Neon, Editorial, Bento, Split Sticky, Brutalismo Suizo,
 * Cinema Dark, Minimalismo Escandinavo, Pestañas Animadas y Lujo Marino) para `/proyectos/14`.
 * Incluye fotos reales de Palmer, mapa Google Maps embebido, datos de la obra y animaciones Motion.
 */

import React, { useMemo, useState } from "react";
import RouterLink from "next/link";
import * as m from "motion/react-m";
import { Box, Container, Flex, Grid, Heading, HStack, SimpleGrid, Text, VStack, chakra } from "@chakra-ui/react";
import { ArrowLeft, Building2, Calendar, ChevronLeft, ChevronRight, ExternalLink, Image as ImageIcon, Map, MapPin, MessageCircle, Monitor, Smartphone } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  PALMER_PROJECT,
  PROJECT_LAYOUT_STYLES,
  type ProjectLayoutStyleId,
} from "./projectLayoutLabData";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${PALMER_PROJECT.lat},${PALMER_PROJECT.lng}&z=15&output=embed`;

const MapEmbed: React.FC<{ h?: string; radius?: string }> = ({ h = "240px", radius = "card" }) => (
  <Box w="full" h={h} borderRadius={radius} overflow="hidden" bg="bg.subtle" position="relative">
    <chakra.iframe
      title="Mapa de ubicación Residencial Palmer"
      src={MAP_EMBED_URL}
      w="full"
      h="full"
      border="0"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  </Box>
);

export const ProjectLayoutLabScreen: React.FC = () => {
  const [styleId, setStyleId] = useState<ProjectLayoutStyleId>("editorial-cinema-tabs");
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const [cinemaIdx, setCinemaIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"resumen" | "galeria" | "mapa">("resumen");
  const [heroMode, setHeroMode] = useState<"foto" | "mapa">("foto");

  const activeMeta = useMemo(
    () => PROJECT_LAYOUT_STYLES.find((s) => s.id === styleId) ?? PROJECT_LAYOUT_STYLES[0],
    [styleId],
  );

  const photos = PALMER_PROJECT.photos;
  const isMobilePreview = viewportMode === "mobile";

  const renderVariant = () => {
    switch (styleId) {
      /* 11 · Combinación: 03 Editorial + 07 Galería Cinema & Scroll Horizontal + 09 Botón Foto/Mapa */
      case "editorial-cinema-tabs": {
        const current = photos[cinemaIdx] ?? photos[0];
        return (
          <VStack
            align="stretch"
            gap="6"
            p={{ base: "4", md: "8" }}
            bg="bg.surface"
            borderRadius="modal"
            borderWidth="1px"
            borderColor="border.default"
          >
            {/* Cabecera estilo 03 Editorial + Toggle animado estilo 09 (Fotos / Mapa) */}
            <Flex
              direction="column"
              align="center"
              textAlign="center"
              gap="3"
            >
              <Text fontSize="xs" fontFamily="mono" color="text.muted" letterSpacing="0.16em">
                OBRA ENTREGADA · {PALMER_PROJECT.address.toUpperCase()} · {PALMER_PROJECT.year}
              </Text>
              <Heading
                as="h2"
                fontFamily="heading"
                fontSize={isMobilePreview ? "3xl" : { base: "3xl", md: "5xl" }}
                color="text.heading"
                lineHeight="1.06"
              >
                {PALMER_PROJECT.residencial}
              </Heading>
              <Text fontSize="sm" color="text.muted" maxW="xl">
                {PALMER_PROJECT.scope}
              </Text>

              {/* Botón segmentado animado (09) para alternar Foto principal <-> Mapa */}
              <HStack
                p="1"
                mt="1"
                bg="bg.subtle"
                borderRadius="full"
                borderWidth="1px"
                borderColor="border.default"
                gap="1"
              >
                <Button
                  size="sm"
                  minH="10"
                  px="5"
                  borderRadius="full"
                  variant={heroMode === "foto" ? "primary" : "ghost"}
                  onClick={() => setHeroMode("foto")}
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  Galería ({photos.length})
                </Button>
                <Button
                  size="sm"
                  minH="10"
                  px="5"
                  borderRadius="full"
                  variant={heroMode === "mapa" ? "primary" : "ghost"}
                  onClick={() => setHeroMode("mapa")}
                >
                  <Map size={15} aria-hidden="true" />
                  Mapa de ubicación
                </Button>
              </HStack>
            </Flex>

            {/* Escenario principal: alterna suavemente entre Visor Cinema (07) y Mapa Google */}
            <m.div
              key={heroMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              {heroMode === "foto" ? (
                <VStack align="stretch" gap="3.5">
                  {/* Foto principal estilo 07 Cinema */}
                  <Box
                    position="relative"
                    aspectRatio={isMobilePreview ? "4 / 3" : "16 / 9"}
                    borderRadius="modal"
                    overflow="hidden"
                    bg="brand.ink"
                  >
                    <m.img
                      key={current.id}
                      src={current.src}
                      alt={current.alt}
                      initial={{ opacity: 0.3, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.34, ease: EASE }}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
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
                    <Flex position="absolute" insetX={{ base: "3", md: "5" }} bottom={{ base: "3", md: "4" }} justify="space-between" align="center" gap="3">
                      <Box px="3" py="1" borderRadius="full" bg="blackAlpha.700" color="white" fontSize="xs" fontFamily="mono">
                        {current.code} · {cinemaIdx + 1} / {photos.length}
                      </Box>
                      <HStack gap="2">
                        <Button
                          variant="outline"
                          size="xs"
                          minH="10"
                          minW="10"
                          borderRadius="full"
                          bg="bg.surface"
                          onClick={() => setCinemaIdx((i) => (i - 1 + photos.length) % photos.length)}
                          aria-label="Foto anterior"
                        >
                          <ChevronLeft size={16} />
                        </Button>
                        <Button
                          variant="outline"
                          size="xs"
                          minH="10"
                          minW="10"
                          borderRadius="full"
                          bg="bg.surface"
                          onClick={() => setCinemaIdx((i) => (i + 1) % photos.length)}
                          aria-label="Siguiente foto"
                        >
                          <ChevronRight size={16} />
                        </Button>
                      </HStack>
                    </Flex>
                  </Box>

                  {/* Tira horizontal scrollable de miniaturas (07 Cinema) */}
                  <HStack
                    gap="2.5"
                    overflowX="auto"
                    pb="1.5"
                    css={{ scrollSnapType: "x proximity", scrollbarWidth: "thin" }}
                  >
                    {photos.map((p, idx) => (
                      <chakra.button
                        key={p.id}
                        type="button"
                        flexShrink={0}
                        w={isMobilePreview ? "20" : "28"}
                        aspectRatio="4 / 3"
                        borderRadius="field"
                        overflow="hidden"
                        borderWidth="2px"
                        borderColor={idx === cinemaIdx ? "brand.coral" : "border.default"}
                        opacity={idx === cinemaIdx ? 1 : 0.6}
                        cursor="pointer"
                        transition="opacity 180ms ease, border-color 180ms ease, transform 180ms ease"
                        _hover={{ opacity: 1, transform: "translateY(-2px)" }}
                        css={{ scrollSnapAlign: "start" }}
                        onClick={() => setCinemaIdx(idx)}
                      >
                        <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                      </chakra.button>
                    ))}
                  </HStack>
                </VStack>
              ) : (
                <MapEmbed h={isMobilePreview ? "300px" : "440px"} radius="modal" />
              )}
            </m.div>

            {/* Banda de 4 datos de obra estilo 03 Editorial */}
            <SimpleGrid columns={isMobilePreview ? 2 : 4} gap="4" py="5" borderY="1px solid" borderColor="border.default">
              {[
                { k: "Residencial", v: PALMER_PROJECT.residencial },
                { k: "Constructora", v: PALMER_PROJECT.client },
                { k: "Ubicación", v: PALMER_PROJECT.address },
                { k: "Año de entrega", v: PALMER_PROJECT.year },
              ].map((row) => (
                <Box key={row.k}>
                  <Text fontSize="xs" color="text.muted">{row.k}</Text>
                  <Text fontSize="sm" fontWeight="600" color="text.heading">{row.v}</Text>
                </Box>
              ))}
            </SimpleGrid>

            {/* Cierre editorial con CTA directo */}
            <Flex
              direction={isMobilePreview ? "column" : { base: "column", md: "row" }}
              justify="space-between"
              align={isMobilePreview ? "stretch" : { base: "stretch", md: "center" }}
              gap="3"
            >
              <Text fontSize="sm" color="text.muted">
                ¿Desea un acabado similar para su edificio o residencia?
              </Text>
              <Button variant="whatsapp" size="md" minH="11" borderRadius="full">
                <MessageCircle size={16} aria-hidden="true" />
                Cotizar obra similar
              </Button>
            </Flex>
          </VStack>
        );
      }

      /* 01 · Glassmorphism Arquitectónico */
      case "glassmorphism":
        return (
          <Box
            p={{ base: "5", md: "8" }}
            borderRadius="modal"
            position="relative"
            overflow="hidden"
            css={{
              background: "linear-gradient(135deg, #0B1F4B 0%, #17366E 45%, #234E8C 100%)",
            }}
            color="white"
          >
            <Box position="absolute" top="-12" right="-12" boxSize="64" borderRadius="full" bg="rgba(255,90,95,0.22)" filter="blur(48px)" pointerEvents="none" />
            <Box position="absolute" bottom="-16" left="-10" boxSize="72" borderRadius="full" bg="rgba(220,235,245,0.20)" filter="blur(54px)" pointerEvents="none" />

            <VStack align="stretch" gap="6" position="relative" zIndex="1">
              <Flex justify="space-between" align={{ base: "start", md: "end" }} direction={{ base: "column", md: "row" }} gap="3">
                <VStack align="start" gap="1">
                  <Text fontSize="xs" fontFamily="mono" color="whiteAlpha.800">
                    OBRA ENTREGADA · {PALMER_PROJECT.address} · {PALMER_PROJECT.year}
                  </Text>
                  <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "4xl" }} color="white">
                    {PALMER_PROJECT.residencial}
                  </Heading>
                </VStack>
                <Button variant="coral" size="sm" minH="10" borderRadius="full">
                  <MessageCircle size={15} /> Cotizar similar
                </Button>
              </Flex>

              <Grid templateColumns={isMobilePreview ? "1fr" : { base: "1fr", lg: "1.45fr 1fr" }} gap="5">
                {/* Galería Glass */}
                <Box
                  p="3.5"
                  borderRadius="modal"
                  bg="rgba(255,255,255,0.10)"
                  borderWidth="1px"
                  borderColor="rgba(255,255,255,0.22)"
                  css={{ backdropFilter: "blur(18px)" }}
                >
                  <SimpleGrid columns={isMobilePreview ? 2 : 3} gap="2.5">
                    {photos.slice(0, 7).map((p, i) => (
                      <m.div
                        key={p.id}
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.22, ease: EASE }}
                        style={{ gridColumn: i === 0 ? "span 2" : undefined, gridRow: i === 0 && !isMobilePreview ? "span 2" : undefined }}
                      >
                        <Box aspectRatio={i === 0 && !isMobilePreview ? "auto" : "4 / 3"} h="full" borderRadius="card" overflow="hidden">
                          <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                        </Box>
                      </m.div>
                    ))}
                  </SimpleGrid>
                </Box>

                {/* Datos + Mapa Glass */}
                <VStack align="stretch" gap="4">
                  <Box
                    p="5"
                    borderRadius="modal"
                    bg="rgba(255,255,255,0.12)"
                    borderWidth="1px"
                    borderColor="rgba(255,255,255,0.24)"
                    css={{ backdropFilter: "blur(18px)" }}
                  >
                    <Text fontSize="xs" fontWeight="700" letterSpacing="0.1em" textTransform="uppercase" color="whiteAlpha.800" mb="3">
                      Ficha de obra
                    </Text>
                    <VStack align="stretch" gap="2.5" fontSize="sm">
                      <HStack justify="space-between"><Text color="whiteAlpha.700">Cliente</Text><Text fontWeight="600">{PALMER_PROJECT.client}</Text></HStack>
                      <HStack justify="space-between"><Text color="whiteAlpha.700">Distrito</Text><Text fontWeight="600">{PALMER_PROJECT.address}</Text></HStack>
                      <HStack justify="space-between"><Text color="whiteAlpha.700">Entrega</Text><Text fontWeight="600">{PALMER_PROJECT.year}</Text></HStack>
                    </VStack>
                  </Box>
                  <Box
                    p="2.5"
                    borderRadius="modal"
                    bg="rgba(255,255,255,0.10)"
                    borderWidth="1px"
                    borderColor="rgba(255,255,255,0.22)"
                    css={{ backdropFilter: "blur(18px)" }}
                  >
                    <MapEmbed h="220px" radius="card" />
                  </Box>
                </VStack>
              </Grid>
            </VStack>
          </Box>
        );

      /* 02 · Dark Neon / Cyber-Studio */
      case "dark-neon":
        return (
          <Box
            p={{ base: "5", md: "8" }}
            borderRadius="modal"
            bg="#090B10"
            color="#F3F5F7"
            borderWidth="1px"
            borderColor="rgba(56, 189, 248, 0.35)"
            boxShadow="0 0 36px rgba(56, 189, 248, 0.12)"
          >
            <VStack align="stretch" gap="6">
              <Flex justify="space-between" align="center" wrap="wrap" gap="3">
                <VStack align="start" gap="1">
                  <Text fontSize="xs" fontFamily="mono" color="#38BDF8" letterSpacing="0.12em">
                    PROJECT_ID // 14 · {PALMER_PROJECT.year}
                  </Text>
                  <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "4xl" }} color="white">
                    {PALMER_PROJECT.residencial}
                  </Heading>
                </VStack>
                <Box px="3.5" py="1.5" borderRadius="full" borderWidth="1px" borderColor="#FF5A5F" color="#FF8A8E" fontSize="xs" fontFamily="mono">
                  BREÑA · LIMA
                </Box>
              </Flex>

              <Grid templateColumns={isMobilePreview ? "1fr" : { base: "1fr", lg: "1.5fr 1fr" }} gap="5">
                <SimpleGrid columns={isMobilePreview ? 2 : 3} gap="3">
                  {photos.slice(0, 6).map((p, i) => (
                    <m.div
                      key={p.id}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.22, ease: EASE }}
                      style={{ gridColumn: i === 0 ? "span 2" : undefined }}
                    >
                      <Box
                        aspectRatio={i === 0 ? "16 / 9" : "4 / 3"}
                        borderRadius="card"
                        overflow="hidden"
                        borderWidth="1px"
                        borderColor="rgba(56, 189, 248, 0.28)"
                        _hover={{ borderColor: "#38BDF8", boxShadow: "0 0 18px rgba(56,189,248,0.28)" }}
                      >
                        <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                      </Box>
                    </m.div>
                  ))}
                </SimpleGrid>

                <VStack align="stretch" gap="4">
                  <Box p="5" borderRadius="card" bg="#11151E" borderWidth="1px" borderColor="rgba(255,90,95,0.38)">
                    <Text fontSize="xs" fontFamily="mono" color="#FF8A8E" mb="3">
                      SPECS_DATA
                    </Text>
                    <VStack align="stretch" gap="2.5" fontSize="sm">
                      <Text><chakra.span color="whiteAlpha.600">Cliente: </chakra.span>{PALMER_PROJECT.client}</Text>
                      <Text><chakra.span color="whiteAlpha.600">Ubicación: </chakra.span>{PALMER_PROJECT.address}</Text>
                      <Text><chakra.span color="whiteAlpha.600">Alcance: </chakra.span>{PALMER_PROJECT.scope}</Text>
                    </VStack>
                  </Box>
                  <Box borderRadius="card" overflow="hidden" borderWidth="1px" borderColor="rgba(56, 189, 248, 0.35)">
                    <MapEmbed h="220px" radius="none" />
                  </Box>
                </VStack>
              </Grid>
            </VStack>
          </Box>
        );

      /* 03 · Editorial Revista (ArchDaily) */
      case "editorial-magazine":
        return (
          <VStack align="stretch" gap="6" p={{ base: "4", md: "8" }} bg="bg.surface" borderRadius="modal" borderWidth="1px" borderColor="border.default">
            <VStack align="center" textAlign="center" gap="2">
              <Text fontSize="xs" fontFamily="mono" color="text.muted" letterSpacing="0.16em">
                MONOGRAFÍA DE OBRA · {PALMER_PROJECT.year}
              </Text>
              <Heading as="h2" fontFamily="heading" fontSize={{ base: "3xl", md: "5xl" }} color="text.heading" lineHeight="1.05">
                {PALMER_PROJECT.residencial}
              </Heading>
              <Text fontSize="sm" color="text.muted" maxW="xl">
                {PALMER_PROJECT.scope}
              </Text>
            </VStack>

            <Box aspectRatio={isMobilePreview ? "4 / 3" : "21 / 9"} borderRadius="card" overflow="hidden">
              <chakra.img src={photos[0].src} alt={photos[0].alt} w="full" h="full" objectFit="cover" />
            </Box>

            <SimpleGrid columns={isMobilePreview ? 2 : 4} gap="4" py="4" borderY="1px solid" borderColor="border.default">
              {[
                { k: "Residencial", v: PALMER_PROJECT.residencial },
                { k: "Constructora", v: PALMER_PROJECT.client },
                { k: "Ubicación", v: PALMER_PROJECT.address },
                { k: "Entrega", v: PALMER_PROJECT.year },
              ].map((row) => (
                <Box key={row.k}>
                  <Text fontSize="xs" color="text.muted">{row.k}</Text>
                  <Text fontSize="sm" fontWeight="600" color="text.heading">{row.v}</Text>
                </Box>
              ))}
            </SimpleGrid>

            <SimpleGrid columns={isMobilePreview ? 1 : 2} gap="4">
              {photos.slice(1, 5).map((p) => (
                <Box key={p.id} aspectRatio="4 / 3" borderRadius="card" overflow="hidden">
                  <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                </Box>
              ))}
            </SimpleGrid>

            <MapEmbed h="260px" radius="card" />
          </VStack>
        );

      /* 04 · Bento Grid Pro */
      case "bento-pro":
        return (
          <Grid
            templateColumns={isMobilePreview ? "1fr" : "repeat(4, minmax(0, 1fr))"}
            gap="3.5"
            p={{ base: "4", md: "6" }}
            bg="bg.surface"
            borderRadius="modal"
            borderWidth="1px"
            borderColor="border.default"
          >
            {/* Portada 2×2 */}
            <Box
              gridColumn={isMobilePreview ? "span 1" : "span 2"}
              gridRow={isMobilePreview ? "span 1" : "span 2"}
              borderRadius="modal"
              overflow="hidden"
              position="relative"
              minH="72"
            >
              <chakra.img src={photos[0].src} alt={photos[0].alt} w="full" h="full" objectFit="cover" />
              <Box position="absolute" inset="0" bgGradient="to-t" gradientFrom="blackAlpha.800" gradientTo="transparent" />
              <VStack position="absolute" bottom="4" left="4" align="start" gap="0.5" color="white">
                <Text fontSize="xs" fontFamily="mono">{PALMER_PROJECT.address} · {PALMER_PROJECT.year}</Text>
                <Heading as="h2" fontFamily="heading" fontSize="2xl" color="white">{PALMER_PROJECT.residencial}</Heading>
              </VStack>
            </Box>

            {/* Celda Datos */}
            <Box
              gridColumn={isMobilePreview ? "span 1" : "span 2"}
              p="5"
              borderRadius="modal"
              bg="bg.tint"
              _dark={{ bg: "titanio.800" }}
            >
              <Text fontSize="xs" fontWeight="700" color="text.muted" mb="2">DATOS DE LA OBRA</Text>
              <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" mb="2">{PALMER_PROJECT.client}</Heading>
              <Text fontSize="xs" color="text.body">{PALMER_PROJECT.scope}</Text>
            </Box>

            {/* 2 fotos medianas */}
            {photos.slice(1, 3).map((p) => (
              <Box key={p.id} aspectRatio="4 / 3" borderRadius="modal" overflow="hidden">
                <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
              </Box>
            ))}

            {/* Mapa 2 cols + 2 fotos */}
            <Box gridColumn={isMobilePreview ? "span 1" : "span 2"} borderRadius="modal" overflow="hidden" borderWidth="1px" borderColor="border.default">
              <MapEmbed h="220px" radius="none" />
            </Box>
            {photos.slice(3, 5).map((p) => (
              <Box key={p.id} aspectRatio="4 / 3" borderRadius="modal" overflow="hidden">
                <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
              </Box>
            ))}
          </Grid>
        );

      /* 05 · Split 50/50 Fijo */
      case "split-sticky":
        return (
          <Grid
            templateColumns={isMobilePreview ? "1fr" : "1fr 1.1fr"}
            gap="6"
            p={{ base: "4", md: "6" }}
            bg="bg.surface"
            borderRadius="modal"
            borderWidth="1px"
            borderColor="border.default"
            alignItems="start"
          >
            <VStack align="stretch" gap="5" position={isMobilePreview ? "static" : "sticky"} top="24">
              <VStack align="start" gap="1.5">
                <Badge variant="chipInk">{PALMER_PROJECT.year} · {PALMER_PROJECT.address}</Badge>
                <Heading as="h2" fontFamily="heading" fontSize="3xl" color="text.heading">{PALMER_PROJECT.residencial}</Heading>
                <Text fontSize="sm" color="text.muted">{PALMER_PROJECT.client}</Text>
                <Text fontSize="sm" color="text.body">{PALMER_PROJECT.scope}</Text>
              </VStack>
              <Button variant="whatsapp" size="md" minH="11" borderRadius="full">
                <MessageCircle size={16} /> Cotizar obra similar
              </Button>
              <MapEmbed h="230px" radius="card" />
            </VStack>

            <VStack align="stretch" gap="4">
              {photos.slice(0, 5).map((p) => (
                <Box key={p.id} aspectRatio="4 / 3" borderRadius="card" overflow="hidden">
                  <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                </Box>
              ))}
            </VStack>
          </Grid>
        );

      /* 06 · Brutalismo Suizo */
      case "swiss-brutalist":
        return (
          <Box bg="bg.surface" borderWidth="2px" borderColor="text.heading">
            <Grid templateColumns={isMobilePreview ? "1fr" : "160px 1fr 220px"} borderBottomWidth="2px" borderColor="text.heading">
              <Box p="5" borderRightWidth={isMobilePreview ? "0" : "2px"} borderBottomWidth={isMobilePreview ? "2px" : "0"} borderColor="text.heading">
                <Text fontSize="4xl" fontFamily="mono" fontWeight="700" color="text.heading" lineHeight="1">14</Text>
                <Text fontSize="xs" fontFamily="mono" color="text.muted">YEAR / {PALMER_PROJECT.year}</Text>
              </Box>
              <Box p="5" borderRightWidth={isMobilePreview ? "0" : "2px"} borderBottomWidth={isMobilePreview ? "2px" : "0"} borderColor="text.heading">
                <Heading as="h2" fontFamily="heading" fontSize="3xl" color="text.heading">{PALMER_PROJECT.residencial}</Heading>
                <Text fontSize="xs" fontFamily="mono" color="text.muted" mt="1">{PALMER_PROJECT.client}</Text>
              </Box>
              <Flex p="5" align="center" justify="space-between" bg="brand.coral" color="white">
                <Text fontSize="xs" fontFamily="mono" fontWeight="700">{PALMER_PROJECT.address}</Text>
                <MapPin size={16} />
              </Flex>
            </Grid>

            <Grid templateColumns={isMobilePreview ? "1fr" : "1.5fr 1fr"}>
              <SimpleGrid columns={2} gap="0" borderRightWidth={isMobilePreview ? "0" : "2px"} borderColor="text.heading">
                {photos.slice(0, 4).map((p) => (
                  <Box key={p.id} aspectRatio="4 / 3" borderWidth="1px" borderColor="text.heading" overflow="hidden">
                    <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                  </Box>
                ))}
              </SimpleGrid>
              <VStack align="stretch" gap="0">
                <Box p="5" borderBottomWidth="2px" borderColor="text.heading">
                  <Text fontSize="xs" fontFamily="mono" color="text.muted" mb="2">ALCANCE TÉCNICO</Text>
                  <Text fontSize="sm" color="text.body">{PALMER_PROJECT.scope}</Text>
                </Box>
                <MapEmbed h="240px" radius="none" />
              </VStack>
            </Grid>
          </Box>
        );

      /* 07 · Cinema Full-Bleed Dark */
      case "cinema-dark": {
        const current = photos[cinemaIdx] ?? photos[0];
        return (
          <Box p={{ base: "4", md: "7" }} borderRadius="modal" bg="#0D0E11" color="white" borderWidth="1px" borderColor="#2B3038">
            <VStack align="stretch" gap="5">
              <Box position="relative" aspectRatio={isMobilePreview ? "4 / 3" : "16 / 9"} borderRadius="card" overflow="hidden" bg="black">
                <m.img
                  key={current.id}
                  src={current.src}
                  alt={current.alt}
                  initial={{ opacity: 0.3, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <Box position="absolute" inset="0" bgGradient="to-t" gradientFrom="blackAlpha.800" gradientVia="transparent" gradientTo="transparent" />
                <Flex position="absolute" insetX="5" bottom="4" justify="space-between" align="end">
                  <Box>
                    <Text fontSize="xs" fontFamily="mono" color="whiteAlpha.700">{current.code} · {PALMER_PROJECT.address}</Text>
                    <Heading as="h2" fontFamily="heading" fontSize="2xl" color="white">{PALMER_PROJECT.residencial}</Heading>
                  </Box>
                  <HStack gap="2">
                    <Button variant="outline" size="xs" minH="9" borderRadius="full" bg="blackAlpha.700" color="white" onClick={() => setCinemaIdx((i) => (i - 1 + photos.length) % photos.length)}>
                      <ChevronLeft size={16} />
                    </Button>
                    <Button variant="outline" size="xs" minH="9" borderRadius="full" bg="blackAlpha.700" color="white" onClick={() => setCinemaIdx((i) => (i + 1) % photos.length)}>
                      <ChevronRight size={16} />
                    </Button>
                  </HStack>
                </Flex>
              </Box>

              <HStack gap="2" overflowX="auto">
                {photos.slice(0, 8).map((p, idx) => (
                  <chakra.button
                    key={p.id}
                    type="button"
                    flexShrink={0}
                    w="20"
                    aspectRatio="4 / 3"
                    borderRadius="field"
                    overflow="hidden"
                    borderWidth="2px"
                    borderColor={idx === cinemaIdx ? "#FF5A5F" : "transparent"}
                    opacity={idx === cinemaIdx ? 1 : 0.55}
                    onClick={() => setCinemaIdx(idx)}
                  >
                    <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                  </chakra.button>
                ))}
              </HStack>

              <Grid templateColumns={isMobilePreview ? "1fr" : "1fr 1.2fr"} gap="4">
                <Box p="5" borderRadius="card" bg="#14161A" borderWidth="1px" borderColor="#2B3038">
                  <Text fontSize="xs" fontFamily="mono" color="whiteAlpha.600" mb="2">FICHA DE OBRA</Text>
                  <Text fontWeight="600" mb="1">{PALMER_PROJECT.client}</Text>
                  <Text fontSize="sm" color="whiteAlpha.800">{PALMER_PROJECT.scope}</Text>
                </Box>
                <MapEmbed h="200px" radius="card" />
              </Grid>
            </VStack>
          </Box>
        );
      }

      /* 08 · Minimalismo Escandinavo */
      case "scandi-minimal":
        return (
          <VStack align="stretch" gap="8" p={{ base: "5", md: "10" }} bg="bg.tint" _dark={{ bg: "titanio.800" }} borderRadius="modal">
            <Flex justify="space-between" align={{ base: "start", md: "end" }} direction={{ base: "column", md: "row" }} gap="4">
              <Box>
                <Text fontSize="xs" color="text.muted">{PALMER_PROJECT.address} — {PALMER_PROJECT.year}</Text>
                <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "4xl" }} color="text.heading" mt="1">
                  {PALMER_PROJECT.residencial}
                </Heading>
              </Box>
              <Text fontSize="sm" color="text.muted" maxW="sm">{PALMER_PROJECT.client}</Text>
            </Flex>

            <SimpleGrid columns={isMobilePreview ? 1 : 3} gap="5">
              {photos.slice(0, 3).map((p) => (
                <Box key={p.id} aspectRatio="4 / 5" borderRadius="modal" overflow="hidden" bg="bg.surface">
                  <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                </Box>
              ))}
            </SimpleGrid>

            <Grid templateColumns={isMobilePreview ? "1fr" : "1fr 1.3fr"} gap="6" alignItems="center">
              <VStack align="start" gap="3">
                <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">Ubicación y alcance</Heading>
                <Text fontSize="sm" color="text.body">{PALMER_PROJECT.scope}</Text>
                <Button variant="primary" size="md" minH="11" borderRadius="full">Cotizar proyecto similar</Button>
              </VStack>
              <MapEmbed h="240px" radius="modal" />
            </Grid>
          </VStack>
        );

      /* 09 · Pestañas Animadas Pro */
      case "animated-tabs":
        return (
          <VStack align="stretch" gap="5" p={{ base: "4", md: "6" }} bg="bg.surface" borderRadius="modal" borderWidth="1px" borderColor="border.default">
            <Flex justify="space-between" align={{ base: "start", md: "center" }} direction={{ base: "column", md: "row" }} gap="3">
              <Box>
                <Heading as="h2" fontFamily="heading" fontSize="2xl" color="text.heading">{PALMER_PROJECT.residencial}</Heading>
                <Text fontSize="xs" color="text.muted">{PALMER_PROJECT.address} · {PALMER_PROJECT.year}</Text>
              </Box>
              <HStack p="1" bg="bg.subtle" borderRadius="full" borderWidth="1px" borderColor="border.default">
                {(["resumen", "galeria", "mapa"] as const).map((t) => (
                  <Button
                    key={t}
                    size="xs"
                    minH="9"
                    px="4"
                    borderRadius="full"
                    variant={activeTab === t ? "primary" : "ghost"}
                    onClick={() => setActiveTab(t)}
                  >
                    {t === "resumen" ? "Resumen" : t === "galeria" ? `Galería (${photos.length})` : "Mapa"}
                  </Button>
                ))}
              </HStack>
            </Flex>

            <m.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE }}>
              {activeTab === "resumen" && (
                <Grid templateColumns={isMobilePreview ? "1fr" : "1.2fr 1fr"} gap="5">
                  <Box aspectRatio="4 / 3" borderRadius="card" overflow="hidden">
                    <chakra.img src={photos[0].src} alt={photos[0].alt} w="full" h="full" objectFit="cover" />
                  </Box>
                  <VStack align="stretch" justify="space-between" gap="4" p="5" bg="bg.subtle" borderRadius="card">
                    <VStack align="start" gap="2">
                      <HStack gap="2" fontSize="xs" color="text.muted"><Building2 size={14} /><Text>{PALMER_PROJECT.client}</Text></HStack>
                      <HStack gap="2" fontSize="xs" color="text.muted"><Calendar size={14} /><Text>Entrega {PALMER_PROJECT.year}</Text></HStack>
                      <Text fontSize="sm" color="text.body" mt="2">{PALMER_PROJECT.scope}</Text>
                    </VStack>
                    <Button variant="whatsapp" size="md" minH="11" borderRadius="full">Cotizar obra similar</Button>
                  </VStack>
                </Grid>
              )}
              {activeTab === "galeria" && (
                <SimpleGrid columns={isMobilePreview ? 2 : 3} gap="3">
                  {photos.slice(0, 6).map((p) => (
                    <Box key={p.id} aspectRatio="4 / 3" borderRadius="card" overflow="hidden">
                      <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                    </Box>
                  ))}
                </SimpleGrid>
              )}
              {activeTab === "mapa" && <MapEmbed h="320px" radius="card" />}
            </m.div>
          </VStack>
        );

      /* 10 · Lujo Arquitectónico Marino */
      case "marino-luxury":
        return (
          <Box p={{ base: "5", md: "8" }} borderRadius="modal" bg="brand.ink" color="white">
            <VStack align="stretch" gap="6">
              <Flex justify="space-between" align={{ base: "start", md: "end" }} direction={{ base: "column", md: "row" }} gap="4" pb="5" borderBottomWidth="1px" borderColor="whiteAlpha.200">
                <Box>
                  <HStack gap="2" mb="2">
                    <Box w="20px" h="2px" bg="brand.coral" />
                    <Text fontSize="xs" fontFamily="mono" color="whiteAlpha.800">COLECCIÓN DE OBRAS · {PALMER_PROJECT.year}</Text>
                  </HStack>
                  <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "4xl" }} color="white">
                    {PALMER_PROJECT.residencial}
                  </Heading>
                </Box>
                <Text fontSize="sm" color="whiteAlpha.800">{PALMER_PROJECT.client} · {PALMER_PROJECT.address}</Text>
              </Flex>

              <Grid templateColumns={isMobilePreview ? "1fr" : "1.4fr 1fr"} gap="6">
                <SimpleGrid columns={2} gap="3.5">
                  {photos.slice(0, 4).map((p, i) => (
                    <Box
                      key={p.id}
                      gridColumn={i === 0 ? "span 2" : undefined}
                      p="2"
                      bg="whiteAlpha.100"
                      borderRadius="card"
                      borderWidth="1px"
                      borderColor="whiteAlpha.200"
                    >
                      <Box aspectRatio={i === 0 ? "16 / 9" : "4 / 3"} borderRadius="field" overflow="hidden">
                        <chakra.img src={p.src} alt={p.alt} w="full" h="full" objectFit="cover" />
                      </Box>
                    </Box>
                  ))}
                </SimpleGrid>

                <VStack align="stretch" gap="4">
                  <Box p="5" borderRadius="card" bg="whiteAlpha.100" borderWidth="1px" borderColor="whiteAlpha.200">
                    <Text fontSize="xs" fontFamily="mono" color="whiteAlpha.700" mb="2">MEMORIA DE OBRA</Text>
                    <Text fontSize="sm" color="whiteAlpha.900" mb="4">{PALMER_PROJECT.scope}</Text>
                    <Button variant="coral" size="md" minH="11" borderRadius="full" w="full">
                      Solicitar visita técnica
                    </Button>
                  </Box>
                  <MapEmbed h="220px" radius="card" />
                </VStack>
              </Grid>
            </VStack>
          </Box>
        );
    }
  };

  return (
    <Box bg="bg.canvas" minH="100dvh" py={{ base: "6", lg: "10" }}>
      <Container maxW="7xl" px={{ base: "4", lg: "8" }}>
        <Flex justify="space-between" align={{ base: "start", lg: "center" }} direction={{ base: "column", lg: "row" }} gap="4" mb="8">
          <VStack align="start" gap="1.5">
            <HStack gap="2" wrap="wrap">
              <Badge variant="chipInk">Laboratorio Layout Completo</Badge>
              <Badge variant="chip">10 estilos · Desktop + Móvil</Badge>
            </HStack>
            <Heading as="h1" fontFamily="heading" fontSize={{ base: "2xl", lg: "3xl" }} color="text.heading">
              10 diseños completos para /proyectos/14 (Palmer)
            </Heading>
            <Text fontSize="sm" color="text.muted" maxW="2xl">
              Explora estilos diversos (Glassmorphism, Dark Neon, Editorial, Bento, Brutalismo Suizo, Cinema, Lujo Marino…) con fotos, mapa Google Maps y datos de obra.
            </Text>
          </VStack>

          <HStack gap="2" wrap="wrap">
            <Button variant={viewportMode === "desktop" ? "primary" : "outline"} size="sm" minH="11" onClick={() => setViewportMode("desktop")}>
              <Monitor size={15} /> Desktop
            </Button>
            <Button variant={viewportMode === "mobile" ? "primary" : "outline"} size="sm" minH="11" onClick={() => setViewportMode("mobile")}>
              <Smartphone size={15} /> Móvil (390 px)
            </Button>
            <Button asChild variant="outline" size="sm" minH="11">
              <RouterLink href="/proyectos/14">
                Ver /proyectos/14 <ExternalLink size={14} />
              </RouterLink>
            </Button>
            <Button asChild variant="ghost" size="sm" minH="11">
              <RouterLink href="/design-system">
                <ArrowLeft size={15} /> Design System
              </RouterLink>
            </Button>
          </HStack>
        </Flex>

        <Grid templateColumns={{ base: "1fr", lg: "290px minmax(0, 1fr)" }} gap="6" alignItems="start">
          {/* Selector de 10 estilos */}
          <VStack align="stretch" gap="1.5" p="3" bg="bg.surface" borderRadius="card" borderWidth="1px" borderColor="border.default">
            {PROJECT_LAYOUT_STYLES.map((item) => {
              const isSelected = item.id === styleId;
              return (
                <chakra.button
                  key={item.id}
                  type="button"
                  onClick={() => setStyleId(item.id)}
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
                  aria-pressed={isSelected}
                >
                  <HStack gap="2" mb="0.5">
                    <Text fontSize="xs" fontWeight="700" fontFamily="mono" color={isSelected ? "text.heading" : "text.muted"}>
                      {item.number}
                    </Text>
                    <Text fontSize="sm" fontWeight="600" color="text.heading" truncate>
                      {item.name}
                    </Text>
                  </HStack>
                  <Text fontSize="xs" color="text.muted" lineClamp={2}>
                    {item.summary}
                  </Text>
                </chakra.button>
              );
            })}
          </VStack>

          {/* Escenario responsive */}
          <VStack align="stretch" gap="4" minW="0">
            <Box p="4" bg="bg.surface" borderRadius="card" borderWidth="1px" borderColor="border.default">
              <HStack gap="2" wrap="wrap" mb="1">
                <Badge variant="chipInk">Estilo {activeMeta.number}</Badge>
                <Badge variant="chip">{activeMeta.styleTag}</Badge>
              </HStack>
              <Text fontSize="sm" color="text.muted">{activeMeta.summary}</Text>
            </Box>

            <Box mx={isMobilePreview ? "auto" : "0"} w="full" maxW={isMobilePreview ? "390px" : "full"} transition="max-width 250ms ease">
              <m.div key={`${styleId}-${viewportMode}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE }}>
                {renderVariant()}
              </m.div>
            </Box>
          </VStack>
        </Grid>
      </Container>
    </Box>
  );
};

export default ProjectLayoutLabScreen;
