"use client";

import React, { useEffect, useEffectEvent } from "react";
import { Box, Flex, HStack, Text, chakra } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import type { NormalizedPhoto } from "./projectPhotos";

export interface ProjectLightboxModalProps {
  title: string;
  photos: NormalizedPhoto[];
  activePhoto: NormalizedPhoto;
  activeIdx: number;
  onClose: () => void;
  onStep: (delta: number) => void;
}

export const ProjectLightboxModal: React.FC<ProjectLightboxModalProps> = ({
  title,
  photos,
  activePhoto,
  activeIdx,
  onClose,
  onStep,
}) => {
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowLeft") onStep(-1);
    else if (e.key === "ArrowRight") onStep(1);
  });

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Flex
      position="fixed"
      inset="0"
      zIndex="overlay"
      bg="blackAlpha.900"
      align="center"
      justify="center"
      p={{ base: "4", md: "8" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Fotografía ${activeIdx + 1} de ${photos.length} de ${title}`}
    >
      <Box maxW="6xl" w="full" onClick={(e) => e.stopPropagation()}>
        <HStack justify="space-between" mb="3" color="white">
          <Text fontSize="sm" fontFamily="mono">
            {title} · {activeIdx + 1} / {photos.length}
          </Text>
          <Button
            variant="outline"
            size="sm"
            minH="11"
            minW="11"
            borderRadius="full"
            bg="bg.surface"
            onClick={onClose}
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
            <Button
              variant="outline"
              size="sm"
              minH="11"
              borderRadius="full"
              bg="bg.surface"
              onClick={() => onStep(-1)}
            >
              <ChevronLeft size={16} /> Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              minH="11"
              borderRadius="full"
              bg="bg.surface"
              onClick={() => onStep(1)}
            >
              Siguiente <ChevronRight size={16} />
            </Button>
          </HStack>
        )}
      </Box>
    </Flex>
  );
};
