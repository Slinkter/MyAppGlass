"use client";

/**
 * @file TransicionVentanaLabScreen.tsx
 * @description Laboratorio de escritorio (solo web >= 1024 px) para comparar 10 propuestas de
 * transición entre la card de servicio «Ventana» y la vista de detalle `/servicios/ventana`.
 * Usa React `<ViewTransition>` + CSS nativo (0 KB de librerías externas) y tokens Chakra UI v3.
 */

import React, { ViewTransition, addTransitionType, startTransition, useCallback, useMemo, useState } from "react";
import RouterLink from "next/link";
import { Box, Container, Flex, Grid, Heading, HStack, SimpleGrid, Text, VStack, chakra } from "@chakra-ui/react";
import { ArrowLeft, ArrowUpRight, CheckCircle2, ExternalLink, Layers, Monitor, RotateCcw } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  TRANSITION_VARIANTS,
  buildLabTransitionCss,
  type TransitionVariantId,
} from "./transicionVentanaStyles";

const VENTANA_PHOTO =
  "/images/opt/services-ventana-gallery-services-products-01-ventanas-nova-a5-c5b559-1600.webp";
const VENTANA_THUMB_2 =
  "/images/opt/services-ventana-gallery-services-products-01-ventanas-serie-img-0304-7c6fdf-1600.webp";
const VENTANA_THUMB_3 =
  "/images/opt/services-ventana-gallery-services-products-01-ventanas-nova-a11-a7fa4c-800.webp";

const SYSTEMS = ["Nova", "Serie 25", "Serie 35", "Serie 62"] as const;

const SIBLING_CARDS = [
  {
    name: "Mampara",
    desc: "Corredizas y batientes para terrazas e interiores.",
    photo: "/images/renders/mampara/nova-960w.webp",
  },
  {
    name: "Box de Ducha",
    desc: "Vidrio templado de 6, 8 y 10 mm con herrajes inoxidables.",
    photo: "/images/renders/ventana/nova-960w.webp",
  },
];

function stageTransitionProps(variant: TransitionVariantId) {
  switch (variant) {
    case "sliding-sash":
      return {
        enter: { "lab-fwd": "lab-sash-fwd", "lab-bck": "lab-sash-bck", default: "none" },
        exit: { "lab-fwd": "lab-sash-fwd", "lab-bck": "lab-sash-bck", default: "none" },
      } as const;
    case "clip-wipe":
      return {
        enter: { "lab-fwd": "lab-clip-fwd", "lab-bck": "lab-clip-bck", default: "none" },
        exit: { "lab-fwd": "lab-clip-fwd", "lab-bck": "lab-clip-bck", default: "none" },
      } as const;
    case "depth-crossfade":
      return {
        enter: { "lab-fwd": "lab-depth", "lab-bck": "lab-depth", default: "none" },
        exit: { "lab-fwd": "lab-depth", "lab-bck": "lab-depth", default: "none" },
      } as const;
    case "sheet-lift":
      return {
        enter: { "lab-fwd": "lab-lift-fwd", "lab-bck": "lab-lift-bck", default: "none" },
        exit: { "lab-fwd": "lab-lift-fwd", "lab-bck": "lab-lift-bck", default: "none" },
      } as const;
    case "dry-cascade":
    case "split-reveal":
    case "brand-curtain":
      return {
        enter: { "lab-fwd": "lab-dry", "lab-bck": "lab-dry", default: "none" },
        exit: { "lab-fwd": "lab-dry", "lab-bck": "lab-dry", default: "none" },
      } as const;
    default:
      return {
        enter: { "lab-fwd": "lab-dry", "lab-bck": "lab-dry", default: "none" },
        exit: { "lab-fwd": "lab-dry", "lab-bck": "lab-dry", default: "none" },
      } as const;
  }
}

