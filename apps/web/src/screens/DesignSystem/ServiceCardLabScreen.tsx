"use client";

/**
 * @file ServiceCardLabScreen.tsx
 * @description Laboratorio aislado (`/design-system/card-servicio`) para comparar 10 variantes
 * modernas de la tarjeta de servicio sin afectar `ServiceCard.tsx` actual.
 * Combina marca v2 (Marino, Azul hielo, Coral moderado, Titanio Oscuro), tipografía Lora + Inter,
 * tokens Chakra UI v3 y micro-interacciones ligeras con `motion/react-m`.
 */

import React, { useMemo, useState } from "react";
import RouterLink from "next/link";
import * as m from "motion/react-m";
import { Box, Container, Flex, Grid, Heading, HStack, SimpleGrid, Text, VStack, chakra } from "@chakra-ui/react";
import { ArrowLeft, ArrowUpRight, Grid2x2, LayoutList } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import {
  LAB_SERVICES,
  SERVICE_CARD_VARIANTS,
  type LabServiceItem,
  type ServiceCardVariantId,
} from "./serviceCardLabData";

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface VariantCardProps {
  service: LabServiceItem;
  variant: ServiceCardVariantId;
}

const VariantCard: React.FC<VariantCardProps> = ({ service, variant }) => {
  const href = `/servicios/${service.slug}`;

  switch (variant) {
    /* 01 · Editorial Marino */
    case "editorial-marino":
      return (
        <m.div whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
              transition="border-color 220ms ease, box-shadow 220ms ease"
              _hover={{ borderColor: "border.strong", boxShadow: "md" }}
            >
              <Box aspectRatio="4 / 3" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" gap="2" p="5">
                <HStack justify="space-between" align="center">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <Box
                    color="text.muted"
                    transition="transform 220ms ease, color 220ms ease"
                    _groupHover={{ transform: "translate(2px, -2px)", color: "text.heading" }}
                  >
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Box>
                </HStack>
                <Text fontSize="sm" color="text.muted" lineClamp={2}>
                  {service.description}
                </Text>
              </VStack>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 02 · Marco de Aluminio */
    case "marco-aluminio":
      return (
        <m.div whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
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
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.03)" }}
                />
              </Box>
              <Flex justify="space-between" align="end" gap="3" pt="4" px="2" pb="1">
                <VStack align="start" gap="1" minW="0">
                  <Text fontSize="xs" color="text.muted">
                    {service.category}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                </VStack>
                <Flex
                  boxSize="9"
                  flexShrink={0}
                  borderRadius="full"
                  borderWidth="1px"
                  borderColor="border.default"
                  align="center"
                  justify="center"
                  color="text.heading"
                  transition="background-color 200ms ease, color 200ms ease"
                  _groupHover={{ bg: "brand.ink", color: "white", borderColor: "brand.ink" }}
                >
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Flex>
              </Flex>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 03 · Fotografía a Sangre + Velo Inferior */
    case "sangre-velo":
      return (
        <m.div whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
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
                src={service.photo}
                alt={service.name}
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
                gradientTo="transparent"
                pointerEvents="none"
              />
              <Flex position="absolute" insetX="0" bottom="0" p="5" justify="space-between" align="end" gap="3">
                <VStack align="start" gap="1" minW="0">
                  <Text fontSize="xs" color="whiteAlpha.800" fontWeight="500">
                    {service.systems.slice(0, 3).join(" · ")}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="2xl" color="white" lineHeight="1.15">
                    {service.name}
                  </Heading>
                </VStack>
                <Flex
                  boxSize="10"
                  flexShrink={0}
                  borderRadius="full"
                  bg="white"
                  color="brand.ink"
                  align="center"
                  justify="center"
                  transition="transform 220ms ease"
                  _groupHover={{ transform: "scale(1.08)" }}
                >
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Flex>
              </Flex>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 04 · Dividida Horizontal (Split 45/55) */
    case "split-horizontal":
      return (
        <m.div whileHover={{ y: -3 }} whileTap={{ scale: 0.99 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Grid
              role="group"
              templateColumns={{ base: "1fr", sm: "0.9fr 1.1fr" }}
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
              overflow="hidden"
              transition="border-color 220ms ease, box-shadow 220ms ease"
              _hover={{ borderColor: "border.strong", boxShadow: "sm" }}
            >
              <Box minH="44" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" justify="space-between" gap="3" p="5">
                <VStack align="start" gap="1.5">
                  <Text fontSize="xs" color="text.muted">
                    {service.category}
                  </Text>
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <Text fontSize="xs" color="text.muted" lineClamp={3}>
                    {service.description}
                  </Text>
                </VStack>
                <HStack justify="space-between" pt="2" borderTopWidth="1px" borderColor="border.default" color="text.heading">
                  <Text fontSize="xs" fontWeight="600">
                    Ver sistemas
                  </Text>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </HStack>
              </VStack>
            </Grid>
          </RouterLink>
        </m.div>
      );

    /* 05 · Ficha Arquitectónica */
    case "ficha-arquitectonica":
      return (
        <m.div whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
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
                <HStack justify="space-between" align="baseline">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <Text fontSize="xs" fontFamily="mono" color="text.muted">
                    {service.systems.length} sistemas
                  </Text>
                </HStack>
                <Box aspectRatio="4 / 3" borderRadius="field" overflow="hidden" bg="bg.subtle">
                  <chakra.img
                    src={service.photo}
                    alt={service.name}
                    w="full"
                    h="full"
                    objectFit="cover"
                    transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                    _groupHover={{ transform: "scale(1.03)" }}
                  />
                </Box>
                <HStack justify="space-between" align="center" pt="2" borderTopWidth="1px" borderColor="border.default">
                  <Text fontSize="xs" fontFamily="mono" color="text.muted" truncate>
                    {service.systems.join(" / ")}
                  </Text>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </HStack>
              </VStack>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 06 · Superficie Azul Hielo */
    case "superficie-hielo":
      return (
        <m.div whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box
              role="group"
              bg="bg.tint"
              _dark={{ bg: "titanio.800", borderColor: "titanio.borderStrong" }}
              borderRadius="card"
              borderWidth="1px"
              borderColor="transparent"
              overflow="hidden"
              p="4"
              transition="border-color 220ms ease"
              _hover={{ borderColor: "border.strong" }}
            >
              <Box aspectRatio="4 / 3" borderRadius="field" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" gap="3" pt="4">
                <VStack align="start" gap="1">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <Text fontSize="sm" color="text.body" lineClamp={2}>
                    {service.description}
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
                  <Text>Explorar {service.name}</Text>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </HStack>
              </VStack>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 07 · Doble Foto en Hover */
    case "doble-foto-hover":
      return (
        <m.div whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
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
                  src={service.photo}
                  alt={service.name}
                  position="absolute"
                  inset="0"
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="opacity 360ms ease"
                  _groupHover={{ opacity: 0 }}
                />
                <chakra.img
                  src={service.secondaryPhoto}
                  alt={`${service.name} — vista alternativa`}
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
              <Flex justify="space-between" align="center" p="5" gap="3">
                <VStack align="start" gap="0.5" minW="0">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <Text fontSize="xs" color="text.muted">
                    Pase el puntero para ver otro sistema
                  </Text>
                </VStack>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Flex>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 08 · Panel Superpuesto */
    case "panel-superpuesto":
      return (
        <m.div whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <Box role="group">
              <Box aspectRatio="4 / 3" borderRadius="card" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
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
                <HStack justify="space-between" align="center" mb="1">
                  <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
                    {service.name}
                  </Heading>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </HStack>
                <Text fontSize="xs" color="text.muted" lineClamp={2}>
                  {service.description}
                </Text>
              </Box>
            </Box>
          </RouterLink>
        </m.div>
      );

    /* 09 · Estudio sin Borde */
    case "estudio-sin-borde":
      return (
        <m.div whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
          <RouterLink href={href} style={{ display: "block", textDecoration: "none" }}>
            <VStack role="group" align="stretch" gap="3">
              <Box aspectRatio="4 / 3" borderRadius="card" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" gap="1.5" px="0.5">
                <HStack justify="space-between" align="baseline">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <Text fontSize="xs" color="text.muted">
                    {service.category}
                  </Text>
                </HStack>
                <Text fontSize="sm" color="text.muted" lineClamp={2}>
                  {service.description}
                </Text>
                <Box
                  h="2px"
                  w="8"
                  bg="border.default"
                  transition="width 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 260ms ease"
                  _groupHover={{ w: "16", bg: "brand.coral" }}
                />
              </VStack>
            </VStack>
          </RouterLink>
        </m.div>
      );

    /* 10 · Catálogo con Chips de Sistema */
    case "catalogo-chips":
      return (
        <m.div whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.24, ease: CARD_EASE }}>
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
              <Box aspectRatio="4 / 3" overflow="hidden" bg="bg.subtle">
                <chakra.img
                  src={service.photo}
                  alt={service.name}
                  w="full"
                  h="full"
                  objectFit="cover"
                  transition="transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
              </Box>
              <VStack align="stretch" gap="3" p="5">
                <HStack justify="space-between" align="center">
                  <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                    {service.name}
                  </Heading>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </HStack>
                <HStack gap="1.5" wrap="wrap">
                  {service.systems.map((sys) => (
                    <Badge key={sys} variant="chip">
                      {sys}
                    </Badge>
                  ))}
                </HStack>
              </VStack>
            </Box>
          </RouterLink>
        </m.div>
      );
  }
};

export const ServiceCardLabScreen: React.FC = () => {
  const [selected, setSelected] = useState<ServiceCardVariantId>("editorial-marino");
  const [mode, setMode] = useState<"focus" | "all">("focus");

  const activeMeta = useMemo(
    () => SERVICE_CARD_VARIANTS.find((v) => v.id === selected) ?? SERVICE_CARD_VARIANTS[0],
    [selected],
  );

  return (
    <Box bg="bg.canvas" minH="100dvh" py={{ base: "6", lg: "10" }}>
      <Container maxW="7xl" px={{ base: "4", lg: "8" }}>
        {/* Cabecera */}
        <Flex
          justify="space-between"
          align={{ base: "start", lg: "center" }}
          direction={{ base: "column", lg: "row" }}
          gap="4"
          mb="8"
        >
          <VStack align="start" gap="1.5">
            <HStack gap="2" wrap="wrap">
              <Badge variant="chipInk">Laboratorio ServiceCard</Badge>
              <Badge variant="chip">Marca v2 · Chakra UI v3 · Motion</Badge>
            </HStack>
            <Heading as="h1" fontFamily="heading" fontSize={{ base: "2xl", lg: "3xl" }} color="text.heading">
              10 variantes modernas para la tarjeta de servicio
            </Heading>
            <Text fontSize="sm" color="text.muted" maxW="2xl">
              Laboratorio aislado que no modifica el catálogo actual. Pase el puntero sobre cada tarjeta para evaluar jerarquía, fotografía y respuesta táctil.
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
            {/* Selector lateral de 10 variantes */}
            <VStack
              align="stretch"
              gap="1.5"
              p="3"
              bg="bg.surface"
              borderRadius="card"
              borderWidth="1px"
              borderColor="border.default"
            >
              {SERVICE_CARD_VARIANTS.map((item) => {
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

            {/* Vista en grilla real de 3 servicios */}
            <VStack align="stretch" gap="5" minW="0">
              <Box p="5" bg="bg.surface" borderRadius="card" borderWidth="1px" borderColor="border.default">
                <HStack gap="2" wrap="wrap" mb="1.5">
                  <Badge variant="chipInk">Variante {activeMeta.number}</Badge>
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
                  md: selected === "split-horizontal" ? 1 : 2,
                  xl: selected === "split-horizontal" ? 2 : 3,
                }}
                gap="6"
              >
                {LAB_SERVICES.map((svc) => (
                  <VariantCard key={`${selected}-${svc.slug}`} service={svc} variant={selected} />
                ))}
              </SimpleGrid>
            </VStack>
          </Grid>
        ) : (
          /* Modo comparación: las 10 variantes con Ventana lado a lado */
          <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} gap="8">
            {SERVICE_CARD_VARIANTS.map((item) => (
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
                <VariantCard service={LAB_SERVICES[0]} variant={item.id} />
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

export default ServiceCardLabScreen;
