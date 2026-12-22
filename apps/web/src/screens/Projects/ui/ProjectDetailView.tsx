"use client";
/**
 * @file ProjectDetailView.tsx
 * @description Vista de detalle responsive para todos los proyectos (`/proyectos/[projectId]` y `/proyectos/ver`):
 * - Estructura Editorial centrada + banda de 4 datos de obra + CTA WhatsApp.
 * - Botón segmentado para alternar el escenario principal entre Galería (visor Cinema + tira horizontal)
 *   y Mapa de ubicación (Google Maps).
 * - Si un proyecto aún no tiene fotos, muestra un placeholder limpio de marca.
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import * as m from "motion/react-m";
import {
  Box,
  Container,
  Flex,
  Heading,
  HStack,
  SimpleGrid,
  Text,
  VStack,
  chakra,
} from "@chakra-ui/react";
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  ImageOff,
  Map,
  Maximize2,
  MessageCircle,
  X,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import { localImageUrl } from "@/shared/utils/localImages";
import type { Project as FirestoreProject } from "@/shared/api/firebase/types";
import type { ProjectPhoto } from "@shared/types/project";
import type { GalleryItem } from "@/shared/types/gallery";
import { BUILD_SENTINEL } from "@/shared/config/buildSentinel";
import { useProject } from "@/entities/project/api/useProjects";
import { ProjectDetailSkeleton } from "@/entities/project/ui/ProjectSkeletons";
import VisualViewer from "@/entities/project/ui/modal/VisualViewer";
import BackButton from "@shared/components/navigation/BackButton";
import ErrorPage from "@/shared/components/ErrorView";

const DETAIL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface NormalizedPhoto {
  id: string;
  src: string;
  thumbSrc: string;
  alt: string;
}

function extractPhotoUrl(photo: GalleryItem | string | ProjectPhoto): string {
  if (typeof photo === "string") return photo.trim();
  return (
    (photo as { src?: string }).src ??
    (photo as { image?: string }).image ??
    ""
  ).trim();
}

interface ProjectDetailViewProps {
  /** Si se omite se toma de la ruta `/proyectos/[projectId]`. */
  projectId?: string;
  /** Proyecto leído de Firestore en build (primer render, para el HTML exportado). */
  initialData?: FirestoreProject;
}

