"use client";

import React, { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Box, VStack, HStack, Text, Button, Spinner } from "@chakra-ui/react";
import { Badge } from "@/shared/ui/badge";
import {
  UploadCloud,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { uploadFile, type StorageEntity } from "@/shared/api/firebase/storageService";
import { ImageUploadPreview } from "./form/ImageUploadPreview";

export interface ImageUploadZoneProps {
  value?: string;
  onChange: (url: string) => void;
  entity: StorageEntity;
  entityId: string;
  fileName?: string;
  exactFileName?: boolean;
  label?: string;
  helperText?: string;
  aspectRatio?: string | number;
  maxH?: string;
  maxSizeMB?: number;
  disabled?: boolean;
}

const getZoneStyleState = (
  hasError: boolean,
  isDragging: boolean,
  hasValue: boolean,
): { borderColor: string; bg: string } => {
  if (hasError) {
    return { borderColor: "status.dangerBorder", bg: isDragging ? "bg.tint" : hasValue ? "bg.subtle" : "surface.card" };
  }
  if (isDragging) {
    return { borderColor: "brand.primary", bg: "bg.tint" };
  }
  if (hasValue) {
    return { borderColor: "border.default", bg: "bg.subtle" };
  }
  return { borderColor: "border.subtle", bg: "surface.card" };
};

export const ImageUploadZone: React.FC<ImageUploadZoneProps> = ({
  value,
  onChange,
  entity,
  entityId,
  fileName,
  exactFileName = false,
  label = "Imagen de portada",
  helperText = "Arrastra un archivo aquí o haz clic para seleccionar (PNG, JPG, WebP hasta 5MB)",
  aspectRatio = "16/9",
  maxH,
  maxSizeMB = 5,
  disabled = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileProcess = async (file: File) => {
    setErrorMessage(null);

    if (!file.type.startsWith("image/")) {
      setErrorMessage("El archivo debe ser una imagen válida (JPG, PNG, WebP)");
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setErrorMessage(`El archivo no debe exceder los ${maxSizeMB} MB`);
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(20);

      const targetEntityId = entityId || "temp_" + Date.now();
      const targetFileName = fileName || `cover_${Date.now()}_${file.name}`;

      const res = await uploadFile({
        entity,
        entityId: targetEntityId,
        file,
        fileName: targetFileName,
        exactFileName,
        contentType: file.type,
      });

      setUploadProgress(100);
      onChange(res.url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al subir la imagen";
      setErrorMessage(msg);
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const isLocked = disabled || uploading;
  const zoneColors = getZoneStyleState(Boolean(errorMessage), isDragging, Boolean(value));

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isLocked) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isLocked) return;

    const file = e.dataTransfer.files?.[0];
    if (file) await handleFileProcess(file);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleFileProcess(file);
      e.target.value = "";
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const handleZoneClick = () => {
    if (isLocked) return;
    fileInputRef.current?.click();
  };

  return (
    <VStack align="stretch" gap="2" w="full">
      {label && (
        <HStack justify="space-between">
          <Text fontSize="sm" fontWeight="semibold" color="text.heading">
            {label}
          </Text>
          {value && (
            <Badge size="sm" variant="success">
              <CheckCircle2 size={12} style={{ flexShrink: 0, marginRight: 4 }} />
              Imagen cargada
            </Badge>
          )}
        </HStack>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        style={{ display: "none" }}
        onChange={handleFileChange}
        disabled={isLocked}
      />

      <Box
        position="relative"
        w="full"
        borderRadius="card"
        border="2px dashed"
        borderColor={zoneColors.borderColor}
        bg={zoneColors.bg}
        p="4"
        cursor={isLocked ? "not-allowed" : "pointer"}
        transition="border-color 0.2s ease, background-color 0.2s ease"
        onClick={handleZoneClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        overflow="hidden"
        maxH={maxH}
        style={{ aspectRatio }}
      >
        {value ? (
          <ImageUploadPreview key={value} src={value} onRemove={handleRemove} />
        ) : (
          <VStack
            w="full"
            h="full"
            justify="center"
            align="center"
            gap="2.5"
            p="4"
            textAlign="center"
          >
            {uploading ? (
              <VStack gap="2">
                <Spinner size="lg" color="brand.primary" />
                <Text fontSize="sm" fontWeight="medium" color="brand.primary">
                  Subiendo a Firebase Storage... {uploadProgress ? `${uploadProgress}%` : ""}
                </Text>
              </VStack>
            ) : (
              <>
                <Box
                  p="3"
                  borderRadius="full"
                  bg="bg.subtle"
                  color={isDragging ? "brand.primary" : "text.muted"}
                  transition="background-color 0.2s ease, color 0.2s ease"
                >
                  {isDragging ? (
                    <ImageIcon size={28} style={{ flexShrink: 0 }} />
                  ) : (
                    <UploadCloud size={28} style={{ flexShrink: 0 }} />
                  )}
                </Box>
                <VStack gap="0.5">
                  <Text fontSize="sm" fontWeight="medium" color="text.heading">
                    {isDragging ? "Suelta la imagen aquí" : "Arrastra o selecciona una foto"}
                  </Text>
                  <Text fontSize="xs" color="text.muted" maxW="320px">
                    {helperText}
                  </Text>
                </VStack>
                <Button
                  size="xs"
                  variant="outline"
                  borderColor="border.default"
                  color="text.heading"
                  mt="1"
                >
                  Explorar archivo
                </Button>
              </>
            )}
          </VStack>
        )}
      </Box>

      {errorMessage && (
        <HStack gap="1.5" color="red.500" fontSize="xs">
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
          <Text>{errorMessage}</Text>
        </HStack>
      )}
    </VStack>
  );
};
