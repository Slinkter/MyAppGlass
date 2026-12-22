"use client";

import React from "react";
import { Box, Container, VStack } from "@chakra-ui/react";
import { Skeleton, SkeletonText } from "@/shared/ui/skeleton";

/** Tarjetas fantasma de la lista de proyectos (misma proporción 4:5 que ProjectCardContent). */
export const ProjectCardSkeletons: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <Skeleton
        key={i}
        w="full"
        aspectRatio="4 / 5"
        borderRadius="card"
      />
    ))}
  </>
);

/** Esqueleto de la página de detalle de proyecto. */
export const ProjectDetailSkeleton: React.FC = () => (
  <Box bg="bg.page" minH="dvh" pt={{ base: 4, md: 6 }} pb={{ base: 16, md: 24 }}>
    <Container maxW="pageWide"px={{ base: 4, sm: 6, md: 8 }}>
      <VStack gap={{ base: 6, md: 8 }} align="stretch">
        <Skeleton h="12" w={{ base: "full", md: "50%" }} borderRadius="card" />
        <Skeleton h={{ base: "320px", sm: "380px", md: "480px" }} w="full" borderRadius="modal" />
        <SkeletonText noOfLines={3} />
      </VStack>
    </Container>
  </Box>
);
