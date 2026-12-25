"use client";

/**
 * @file ThemeToggleLabScreen.tsx
 * @description Laboratorio de 10 variantes minimalistas para el selector de tema flotante
 * (`ThemeToggle.tsx`). Incluye vista previa contextual en esquina superior derecha y
 * comparación directa con el switch actual.
 */

import React, { useState } from "react";
import RouterLink from "next/link";
import { Box, ClientOnly, Container, Flex, Heading, HStack, SimpleGrid, Skeleton, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { useColorMode } from "@/shared/ui/colorModeHooks";
import { ThemeToggleButton } from "@/widgets/FloatingActions/ThemeToggle";
import {
  THEME_TOGGLE_VARIANTS,
  type ThemeToggleVariantId,
} from "./themeToggleLabData";
import { THEME_VARIANT_COMPONENTS } from "./ThemeToggleVariants";

export interface ThemeToggleLabScreenProps {
  embedded?: boolean;
}

export const ThemeToggleLabScreen: React.FC<ThemeToggleLabScreenProps> = ({ embedded = false }) => {
  const { colorMode, setColorMode, toggleColorMode } = useColorMode();
  const [selectedId, setSelectedId] = useState<ThemeToggleVariantId>("cristal-circular");

  const isDark = colorMode === "dark";
  const ActiveVariant = THEME_VARIANT_COMPONENTS[selectedId];
  const activeMeta =
    THEME_TOGGLE_VARIANTS.find((v) => v.id === selectedId) ?? THEME_TOGGLE_VARIANTS[0];

  const handleSelectMode = (mode: "light" | "dark") => {
    setColorMode(mode);
  };

  const content = (
    <VStack align="stretch" gap={{ base: "6", md: "8" }}>
      {/* Cabecera */}
      <Flex
        direction={{ base: "column", lg: "row" }}
        justify="space-between"
        align={{ lg: "flex-end" }}
        gap="4"
      >
        <VStack align="start" gap="2" maxW="3xl">
          <HStack gap="2" wrap="wrap">
            <Badge variant="chipInk">Laboratorio · 10 variantes minimalistas</Badge>
            <Badge variant="chip">Claro · Titanio Oscuro</Badge>
          </HStack>
          <Heading
            as={embedded ? "h2" : "h1"}
            fontFamily="heading"
            fontSize={{ base: "2xl", md: "4xl" }}
            color="text.heading"
          >
            Selector de Tema Minimalista
          </Heading>
          <Text fontSize="sm" color="text.muted">
            Diez propuestas minimalistas para reemplazar el interruptor flotante actual (<code>ThemeToggle.tsx</code>). Haz clic en cualquiera para probar en vivo la transición entre modo claro y Titanio Oscuro.
          </Text>
        </VStack>

        <HStack gap="2" wrap="wrap">
          {!embedded && (
            <Button asChild variant="outline" size="sm" minH="11">
              <RouterLink href="/design-system">
                <ArrowLeft size={15} aria-hidden="true" style={{ marginRight: 6 }} />
                Volver al catálogo
              </RouterLink>
            </Button>
          )}
          {embedded && (
            <Button asChild variant="outline" size="sm" minH="11">
              <RouterLink href="/design-system/theme-toggle">
                <ExternalLink size={15} aria-hidden="true" style={{ marginRight: 6 }} />
                Abrir ruta dedicada
              </RouterLink>
            </Button>
          )}
        </HStack>
      </Flex>

      {/* Vista previa contextual (simula la esquina superior derecha real de la web) */}
      <Box
        position="relative"
        p={{ base: "6", md: "10" }}
        bg="bg.tint"
        borderWidth="1px"
        borderColor="border.default"
        borderRadius="modal"
        overflow="hidden"
      >
        <Box position="absolute" top="4" right="4">
          <ClientOnly fallback={<Skeleton boxSize="11" borderRadius="full" />}>
            <ActiveVariant
              isDark={isDark}
              onToggle={toggleColorMode}
              onSelectMode={handleSelectMode}
            />
          </ClientOnly>
        </Box>

        <VStack align="start" gap="2" maxW="xl" pr={{ base: "16", md: "28" }}>
          <Badge variant="chip">
            Vista en contexto · Variante {activeMeta.code} ({activeMeta.name})
          </Badge>
          <Heading as="h3" fontFamily="heading" fontSize={{ base: "xl", md: "2xl" }} color="text.heading">
            Así luce arriba a la derecha sobre tu página
          </Heading>
          <Text fontSize="sm" color="text.muted">
            {activeMeta.tagline} Haz clic en el botón de la esquina superior derecha de este recuadro para sentir la interacción real.
          </Text>
        </VStack>

        {/* Comparación con el switch actual */}
        <HStack
          mt="6"
          pt="4"
          borderTopWidth="1px"
          borderColor="border.subtle"
          justify="space-between"
          wrap="wrap"
          gap="3"
        >
          <HStack gap="3">
            <Text fontSize="xs" fontWeight="600" color="text.muted">
              Actual en producción:
            </Text>
            <ThemeToggleButton />
          </HStack>
          <Text fontSize="xs" color="text.muted">
            Modo activo: <strong>{isDark ? "Titanio Oscuro" : "Claro"}</strong>
          </Text>
        </HStack>
      </Box>

      {/* Rejilla con las 10 variantes minimalistas */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
        {THEME_TOGGLE_VARIANTS.map((meta) => {
          const Variant = THEME_VARIANT_COMPONENTS[meta.id];
          const isSelected = meta.id === selectedId;
          return (
            <VStack
              key={meta.id}
              align="stretch"
              justify="space-between"
              p="5"
              bg="surface.card"
              borderRadius="modal"
              borderWidth="1px"
              borderColor={isSelected ? "brand.primary" : "border.default"}
              gap="4"
              transition="border-color 180ms ease"
            >
              <VStack align="start" gap="1.5">
                <HStack justify="space-between" w="full" align="center">
                  <Badge variant={isSelected ? "chipInk" : "chip"}>
                    {meta.code} · {meta.name}
                  </Badge>
                  <Button
                    variant={isSelected ? "primary" : "ghost"}
                    size="xs"
                    minH="8"
                    onClick={() => setSelectedId(meta.id)}
                  >
                    {isSelected ? "En vista previa" : "Probar arriba"}
                  </Button>
                </HStack>
                <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
                  {meta.tagline}
                </Text>
              </VStack>

              {/* Escenario limpio de prueba */}
              <Flex
                py="5"
                px="4"
                bg="bg.subtle"
                borderRadius="card"
                align="center"
                justify="center"
                minH="20"
              >
                <ClientOnly fallback={<Skeleton boxSize="11" borderRadius="full" />}>
                  <Variant
                    isDark={isDark}
                    onToggle={toggleColorMode}
                    onSelectMode={handleSelectMode}
                  />
                </ClientOnly>
              </Flex>

              <Text fontSize="2xs" color="text.muted">
                Ideal para: <strong>{meta.bestFor}</strong>
              </Text>
            </VStack>
          );
        })}
      </SimpleGrid>
    </VStack>
  );

  if (embedded) return content;

  return (
    <Box minH="dvh" bg="bg.page" py={{ base: "6", md: "12" }}>
      <Container maxW="pageWide" px={{ base: "4", md: "6" }}>
        {content}
      </Container>
    </Box>
  );
};
