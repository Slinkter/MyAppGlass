"use client";
/**
 * @file ProjectDetailView.tsx
 * @description Vista de detalle responsive para todos los proyectos (`/proyectos/[projectId]` y `/proyectos/ver`):
 * - Estructura Editorial centrada + banda de 4 datos de obra + CTA WhatsApp.
 * - Botón segmentado para alternar el escenario principal entre Galería (visor Cinema + tira horizontal)
 *   y Mapa de ubicación (Google Maps).
 * - Si un proyecto aún no tiene fotos, muestra un placeholder limpio de marca.
 */

import React, { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, usePathname } from "next/navigation";
import * as m from "motion/react-m";
import { Box, Container, Flex, Heading, HStack, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { Image as ImageIcon, Map, MessageCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import type { Project as FirestoreProject } from "@/shared/api/firebase/types";
import { BUILD_SENTINEL } from "@/shared/config/buildSentinel";
import { useProject } from "@/entities/project/api/useProjects";
import { ProjectDetailSkeleton } from "@/entities/project/ui/ProjectSkeletons";
import BackButton from "@shared/components/navigation/BackButton";
import ErrorPage from "@/shared/components/ErrorView";
import { normalizeProjectPhotos } from "./detail/projectPhotos";
import { ProjectGalleryStage } from "./detail/ProjectGalleryStage";

const VisualViewer = dynamic(() => import("@/entities/project/ui/modal/VisualViewer"), {
  ssr: false,
});

const ProjectLightboxModal = dynamic(
  () => import("./detail/ProjectLightboxModal").then((m) => m.ProjectLightboxModal),
  { ssr: false },
);

const DETAIL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
  const photos = useMemo(() => normalizeProjectPhotos(project, title), [project, title]);

  const safeIdx = photos.length > 0 ? Math.min(activeIdx, photos.length - 1) : 0;
  const activePhoto = photos[safeIdx] ?? null;

  const stepPhoto = useCallback(
    (delta: number) => {
      if (photos.length < 2) return;
      setActiveIdx((prev) => (prev + delta + photos.length) % photos.length);
    },
    [photos.length],
  );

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
              <ProjectGalleryStage
                title={title}
                photos={photos}
                activePhoto={activePhoto}
                safeIdx={safeIdx}
                onSelectPhoto={setActiveIdx}
                onStepPhoto={stepPhoto}
                onOpenLightbox={() => setLightboxOpen(true)}
              />
            ) : (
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
                <Text
                  fontSize={{ base: "sm", md: "md" }}
                  fontWeight="600"
                  color="text.heading"
                  lineHeight="1.35"
                >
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

      {lightboxOpen && activePhoto && (
        <ProjectLightboxModal
          title={title}
          photos={photos}
          activePhoto={activePhoto}
          activeIdx={safeIdx}
          onClose={() => setLightboxOpen(false)}
          onStep={stepPhoto}
        />
      )}
    </Box>
  );
};

export default ProjectDetailView;
