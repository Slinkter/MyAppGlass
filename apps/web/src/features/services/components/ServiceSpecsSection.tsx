"use client";

import React, { useMemo, useState, useCallback } from "react";
import {
  Box,
  Grid,
  Heading,
  HStack,
  Text,
  VStack,
  chakra,
} from "@chakra-ui/react";
import { CheckCircle2, ChevronDown } from "lucide-react";
import type { ServiceSpec, ServiceSystemSheet } from "@/entities/service/model";
import { TRANSITIONS } from "@/shared/constants/motion";
import { createGroupMap } from "@/shared/utils/algorithmUtils";
import { WindowVisualSpecs } from "./WindowVisualSpecs";

interface ServiceSpecsSectionProps {
  specs: ServiceSpec[];
  serviceTitle: string;
  serviceSlug?: string;
  activeSystemName?: string;
  systemSheet?: ServiceSystemSheet;
}

/** Tres grupos fijos: se decide por el nombre del grupo original y de la característica. */
const SPEC_GROUPS = [
  { name: "Materiales", pattern: /estructura|acabado|vidrio|perfil|aluminio|aleaci|cobertura|espesor/i },
  { name: "Accesorios y sellado", pattern: /accesorio|herraje|sellado|felpa|silicona|cierre/i },
  { name: "Funcionamiento y condiciones", pattern: /./ },
] as const;

