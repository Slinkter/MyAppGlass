/**
 * @file WindowVisualSpecs.tsx
 * @description Vidrio, colores de aluminio, accesorios y adicionales de la ventana, con íconos.
 */

import React from "react";
import { Box, Flex, Heading, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import type { ServiceSpec } from "@/entities/service/model";
import { ALUMINUM_FINISHES } from "@/entities/system/ui/svgPresets";
import {
  FeltIcon,
  FrostedGlassIcon,
  GlassIcon,
  LaminatedGlassIcon,
  LockIcon,
  RollerIcon,
  TemperedGlassIcon,
} from "./windowIcons";

const GLASS = [
  { name: "Crudo", pattern: /crudo/i, icon: <GlassIcon /> },
  { name: "Laminado", pattern: /laminado/i, icon: <LaminatedGlassIcon /> },
  { name: "Templado", pattern: /templado/i, icon: <TemperedGlassIcon /> },
];

const finishColor = (id: string): string | undefined =>
  ALUMINUM_FINISHES.find((finish) => finish.id === id)?.frameMain;

/* Diferencia visual clara con tokens del tema: Natural (claro cepillado) vs Mate (anodizado medio). */
const COLORS = [
  { name: "Negro", color: finishColor("negro") },
  { name: "Natural", color: "hielo.200" },
  { name: "Madera", color: finishColor("madera") },
  { name: "Mate", color: "brand.aluminio" },
];

const ACCESSORIES = [
  { name: "Seguros", detail: "El herraje que mantiene su hoja cerrada.", icon: <LockIcon /> },
  { name: "Felpa", detail: "Acompaña el contorno para frenar el polvo y el aire.", icon: <FeltIcon /> },
  { name: "Garrucha simple", detail: "La rueda del zócalo inferior sobre la que corre la hoja.", icon: <RollerIcon /> },
];

const Group: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <VStack align="stretch" gap="3">
    <Heading as="h3" fontFamily="heading" fontSize="xl" fontWeight="700" color="text.heading">
      {title}
    </Heading>
    {children}
  </VStack>
);

/** Fila (ícono a la izquierda) en móvil cuando hay detalle; columna centrada en el resto. */
const Tile: React.FC<{ icon: React.ReactNode; name: string; detail?: string }> = ({ icon, name, detail }) => (
  <Flex
    direction={{ base: detail ? "row" : "column", sm: "column" }}
    align="center"
    gap={{ base: "4", sm: "2" }}
    p={{ base: "4", md: "6" }}
    borderRadius="card"
    borderWidth="1px"
    borderColor="border.default"
    textAlign={{ base: detail ? "left" : "center", sm: "center" }}
  >
    <Box flexShrink={0}>{icon}</Box>
    <Box>
      <Text fontSize="sm" fontWeight="700" color="text.heading">
        {name}
      </Text>
      {detail && (
        <Text fontSize="sm" color="text.muted">
          {detail}
        </Text>
      )}
    </Box>
  </Flex>
);

export const WindowVisualSpecs: React.FC<{ specs: ServiceSpec[] }> = ({ specs }) => (
  <VStack align="stretch" gap="8">
    <Group title="Vidrio">
      <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
        {GLASS.map((glass) => (
          <Tile
            key={glass.name}
            icon={glass.icon}
            name={glass.name}
            // La medida sale de la ficha del servicio; si no está, no se muestra.
            detail={specs.find((spec) => glass.pattern.test(spec.label))?.value}
          />
        ))}
      </SimpleGrid>
    </Group>

    <Group title="Color del aluminio">
      <SimpleGrid columns={{ base: 2, md: 4 }} gap="3">
        {COLORS.map((item) => (
          <Tile
            key={item.name}
            name={item.name}
            icon={<Box boxSize="12" borderRadius="full" borderWidth="1.5px" borderColor="border.input" bg={item.color} aria-hidden="true" />}
          />
        ))}
      </SimpleGrid>
    </Group>

    <Group title="Accesorios de la ventana">
      <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
        {ACCESSORIES.map((item) => (
          <Tile key={item.name} {...item} />
        ))}
      </SimpleGrid>
    </Group>

    <Group title="Servicio adicional">
      <Flex
        direction="row"
        align="center"
        gap="4"
        p={{ base: "4", md: "5" }}
        borderRadius="card"
        borderWidth="1px"
        borderColor="border.default"
        bg="bg.surface"
        maxW={{ md: "lg" }}
      >
        <Box flexShrink={0}>
          <FrostedGlassIcon />
        </Box>
        <Box>
          <Text fontSize="sm" fontWeight="700" color="text.heading">
            Arenado
          </Text>
          <Text fontSize="sm" color="text.muted">
            Deja pasar la luz y cuida su privacidad
          </Text>
        </Box>
      </Flex>
    </Group>
  </VStack>
);
