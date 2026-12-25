"use client";

import React from "react";
import { HStack, Text } from "@chakra-ui/react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { glassLightOnPhoto } from "@/shared/constants/glass";

export interface ServiceHeroMediaControlsProps {
  mode: "desktop" | "mobile";
  currentPhotoNumber: number;
  totalPhotos: number;
  canNavigatePhotos: boolean;
  onPrevPhoto: () => void;
  onNextPhoto: () => void;
  onExpand: () => void;
}

export const ServiceHeroMediaControls: React.FC<ServiceHeroMediaControlsProps> = ({
  mode,
  currentPhotoNumber,
  totalPhotos,
  canNavigatePhotos,
  onPrevPhoto,
  onNextPhoto,
  onExpand,
}) => {
  const isDesktop = mode === "desktop";

  return (
    <HStack
      display={isDesktop ? { base: "none", md: "flex" } : { base: "flex", md: "none" }}
      position="absolute"
      top={isDesktop ? { base: "2", md: "3" } : undefined}
      bottom={isDesktop ? undefined : "2"}
      right={isDesktop ? { base: "2", md: "3" } : "2"}
      zIndex={3}
      gap={isDesktop ? "1" : "0.5"}
      p="1"
      borderRadius="full"
      {...glassLightOnPhoto}
      _dark={{ bg: "titanio.800/90", borderColor: "titanio.borderStrong" }}
    >
      <HStack gap="0.5">
        <Button
          variant="ghost"
          size="xs"
          minW="11"
          minH="11"
          px="0"
          borderRadius="full"
          aria-label="Foto anterior"
          disabled={!canNavigatePhotos}
          onClick={onPrevPhoto}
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
          onClick={onNextPhoto}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </HStack>

      <Button
        variant="ghost"
        size="xs"
        minW="11"
        minH="11"
        px="0"
        borderRadius="full"
        aria-label="Ampliar imagen en pantalla completa"
        onClick={onExpand}
      >
        <Maximize2 size={15} aria-hidden="true" />
      </Button>
    </HStack>
  );
};
