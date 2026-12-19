"use client";

import { useMemo } from "react";
import { Box, Heading, Text, VStack, HStack, Input, SimpleGrid, Stack } from "@chakra-ui/react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Search, CheckCircle2, Clock, FileSearch, CheckCheck, AlertCircle } from "lucide-react";
import AuraSurface from "@/shared/components/aura/AuraSurface";
import { TrackingResult } from "@/features/contacto/hooks/useContactForm";

interface TrackingSectionProps {
  trackingId: string;
  isTracking: boolean;
  trackingResult: TrackingResult | null;
  trackingError?: string | null;
  handleTrackingChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleTrackingSubmit: (e: React.FormEvent) => void;
}

const STAGES = [
  { id: "RECIBIDO", label: "Registrado", icon: CheckCircle2 },
  { id: "EN_REVISION", label: "En Revisión", icon: FileSearch },
  { id: "EN_PROCESO", label: "En Proceso", icon: Clock },
  { id: "ATENDIDO", label: "Atendido", icon: CheckCheck },
];

const STAGE_INDEX_MAP: Record<string, number> = Object.fromEntries(
  STAGES.map((s, idx) => [s.id, idx])
);

function getStageIndex(status: string) {
  return STAGE_INDEX_MAP[status] ?? 0;
}

const TRACKING_DATE_FORMATTER = new Intl.DateTimeFormat("es-PE", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Lima",
});

function formatTrackingDate(value: string | number | Date): string {
  try {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return TRACKING_DATE_FORMATTER.format(date);
  } catch {
    return "";
  }
}

export function TrackingSection({
  trackingId,
  isTracking,
  trackingResult,
  trackingError,
  handleTrackingChange,
  handleTrackingSubmit,
}: TrackingSectionProps) {
  // Condiciones CSS (base/_dark) en lugar del hook de color mode: mismo HTML en servidor y cliente
  const inputBg = { base: "bg.subtle", _dark: "bg.subtle" };
  const inputBorderColor = { base: "border.input", _dark: "border.input" };
  const inputHoverBorderColor = { base: "border.inputHover", _dark: "border.inputHover" };
  const inputFocusBg = { base: "white", _dark: "blackAlpha.800" };

  const currentStageIndex = trackingResult ? getStageIndex(trackingResult.status) : 0;
  const formattedDate = useMemo(
    () => (trackingResult ? formatTrackingDate(trackingResult.createdAt) : ""),
    [trackingResult],
  );

  return (
    <AuraSurface p={{ base: "5", md: "6" }} variant="glass">
      <VStack align="flex-start" gap="4">
        <HStack gap="2" color="text.accent">
          <Search size={18} />
          <Heading size="xs" textTransform="uppercase" letterSpacing="widest" fontWeight="700">
            Consultar Estado de Solicitud
          </Heading>
        </HStack>
        <Text fontSize="xs" color="text.muted">
          ¿Ya envió una cotización o reclamo? Ingrese su código de seguimiento para ver su avance en tiempo real.
        </Text>
        
        <Stack w="full" as="form" direction={{ base: "column", sm: "row" }} onSubmit={handleTrackingSubmit}>
          <Input
            id="tracking-code-input"
            name="trackingCode"
            variant="outline" 
            placeholder="Ej. GYA-2026-0001"
            aria-label="Código de seguimiento"
            aria-invalid={!!trackingError}
            aria-describedby={trackingError ? "tracking-code-error" : undefined}
            size="md" 
            minH="12"
            flex="1"
            minW="0"
            fontSize={{ base: "16px", md: "sm" }}
            value={trackingId}
            onChange={handleTrackingChange}
            borderRadius="field"
            bg={inputBg}
            borderWidth="1px"
            borderColor={trackingError ? "status.dangerText" : inputBorderColor}
            _hover={{ borderColor: trackingError ? "status.dangerText" : inputHoverBorderColor }}
            _focusVisible={{ 
              bg: inputFocusBg,
              borderColor: trackingError ? "status.dangerText" : "ring.primary",
              outline: "2px solid",
              outlineColor: trackingError ? "status.dangerText" : "ring.primary",
              outlineOffset: "0px",
            }}
          />
          <Button 
            size="md" 
            variant="primary" 
            type="submit" 
            loading={isTracking}
            minH="11"
            minW="11"
            h="11"
            px="6"
            borderRadius="full"
          >
            BUSCAR
          </Button>
        </Stack>

        {trackingError && (
          <HStack
            id="tracking-code-error"
            role="alert"
            aria-live="polite"
            gap="1.5"
            color="status.dangerText"
            fontSize="xs"
            fontWeight="600"
          >
            <AlertCircle size={14} style={{ flexShrink: 0 }} aria-hidden="true" />
            <Text>{trackingError}</Text>
          </HStack>
        )}

        {trackingResult && (
          <Box w="full" p="4" bg="whiteAlpha.100" _dark={{ bg: "blackAlpha.400" }} borderRadius="card" border="1px solid" borderColor="border.default">
            <VStack align="flex-start" gap="3" w="full">
              <HStack justify="space-between" w="full" wrap="wrap" gap="2">
                <VStack align="start" gap="0">
                  <Text fontSize="xs" color="text.muted" textTransform="uppercase" fontWeight="700">
                    {trackingResult.type}
                  </Text>
                  <Text fontWeight="700" fontSize="sm" color="text.heading">{trackingResult.name}</Text>
                </VStack>
                <Badge variant={trackingResult.status === "ATENDIDO" ? "success" : "info"} fontSize="xs" px="2" py="0.5">
                  {trackingResult.status}
                </Badge>
              </HStack>

              {/* Timeline Stepper */}
              <SimpleGrid columns={{ base: 2, sm: 4 }} gap="2" w="full" pt="2">
                {STAGES.map((stage, idx) => {
                  const isCompleted = idx <= currentStageIndex;
                  const IconComponent = stage.icon;
                  return (
                    <Box
                      key={stage.id}
                      p="2"
                      borderRadius="lg"
                      bg={isCompleted ? "primary.500/15" : "whiteAlpha.50"}
                      borderWidth="1px"
                      borderColor={isCompleted ? "primary.500" : "border.default"}
                      textAlign="center"
                    >
                      <HStack justify="center" mb="1">
                        <Box color={isCompleted ? "primary.500" : "gray.500"}>
                          <IconComponent size={16} />
                        </Box>
                      </HStack>
                      <Text fontSize="xs" fontWeight={isCompleted ? "bold" : "normal"} color={isCompleted ? "text.heading" : "text.muted"}>
                        {stage.label}
                      </Text>
                    </Box>
                  );
                })}
              </SimpleGrid>

              <HStack justify="space-between" w="full" pt="1" fontSize="xs" color="text.muted">
                <Text>ID: {trackingResult.id.substring(0, 20)}...</Text>
                <Text>Fecha: {formattedDate}</Text>
              </HStack>
            </VStack>
          </Box>
        )}
      </VStack>
    </AuraSurface>
  );
}
