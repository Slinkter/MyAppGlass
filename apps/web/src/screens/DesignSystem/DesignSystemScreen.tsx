"use client";

import React from "react";
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Tabs,
} from "@chakra-ui/react";
import { Badge } from "@/shared/ui/badge";
import { ColorModeButton } from "@/shared/ui/colorMode";
import { TabFade } from "./components";
import { companyData } from "@/shared/config/companyData";

// Secciones del Sistema de Diseño
import { TokensSection } from "./sections/TokensSection";
import { NavigationShowcase } from "./sections/NavigationShowcase";
import { EditorialCardsShowcase } from "./sections/EditorialCardsShowcase";
import { OverlaysShowcase } from "./sections/OverlaysShowcase";
import { DataDisplayShowcase } from "./sections/DataDisplayShowcase";
import { BrandModulesV2Showcase } from "./sections/v2/BrandModulesV2Showcase";
import { MobileNavV2Showcase } from "./sections/v2/MobileNavV2Showcase";
import { TransitionsV2Showcase } from "./sections/v2/TransitionsV2Showcase";
import { GalleryShowcase } from "./sections/GalleryShowcase";
import { ImageRevealShowcase } from "./sections/ImageRevealShowcase";
import { ComponentsExtraShowcase } from "./sections/ComponentsExtraShowcase";
import { ScrollPatternsShowcase } from "./sections/v2/ScrollPatternsShowcase";
import { BrandSection } from "./sections/BrandSection";
import { HeroSection } from "./sections/HeroSection";
import { LandingsSection } from "./sections/LandingsSection";
import { NavSection } from "./sections/NavSection";
import { FormStatesSection } from "./sections/FormStatesSection";
import { QuoteBuilderShowcase } from "./sections/QuoteBuilderShowcase";
import { MobileUxSection } from "./sections/MobileUxSection";
import { BrandV2Section } from "./sections/BrandV2Section";
import { DesignSystemUbicacionScreen } from "./ubicacion";
import { BankAccountsLabScreen } from "./bankAccounts";
import { ThemeToggleLabScreen } from "./themeToggle";