const groupSpecs = (items: ServiceSpec[]): [string, ServiceSpec[]][] => {
  const seen = new Set<string>();
  const unique = items.filter((item) => {
    const key = item.label.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const map = createGroupMap(
    unique,
    (spec) =>
      SPEC_GROUPS.find((group) => group.pattern.test(`${spec.grupo ?? ""} ${spec.label}`))?.name ??
      SPEC_GROUPS[2].name,
  );
  return SPEC_GROUPS.flatMap(({ name }) => {
    const found = map.get(name);
    return found ? [[name, found] as [string, ServiceSpec[]]] : [];
  });
};

/**
 * Ficha única del sistema: usos, piezas con íconos (ventanas) y detalle técnico en tres grupos.
 */
const ServiceSpecsSectionInner: React.FC<ServiceSpecsSectionProps> = ({
  specs,
  serviceSlug,
  activeSystemName,
  systemSheet,
}) => {
  const [openGroupIndex, setOpenGroupIndex] = useState<number | null>(null);
  // Lo propio del sistema va primero: gana sobre el dato general con el mismo nombre.
  const groupedSpecs = useMemo(
    () => groupSpecs([...(systemSheet?.specs ?? []), ...(specs ?? [])]),
    [specs, systemSheet],
  );
  const usos = systemSheet?.usos ?? [];
  const isWindow = serviceSlug === "ventana";
  const isNovaWindow = isWindow && activeSystemName?.trim().toLowerCase() === "nova";

  const toggleGroup = useCallback((idx: number) => {
    setOpenGroupIndex((prev) => (prev === idx ? null : idx));
  }, []);

  if (groupedSpecs.length === 0 && usos.length === 0) return null;

  return (
    <Box id="ficha-tecnica" w="full">
      <VStack align="stretch" gap="4" w="full">
        <Heading as="h2" fontFamily="heading" fontSize={{ base: "3xl", md: "4xl" }} lineHeight="headline" letterSpacing="headline" fontWeight="700" color="text.heading">
          Ficha técnica
        </Heading>

        {isNovaWindow && (
          <Text fontSize="md" color="text.body" lineHeight="body" maxW="2xl">
            Abrir la ventana sin mover un solo mueble. Para espacios interiores le recomendamos el{" "}
            <Text as="span" fontWeight="700" color="text.heading">sistema Nova</Text>: sus hojas corren
            sobre el riel y no invaden el ambiente, así usted aprovecha cada rincón de su dormitorio,
            cocina o lavandería.
          </Text>
        )}

        {!isNovaWindow && usos.length > 0 && (
          <VStack align="flex-start" gap="3">
            <Heading as="h3" fontFamily="heading" fontSize="xl" fontWeight="700" color="text.heading">
              Usos recomendados
            </Heading>
            <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap="2" w="full">
              {usos.map((uso) => (
                <HStack key={uso} gap="2" align="flex-start">
                  <Box as={CheckCircle2} color="text.heading" boxSize="4" mt="0.5" flexShrink={0} aria-hidden="true" />
                  <Text fontSize="sm" color="text.body">
                    {uso}
                  </Text>
                </HStack>
              ))}
            </Grid>
          </VStack>
        )}

        {isWindow && <WindowVisualSpecs specs={specs} />}

        <VStack gap="2.5" w="full" align="stretch">
          {isWindow && groupedSpecs.length > 0 && (
            <Heading as="h3" fontFamily="heading" fontSize="xl" fontWeight="700" color="text.heading">
              Detalle técnico
            </Heading>
          )}
          {groupedSpecs.map(([groupName, items], groupIdx) => {
            const isOpen = openGroupIndex === groupIdx;
            const panelId = `spec-group-panel-${groupIdx}`;
            return (
              <Box
                key={groupName}
                w="full"
                borderRadius="card"
                borderWidth="1px"
                borderColor="border.default"
                bg="bg.page"
                overflow="hidden"
              >
                <chakra.button
                  type="button"
                  w="full"
                  minH="11"
                  px={{ base: "4", md: "6" }}
                  py="3"
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                  textAlign="left"
                  cursor="pointer"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(groupIdx)}
                  transition={TRANSITIONS.interactive}
                  _hover={{ bg: "state.hover" }}
                  _active={{ bg: "state.pressed" }}
                  _focusVisible={{
                    outline: "2px solid",
                    outlineColor: "ring.primary",
                    outlineOffset: "-2px",
                  }}
                  _motionReduce={{ transition: "none" }}
                >
                  <HStack gap="2.5" minW={0}>
                    <Heading as="h3" fontSize="md" fontWeight="700" color="text.heading">
                      {groupName}
                    </Heading>
                    <Text fontSize="xs" color="text.muted" flexShrink={0}>
                      ({items.length})
                    </Text>
                  </HStack>
                  <Box
                    color="text.heading"
                    transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
                    transition={TRANSITIONS.fadeTransform}
                    _motionReduce={{ transition: "none" }}
                    flexShrink={0}
                    aria-hidden="true"
                  >
                    <ChevronDown size={18} />
                  </Box>
                </chakra.button>

                {isOpen && (
                  <Box id={panelId} borderTopWidth="1px" borderColor="border.subtle">
                    <Box display={{ base: "none", md: "block" }} w="full">
                      <chakra.table w="full" borderCollapse="collapse">
                        <chakra.tbody>
                          {items.map((spec, idx) => (
                            <chakra.tr
                              key={`${spec.label}-${spec.value}`}
                              borderBottomWidth={idx < items.length - 1 ? "1px" : "0"}
                              borderColor="border.subtle"
                            >
                              <chakra.th
                                scope="row"
                                w={{ md: "16rem", lg: "18rem" }}
                                px="6"
                                py="3"
                                textAlign="left"
                                fontSize="sm"
                                fontWeight="600"
                                color="text.heading"
                                verticalAlign="top"
                              >
                                {spec.label}
                              </chakra.th>
                              <chakra.td
                                px="6"
                                py="3"
                                fontSize="sm"
                                color="text.body"
                                fontVariantNumeric="tabular-nums"
                                lineHeight="relaxed"
                              >
                                {spec.value}
                              </chakra.td>
                            </chakra.tr>
                          ))}
                        </chakra.tbody>
                      </chakra.table>
                    </Box>

                    <VStack display={{ base: "flex", md: "none" }} align="stretch" gap="0" w="full">
                      {items.map((spec, idx) => (
                        <VStack
                          key={`${spec.label}-${spec.value}`}
                          align="stretch"
                          gap="0.5"
                          px="4"
                          py="3"
                          borderBottomWidth={idx < items.length - 1 ? "1px" : "0"}
                          borderColor="border.subtle"
                        >
                          <Text fontSize="xs" fontWeight="700" color="text.heading">
                            {spec.label}
                          </Text>
                          <Text
                            fontSize="sm"
                            color="text.body"
                            fontVariantNumeric="tabular-nums"
                            lineHeight="relaxed"
                          >
                            {spec.value}
                          </Text>
                        </VStack>
                      ))}
                    </VStack>
                  </Box>
                )}
              </Box>
            );
          })}
        </VStack>
      </VStack>
    </Box>
  );
};

export const ServiceSpecsSection = React.memo(ServiceSpecsSectionInner);
ServiceSpecsSection.displayName = "ServiceSpecsSection";
