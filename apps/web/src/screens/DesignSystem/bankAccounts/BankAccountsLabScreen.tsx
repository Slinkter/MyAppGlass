"use client";

/**
 * @file BankAccountsLabScreen.tsx
 * @description Laboratorio interactivo de `/cuentas-bancarias` con 10 variantes
 * basadas en el Aura Design System v2, logos oficiales (Yape, Plin, Visa, Mastercard,
 * BBVA, Banco de la Nación) y políticas comerciales vigentes.
 * Funciona tanto embebido como pestaña en `/design-system` como en la ruta
 * dedicada `/design-system/cuentas-bancarias`.
 */

import React, { useState } from "react";
import RouterLink from "next/link";
import { Box, Container, Flex, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, ExternalLink, LayoutList, Sparkles } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ColorModeButton } from "@/shared/ui/colorMode";
import {
  BANK_LAB_VARIANTS,
  type BankLabVariantId,
  type BankLabVariantMeta,
} from "./bankAccountsLabData";
import {
  Variant01EditorialMarino,
  Variant02BentoFinanciero,
  Variant03ComprobanteCaja,
  Variant04DosColumnasSticky,
  Variant05SelectorMedioPago,
} from "./BankLabVariantsPart1";
import {
  Variant06FlujoTresPasos,
  Variant07TarjetasWallet,
  Variant08MovilCompacta,
  Variant09CorporativoDetracciones,
  Variant10HeroMarinoHielo,
  Variant11EditorialBento,
} from "./BankLabVariantsPart2";

const VARIANT_COMPONENTS: Record<BankLabVariantId, React.ComponentType> = {
  "editorial-marino": Variant01EditorialMarino,
  "bento-financiero": Variant02BentoFinanciero,
  "comprobante-caja": Variant03ComprobanteCaja,
  "dos-columnas-sticky": Variant04DosColumnasSticky,
  "selector-medio-pago": Variant05SelectorMedioPago,
  "flujo-tres-pasos": Variant06FlujoTresPasos,
  "tarjetas-wallet": Variant07TarjetasWallet,
  "movil-compacta": Variant08MovilCompacta,
  "corporativo-detracciones": Variant09CorporativoDetracciones,
  "hero-marino-hielo": Variant10HeroMarinoHielo,
  "editorial-bento": Variant11EditorialBento,
};

const VariantShowcaseFrame: React.FC<{ meta: BankLabVariantMeta }> = ({ meta }) => {
  const Component = VARIANT_COMPONENTS[meta.id];
  return (
    <Box
      p={{ base: "4", md: "6" }}
      bg="bg.page"
      borderWidth="1px"
      borderColor="border.default"
      borderRadius="modal"
    >
      <Flex
        direction={{ base: "column", md: "row" }}
        justify="space-between"
        align={{ md: "center" }}
        gap="2"
        pb="4"
        mb="6"
        borderBottomWidth="1px"
        borderColor="border.subtle"
      >
        <VStack align="start" gap="0.5">
          <HStack gap="2">
            <Badge variant="chipInk">Variante {meta.code}</Badge>
            <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
              {meta.name}
            </Heading>
          </HStack>
          <Text fontSize="xs" color="text.muted">
            {meta.tagline}
          </Text>
        </VStack>
        <Badge variant="chip">{meta.focus}</Badge>
      </Flex>
      <Component />
    </Box>
  );
};

export interface BankAccountsLabScreenProps {
  /** Cuando se renderiza dentro de una pestaña de `/design-system`, omite el contenedor exterior. */
  embedded?: boolean;
}

export const BankAccountsLabScreen: React.FC<BankAccountsLabScreenProps> = ({
  embedded = false,
}) => {
  const [selectedId, setSelectedId] = useState<BankLabVariantId>("editorial-bento");
  const [compareAll, setCompareAll] = useState<boolean>(false);

  const activeMeta =
    BANK_LAB_VARIANTS.find((v) => v.id === selectedId) ?? BANK_LAB_VARIANTS[0];

  const content = (
    <VStack align="stretch" gap={{ base: "6", md: "8" }}>
      {/* Cabecera del laboratorio */}
      <Flex
        direction={{ base: "column", lg: "row" }}
        justify="space-between"
        align={{ lg: "flex-end" }}
        gap="4"
      >
        <VStack align="start" gap="2" maxW="3xl">
          <HStack gap="2" wrap="wrap">
            <Badge variant="chipInk">Laboratorio · {BANK_LAB_VARIANTS.length} variantes</Badge>
            <Badge variant="chip">Yape · Plin · Visa · Mastercard · BBVA · BN</Badge>
            <Badge variant="chip">Políticas oficiales incluidas</Badge>
          </HStack>
          <Heading
            as={embedded ? "h2" : "h1"}
            fontFamily="heading"
            fontSize={{ base: "2xl", md: "4xl" }}
            color="text.heading"
          >
            Laboratorio de Cuentas Bancarias
          </Heading>
          <Text fontSize="sm" color="text.muted">
            Diez propuestas construidas sobre el Aura Design System v2 (sin modificar{" "}
            <code>/cuentas-bancarias</code> en producción) integrando íconos oficiales, copia rápida y nuestras políticas de pago (50/50, 0 % transferencia / +5 % tarjeta, vigencia 24 h, plazo 12 días hábiles y 3 meses de garantía).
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
          <Button asChild variant="outline" size="sm" minH="11">
            <RouterLink href="/cuentas-bancarias" target="_blank">
              <ExternalLink size={15} aria-hidden="true" style={{ marginRight: 6 }} />
              Ver actual
            </RouterLink>
          </Button>
          {embedded && (
            <Button asChild variant="outline" size="sm" minH="11">
              <RouterLink href="/design-system/cuentas-bancarias">
                <ExternalLink size={15} aria-hidden="true" style={{ marginRight: 6 }} />
                Abrir ruta dedicada
              </RouterLink>
            </Button>
          )}
          <Button
            variant={compareAll ? "primary" : "outline"}
            size="sm"
            minH="11"
            onClick={() => setCompareAll((prev) => !prev)}
          >
            {compareAll ? (
              <>
                <Sparkles size={15} aria-hidden="true" style={{ marginRight: 6 }} />
                Ver una variante
              </>
            ) : (
              <>
                <LayoutList size={15} aria-hidden="true" style={{ marginRight: 6 }} />
                Comparar las {BANK_LAB_VARIANTS.length}
              </>
            )}
          </Button>
          {!embedded && (
            <HStack px="1.5" py="0.5" bg="surface.container" borderWidth="1px" borderColor="border.subtle" borderRadius="modal" minH="11">
              <ColorModeButton />
            </HStack>
          )}
        </HStack>
      </Flex>

      {/* Selector de las 10 variantes */}
      {!compareAll && (
        <HStack gap="2" wrap="wrap">
          {BANK_LAB_VARIANTS.map((v) => {
            const isSelected = v.id === selectedId;
            return (
              <Button
                key={v.id}
                variant={isSelected ? "primary" : "outline"}
                size="sm"
                minH="11"
                onClick={() => setSelectedId(v.id)}
              >
                {v.code} · {v.name}
              </Button>
            );
          })}
        </HStack>
      )}

      {/* Lienzo de vista previa */}
      {compareAll ? (
        <VStack align="stretch" gap="8">
          {BANK_LAB_VARIANTS.map((meta) => (
            <VariantShowcaseFrame key={meta.id} meta={meta} />
          ))}
        </VStack>
      ) : (
        <VariantShowcaseFrame meta={activeMeta} />
      )}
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
