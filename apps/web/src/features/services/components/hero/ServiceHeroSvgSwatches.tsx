"use client";

import React from "react";
import { Box, Flex, HStack, Text } from "@chakra-ui/react";
import { Button } from "@/shared/ui/button";
import {
  ALUMINUM_FINISHES,
  GLASS_TINTS,
  type AluminumFinishId,
  type GlassTintId,
} from "@/entities/system/ui/svgPresets";

export interface ServiceHeroSvgSwatchesProps {
  supportsAluminum: boolean;
  finishId: AluminumFinishId;
  tintId: GlassTintId;
  onFinishChange: (finishId: AluminumFinishId) => void;
  onTintChange: (tintId: GlassTintId) => void;
}

export const ServiceHeroSvgSwatches: React.FC<ServiceHeroSvgSwatchesProps> = ({
  supportsAluminum,
  finishId,
  tintId,
  onFinishChange,
  onTintChange,
}) => (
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
            onClick={() => onFinishChange(item.id)}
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
          onClick={() => onTintChange(item.id)}
        >
          {item.label}
        </Button>
      ))}
    </HStack>
  </Flex>
);