export const TransicionVentanaLabScreen: React.FC = () => {
  const [variant, setVariant] = useState<TransitionVariantId>("shared-photo");
  const [view, setView] = useState<"catalog" | "detail">("catalog");
  const [slowMotion, setSlowMotion] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<(typeof SYSTEMS)[number]>("Nova");
  const [curtainKey, setCurtainKey] = useState(0);
  const [showCurtain, setShowCurtain] = useState(false);

  const activeMeta = useMemo(
    () => TRANSITION_VARIANTS.find((v) => v.id === variant) ?? TRANSITION_VARIANTS[0],
    [variant],
  );
  const labCss = useMemo(() => buildLabTransitionCss(slowMotion), [slowMotion]);
  const stageProps = useMemo(() => stageTransitionProps(variant), [variant]);

  const navigateView = useCallback(
    (next: "catalog" | "detail") => {
      if (variant === "brand-curtain") {
        setCurtainKey((k) => k + 1);
        setShowCurtain(true);
        const swapDelay = slowMotion ? 360 : 150;
        const hideDelay = slowMotion ? 1150 : 460;
        window.setTimeout(() => setView(next), swapDelay);
        window.setTimeout(() => setShowCurtain(false), hideDelay);
        return;
      }

      startTransition(() => {
        addTransitionType(next === "detail" ? "lab-fwd" : "lab-bck");
        setView(next);
      });
    },
    [variant, slowMotion],
  );

  const handleSelectVariant = useCallback((id: TransitionVariantId) => {
    setVariant(id);
    setView("catalog");
  }, []);

  const useSharedPhoto = variant === "shared-photo" || variant === "shared-photo-title";
  const useSharedTitle = variant === "shared-photo-title";
  const useSharedFrame = variant === "frame-expand";

  const stageView =
    view === "catalog" ? (
      <Box key="lab-catalog-view">
        <VStack align="start" gap="1" mb="6">
          <Text fontSize="xs" fontWeight="700" letterSpacing="0.12em" textTransform="uppercase" color="text.muted">
            SERVICIOS
          </Text>
          <Heading as="h2" fontFamily="heading" fontSize="2xl" color="text.heading">
            Soluciones en vidrio y aluminio
          </Heading>
        </VStack>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
          {/* Card interactiva: VENTANA */}
          {(() => {
            const cardBody = (
              <chakra.button
                type="button"
                onClick={() => navigateView("detail")}
                textAlign="left"
                w="full"
                bg="surface.card"
                borderRadius="card"
                borderWidth="1.5px"
                borderColor="brand.primary"
                overflow="hidden"
                cursor="pointer"
                boxShadow="sm"
                transition="transform 220ms ease, box-shadow 220ms ease"
                _hover={{ transform: "translateY(-4px)", boxShadow: "md" }}
                _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
              >
                <Box position="relative" aspectRatio="4 / 3" bg="bg.subtle" overflow="hidden">
                  {useSharedPhoto ? (
                    <ViewTransition name="lab-ventana-photo" share="lab-morph" default="none">
                      <chakra.img
                        src={VENTANA_PHOTO}
                        alt="Ventana de aluminio y vidrio Sistema Nova"
                        w="full"
                        h="full"
                        objectFit="cover"
                      />
                    </ViewTransition>
                  ) : (
                    <chakra.img
                      src={VENTANA_PHOTO}
                      alt="Ventana de aluminio y vidrio Sistema Nova"
                      w="full"
                      h="full"
                      objectFit="cover"
                    />
                  )}
                  <Box position="absolute" top="3" left="3">
                    <Badge variant="chipInk">Haz clic aquí</Badge>
                  </Box>
                </Box>

                <VStack align="stretch" gap="2.5" p="4">
                  {useSharedTitle ? (
                    <ViewTransition name="lab-ventana-title" share="lab-morph" default="none">
                      <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" display="inline-block">
                        Ventana
                      </Heading>
                    </ViewTransition>
                  ) : (
                    <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
                      Ventana
                    </Heading>
                  )}
                  <Text fontSize="xs" color="text.muted" lineClamp={2}>
                    Sistema Nova y Series 25, 35 y 62 con vidrio crudo, laminado o templado.
                  </Text>
                  <HStack justify="space-between" pt="1" color="text.heading" fontSize="xs" fontWeight="600">
                    <Text>Ver sistemas y ficha</Text>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </HStack>
                </VStack>
              </chakra.button>
            );

            return useSharedFrame ? (
              <ViewTransition name="lab-ventana-frame" share="lab-frame" default="none">
                {cardBody}
              </ViewTransition>
            ) : (
              cardBody
            );
          })()}

          {/* Cards vecinas de contexto (no interactivas en el lab) */}
          {SIBLING_CARDS.map((svc) => (
            <Box
              key={svc.name}
              bg="surface.card"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
              opacity="0.65"
            >
              <Box aspectRatio="4 / 3" bg="bg.subtle" overflow="hidden">
                <chakra.img src={svc.photo} alt={svc.name} w="full" h="full" objectFit="cover" />
              </Box>
              <VStack align="stretch" gap="2" p="4">
                <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
                  {svc.name}
                </Heading>
                <Text fontSize="xs" color="text.muted" lineClamp={2}>
                  {svc.desc}
                </Text>
              </VStack>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    ) : (
      /* Vista destino: réplica del split-layout escritorio de /servicios/ventana */
      (() => {
        const detailContent = (
          <Box key="lab-detail-view">
            <HStack justify="space-between" mb="5">
              <Button variant="ghost" size="sm" minH="11" onClick={() => navigateView("catalog")}>
                <ArrowLeft size={16} aria-hidden="true" />
                Volver a Servicios
              </Button>
              <Badge variant="chip">Solo La Molina · 12 días hábiles</Badge>
            </HStack>

            <Grid templateColumns={{ base: "1fr", md: "1.15fr 1fr" }} gap="7" alignItems="start">
              {/* Columna izquierda: escenario de foto 4:3 + miniaturas */}
              <VStack
                align="stretch"
                gap="3"
                className={
                  variant === "split-reveal"
                    ? "lab-split-media"
                    : variant === "dry-cascade"
                      ? "lab-cascade-1"
                      : undefined
                }
              >
                <Box
                  position="relative"
                  aspectRatio="4 / 3"
                  borderRadius="card"
                  overflow="hidden"
                  bg="bg.subtle"
                  borderWidth="1px"
                  borderColor="border.default"
                >
                  {useSharedPhoto ? (
                    <ViewTransition name="lab-ventana-photo" share="lab-morph" default="none">
                      <chakra.img
                        src={VENTANA_PHOTO}
                        alt="Ventana de aluminio y vidrio Sistema Nova"
                        w="full"
                        h="full"
                        objectFit="cover"
                      />
                    </ViewTransition>
                  ) : (
                    <chakra.img
                      src={VENTANA_PHOTO}
                      alt="Ventana de aluminio y vidrio Sistema Nova"
                      w="full"
                      h="full"
                      objectFit="cover"
                    />
                  )}
                </Box>

                <HStack gap="2.5">
                  {[VENTANA_PHOTO, VENTANA_THUMB_2, VENTANA_THUMB_3].map((src, idx) => (
                    <Box
                      key={src}
                      w="20"
                      aspectRatio="4 / 3"
                      borderRadius="field"
                      overflow="hidden"
                      borderWidth="1.5px"
                      borderColor={idx === 0 ? "brand.primary" : "border.default"}
                      bg="bg.subtle"
                    >
                      <chakra.img src={src} alt={`Vista ${idx + 1}`} w="full" h="full" objectFit="cover" />
                    </Box>
                  ))}
                </HStack>
              </VStack>

              {/* Columna derecha: título, selector de sistemas y CTA */}
              <VStack
                align="stretch"
                gap="5"
                className={variant === "split-reveal" ? "lab-split-copy" : undefined}
              >
                <VStack
                  align="start"
                  gap="2"
                  className={variant === "dry-cascade" ? "lab-cascade-2" : undefined}
                >
                  <Text fontSize="xs" fontWeight="700" letterSpacing="0.12em" textTransform="uppercase" color="text.muted">
                    SERVICIO OFICIAL
                  </Text>
                  {useSharedTitle ? (
                    <ViewTransition name="lab-ventana-title" share="lab-morph" default="none">
                      <Heading as="h2" fontFamily="heading" fontSize="3xl" color="text.heading" lineHeight="1.15" display="inline-block">
                        Ventana {selectedSystem}
                      </Heading>
                    </ViewTransition>
                  ) : (
                    <Heading as="h2" fontFamily="heading" fontSize="3xl" color="text.heading" lineHeight="1.15">
                      Ventana {selectedSystem}
                    </Heading>
                  )}
                  <Text fontSize="sm" color="text.body">
                    Ensamblaje e instalación a medida en aluminio 6063-T5 con vidrio crudo, laminado o templado. Garantía de 3 meses.
                  </Text>
                </VStack>

                <VStack
                  align="stretch"
                  gap="3"
                  className={variant === "dry-cascade" ? "lab-cascade-3" : undefined}
                >
                  <Text fontSize="xs" fontWeight="600" color="text.muted">
                    Sistemas disponibles
                  </Text>
                  <HStack gap="2" wrap="wrap">
                    {SYSTEMS.map((sys) => (
                      <Button
                        key={sys}
                        variant={selectedSystem === sys ? "primary" : "outline"}
                        size="sm"
                        minH="10"
                        borderRadius="full"
                        onClick={() => setSelectedSystem(sys)}
                      >
                        {sys}
                      </Button>
                    ))}
                  </HStack>

                  <VStack align="stretch" gap="2" pt="2" borderTopWidth="1px" borderColor="border.default">
                    <HStack gap="2" fontSize="xs" color="text.muted">
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <Text>Instalación en 12 días hábiles · Boleta o factura</Text>
                    </HStack>
                    <Button variant="primary" size="md" minH="12" borderRadius="full" w="full" mt="2">
                      Cotizar {selectedSystem} por WhatsApp
                    </Button>
                  </VStack>
                </VStack>
              </VStack>
            </Grid>
          </Box>
        );

        return useSharedFrame ? (
          <ViewTransition name="lab-ventana-frame" share="lab-frame" default="none">
            {detailContent}
          </ViewTransition>
        ) : (
          detailContent
        );
      })()
    );

  const isSharedVariant = useSharedPhoto || useSharedFrame;

  return (
    <Box bg="bg.canvas" minH="100dvh" py={{ base: "6", lg: "10" }}>
      <style>{labCss}</style>

      <Container maxW="7xl" px={{ base: "4", lg: "8" }}>
        {/* Cabecera del laboratorio */}
        <Flex justify="space-between" align={{ base: "start", lg: "center" }} direction={{ base: "column", lg: "row" }} gap="4" mb="6">
          <VStack align="start" gap="1.5">
            <HStack gap="2" wrap="wrap">
              <Badge variant="chipInk">Laboratorio escritorio</Badge>
              <Badge variant="chip">React ViewTransition · 0 KB extra</Badge>
            </HStack>
            <Heading as="h1" fontFamily="heading" fontSize={{ base: "2xl", lg: "3xl" }} color="text.heading">
              Transición Card «Ventana» → /servicios/ventana
            </Heading>
            <Text fontSize="sm" color="text.muted" maxW="2xl">
              Elige una de las 10 propuestas a la izquierda y haz clic en la tarjeta <strong>Ventana</strong> del escenario para probar la ida y el regreso en tiempo real.
            </Text>
          </VStack>

          <HStack gap="2.5" wrap="wrap">
            <Button
              variant={slowMotion ? "primary" : "outline"}
              size="sm"
              minH="11"
              onClick={() => setSlowMotion((s) => !s)}
            >
              {slowMotion ? "Velocidad: 0.4× (Lenta)" : "Velocidad: 1× (Real)"}
            </Button>
            <Button asChild variant="outline" size="sm" minH="11">
              <RouterLink href="/servicios/ventana">
                Ver /servicios/ventana real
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

        {/* Aviso si se abre en pantalla menor a escritorio */}
        <Box
          display={{ base: "block", lg: "none" }}
          mb="6"
          p="4"
          borderRadius="card"
          borderWidth="1px"
          borderColor="status.infoBorder"
          bg="status.infoSoft"
          color="status.infoText"
        >
          <HStack gap="2.5" align="center">
            <Monitor size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            <Text fontSize="sm" fontWeight="500">
              Este laboratorio está pensado para la versión web de escritorio (≥ 1024 px). Ábrelo en una pantalla ancha para evaluar el split-layout real.
            </Text>
          </HStack>
        </Box>

        {/* Layout principal del laboratorio: selector (izq) + escenario interactivo (der) */}
        <Grid templateColumns={{ base: "1fr", lg: "320px minmax(0, 1fr)" }} gap="6" alignItems="start">
          {/* Columna izquierda: selector de las 10 propuestas */}
          <VStack align="stretch" gap="2" p="3" bg="bg.surface" borderRadius="card" borderWidth="1px" borderColor="border.default">
            <HStack justify="space-between" px="2" py="1">
              <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.1em" color="text.muted">
                10 Propuestas Web
              </Text>
              <Layers size={14} aria-hidden="true" />
            </HStack>

            {TRANSITION_VARIANTS.map((item) => {
              const isSelected = item.id === variant;
              return (
                <chakra.button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectVariant(item.id)}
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

          {/* Columna derecha: escenario interactivo */}
          <VStack align="stretch" gap="4" minW="0">
            {/* Barra de información de la variante activa */}
            <Flex
              justify="space-between"
              align="center"
              gap="4"
              wrap="wrap"
              p="4"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
            >
              <VStack align="start" gap="0.5" minW="0" flex="1">
                <HStack gap="2" wrap="wrap">
                  <Badge variant="chipInk">Propuesta {activeMeta.number}</Badge>
                  <Badge variant="chip">{activeMeta.tag}</Badge>
                  <Text fontSize="xs" color="text.muted" fontFamily="mono">
                    {activeMeta.tech}
                  </Text>
                </HStack>
                <Text fontSize="sm" color="text.body" mt="1">
                  {activeMeta.summary}
                </Text>
              </VStack>

              <HStack gap="2">
                <Button
                  variant={view === "catalog" ? "primary" : "outline"}
                  size="sm"
                  minH="11"
                  onClick={() => navigateView(view === "catalog" ? "detail" : "catalog")}
                >
                  {view === "catalog" ? "Probar entrada →" : "← Probar regreso"}
                </Button>
                {view === "detail" && (
                  <Button variant="ghost" size="sm" minH="11" onClick={() => navigateView("catalog")} aria-label="Reiniciar a catálogo">
                    <RotateCcw size={15} aria-hidden="true" />
                  </Button>
                )}
              </HStack>
            </Flex>

            {/* Ventana simulada del navegador de escritorio */}
            <Box
              position="relative"
              overflow="hidden"
              bg="bg.surface"
              borderRadius="modal"
              borderWidth="1px"
              borderColor="border.default"
              boxShadow="sm"
              minH="580px"
            >
              {/* Barra superior estilo navegador */}
              <HStack
                px="4"
                py="2.5"
                borderBottomWidth="1px"
                borderColor="border.default"
                bg="bg.subtle"
                justify="space-between"
              >
                <HStack gap="1.5" aria-hidden="true">
                  <Box boxSize="2.5" borderRadius="full" bg="border.strong" />
                  <Box boxSize="2.5" borderRadius="full" bg="border.strong" />
                  <Box boxSize="2.5" borderRadius="full" bg="border.strong" />
                </HStack>
                <Text fontSize="xs" fontFamily="mono" color="text.muted">
                  {view === "catalog" ? "gyacompany.com/#servicios" : "gyacompany.com/servicios/ventana"}
                </Text>
                <Badge variant="chip">{view === "catalog" ? "Catálogo" : "Detalle"}</Badge>
              </HStack>

              {/* Velo animado solo para la variante 09 (brand-curtain) */}
              {showCurtain && (
                <Box
                  key={curtainKey}
                  className="lab-curtain-bar"
                  position="absolute"
                  inset="0"
                  zIndex="20"
                  bg="brand.ink"
                  pointerEvents="none"
                />
              )}

              {/* Escenario con ViewTransition real: cada vista monta/desmonta su propio <ViewTransition> con key */}
              <Box p={{ base: "5", lg: "8" }}>
                {isSharedVariant ? (
                  stageView
                ) : (
                  <ViewTransition
                    key={`${variant}-${view}`}
                    enter={stageProps.enter}
                    exit={stageProps.exit}
                    default="none"
                  >
                    {stageView}
                  </ViewTransition>
                )}
              </Box>
            </Box>
          </VStack>
        </Grid>
      </Container>
    </Box>
  );
};

export default TransicionVentanaLabScreen;
