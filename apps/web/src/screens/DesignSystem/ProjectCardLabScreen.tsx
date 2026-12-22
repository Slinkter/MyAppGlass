"use client";

/**
 * @file ProjectCardLabScreen.tsx
 * @description Laboratorio aislado (`/design-system/card-proyecto`) para comparar 10 diseños
 * modernos para la tarjeta de proyectos sin afectar `ProjectCardContent.tsx` actual.
 */

import React, { useMemo, useState } from "react";
import RouterLink from "next/link";
import * as m from "motion/react-m";
import { Box, Container, Flex, Grid, Heading, HStack, SimpleGrid, Text, VStack, chakra } from "@chakra-ui/react";
import { ArrowLeft, ArrowUpRight, Grid2x2, LayoutList, MapPin } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  LAB_PROJECTS,
  PROJECT_CARD_VARIANTS,
  type LabProjectItem,
  type ProjectCardVariantId,
} from "./projectCardLabData";

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ProjectVariantCardProps {
  project: LabProjectItem;
  variant: ProjectCardVariantId;
}

const ProjectVariantCard: React.FC<ProjectVariantCardProps> = ({ project, variant }) => {
  const href = `/proyectos/${project.id}`;
  const locationYear = `${project.address} · ${project.year}`;

  switch (variant) {
    /* 01 · Fotografía a Sangre 4:5 (coherente con ServiceCard) */
    case "sangre-editorial":
      return (
        <m.article whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              position="relative"
              aspectRatio="4 / 5"
              borderRadius="card"
              overflow="hidden"
              bg="brand.ink"
            >
              <chakra.img
                src={project.photo}
                alt={`Proyecto ${project.residencial}`}
                w="full"
                h="full"
                objectFit="cover"
                transition="transform 500ms cubic-bezier(0.22, 1, 0.36, 1)"
                _groupHover={{ transform: "scale(1.05)" }}
              />
              <Box
                position="absolute"
                inset="0"
                bgGradient="to-t"
                gradientFrom="blackAlpha.800"
                gradientVia="blackAlpha.300"
                gradientTo="blackAlpha.200"
                pointerEvents="none"
              />
              <Box position="absolute" top="4" left="4">
                <Box
                  px="3"
                  py="1"
                  borderRadius="full"
                  bg="blackAlpha.600"
                  color="white"
                  fontSize="xs"
                  fontWeight="600"
                  fontFamily="mono"
                >
                  {project.year}
                </Box>
              </Box>
              <Flex position="absolute" insetX="0" bottom="0" p="5" justify="space-between" align="end" gap="3">
                <VStack align="start" gap="1" minW="0">
                  <Text fontSize="xs" color="whiteAlpha.800" fontWeight="500" truncate maxW="full">
                    {project.address}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="2xl" color="white" lineHeight="1.15" lineClamp={2}>
                    {project.residencial}
                  </Heading>
                </VStack>
                <Flex
                  boxSize="11"
                  flexShrink={0}
                  borderRadius="full"
                  bg="white"
                  color="brand.ink"
                  align="center"
                  justify="center"
                  transition="transform 220ms ease"
                  _groupHover={{ transform: "scale(1.08)" }}
                >
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Flex>
              </Flex>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 02 · Monografía de Estudio */
    case "monografia-estudio":
      return (
        <m.article whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
              transition="border-color 220ms ease, box-shadow 220ms ease"
              _hover={{ borderColor: "border.strong", boxShadow: "sm" }}
            >
              <HStack justify="space-between" px="5" py="3" borderBottomWidth="1px" borderColor="border.default">
                <Text fontSize="xs" fontFamily="mono" fontWeight="600" color="text.muted">
                  {project.year}
                </Text>
                <Text fontSize="xs" color="text.muted" truncate>
                  {project.address}
                </Text>
              </HStack>
              <Box aspectRatio="4 / 3" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <Flex justify="space-between" align="center" gap="3" p="5">
                <VStack align="start" gap="0.5" minW="0">
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                  <Text fontSize="xs" color="text.muted" truncate maxW="full">
                    {project.client}
                  </Text>
                </VStack>
                <ArrowUpRight size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
              </Flex>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 03 · Dossier Split 50/50 */
    case "dossier-split":
      return (
        <m.article whileHover={{ y: -3 }} whileTap={{ scale: 0.99 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Grid
              role="group"
              templateColumns={{ base: "1fr", sm: "1fr 1fr" }}
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
              transition="border-color 220ms ease, box-shadow 220ms ease"
              _hover={{ borderColor: "border.strong", boxShadow: "sm" }}
            >
              <Box minH="52" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" justify="space-between" gap="4" p="5">
                <VStack align="start" gap="2">
                  <Badge variant="chip">{locationYear}</Badge>
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading" lineHeight="1.2">
                    {project.residencial}
                  </Heading>
                  <Text fontSize="xs" color="text.muted">
                    {project.scope}
                  </Text>
                </VStack>
                <HStack
                  justify="center"
                  minH="10"
                  px="4"
                  borderRadius="full"
                  bg="brand.ink"
                  color="white"
                  _dark={{ bg: "white", color: "brand.ink" }}
                  fontSize="xs"
                  fontWeight="600"
                  gap="1.5"
                >
                  <Text>Ver obra completa</Text>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </HStack>
              </VStack>
            </Grid>
          </RouterLink>
        </m.article>
      );

    /* 04 · Marco de Obra */
    case "marco-obra":
      return (
        <m.article whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.surface"
              p="3"
              borderRadius="modal"
              borderWidth="1px"
              borderColor="border.default"
              transition="border-color 220ms ease, box-shadow 220ms ease"
              _hover={{ borderColor: "brand.primary", boxShadow: "sm" }}
            >
              <Box aspectRatio="4 / 3" borderRadius="field" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.03)" }}
                />
              </Box>
              <VStack align="stretch" gap="3" pt="4" px="2" pb="1">
                <Box>
                  <HStack gap="1.5" color="text.muted" fontSize="xs" mb="1">
                    <MapPin size={13} aria-hidden="true" />
                    <Text truncate>{locationYear}</Text>
                  </HStack>
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                </Box>
                <HStack
                  justify="space-between"
                  minH="10"
                  px="4"
                  borderRadius="full"
                  borderWidth="1px"
                  borderColor="border.default"
                  color="text.heading"
                  fontSize="xs"
                  fontWeight="600"
                  transition="background-color 200ms ease, color 200ms ease"
                  _groupHover={{ bg: "brand.ink", color: "white", borderColor: "brand.ink" }}
                >
                  <Text>Ver obra</Text>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </HStack>
              </VStack>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 05 · Placa Flotante */
    case "placa-flotante":
      return (
        <m.article whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box role="group">
              <Box aspectRatio="4 / 3" borderRadius="card" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <Box
                position="relative"
                mx="3"
                mt="-7"
                p="4"
                bg="bg.surface"
                borderRadius="card"
                borderWidth="1px"
                borderColor="border.default"
                boxShadow="sm"
                transition="border-color 220ms ease"
                _groupHover={{ borderColor: "brand.primary" }}
              >
                <Text fontSize="xs" fontFamily="mono" color="text.muted" mb="1">
                  {locationYear}
                </Text>
                <HStack justify="space-between" align="center" gap="2">
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                  <ArrowUpRight size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
                </HStack>
              </Box>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 06 · Ficha con Línea Coral */
    case "ficha-coral":
      return (
        <m.article whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
            >
              <Box
                h="2px"
                bg="border.default"
                transition="background-color 220ms ease"
                _groupHover={{ bg: "brand.coral" }}
              />
              <VStack align="stretch" gap="3" p="5">
                <HStack justify="space-between" align="baseline" gap="2">
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                  <Text fontSize="xs" fontFamily="mono" color="text.muted" flexShrink={0}>
                    {project.year}
                  </Text>
                </HStack>
                <Box aspectRatio="4 / 3" borderRadius="field" overflow="hidden" bg="bg.subtle">
                  <chakra.img
                    src={project.photo}
                    alt={`Proyecto ${project.residencial}`}
                    w="full"
                    h="full"
                    objectFit="cover"
                    transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                    _groupHover={{ transform: "scale(1.03)" }}
                  />
                </Box>
                <HStack justify="space-between" pt="2" borderTopWidth="1px" borderColor="border.default">
                  <Text fontSize="xs" fontFamily="mono" color="text.muted" truncate>
                    {project.address} · {project.scope}
                  </Text>
                  <ArrowUpRight size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                </HStack>
              </VStack>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 07 · Doble Vista en Hover */
    case "doble-vista-hover":
      return (
        <m.article whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
              _hover={{ borderColor: "border.strong" }}
            >
              <Box position="relative" aspectRatio="4 / 3" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Fachada ${project.residencial}`}
                  position="absolute"
                  inset="0"
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="opacity 360ms ease"
                  _groupHover={{ opacity: 0 }}
                />
                <chakra.img
                  src={project.secondaryPhoto}
                  alt={`Detalle interior ${project.residencial}`}
                  position="absolute"
                  inset="0"
                  w="full"
                  h="full"
                  objectFit="cover"
                  opacity="0"
                  transition="opacity 360ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ opacity: 1, transform: "scale(1.03)" }}
                />
              </Box>
              <Flex justify="space-between" align="center" gap="3" p="5">
                <VStack align="start" gap="0.5" minW="0">
                  <Text fontSize="xs" color="text.muted">
                    {locationYear}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                </VStack>
                <ArrowUpRight size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
              </Flex>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 08 · Superficie Azul Hielo */
    case "superficie-hielo":
      return (
        <m.article whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.tint"
              _dark={{ bg: "titanio.800", borderColor: "titanio.borderStrong" }}
              borderRadius="card"
              borderWidth="1px"
              borderColor="transparent"
              p="4"
              transition="border-color 220ms ease"
              _hover={{ borderColor: "border.strong" }}
            >
              <Box aspectRatio="4 / 3" borderRadius="field" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" gap="3" pt="4">
                <Box>
                  <Text fontSize="xs" color="text.muted">
                    {locationYear}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading" mt="0.5" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                </Box>
                <HStack
                  justify="center"
                  minH="10"
                  px="4"
                  borderRadius="full"
                  bg="brand.ink"
                  color="white"
                  _dark={{ bg: "white", color: "brand.ink" }}
                  fontSize="xs"
                  fontWeight="600"
                  gap="1.5"
                >
                  <Text>Ver obra completa</Text>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </HStack>
              </VStack>
            </Box>
          </RouterLink>
        </m.article>
      );

    /* 09 · Galería sin Borde (16:10) */
    case "galeria-sin-borde":
      return (
        <m.article whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <VStack role="group" align="stretch" gap="3">
              <Box aspectRatio="16 / 10" borderRadius="card" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 480ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" gap="1" px="0.5">
                <HStack justify="space-between" align="baseline" gap="2">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                  <Text fontSize="xs" fontFamily="mono" color="text.muted" flexShrink={0}>
                    {project.year}
                  </Text>
                </HStack>
                <Text fontSize="xs" color="text.muted">
                  {project.address} · {project.scope}
                </Text>
                <Box
                  h="2px"
                  w="8"
                  mt="1"
                  bg="border.default"
                  transition="width 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 260ms ease"
                  _groupHover={{ w: "16", bg: "brand.coral" }}
                />
              </VStack>
            </VStack>
          </RouterLink>
        </m.article>
      );

    /* 10 · Cartel Marino */
    case "cartel-marino":
      return (
        <m.article whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              borderRadius="card"
              overflow="hidden"
              bg="brand.ink"
              _dark={{ bg: "titanio.800", borderWidth: "1px", borderColor: "titanio.borderStrong" }}
            >
              <Box aspectRatio="4 / 4" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={project.photo}
                  alt={`Proyecto ${project.residencial}`}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 500ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.05)" }}
                />
              </Box>
              <Flex justify="space-between" align="center" gap="3" p="5">
                <VStack align="start" gap="0.5" minW="0">
                  <Text fontSize="xs" color="whiteAlpha.700" fontFamily="mono">
                    {locationYear}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="white" lineClamp={1}>
                    {project.residencial}
                  </Heading>
                </VStack>
                <Flex
                  boxSize="10"
                  flexShrink={0}
                  borderRadius="full"
                  bg="whiteAlpha.200"
                  color="white"
                  align="center"
                  justify="center"
                  transition="background-color 200ms ease, color 200ms ease"
                  _groupHover={{ bg: "white", color: "brand.ink" }}
                >
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Flex>
              </Flex>
            </Box>
          </RouterLink>
        </m.article>
      );
  }
};

export const ProjectCardLabScreen: React.FC = () => {
  const [selected, setSelected] = useState<ProjectCardVariantId>("sangre-editorial");
  const [mode, setMode] = useState<"focus" | "all">("focus");

  const activeMeta = useMemo(
    () => PROJECT_CARD_VARIANTS.find((v) => v.id === selected) ?? PROJECT_CARD_VARIANTS[0],
    [selected],
  );

  return (
    <Box bg="bg.canvas" minH="100dvh" py={{ base: "6", lg: "10" }}>
      <Container maxW="7xl" px={{ base: "4", lg: "8" }}>
        <Flex
          justify="space-between"
          align={{ base: "start", lg: "center" }}
          direction={{ base: "column", lg: "row" }}
          gap="4"
          mb="8"
        >
          <VStack align="start" gap="1.5">
            <HStack gap="2" wrap="wrap">
              <Badge variant="chipInk">Laboratorio ProjectCard</Badge>
              <Badge variant="chip">Marca v2 · Chakra UI v3 · Motion</Badge>
            </HStack>
            <Heading as="h1" fontFamily="heading" fontSize={{ base: "2xl", lg: "3xl" }} color="text.heading">
              10 diseños modernos para la tarjeta de proyectos
            </Heading>
            <Text fontSize="sm" color="text.muted" maxW="2xl">
              Laboratorio aislado para evaluar portafolio de obras entregadas sin modificar el sitio actual.
            </Text>
          </VStack>

          <HStack gap="2" wrap="wrap">
            <Button
              variant={mode === "focus" ? "primary" : "outline"}
              size="sm"
              minH="11"
              onClick={() => setMode("focus")}
            >
              <LayoutList size={15} aria-hidden="true" />
              Explorar 1 por 1
            </Button>
            <Button
              variant={mode === "all" ? "primary" : "outline"}
              size="sm"
              minH="11"
              onClick={() => setMode("all")}
            >
              <Grid2x2 size={15} aria-hidden="true" />
              Ver las 10 juntas
            </Button>
            <Button asChild variant="ghost" size="sm" minH="11">
              <RouterLink href="/design-system">
                <ArrowLeft size={15} aria-hidden="true" />
                Design System
              </RouterLink>
            </Button>
          </HStack>
        </Flex>

        {mode === "focus" ? (
          <Grid templateColumns={{ base: "1fr", lg: "300px minmax(0, 1fr)" }} gap="6" alignItems="start">
            <VStack
              align="stretch"
              gap="1.5"
              p="3"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
            >
              {PROJECT_CARD_VARIANTS.map((item) => {
                const isSelected = item.id === selected;
                return (
                  <chakra.button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item.id)}
                    textAlign="left"
                    w="full"
                    p="3"
                    borderRadius="field"
                    borderWidth="1px"
                    borderColor={isSelected ? "brand.primary" : "transparent"}
                    bg={isSelected ? "bg.subtle" : "transparent"}
                    cursor="pointer"
                    transition="background-color 150ms ease, border-color 150ms ease"
                    _hover={{ bg: "bg.subtle" }}
                    _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
                    aria-pressed={isSelected}
                  >
                    <HStack justify="space-between" align="center" mb="0.5">
                      <HStack gap="2" minW="0">
                        <Text fontSize="xs" fontWeight="700" fontFamily="mono" color={isSelected ? "text.heading" : "text.muted"}>
                          {item.number}
                        </Text>
                        <Text fontSize="sm" fontWeight="600" color="text.heading" truncate>
                          {item.name}
                        </Text>
                      </HStack>
                      {item.recommended && <Badge variant="chipSuccess">Top</Badge>}
                    </HStack>
                    <Text fontSize="xs" color="text.muted" lineClamp={2}>
                      {item.summary}
                    </Text>
                  </chakra.button>
                );
              })}
            </VStack>

            <VStack align="stretch" gap="5" minW="0">
              <Box p="5" bg="bg.surface" borderRadius="card" borderWidth="1px" borderColor="border.default">
                <HStack gap="2" wrap="wrap" mb="1.5">
                  <Badge variant="chipInk">Diseño {activeMeta.number}</Badge>
                  <Badge variant="chip">{activeMeta.tag}</Badge>
                </HStack>
                <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading">
                  {activeMeta.name}
                </Heading>
                <Text fontSize="sm" color="text.muted" mt="1">
                  {activeMeta.summary}
                </Text>
              </Box>

              <SimpleGrid
                columns={{
                  base: 1,
                  md: selected === "dossier-split" ? 1 : 2,
                  xl: selected === "dossier-split" ? 2 : 3,
                }}
                gap="6"
              >
                {LAB_PROJECTS.map((proj) => (
                  <ProjectVariantCard key={`${selected}-${proj.id}`} project={proj} variant={selected} />
                ))}
              </SimpleGrid>
            </VStack>
          </Grid>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap="8">
            {PROJECT_CARD_VARIANTS.map((item) => (
              <VStack key={item.id} align="stretch" gap="3">
                <HStack justify="space-between" align="center">
                  <HStack gap="2">
                    <Badge variant="chipInk">{item.number}</Badge>
                    <Heading as="h2" fontFamily="heading" fontSize="md" color="text.heading">
                      {item.name}
                    </Heading>
                  </HStack>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setSelected(item.id);
                      setMode("focus");
                    }}
                  >
                    Ver grilla ×3
                  </Button>
                </HStack>
                <ProjectVariantCard project={LAB_PROJECTS[0]} variant={item.id} />
                <Text fontSize="xs" color="text.muted">
                  {item.summary}
                </Text>
              </VStack>
            ))}
          </SimpleGrid>
        )}
      </Container>
    </Box>
  );
};

export default ProjectCardLabScreen;
