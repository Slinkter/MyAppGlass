"use client";

import React, { useState } from "react";
import { Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { AlertCircle, ExternalLink, Trash2 } from "lucide-react";

export interface ImageUploadPreviewProps {
  src: string;
  onRemove: (e: React.MouseEvent) => void;
}

export const ImageUploadPreview: React.FC<ImageUploadPreviewProps> = ({ src, onRemove }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <VStack w="full" h="full" justify="center" align="center" gap="2" p="4" textAlign="center">
        <AlertCircle size={24} style={{ flexShrink: 0 }} />
        <Text fontSize="xs" fontWeight="medium" color="text.heading">
          No se pudo cargar la imagen guardada
        </Text>
        <Text fontSize="xs" color="text.muted">
          Haz clic para subir una nueva o quítala del producto.
        </Text>
        <Button color="red.500" size="xs" variant="outline" type="button" onClick={onRemove}>
          <Trash2 size={14} style={{ flexShrink: 0 }} />
          Quitar referencia
        </Button>
      </VStack>
    );
  }

  return (
    <Box position="relative" w="full" h="full" borderRadius="lg" overflow="hidden">
      <Box w="full" h="full" position="relative">
        <img
          src={src}
          alt="Preview"
          onError={() => setHasError(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </Box>

      {/* Overlay al hacer hover o siempre en mobile */}
      <Box
        position="absolute"
        inset="0"
        bg="blackAlpha.600"
        opacity="0"
        _hover={{ opacity: 1 }}
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap="3"
        transition="opacity 0.2s ease"
        backdropFilter="blur(3px)"
      >
        <Text fontSize="xs" color="white" fontWeight="medium">
          Haz clic para cambiar la imagen
        </Text>

        <HStack gap="2">
          <Button
            size="xs"
            variant="outline"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              window.open(src, "_blank", "noopener,noreferrer");
            }}
          >
            <ExternalLink size={14} style={{ flexShrink: 0 }} />
            Ver original
          </Button>
          <Button color="red.500" size="xs" variant="outline" type="button" onClick={onRemove}>
            <Trash2 size={14} style={{ flexShrink: 0 }} />
            Eliminar
          </Button>
        </HStack>
      </Box>
    </Box>
  );
};
