"use client";

import React, { useState } from "react";
import { Box, Button, HStack, Input, SimpleGrid, Text, Textarea, VStack } from "@chakra-ui/react";
import { Field } from "@/shared/ui/field";
import { Sparkles } from "lucide-react";
import { type GalleryPhotoItem } from "./AlbumGalleryUploader";
import { ProjectServiceSelect } from "./form/ProjectServiceSelect";
import { validateProjectForm } from "./form/projectFormValidation";
import { AdminDialog } from "./form/AdminDialog";
import { TitleSlugFields } from "./form/TitleSlugFields";
import { MediaFields } from "./form/MediaFields";
import { PublishedCheckbox } from "./form/PublishedCheckbox";
import { useAutoSlug } from "../hooks/useAutoSlug";
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  Service,
} from "@/shared/api/firebase/types";

export interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project | null;
  servicesList?: Service[];
  onSubmit: (data: CreateProjectInput | UpdateProjectInput) => Promise<void>;
  loading?: boolean;
}

const EMPTY_SERVICES: Service[] = [];

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  onClose,
  project,
  servicesList = EMPTY_SERVICES,
  onSubmit,
  loading = false,
}) => {
  const isEditing = Boolean(project);

  // Estado inicial derivado de las props: el modal se remonta con `key` en cada apertura
  // (ver app/admin/proyectos/page.tsx), así que no hace falta un useEffect que sincronice.
  const [title, setTitle] = useState(project?.title ?? "");
  const { slug, syncFromTitle, setManualSlug } = useAutoSlug(project?.slug ?? "", !project);
  const [client, setClient] = useState(project?.client ?? "");
  const [location, setLocation] = useState(project ? (project.location ?? "") : "Lima, Perú");
  const [serviceId, setServiceId] = useState(
    project ? (project.serviceId || servicesList[0]?.id || "general") : (servicesList[0]?.id ?? "general"),
  );
  const [description, setDescription] = useState(project?.description ?? "");
  const [completedAt, setCompletedAt] = useState(() =>
    project ? (project.completedAt ?? "") : new Date().getFullYear().toString(),
  );
  const [published, setPublished] = useState(project?.published ?? true);
  const [coverImage, setCoverImage] = useState(project?.coverImage ?? "");
  const [galleryItems, setGalleryItems] = useState<GalleryPhotoItem[]>(() =>
    (project?.gallery || []).map((g) => ({
      id: g.id,
      url: g.url,
      caption: g.caption || "",
    })),
  );
  const [formError, setFormError] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    syncFromTitle(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationError = validateProjectForm({ title, slug, client, location, serviceId, description, coverImage });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      client: client.trim(),
      location: location.trim(),
      serviceId: serviceId.trim(),
      description: description.trim(),
      completedAt: completedAt.trim() || undefined,
      published,
      coverImage: coverImage.trim(),
      gallery: galleryItems.map((item) => ({
        id: item.id,
        url: item.url,
        caption: item.caption || item.alt || "",
      })),
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al guardar el proyecto";
      setFormError(msg);
    }
  };

  if (!isOpen) return null;

  return (
    <AdminDialog
      eyebrow="Proyectos"
      title={isEditing ? `Editar Obra: ${project?.title}` : "Registrar Nueva Obra / Proyecto"}
      maxW="800px"
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <VStack gap="5" align="stretch">
        <Text fontSize="xs" color="text.muted">
          Portafolio fotográfico de carpintería de aluminio y cristalería arquitectónica
        </Text>

        {formError && (
          <Box
            role="alert"
            p="3"
            borderRadius="card"
            bg="status.dangerSoft"
            border="1px solid"
            borderColor="status.dangerBorder"
            color="status.dangerText"
            fontSize="sm"
          >
            {formError}
          </Box>
        )}

        <TitleSlugFields
          titleLabel="Nombre del Proyecto / Obra"
          titlePlaceholder="Ej. Residencial Las Palmeras - Miraflores"
          title={title}
          onTitleChange={handleTitleChange}
          slugLabel="Slug identificador"
          slugPlaceholder="ej. residencial-las-palmeras"
          slug={slug}
          onSlugChange={setManualSlug}
          routePrefix="/proyectos/"
          slugFallback="slug-del-proyecto"
        />

        {/* Cliente, Ubicación, Año y Servicio */}
        <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap="4">
          <Field label="Cliente / Constructora" required>
            <Input
              placeholder="Ej. Inmobiliaria Panorama"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              required
            />
          </Field>

          <Field label="Ubicación" required>
            <Input
              placeholder="Ej. San Isidro, Lima"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </Field>

          <Field label="Año / Conclusión">
            <Input
              placeholder="Ej. 2025"
              value={completedAt}
              onChange={(e) => setCompletedAt(e.target.value)}
            />
          </Field>

          <ProjectServiceSelect value={serviceId} onChange={setServiceId} servicesList={servicesList} />
        </SimpleGrid>

        {/* Descripción */}
        <Field
          label="Memoria Descriptiva de la Obra"
          required
          helperText="Detalla los sistemas empleados (ej. Serie 35 con vidrio laminado 8mm incoloro, muro cortina, etc.)"
        >
          <Textarea
            placeholder="Instalación de mamparas corredizas Serie 25 y ventanas Serie 62 con vidrio laminado y herrajes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
        </Field>

        <MediaFields
          entity="projects"
          entityId={project?.id || slug || "nuevo-proyecto"}
          coverImage={coverImage}
          onCoverChange={setCoverImage}
          coverLabel="Foto de Portada de la Obra"
          galleryItems={galleryItems}
          onGalleryChange={setGalleryItems}
          albumLabel="Álbum de Fotos de Obra (Avance y Conclusión)"
          captionFieldLabel="Leyenda"
          maxFiles={20}
        />

        {/* Publicación */}
        <Box pt="3" borderTop="1px solid" borderColor="border.subtle">
          <PublishedCheckbox
            checked={published}
            onChange={setPublished}
            label="Publicado en el catálogo público de Proyectos"
            description="Visible inmediatamente en la galería y portafolio de obras de la empresa"
          />
        </Box>

        {/* Acciones */}
        <HStack justify="flex-end" gap="3" pt="4" borderTop="1px solid" borderColor="border.subtle" wrap="wrap">
          <Button
            variant="outline"
            size="sm"
            borderRadius="full"
            flex={{ base: "1 1 100%", sm: "0 0 auto" }}
            onClick={onClose}
            disabled={loading}
            type="button"
          >
            Cancelar
          </Button>
          <Button
            size="sm"
            borderRadius="full"
            flex={{ base: "1 1 100%", sm: "0 0 auto" }}
            type="submit"
            loading={loading}
            disabled={loading}
          >
            <Sparkles size={16} style={{ flexShrink: 0, marginRight: 6 }} />
            {isEditing ? "Guardar Cambios" : "Publicar Proyecto"}
          </Button>
        </HStack>
      </VStack>
    </AdminDialog>
  );
};
