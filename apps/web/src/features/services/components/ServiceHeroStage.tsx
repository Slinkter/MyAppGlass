"use client";

import React from "react";
import {
  Box,
  Flex,
  Grid,
  HStack,
  Text,
  VStack,
  chakra,
} from "@chakra-ui/react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Maximize2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogRoot,
} from "@/shared/ui/dialog";
import ResponsiveImage from "@/shared/components/Image/ResponsiveImage";
import { glassLightOnPhoto } from "@/shared/constants/glass";
import { TRANSITIONS } from "@/shared/constants/motion";
import type { ServiceSystemSheet } from "@/entities/service/model";
import {
  ALUMINUM_FINISHES,
  GLASS_TINTS,
  SystemArchitecturalSvg,
  archetypeSupportsAluminumFinish,
  resolveSystemRenderUrl,
  resolveSystemSvgArchetype,
  type AluminumFinishId,
  type GlassTintId,
} from "@/entities/system";
import type { GalleryItem } from "@/shared/types/gallery";

export interface ServiceHeroStageProps {
  serviceSlug?: string;
  serviceTitle: string;
  systemLabel: string;
  systemDescription?: string;
  shortDescription?: string;
  fullDescription: string;
  images: GalleryItem[];
  coverImage?: string;
  activeSystemSheet?: ServiceSystemSheet;
  quoteHref: string | null;
  ctaHref: string;
  totalSystems?: number;
  reserveThumbColumn?: boolean;
  onPrevSystem?: () => void;
  onNextSystem?: () => void;
}

