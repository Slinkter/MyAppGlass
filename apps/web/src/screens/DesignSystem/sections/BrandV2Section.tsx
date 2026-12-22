"use client";

import React from "react";
import { Box, Heading, HStack, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { Button } from "@/shared/ui/button";
import { Badge, type BadgeVariant } from "@/shared/ui/badge";
import { BRAND_SWATCHES } from "@/shared/config/brandPalette";
import { TimelineRoot, TimelineItem, TimelineTitle, TimelineMeta, TimelineNote } from "@/shared/ui/timeline";
import { TotalsRoot, TotalsRow, TotalsLabel, TotalsValue, TotalsTotal, TotalsTotalLabel, TotalsTotalValue, TotalsNote } from "@/shared/ui/totals";

const GROUPS: { variant: BadgeVariant; label: string }[] = [
  { variant: "stateDraft", label: "Borrador" },
  { variant: "stateActive", label: "En curso" },
  { variant: "stateWon", label: "Aprobado" },
  { variant: "stateAttention", label: "Requiere atención" },
  { variant: "stateLost", label: "Cerrado sin venta" },
];

const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <VStack align="stretch" gap="3" borderWidth="1px" borderColor="border.default" borderRadius="card" p="5" bg="bg.surface">
    <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading">{title}</Heading>
    {children}
  </VStack>
);

/** Marca v2: paleta, botones, estados, línea de tiempo y totales, en claro y oscuro (alternador arriba). */
export const BrandV2Section: React.FC = () => (
  <VStack align="stretch" gap="6">
    <Block title="Paleta (marino, coral y azul hielo)">
      <SimpleGrid columns={{ base: 2, md: 4, lg: 7 }} gap="3">
        {BRAND_SWATCHES.map((s) => (
          <VStack key={s.id} align="stretch" gap="1">
            <Box h="14" borderRadius="field" bg={s.token} borderWidth="1px" borderColor="border.default" />
            <Text fontSize="sm" fontWeight="600" color="text.heading">{s.nombre}</Text>
            <Text fontSize="xs" color="text.muted">{s.hex}</Text>
          </VStack>
        ))}
      </SimpleGrid>
    </Block>

    <Block title="Botones: primario, coral, contorno, fantasma">
      <HStack gap="3" wrap="wrap">
        <Button>Pedir presupuesto</Button>
        <Button variant="coral">Escribir por WhatsApp</Button>
        <Button variant="outline">Ver proyectos</Button>
        <Button variant="ghost">Más información</Button>
        <Button disabled>Deshabilitado</Button>
      </HStack>
      <Text fontSize="sm" color="text.muted">El botón coral lleva texto marino (5,2 a 1). Con blanco solo daría 3,05 a 1.</Text>
    </Block>

    <Block title="Insignia por grupo de estado">
      <HStack gap="2" wrap="wrap">
        {GROUPS.map((g) => <Badge key={g.variant} variant={g.variant}>{g.label}</Badge>)}
      </HStack>
    </Block>

    <SimpleGrid columns={{ base: 1, md: 2 }} gap="6">
      <Block title="Línea de tiempo">
        <TimelineRoot>
          <TimelineItem tone="success">
            <TimelineTitle>Aprobado</TimelineTitle>
            <TimelineMeta>12 dic 2026</TimelineMeta>
            <TimelineNote>El cliente confirmó medidas y color de aluminio.</TimelineNote>
          </TimelineItem>
          <TimelineItem tone="active">
            <TimelineTitle>Enviado</TimelineTitle>
            <TimelineMeta>8 dic 2026</TimelineMeta>
          </TimelineItem>
          <TimelineItem>
            <TimelineTitle>Borrador</TimelineTitle>
            <TimelineMeta>7 dic 2026</TimelineMeta>
          </TimelineItem>
        </TimelineRoot>
      </Block>
      <Block title="Totales">
        <TotalsRoot emphasis="hielo">
          <TotalsRow><TotalsLabel>Subtotal</TotalsLabel><TotalsValue>S/ 1 694,92</TotalsValue></TotalsRow>
          <TotalsRow><TotalsLabel>IGV (18 %)</TotalsLabel><TotalsValue>S/ 305,08</TotalsValue></TotalsRow>
          <TotalsTotal><TotalsTotalLabel>Total</TotalsTotalLabel><TotalsTotalValue>S/ 2 000,00</TotalsTotalValue></TotalsTotal>
          <TotalsNote>Importes de ejemplo.</TotalsNote>
        </TotalsRoot>
      </Block>
    </SimpleGrid>
  </VStack>
);