const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  projectId: projectIdProp,
  initialData,
}) => {
  const params = useParams();
  const pathname = usePathname();
  const rawId = projectIdProp ?? (params?.projectId as string | undefined);
  // Página centinela (`/proyectos/_`, sin datos de build): el id sale de la URL.
  const projectId =
    rawId === BUILD_SENTINEL ? pathname?.split("/").filter(Boolean).pop() : rawId;
  const { data: project, isLoading } = useProject(projectId, initialData);

  const [stageMode, setStageMode] = useState<"foto" | "mapa">("foto");
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const title = project?.residencial || project?.name || "Proyecto";

  const photos = useMemo<NormalizedPhoto[]>(() => {
    if (!project) return [];
    const rawList = project.photos ?? project.photosObra ?? [];
    const urls: string[] = [];
    const seen = new Set<string>();

    const pushUrl = (raw: string) => {
      if (!raw || seen.has(raw)) return;
      seen.add(raw);
      urls.push(raw);
    };

    if (project.image) pushUrl(project.image.trim());
    for (const entry of rawList) {
      pushUrl(extractPhotoUrl(entry));
    }

    return urls.map((url, idx) => ({
      id: `${project.id ?? "p"}-${idx}`,
      src: localImageUrl(url, 1600),
      thumbSrc: localImageUrl(url, 240),
      alt: `${title} — Fotografía ${idx + 1}`,
    }));
  }, [project, title]);

  const safeIdx = photos.length > 0 ? Math.min(activeIdx, photos.length - 1) : 0;
  const activePhoto = photos[safeIdx] ?? null;

  const stepPhoto = useCallback(
    (delta: number) => {
      if (photos.length < 2) return;
      setActiveIdx((prev) => (prev + delta + photos.length) % photos.length);
    },
    [photos.length],
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft") stepPhoto(-1);
      else if (e.key === "ArrowRight") stepPhoto(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, stepPhoto]);

  if (!projectId || projectId === BUILD_SENTINEL) return <ErrorPage />;
  if (isLoading) return <ProjectDetailSkeleton />;
  if (!project) return <ErrorPage />;

  const locationYear = [project.address, project.year].filter(Boolean).join(" · ");
  const whatsappUrl = `https://wa.me/${companyData.whatsappNumber}?text=${encodeURIComponent(
    `Hola, vi la obra "${title}" en su web y quisiera cotizar un proyecto similar.`,
  )}`;

  const dataColumns = [
    { label: "Residencial / Obra", value: project.residencial || title },
    { label: "Cliente / Constructora", value: project.name || "Obra entregada" },
    { label: "Ubicación", value: project.address || "Lima" },
    { label: "Año de entrega", value: project.year ? String(project.year) : "—" },
  ];

  return (
    <Box bg="bg.page" minH="dvh" pt={{ base: "4", md: "6" }} pb={{ base: "16", md: "24" }}>
      <Container maxW="pageWide" px={{ base: "4", sm: "6", md: "8" }}>
        <VStack gap={{ base: "6", md: "8" }} align="stretch" w="full">
          {/* Barra superior con botón regresar */}
          <Flex justify="flex-start">
            <BackButton to="/#proyectos" />
          </Flex>

          {/* Cabecera Editorial centrada + botón segmentado Galería / Mapa */}
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: DETAIL_EASE }}
          >
            <VStack align="center" textAlign="center" gap="3">
              {locationYear && (
                <Text
                  fontSize="xs"
                  fontWeight="600"
                  fontFamily="mono"
                  color="text.muted"
                  letterSpacing="0.14em"
                  textTransform="uppercase"
                >
                  Obra entregada · {locationYear}
                </Text>
              )}
              <Heading
                as="h1"
                fontFamily="heading"
                fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
                fontWeight="700"
                letterSpacing="tight"
                color="text.heading"
                lineHeight="1.08"
                maxW="4xl"
              >
                {title}
              </Heading>

              {/* Selector segmentado Galería <-> Mapa */}
              <HStack
                p="1"
                mt="2"
                bg="bg.subtle"
                borderRadius="full"
                borderWidth="1px"
                borderColor="border.default"
                gap="1"
              >
                <Button
                  size="sm"
                  minH="11"
                  px={{ base: "4", md: "6" }}
                  borderRadius="full"
                  variant={stageMode === "foto" ? "primary" : "ghost"}
                  onClick={() => setStageMode("foto")}
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  Galería{photos.length > 0 ? ` (${photos.length})` : ""}
                </Button>
                <Button
                  size="sm"
                  minH="11"
                  px={{ base: "4", md: "6" }}
                  borderRadius="full"
                  variant={stageMode === "mapa" ? "primary" : "ghost"}
                  onClick={() => setStageMode("mapa")}
                >
                  <Map size={15} aria-hidden="true" />
                  Mapa de ubicación
                </Button>
              </HStack>
            </VStack>
          </m.div>

          {/* Escenario Principal: Visor Cinema + Tira horizontal o Mapa de Google */}
          <m.div
            key={stageMode}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: DETAIL_EASE }}
          >
            {stageMode === "foto" ? (
              <VStack align="stretch" gap="3.5">
                {activePhoto ? (
                  <>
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
                        initial={{ opacity: 0.35, scale: 1.015 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.32, ease: DETAIL_EASE }}
                        onClick={() => setLightboxOpen(true)}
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
                                onClick={() => stepPhoto(-1)}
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
                                onClick={() => stepPhoto(1)}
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
                            onClick={() => setLightboxOpen(true)}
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
                              _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
                              css={{ scrollSnapAlign: "start" }}
                              aria-label={`Ver fotografía ${idx + 1} de ${photos.length}`}
                              aria-current={isCurrent ? "true" : undefined}
                              onClick={() => setActiveIdx(idx)}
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
                  </>
                ) : (
                  /* Placeholder de marca cuando el proyecto aún no tiene fotografías cargadas */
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
                      <Text fontSize="xs" fontFamily="mono" color="whiteAlpha.700" letterSpacing="0.14em" textTransform="uppercase">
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
                )}
              </VStack>
            ) : (
              /* Escenario de Mapa Google Maps */
              <Box
                w="full"
                h={{ base: "20rem", sm: "24rem", md: "30rem" }}
                position="relative"
                borderRadius="modal"
                overflow="hidden"
                borderWidth="1px"
                borderColor="border.default"
              >
                <VisualViewer
                  viewMode="map"
                  lat={project.lat}
                  lng={project.lng}
                  photos={project.photos ?? project.photosObra}
                  projectData={project}
                />
              </Box>
            )}
          </m.div>

          {/* Banda Editorial de 4 columnas con los datos de la obra */}
          <SimpleGrid
            columns={{ base: 2, md: 4 }}
            gap={{ base: "4", md: "6" }}
            py="6"
            borderY="1px solid"
            borderColor="border.default"
          >
            {dataColumns.map((col) => (
              <VStack key={col.label} align="start" gap="1" minW="0">
                <Text fontSize="xs" color="text.muted" fontWeight="500">
                  {col.label}
                </Text>
                <Text fontSize={{ base: "sm", md: "md" }} fontWeight="600" color="text.heading" lineHeight="1.35">
                  {col.value}
                </Text>
              </VStack>
            ))}
          </SimpleGrid>

          {/* Cierre editorial con CTA directo por WhatsApp */}
          <Flex
            direction={{ base: "column", md: "row" }}
            justify="space-between"
            align={{ base: "stretch", md: "center" }}
            gap="4"
            p={{ base: "5", md: "6" }}
            borderRadius="card"
            bg="bg.surface"
            borderWidth="1px"
            borderColor="border.default"
          >
            <VStack align="start" gap="1">
              <Heading as="h2" fontFamily="heading" fontSize="lg" color="text.heading">
                ¿Desea un acabado similar para su proyecto?
              </Heading>
              <Text fontSize="sm" color="text.muted">
                Atendemos trabajos residenciales en La Molina y obras de construcción en Lima previa evaluación.
              </Text>
            </VStack>
            <Button asChild variant="whatsapp" size="md" minH="11" borderRadius="full" flexShrink={0}>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={17} aria-hidden="true" />
                Cotizar obra similar
              </a>
            </Button>
          </Flex>
        </VStack>
      </Container>

      {/* Visor Lightbox a pantalla completa */}
      {lightboxOpen && activePhoto && (
        <Flex
          position="fixed"
          inset="0"
          zIndex="overlay"
          bg="blackAlpha.900"
          align="center"
          justify="center"
          p={{ base: "4", md: "8" }}
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Fotografía ${safeIdx + 1} de ${photos.length} de ${title}`}
        >
          <Box maxW="6xl" w="full" onClick={(e) => e.stopPropagation()}>
            <HStack justify="space-between" mb="3" color="white">
              <Text fontSize="sm" fontFamily="mono">
                {title} · {safeIdx + 1} / {photos.length}
              </Text>
              <Button
                variant="outline"
                size="sm"
                minH="11"
                minW="11"
                borderRadius="full"
                bg="bg.surface"
                onClick={() => setLightboxOpen(false)}
                aria-label="Cerrar visor"
              >
                <X size={16} />
              </Button>
            </HStack>

            <Box borderRadius="card" overflow="hidden" bg="black" maxH="78dvh">
              <chakra.img
                src={activePhoto.src}
                alt={activePhoto.alt}
                w="full"
                maxH="78dvh"
                objectFit="contain"
              />
            </Box>

            {photos.length > 1 && (
              <HStack justify="center" gap="3" mt="4">
                <Button variant="outline" size="sm" minH="11" borderRadius="full" bg="bg.surface" onClick={() => stepPhoto(-1)}>
                  <ChevronLeft size={16} /> Anterior
                </Button>
                <Button variant="outline" size="sm" minH="11" borderRadius="full" bg="bg.surface" onClick={() => stepPhoto(1)}>
                  Siguiente <ChevronRight size={16} />
                </Button>
              </HStack>
            )}
          </Box>
        </Flex>
      )}
    </Box>
  );
};

export default ProjectDetailView;