const truncateConcise = (text: string, maxLen = 148): string => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trim()}…`;
};

export const ServiceHeroStage: React.FC<ServiceHeroStageProps> = ({
  serviceSlug,
  serviceTitle,
  systemLabel,
  systemDescription,
  shortDescription,
  fullDescription,
  images,
  coverImage,
  activeSystemSheet,
  totalSystems = 1,
  reserveThumbColumn = false,
  onPrevSystem,
  onNextSystem,
  ctaHref,
}) => {
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const canSwitchSystems = totalSystems > 1 && Boolean(onPrevSystem && onNextSystem);

  const handleTouchStart = React.useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!canSwitchSystems || e.touches.length !== 1) return;
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    [canSwitchSystems],
  );

  const handleTouchEnd = React.useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!canSwitchSystems || !touchStartRef.current || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
      const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
      touchStartRef.current = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) onNextSystem?.();
        else onPrevSystem?.();
      }
    },
    [canSwitchSystems, onNextSystem, onPrevSystem],
  );
  const dedicatedRender = React.useMemo(
    () => (serviceSlug ? resolveSystemRenderUrl(serviceSlug, systemLabel) : undefined),
    [serviceSlug, systemLabel],
  );
  const hasOwnPhotos = images.length > 0;
  const hasDedicatedRender = !hasOwnPhotos && Boolean(dedicatedRender);
  const canExpandPhoto = hasOwnPhotos || hasDedicatedRender;

  const viewMode: "photo" | "svg" = canExpandPhoto ? "photo" : "svg";
  const [photoIndex, setPhotoIndex] = React.useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);
  const [finishId, setFinishId] = React.useState<AluminumFinishId>("negro");
  const [tintId, setTintId] = React.useState<GlassTintId>("incoloro");

  // El estado visual se reinicia al cambiar de serie: ServicePageLayout monta el
  // componente con `key={activeSystemLabel}`, así que no hace falta un efecto que
  // sincronice props.

  const activePhoto = hasOwnPhotos
    ? images[Math.min(photoIndex, images.length - 1)]
    : dedicatedRender
      ? {
          id: `render-${systemLabel}`,
          src: dedicatedRender,
          title: `${serviceTitle} ${systemLabel} — Render referencial`,
        }
      : coverImage
        ? { id: "cover", src: coverImage, title: `${serviceTitle} — ${systemLabel}` }
        : undefined;

  const archetype = resolveSystemSvgArchetype(serviceSlug, systemLabel);
  const supportsAluminum = archetypeSupportsAluminumFinish(archetype);

  // Descripción única y breve sin truncar a mitad de frase con puntos suspensivos
  const conciseSummary = React.useMemo(() => {
    const firstSentence = fullDescription.split(".")[0] || fullDescription;
    const normTitle = systemLabel.trim().toLowerCase();
    const candidates = [
      systemDescription?.trim(),
      activeSystemSheet?.resumen?.trim(),
      shortDescription?.trim(),
      firstSentence.trim(),
    ].filter((val): val is string => Boolean(val && val.toLowerCase() !== normTitle));
    const chosen = candidates[0] || firstSentence;
    const completeSentence = chosen.split(".")[0]?.trim();
    if (completeSentence && completeSentence.length >= 40 && completeSentence.length <= 220) {
      return `${completeSentence}.`;
    }
    return truncateConcise(chosen, 220);
  }, [systemDescription, activeSystemSheet, shortDescription, fullDescription, systemLabel]);

  const isSvgActive = viewMode === "svg" || !activePhoto;
  const totalPhotos = hasOwnPhotos ? images.length : 1;
  const currentPhotoNumber = hasOwnPhotos ? Math.min(photoIndex + 1, totalPhotos) : 1;
  const canNavigatePhotos = hasOwnPhotos && totalPhotos > 1;

  const mediaControls = (
    <>
      <HStack
        display={{ base: "none", md: !isSvgActive && canExpandPhoto ? "flex" : "none" }}
        position="absolute"
        top={{ base: "2", md: "3" }}
        right={{ base: "2", md: "3" }}
        zIndex={3}
        gap="1"
        p="1"
        borderRadius="full"
        {...glassLightOnPhoto}
        _dark={{ bg: "titanio.800/90", borderColor: "titanio.borderStrong" }}
      >
        {!isSvgActive && canExpandPhoto && (
          <HStack display={{ base: "none", md: "flex" }} gap="0.5">
            <Button
              variant="ghost"
              size="xs"
              minW="11"
              minH="11"
              px="0"
              borderRadius="full"
              aria-label="Foto anterior"
              disabled={!canNavigatePhotos}
              onClick={() =>
                setPhotoIndex((prev) => (prev - 1 + images.length) % images.length)
              }
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </Button>
            <Text
              fontSize="xs"
              fontWeight="700"
              color="text.heading"
              minW="10"
              textAlign="center"
              fontVariantNumeric="tabular-nums"
            >
              {currentPhotoNumber}/{totalPhotos}
            </Text>
            <Button
              variant="ghost"
              size="xs"
              minW="11"
              minH="11"
              px="0"
              borderRadius="full"
              aria-label="Siguiente foto"
              disabled={!canNavigatePhotos}
              onClick={() => setPhotoIndex((prev) => (prev + 1) % images.length)}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
          </HStack>
        )}

        {!isSvgActive && canExpandPhoto && (
          <Button
            display={{ base: "none", md: "inline-flex" }}
            variant="ghost"
            size="xs"
            minW="11"
            minH="11"
            px="0"
            borderRadius="full"
            aria-label="Ampliar imagen en pantalla completa"
            onClick={() => setIsLightboxOpen(true)}
          >
            <Maximize2 size={15} aria-hidden="true" />
          </Button>
        )}
      </HStack>

      {!isSvgActive && canExpandPhoto && (
        <HStack
          display={{ base: "flex", md: "none" }}
          position="absolute"
          bottom="2"
          right="2"
          zIndex={3}
          gap="0.5"
          p="1"
          borderRadius="full"
          {...glassLightOnPhoto}
          _dark={{ bg: "titanio.800/90", borderColor: "titanio.borderStrong" }}
        >
          <Button
            variant="ghost"
            size="xs"
            minW="11"
            minH="11"
            px="0"
            borderRadius="full"
            aria-label="Foto anterior"
            disabled={!canNavigatePhotos}
            onClick={() =>
              setPhotoIndex((prev) => (prev - 1 + images.length) % images.length)
            }
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>
          <Text
            fontSize="xs"
            fontWeight="700"
            color="text.heading"
            minW="10"
            textAlign="center"
            fontVariantNumeric="tabular-nums"
          >
            {currentPhotoNumber}/{totalPhotos}
          </Text>
          <Button
            variant="ghost"
            size="xs"
            minW="11"
            minH="11"
            px="0"
            borderRadius="full"
            aria-label="Siguiente foto"
            disabled={!canNavigatePhotos}
            onClick={() => setPhotoIndex((prev) => (prev + 1) % images.length)}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="xs"
            minW="11"
            minH="11"
            px="0"
            borderRadius="full"
            aria-label="Ampliar imagen en pantalla completa"
            onClick={() => setIsLightboxOpen(true)}
          >
            <Maximize2 size={15} aria-hidden="true" />
          </Button>
        </HStack>
      )}
    </>
  );

  const hasThumbnailStrip = viewMode === "photo" && hasOwnPhotos && images.length > 1;
  const showThumbTrack = hasThumbnailStrip || reserveThumbColumn;

  // Panel derecho en escritorio (lg+); en móvil y tablet se apila debajo del card de foto.
  const summaryPanel = (
    <VStack
      className="service-stage-card"
      align="stretch"
      justify="space-between"
      gap="5"
      p={{ base: "5", md: "6" }}
      mx={{ base: "6", md: "0" }}
      borderRadius="card"
      borderWidth="1px"
      borderColor="border.default"
      bg="bg.surface"
      h="full"
    >
      <VStack align="stretch" gap="3">
        <Text fontSize="xs" fontWeight="600" color="text.muted">
          {systemLabel}
        </Text>
        <Text fontSize="md" color="text.body" lineHeight="body">
          {conciseSummary}
        </Text>
      </VStack>

      <VStack align="stretch" gap="5">
        <VStack
          align="stretch"
          gap="2.5"
          pt="4"
          borderTopWidth="1px"
          borderColor="border.subtle"
          fontVariantNumeric="tabular-nums"
        >
          <HStack gap="2.5" color="text.body">
            <Box color="text.muted" flexShrink={0} aria-hidden="true">
              <Clock size={16} />
            </Box>
            <Text fontSize="sm">
              <Text as="span" fontWeight="600" color="text.heading">Instalación:</Text>{" "}
              12 días hábiles
            </Text>
          </HStack>
          <HStack gap="2.5" color="text.body">
            <Box color="text.muted" flexShrink={0} aria-hidden="true">
              <ShieldCheck size={16} />
            </Box>
            <Text fontSize="sm">
              <Text as="span" fontWeight="600" color="text.heading">Garantía:</Text>{" "}
              3 meses
            </Text>
          </HStack>
          <HStack gap="2.5" color="text.body" align="flex-start">
            <Box color="text.muted" flexShrink={0} mt="0.5" aria-hidden="true">
              <MapPin size={16} />
            </Box>
            <Text fontSize="sm">
              <Text as="span" fontWeight="600" color="text.heading">Cobertura:</Text>{" "}
              Solo La Molina
            </Text>
          </HStack>
          <HStack gap="2.5" color="text.body">
            <Box color="text.muted" flexShrink={0} aria-hidden="true">
              <FileText size={16} />
            </Box>
            <Text fontSize="sm">
              <Text as="span" fontWeight="600" color="text.heading">Comprobante:</Text>{" "}
              Boleta o factura
            </Text>
          </HStack>
        </VStack>

        <Button asChild variant="primary" w="full" minH="12">
          <a href={ctaHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={16} aria-hidden="true" />
            Cotizar por WhatsApp
          </a>
        </Button>
      </VStack>
    </VStack>
  );


  return (
    <VStack className="service-swap" align="stretch" gap="3" w="full">
      <Grid
        templateColumns={{
          base: "1fr",
          lg: showThumbTrack
            ? "minmax(0, 1fr) 6.5rem minmax(20rem, 23rem)"
            : "minmax(0, 1.85fr) minmax(20rem, 23rem)",
        }}
        gap="4"
        alignItems="stretch"
        w="full"
      >
        {/* Escenario: tamaño 4:3 idéntico en todos los sistemas */}
        <Box
          position="relative"
          overflow="hidden"
          w="full"
          minW="0"
          aspectRatio="4 / 3"
          alignSelf="start"
          borderRadius={{ base: "none", md: "modal" }}
          borderWidth={{ base: "0", md: "1px" }}
          borderColor="border.default"
          bg="bg.subtle"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
        {/* La foto se muestra entera: las franjas sobrantes quedan con el fondo del marco. */}
        <Box position="absolute" inset="0">
          {mediaControls}

          {isSvgActive ? (
            <Box
              className="service-stage-photo"
              w="full"
              h="full"
              pl={{ md: "4" }}
              pt={{ md: "14" }}
              pb={{ md: "4" }}
              pr={{ md: "4" }}
              bg="bg.subtle"
            >
              <SystemArchitecturalSvg
                serviceSlug={serviceSlug}
                systemName={systemLabel}
                finishId={finishId}
                tintId={tintId}
              />
            </Box>
          ) : (
            activePhoto && (
              <Box className="service-stage-photo" position="relative" w="full" h="full">
                {/* Fondo: la misma foto desenfocada, para que las franjas no queden vacías. */}
                <Box position="absolute" inset="0" aria-hidden="true">
                  <ResponsiveImage
                    src={activePhoto.src}
                    w="full"
                    h="full"
                    objectFit="cover"
                    filter="blur(24px) brightness(0.8)"
                    transform="scale(1.15)"
                    loading="eager"
                    sizes="(min-width: 1280px) 1280px, 100vw"
                  />
                </Box>
                <ResponsiveImage
                  position="absolute"
                  inset="0"
                  bg="transparent"
                  src={activePhoto.src}
                  alt={activePhoto.title || `${serviceTitle} ${systemLabel}`}
                  isLCP
                  w="full"
                  h="full"
                  objectFit="contain"
                  sizes="(min-width: 1280px) 1280px, 100vw"
                />
              </Box>
            )
          )}
        </Box>

      </Box>

        {/* Tira de miniaturas: reserva espacio en lg+ cuando el servicio usa miniaturas para evitar saltos horizontales */}
        {showThumbTrack && !hasThumbnailStrip && (
          <Box display={{ base: "none", lg: "block" }} w="6.5rem" aria-hidden="true" />
        )}
        {hasThumbnailStrip && (
          <Flex
            display={{ base: "none", md: "flex" }}
            direction={{ base: "column", md: "row", lg: "column" }}
            gap="2"
            overflowX={{ base: "auto", lg: "hidden" }}
            overflowY={{ base: "hidden", lg: "auto" }}
            h={{ lg: "0" }}
            minH={{ lg: "full" }}
            w={{ base: "full", lg: "6.5rem" }}
            py={{ base: "1", lg: "0.5" }}
            pr={{ md: "0.5" }}
            aria-label="Galería de miniaturas"
            css={{
              "&::-webkit-scrollbar": { display: "none" },
              scrollbarWidth: "none",
            }}
          >
            {images.map((img, idx) => {
              const isSelected = idx === photoIndex;
              return (
                <chakra.button
                  key={img.id || img.src}
                  type="button"
                  minW={{ base: "24", lg: "full" }}
                  w={{ base: "24", lg: "full" }}
                  aspectRatio="4 / 3"
                  borderRadius="md"
                  overflow="hidden"
                  borderWidth="2px"
                  borderColor={isSelected ? "brand.ink" : "border.default"}
                  opacity={isSelected ? 1 : 0.72}
                  flexShrink={0}
                  cursor="pointer"
                  aria-label={`Ver foto ${idx + 1} de ${systemLabel}`}
                  aria-pressed={isSelected}
                  onClick={() => setPhotoIndex(idx)}
                  transition={TRANSITIONS.fadeTransform}
                  _hover={{ opacity: 1 }}
                  _focusVisible={{
                    outline: "2px solid",
                    outlineColor: "ring.primary",
                    outlineOffset: "2px",
                  }}
                  _motionReduce={{ transition: "none" }}
                >
                  <ResponsiveImage
                    src={img.src}
                    alt={img.title || `${systemLabel} foto ${idx + 1}`}
                    w="full"
                    h="full"
                    objectFit="cover"
                    bg="bg.subtle"
                    sizes="104px"
                    loading={idx < 10 ? "eager" : "lazy"}
                    decoding="async"
                  />
                </chakra.button>
              );
            })}
          </Flex>
        )}

        {summaryPanel}
      </Grid>

      {/* Selector rápido de acabado y vidrio cuando se visualiza el plano SVG */}
      {isSvgActive && (
        <Flex
          mx={{ base: "6", md: "0" }}
          justify="space-between"
          align={{ base: "flex-start", lg: "center" }}
          direction={{ base: "column", lg: "row" }}
          gap="3"
          px="4"
          py="3"
          borderRadius="card"
          borderWidth="1px"
          borderColor="border.default"
          bg="bg.page"
        >
          {supportsAluminum && (
            <HStack gap="1.5" flexWrap="wrap">
              <Text fontSize="xs" fontWeight="700" color="text.muted" mr="1">
                Aluminio:
              </Text>
              {ALUMINUM_FINISHES.map((item) => (
                <Button
                  key={item.id}
                  variant={finishId === item.id ? "primary" : "outline"}
                  size="xs"
                  minH="11"
                  borderRadius="full"
                  aria-pressed={finishId === item.id}
                  onClick={() => setFinishId(item.id)}
                >
                  <Box
                    as="span"
                    w="3"
                    h="3"
                    borderRadius="full"
                    borderWidth="1px"
                    borderColor="border.strong"
                    style={{ backgroundColor: item.frameMain }}
                  />
                  {item.label}
                </Button>
              ))}
            </HStack>
          )}

          <HStack gap="1.5" flexWrap="wrap">
            <Text fontSize="xs" fontWeight="700" color="text.muted" mr="1">
              Vidrio:
            </Text>
            {GLASS_TINTS.map((item) => (
              <Button
                key={item.id}
                variant={tintId === item.id ? "primary" : "outline"}
                size="xs"
                minH="11"
                borderRadius="full"
                aria-pressed={tintId === item.id}
                onClick={() => setTintId(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </HStack>
        </Flex>
      )}

      {/* Visor ampliado fullscreen (dvh seguro) */}
      {activePhoto && (
        <DialogRoot
          open={isLightboxOpen}
          onOpenChange={(details) => setIsLightboxOpen(details.open)}
          size="full"
        >
          <DialogContent bg="brand.ink" color="white" minH="100dvh">
            <DialogCloseTrigger color="white" />
            <DialogBody
              display="flex"
              alignItems="center"
              justifyContent="center"
              p={{ base: "4", md: "8" }}
              h="100dvh"
            >
              <Box position="relative" w="full" h="85dvh" maxW="6xl">
                <ResponsiveImage
                  src={activePhoto.src}
                  alt={activePhoto.title || `${serviceTitle} ${systemLabel}`}
                  isLCP
                  w="full"
                  h="full"
                  objectFit="contain"
                  sizes="100vw"
                />
              </Box>
            </DialogBody>
          </DialogContent>
        </DialogRoot>
      )}
    </VStack>
  );
};