export const DesignSystemScreen: React.FC = () => {
  return (
    <Box minH="dvh" bg="bg.page" py={{ base: "4", md: "14" }}>
      <Container maxW="pageWide" px={{ base: "4", md: "6" }}>
        {/* Header con alternador de tema */}
        <HStack justify="space-between" align="flex-start" wrap="wrap" gap={{ base: "4", md: "6" }} mb={{ base: "6", md: "10" }}>
          <VStack gap={{ base: "3", md: "4" }} align="flex-start" maxW="3xl">
            <HStack wrap="wrap" gap="2">
              <Badge variant="chipInk">Sistema de diseño</Badge>
              <Badge variant="chip">
                Chakra UI v3 · 360 / 768 / 1280
              </Badge>
              <Badge variant="chip">Manual de marca v2</Badge>
            </HStack>
            <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize={{ base: "4xl", md: "6xl" }} lineHeight="display" letterSpacing="display" color="text.heading">
              Sistema de diseño: catálogo de componentes
            </Heading>
            <Text color="text.muted" fontSize={{ base: "sm", md: "lg" }}>
              Componentes y tokens reales del sitio de <strong>{companyData.razonSocial}</strong>: fondo blanco, marino para el texto, azul hielo en los bloques, Lora 700 para títulos y coral como único acento. Se revisa en 360, 768 y 1280 px, con áreas táctiles mínimas de 44 px.
            </Text>
          </VStack>

          <HStack gap="2" w={{ base: "full", md: "auto" }} justify={{ base: "space-between", sm: "flex-start", md: "flex-end" }}>
            <HStack px="1.5" py="0.5" bg="surface.container" borderWidth="1px" borderColor="border.subtle" borderRadius="modal" minH="11" flexShrink={0}>
              <Text display={{ base: "none", sm: "block" }} fontSize="xs" fontWeight="medium" color="text.muted" pl="2" pr="1">Modo Claro / Oscuro:</Text>
              <ColorModeButton />
            </HStack>
          </HStack>
        </HStack>

        {/* Pestañas del Sistema */}
        <Tabs.Root defaultValue="brand" variant="line" size={{ base: "sm", md: "lg" }} lazyMount unmountOnExit w="full" minW="0">
          <Tabs.List
            mb={{ base: "5", md: "8" }}
            w="full"
            maxW="full"
            overflowX="auto"
            flexWrap="nowrap"
            css={{ "&::-webkit-scrollbar": { display: "none" }, scrollbarWidth: "none" }}
          >
            <Tabs.Trigger value="brand" flexShrink={0} whiteSpace="nowrap" minH="11">Marca v2</Tabs.Trigger>
            <Tabs.Trigger value="tokens" flexShrink={0} whiteSpace="nowrap" minH="11">Tokens y reglas</Tabs.Trigger>
            <Tabs.Trigger value="cards" flexShrink={0} whiteSpace="nowrap" minH="11">Tarjetas editoriales</Tabs.Trigger>
            <Tabs.Trigger value="nav" flexShrink={0} whiteSpace="nowrap" minH="11">Navegación y barras</Tabs.Trigger>
            <Tabs.Trigger value="forms" flexShrink={0} whiteSpace="nowrap" minH="11">Formularios y botones</Tabs.Trigger>
            <Tabs.Trigger value="overlays" flexShrink={0} whiteSpace="nowrap" minH="11">Modales y diálogos</Tabs.Trigger>
            <Tabs.Trigger value="data" flexShrink={0} whiteSpace="nowrap" minH="11">Tablas y fichas técnicas</Tabs.Trigger>
            <Tabs.Trigger value="status" flexShrink={0} whiteSpace="nowrap" minH="11">Estados y utilidades</Tabs.Trigger>
            <Tabs.Trigger value="media" flexShrink={0} whiteSpace="nowrap" minH="11">Galería e imágenes</Tabs.Trigger>
            <Tabs.Trigger value="mobile-ux" flexShrink={0} whiteSpace="nowrap" minH="11">UX móvil</Tabs.Trigger>
            <Tabs.Trigger value="v2" flexShrink={0} whiteSpace="nowrap" minH="11">Modelos v2</Tabs.Trigger>
            <Tabs.Trigger value="ubicacion" flexShrink={0} whiteSpace="nowrap" minH="11">Prototipos de ubicación</Tabs.Trigger>
            <Tabs.Trigger value="cuentas-bancarias" flexShrink={0} whiteSpace="nowrap" minH="11">Cuentas bancarias</Tabs.Trigger>
            <Tabs.Trigger value="theme-toggle" flexShrink={0} whiteSpace="nowrap" minH="11">Selector de tema</Tabs.Trigger>
            <Tabs.Indicator />
          </Tabs.List>

          <Tabs.Content value="brand">
            <TabFade>
              <BrandV2Section />
            </TabFade>
          </Tabs.Content>
          <Tabs.Content value="ubicacion">
            <TabFade>
              <DesignSystemUbicacionScreen />
            </TabFade>
          </Tabs.Content>
          <Tabs.Content value="cuentas-bancarias">
            <TabFade>
              <BankAccountsLabScreen embedded />
            </TabFade>
          </Tabs.Content>
          <Tabs.Content value="theme-toggle">
            <TabFade>
              <ThemeToggleLabScreen embedded />
            </TabFade>
          </Tabs.Content>

          {/* Tarjetas editoriales */}
          <Tabs.Content value="cards">
            <TabFade>
            <VStack align="stretch" gap={{ base: "8", md: "12" }}>
              <HeroSection />
              <LandingsSection />
              <EditorialCardsShowcase />
            </VStack>
          </TabFade>
          </Tabs.Content>

          {/* Navegación y barras */}
          <Tabs.Content value="nav">
            <TabFade>
            <VStack align="stretch" gap={{ base: "8", md: "12" }}>
              <NavSection />
              <NavigationShowcase />
            </VStack>
          </TabFade>
          </Tabs.Content>

          {/* Formularios y botones */}
          <Tabs.Content value="forms">
            <TabFade>
            <VStack align="stretch" gap={{ base: "8", md: "12" }}>
              <FormStatesSection />
              <QuoteBuilderShowcase />
            </VStack>
          </TabFade>
          </Tabs.Content>

          {/* Modales y diálogos */}
          <Tabs.Content value="overlays">
            <TabFade>
            <OverlaysShowcase />
          </TabFade>
          </Tabs.Content>

          {/* Tablas y fichas técnicas */}
          <Tabs.Content value="data">
            <TabFade>
            <DataDisplayShowcase />
          </TabFade>
          </Tabs.Content>

          {/* Tokens y reglas, con el bloque de marca del manual v1.0 */}
          <Tabs.Content value="tokens">
            <TabFade>
            <VStack align="stretch" gap={{ base: "8", md: "12" }}>
              <TokensSection />
              <BrandSection />
            </VStack>
          </TabFade>
          </Tabs.Content>

          {/* Estados, MediaCard y utilidades */}
          <Tabs.Content value="status">
            <TabFade>
            <ComponentsExtraShowcase />
          </TabFade>
          </Tabs.Content>

          {/* Galería e imágenes (una sola vez) */}
          <Tabs.Content value="media">
            <TabFade>
            <VStack align="stretch" gap={{ base: "8", md: "12" }}>
              <GalleryShowcase />
              <ImageRevealShowcase />
            </VStack>
          </TabFade>
          </Tabs.Content>

          {/* UX móvil */}
          <Tabs.Content value="mobile-ux">
            <TabFade>
              <MobileUxSection />
            </TabFade>
          </Tabs.Content>

          {/* Modelos v2 */}
          <Tabs.Content value="v2">
            <TabFade>
            <VStack align="stretch" gap={{ base: "8", md: "12" }}>
              <MobileNavV2Showcase />
              <BrandModulesV2Showcase />
              <ScrollPatternsShowcase />
              <TransitionsV2Showcase />
            </VStack>
          </TabFade>
          </Tabs.Content>
        </Tabs.Root>
      </Container>
    </Box>
  );
};
