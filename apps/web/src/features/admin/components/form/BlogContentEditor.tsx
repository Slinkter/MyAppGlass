"use client";

import React, { useState } from "react";
import { Box, HStack, Text, Textarea, VStack } from "@chakra-ui/react";
import { Code2, Eye } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { sanitizeBlogHtml } from "../../lib/sanitizeBlogHtml";

export interface BlogContentEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const PREVIEW_CONTENT_CSS = {
  "& h2": {
    fontFamily: "var(--chakra-fonts-heading)",
    fontSize: "var(--chakra-font-sizes-2xl)",
    fontWeight: 700,
    color: "var(--chakra-colors-text-heading)",
    marginTop: "var(--chakra-spacing-6)",
    marginBottom: "var(--chakra-spacing-3)",
  },
  "& h3": {
    fontFamily: "var(--chakra-fonts-heading)",
    fontSize: "var(--chakra-font-sizes-xl)",
    fontWeight: 700,
    color: "var(--chakra-colors-text-heading)",
    marginTop: "var(--chakra-spacing-5)",
    marginBottom: "var(--chakra-spacing-2)",
  },
  "& p": {
    marginBottom: "var(--chakra-spacing-4)",
  },
  "& ul, & ol": {
    paddingLeft: "var(--chakra-spacing-6)",
    marginBottom: "var(--chakra-spacing-4)",
  },
  "& li": {
    marginBottom: "var(--chakra-spacing-1)",
  },
  "& blockquote": {
    borderLeftWidth: "3px",
    borderLeftStyle: "solid",
    borderLeftColor: "var(--chakra-colors-border-strong)",
    paddingLeft: "var(--chakra-spacing-4)",
    fontStyle: "italic",
    color: "var(--chakra-colors-text-muted)",
    marginY: "var(--chakra-spacing-4)",
  },
  "& a": {
    textDecoration: "underline",
    color: "var(--chakra-colors-text-heading)",
  },
} as const;

export const BlogContentEditor: React.FC<BlogContentEditorProps> = ({ value, onChange }) => {
  const [contentMode, setContentMode] = useState<"edit" | "preview">("edit");
  // La vista previa se sanitiza en el handler (no durante el render): sanitizeBlogHtml usa
  // DOMParser/`typeof window` y en SSR devolvería un HTML distinto al del cliente.
  const [previewHtml, setPreviewHtml] = useState("");

  return (
    <VStack align="stretch" gap="2">
      <HStack justify="space-between" wrap="wrap" gap="2">
        <Text fontSize="sm" fontWeight="semibold" color="text.heading">
          Contenido HTML *
        </Text>
        <HStack gap="2" role="tablist" aria-label="Modo de edición de contenido">
          <Button
            type="button"
            size="sm"
            minH="11"
            variant={contentMode === "edit" ? "primary" : "outline"}
            onClick={() => setContentMode("edit")}
            aria-selected={contentMode === "edit"}
            role="tab"
          >
            <Code2 size={15} aria-hidden />
            Editar HTML
          </Button>
          <Button
            type="button"
            size="sm"
            minH="11"
            variant={contentMode === "preview" ? "primary" : "outline"}
            onClick={() => {
              setPreviewHtml(sanitizeBlogHtml(value));
              setContentMode("preview");
            }}
            aria-selected={contentMode === "preview"}
            role="tab"
          >
            <Eye size={15} aria-hidden />
            Vista previa
          </Button>
        </HStack>
      </HStack>

      {contentMode === "edit" ? (
        <Field helperText="Se permiten etiquetas seguras (h2, h3, p, ul, ol, li, blockquote, a, img, strong, em, code, table). Al guardar se elimina cualquier etiqueta, atributo o enlace no permitido.">
          <Textarea
            placeholder="<h2>Subtítulo</h2>&#10;<p>Contenido del artículo...</p>"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={12}
            fontFamily="mono"
            fontSize="sm"
          />
        </Field>
      ) : (
        <Box
          p={{ base: "4", md: "6" }}
          borderRadius="card"
          bg="surface.card"
          border="1px solid"
          borderColor="border.default"
          minH="64"
          maxH="96"
          overflowY="auto"
        >
          {previewHtml ? (
            <Box
              color="text.body"
              fontSize="md"
              lineHeight="tall"
              css={PREVIEW_CONTENT_CSS}
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          ) : (
            <Text fontSize="sm" color="text.muted">
              Escribe contenido HTML en la pestaña &ldquo;Editar HTML&rdquo; para ver la vista previa sanitizada.
            </Text>
          )}
        </Box>
      )}
    </VStack>
  );
};
