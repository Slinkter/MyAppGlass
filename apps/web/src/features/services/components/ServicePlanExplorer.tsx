"use client";

/**
 * @file ServicePlanExplorer.tsx
 * @description Plano SVG para probar medidas, acabado y vidrio. Guardado a pedido del dueño
 * (2026-12-21): hoy no se muestra al visitante. No borrar.
 */

import React, { useMemo, useState } from "react";
import { Box, Grid, HStack, Input, Text, VStack } from "@chakra-ui/react";
import { SystemArchitecturalSvg } from "@/entities/system/ui/SystemArchitecturalSvg";
import {
  ALUMINUM_FINISHES,
  GLASS_TINTS,
  archetypeSupportsAluminumFinish,
  resolveSystemSvgArchetype,
  type AluminumFinishId,
  type GlassTintId,
} from "@/entities/system/ui/svgPresets";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";

interface ServicePlanExplorerProps {
  serviceSlug?: string;
  activeSystemName: string;
}

const clampMeasure = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, Math.round(value)));

export const ServicePlanExplorer: React.FC<ServicePlanExplorerProps> = ({ serviceSlug, activeSystemName }) => {
  const [widthCm, setWidthCm] = useState<number>(150);
  const [heightCm, setHeightCm] = useState<number>(120);
  const [widthDraft, setWidthDraft] = useState<string>("150");
  const [heightDraft, setHeightDraft] = useState<string>("120");
  const [finishId, setFinishId] = useState<AluminumFinishId>("champagne");
  const [tintId, setTintId] = useState<GlassTintId>("incoloro");

  const parsedWidth = Number(widthDraft);
  const parsedHeight = Number(heightDraft);
  const widthInvalid =
    widthDraft === "" || Number.isNaN(parsedWidth) || parsedWidth < 40 || parsedWidth > 400;
  const heightInvalid =
    heightDraft === "" || Number.isNaN(parsedHeight) || parsedHeight < 40 || parsedHeight > 300;

  const archetype = useMemo(
    () => resolveSystemSvgArchetype(serviceSlug, activeSystemName),
    [serviceSlug, activeSystemName],
  );
  const supportsAluminum = archetypeSupportsAluminumFinish(archetype);
  const activeFinish =
    ALUMINUM_FINISHES.find((item) => item.id === finishId) ?? ALUMINUM_FINISHES[0];
  const activeTint =
    GLASS_TINTS.find((item) => item.id === tintId) ?? GLASS_TINTS[0];

  return (
    <Grid
      templateColumns={{ base: "1fr", lg: "21.5rem 1fr" }}
      gap={{ base: "3.5", md: "5" }}
      alignItems="stretch"
      w="full"
    >
      {/* Panel izquierdo tonal (M3 Surface Container): controles + acción directa */}
      <VStack
        align="stretch"
        justify="space-between"
        gap="4"
        p={{ base: "4", md: "6" }}
        borderRadius="card"
        bg="bg.subtle"
        borderWidth="1px"
        borderColor="border.default"
      >
        <VStack align="stretch" gap="4">
          <VStack align="flex-start" gap="0.5">
            <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="label" color="text.muted">
              Plano de {activeSystemName}
            </Text>
            <Text fontSize="sm" color="text.muted" lineHeight="body">
              Cambie medidas, aluminio y vidrio para actualizar el dibujo.
            </Text>
          </VStack>

          <Grid templateColumns="repeat(2, 1fr)" gap="3" w="full">
            <Field
              ids={{ control: "spec-width-cm" }}
              label="Ancho (cm)"
              invalid={widthInvalid}
              errorText={widthInvalid ? "40–400 cm" : undefined}
            >
              <Input
                variant="field"
                inputMode="numeric"
                fontVariantNumeric="tabular-nums"
                value={widthDraft}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, "");
                  setWidthDraft(raw);
                  const num = Number(raw);
                  if (raw && num >= 40 && num <= 400) {
                    setWidthCm(num);
                  }
                }}
                onBlur={() => {
                  const safe = clampMeasure(Number(widthDraft) || 150, 40, 400);
                  setWidthDraft(String(safe));
                  setWidthCm(safe);
                }}
              />
            </Field>

            <Field
              ids={{ control: "spec-height-cm" }}
              label="Altura (cm)"
              invalid={heightInvalid}
              errorText={heightInvalid ? "40–300 cm" : undefined}
            >
              <Input
                variant="field"
                inputMode="numeric"
                fontVariantNumeric="tabular-nums"
                value={heightDraft}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d]/g, "");
                  setHeightDraft(raw);
                  const num = Number(raw);
                  if (raw && num >= 40 && num <= 300) {
                    setHeightCm(num);
                  }
                }}
                onBlur={() => {
                  const safe = clampMeasure(Number(heightDraft) || 120, 40, 300);
                  setHeightDraft(String(safe));
                  setHeightCm(safe);
                }}
              />
            </Field>
          </Grid>

          {supportsAluminum && (
            <VStack align="flex-start" gap="1.5">
              <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="label" color="text.muted">
                Acabado de aluminio ({activeFinish.label})
              </Text>
              <HStack gap="1.5" flexWrap="wrap">
                {ALUMINUM_FINISHES.map((item) => (
                  <Button
                    key={item.id}
                    variant={finishId === item.id ? "primary" : "outline"}
                    size="xs"
                    aria-pressed={finishId === item.id}
                    onClick={() => setFinishId(item.id)}
                  >
                    <Box
                      as="span"
                      w="3"
                      h="3"
                      borderRadius="full"
                      borderWidth="1px"
                      borderColor="border.strong"
                      bg={item.frameMain}
                    />
                    {item.label}
                  </Button>
                ))}
              </HStack>
            </VStack>
          )}

          <VStack align="flex-start" gap="1.5">
            <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="label" color="text.muted">
              Tono de vidrio ({activeTint.label})
            </Text>
            <HStack gap="1.5" flexWrap="wrap">
              {GLASS_TINTS.map((item) => (
                <Button
                  key={item.id}
                  variant={tintId === item.id ? "primary" : "outline"}
                  size="xs"
                  aria-pressed={tintId === item.id}
                  onClick={() => setTintId(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </HStack>
          </VStack>
        </VStack>

        <Text fontSize="sm" color="text.muted" fontVariantNumeric="tabular-nums">
          {widthCm} × {heightCm} cm{supportsAluminum ? ` · Aluminio ${activeFinish.label}` : ""} · Vidrio {activeTint.label}
        </Text>
      </VStack>

      {/* Tarjeta derecha limpia: Plano SVG 100% adaptable sin scroll horizontal ni doble marco */}
      <Box
        borderRadius="card"
        borderWidth="1px"
        borderColor="border.default"
        bg="bg.page"
        p={{ base: "2", md: "3" }}
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Box w="full" maxW="full" aspectRatio="16/10" borderRadius="md" overflow="hidden">
          <SystemArchitecturalSvg
            serviceSlug={serviceSlug}
            systemName={activeSystemName}
            finishId={finishId}
            tintId={tintId}
            widthCm={widthCm}
            heightCm={heightCm}
          />
        </Box>
      </Box>
    </Grid>
  );
};
