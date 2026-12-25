"use client";

import React, { useState, useMemo } from "react";
import { Box, HStack, Input, SimpleGrid, Text, Textarea, VStack, chakra } from "@chakra-ui/react";
import { X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { Field } from "@/shared/ui/field";
import { AdminDialog } from "./form/AdminDialog";
import { TitleSlugFields } from "./form/TitleSlugFields";
import { PublishedCheckbox } from "./form/PublishedCheckbox";
import { BlogContentEditor } from "./form/BlogContentEditor";
import {
  getDescriptionStatus,
  getTodayIsoDate,
  parseTagsInput,
  validateAndNormalizeBlogPost,
} from "./form/blogPostValidation";
import { ImageUploadZone } from "./ImageUploadZone";
import { useAutoSlug } from "../hooks/useAutoSlug";

export interface BlogPostFormValues {
  title: string;
  slug: string;
  description: string;
  excerpt: string;
  date: string;
  author: string;
  image: string;
  tags: string[];
  content: string;
  published: boolean;
}

export interface BlogPostEditable extends BlogPostFormValues {
  id: string;
}

export interface BlogPostFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  post?: BlogPostEditable | null;
  onSubmit: (data: BlogPostFormValues) => Promise<void>;
  loading?: boolean;
}

export const BlogPostFormModal: React.FC<BlogPostFormModalProps> = ({
  isOpen,
  onClose,
  post,
  onSubmit,
  loading = false,
}) => {
  const isEditing = Boolean(post);

  // Estado inicial derivado de las props: el modal se remonta con `key` en cada apertura
  // (ver BlogAdminScreen), así que no hace falta un useEffect que sincronice cambios.
  const [title, setTitle] = useState(post?.title ?? "");
  const { slug, syncFromTitle, setManualSlug } = useAutoSlug(post?.slug ?? "", !post);
  const [description, setDescription] = useState(post?.description ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [date, setDate] = useState(() => post?.date || getTodayIsoDate());
  const [author, setAuthor] = useState(post?.author || "Glass & Aluminum Company S.A.C.");
  const [image, setImage] = useState(post?.image ?? "");
  const [tagsText, setTagsText] = useState(() => (post?.tags ?? []).join(", "));
  const [content, setContent] = useState(post?.content ?? "");
  const [published, setPublished] = useState(post?.published ?? true);
  const [formError, setFormError] = useState<string | null>(null);

  const parsedTags = useMemo(() => parseTagsInput(tagsText), [tagsText]);
  const descriptionStatus = getDescriptionStatus(description.trim().length);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    syncFromTitle(val);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTagsText(parsedTags.filter((tag) => tag !== tagToRemove).join(", "));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = validateAndNormalizeBlogPost({
      title,
      slug,
      description,
      excerpt,
      date,
      author,
      image,
      tags: parsedTags,
      content,
      published,
    });

    if (!validation.ok) {
      setFormError(validation.error);
      return;
    }

    try {
      await onSubmit(validation.data);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Error al guardar el artículo.");
    }
  };

  return (
    <AdminDialog
      title={isEditing ? `Editar Artículo: ${post?.title}` : "Nuevo Artículo del Blog"}
      eyebrow="Blog Corporativo"
      onClose={onClose}
      maxW="820px"
      onSubmit={handleSubmit}
    >
      <VStack align="stretch" gap="5">
        {formError && (
          <Box
            p="3"
            borderRadius="field"
            bg="status.dangerSoft"
            border="1px solid"
            borderColor="status.dangerBorder"
            color="status.danger"
            fontSize="sm"
          >
            {formError}
          </Box>
        )}

        <TitleSlugFields
          titleLabel="Título del artículo"
          titlePlaceholder="Ej: Vidrio laminado en ventanas y mamparas"
          title={title}
          onTitleChange={handleTitleChange}
          slugLabel="Slug (URL)"
          slugPlaceholder="vidrio-laminado-ventanas-mamparas"
          slug={slug}
          onSlugChange={setManualSlug}
          routePrefix="/blog/"
          slugFallback="nuevo-articulo"
        />

        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <Field label="Fecha de publicación" required>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              minH="12"
            />
          </Field>

          <Field label="Autor" required>
            <Input
              placeholder="Glass & Aluminum Company S.A.C."
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
              minH="12"
            />
          </Field>
        </SimpleGrid>

        <Field
          label="Meta descripción (SEO)"
          required
          helperText={
            <Text fontSize="xs" color={descriptionStatus.color} fontWeight="medium">
              {descriptionStatus.label}
            </Text>
          }
        >
          <Textarea
            placeholder="Resumen conciso para buscadores (entre 120 y 160 caracteres)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            required
          />
        </Field>

        <Field label="Extracto (tarjeta de listado)" required>
          <Textarea
            placeholder="Introducción breve que aparece en la tarjeta del blog..."
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            required
          />
        </Field>

        <VStack align="stretch" gap="3">
          <ImageUploadZone
            value={image}
            onChange={setImage}
            entity="blog"
            entityId={slug.trim() || "borrador"}
            fileName="cover.webp"
            exactFileName
            label="Imagen de portada (Storage blog/{slug}/cover.webp)"
            helperText="Sube la portada a Firebase Storage o ingresa abajo una ruta local (/images/...)"
            disabled={loading || !slug.trim()}
          />

          <Field
            label="URL de imagen (Storage o local)"
            required
            helperText={
              !slug.trim()
                ? "Ingresa el título o slug para habilitar la subida directa a blog/{slug}/cover.webp."
                : "Puedes usar la URL subida a Storage o una ruta local como /images/home-img_t01.webp."
            }
          >
            <Input
              placeholder="/images/home-img_t01.webp"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
              minH="12"
            />
          </Field>
        </VStack>

        <Field
          label="Etiquetas (separadas por coma)"
          helperText="Recomendado: 3 a 5 términos técnicos."
        >
          <VStack align="stretch" gap="2" w="full">
            <Input
              placeholder="Vidrio Laminado, Seguridad, Ventanas"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              minH="12"
            />
            {parsedTags.length > 0 && (
              <HStack gap="2" wrap="wrap">
                {parsedTags.map((tag) => (
                  <Badge key={tag} variant="chipInk" gap="1.5">
                    <span>{tag}</span>
                    <chakra.button
                      type="button"
                      aria-label={`Quitar etiqueta ${tag}`}
                      onClick={() => handleRemoveTag(tag)}
                      display="inline-flex"
                      alignItems="center"
                      cursor="pointer"
                    >
                      <X size={12} aria-hidden />
                    </chakra.button>
                  </Badge>
                ))}
              </HStack>
            )}
          </VStack>
        </Field>

        <BlogContentEditor value={content} onChange={setContent} />

        <Box
          p="4"
          borderRadius="field"
          bg="bg.subtle"
          border="1px solid"
          borderColor="border.default"
        >
          <PublishedCheckbox
            checked={published}
            onChange={setPublished}
            label="Publicar artículo"
            description="Si está activo, el artículo será visible en /blog y se incluirá en el próximo build del sitemap."
          />
        </Box>

        <HStack justify="flex-end" gap="3" pt="2">
          <Button type="button" variant="outline" minH="11" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" minH="11" loading={loading}>
            {isEditing ? "Guardar cambios" : "Crear artículo"}
          </Button>
        </HStack>
      </VStack>
    </AdminDialog>
  );
};
