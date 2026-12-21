"use client";

/**
 * @file NavbarVariants.tsx
 * @description Variantes de la combinación elegida (cápsula de vidrio + píldora marino) para que el
 * dueño apruebe una. Cada vista está partida en fondo blanco y marino para juzgar el contraste.
 * Solo vive en `/design-system`; el navbar de escritorio del sitio está retirado.
 */

import React, { useState } from "react";
import { Box, HStack, VStack, Text, type StackProps } from "@chakra-ui/react";
import { Home, Layers, Images } from "lucide-react";
import { ShowcaseCard } from "../components";
import { BrandMark } from "../components/BrandMark";
import { Button } from "@/shared/ui/button";

const ITEMS = [
  { label: "Inicio", icon: Home },
  { label: "Servicios", icon: Layers },
  { label: "Proyectos", icon: Images },
];

interface Variant {
  id: string;
  name: string;
  note: string;
  bar?: StackProps;
  /** Radio de la píldora activa. */
  radius?: string;
  /** Relleno de la píldora: marino sólido, hielo o borde. */
  pill?: "solid" | "ice" | "outline";
  brand?: boolean;
  cta?: boolean;
  icons?: boolean;
  dot?: boolean;
}

const VARIANTS: Variant[] = [
  { id: "A", name: "Base", note: "Vidrio y píldora marino." },
  { id: "B", name: "Vidrio más denso", note: "Menos transparencia: más legible sobre fotos.", bar: { bg: "bg.surface/90" } },
  { id: "C", name: "Píldora hielo", note: "Activo en azul hielo con texto marino. Más suave.", pill: "ice" },
  { id: "D", name: "Píldora con borde", note: "Solo contorno marino.", pill: "outline" },
  { id: "E", name: "Con símbolo", note: "Logotipo dentro de la cápsula.", brand: true },
  { id: "F", name: "Con contacto", note: "Botón de contacto al final.", cta: true },
  { id: "G", name: "Con iconos", note: "Icono junto a cada enlace.", icons: true },
  { id: "H", name: "Punto coral", note: "La píldora activa lleva un punto coral.", dot: true },
  { id: "I", name: "Esquinas suaves", note: "Cápsula y píldora casi rectas, como un marco de aluminio.", bar: { borderRadius: "lg" }, radius: "md" },
  { id: "J", name: "Compacta con símbolo y contacto", note: "Combina E y F.", brand: true, cta: true },
];

const NavbarPreview: React.FC<{ v: Variant }> = ({ v }) => {
  const [active, setActive] = useState(ITEMS[0].label);
  const pill = v.pill ?? "solid";

  return (
    <HStack
      gap="3"
      p="1"
      borderRadius="full"
      border="1px solid"
      borderColor="border.default"
      bg="bg.surface/70"
      backdropFilter="blur(16px) saturate(1.4)"
      boxShadow="navDesktop"
      {...v.bar}
    >
      {v.brand && <BrandMark size="8" ml="3" />}
      <HStack as="nav" aria-label={`Vista previa ${v.id}`} gap="1">
        {ITEMS.map(({ label, icon: Icon }) => {
          const on = label === active;
          return (
            <Box
              asChild
              key={label}
              minH="11"
              px="5"
              display="inline-flex"
              alignItems="center"
              gap="2"
              cursor="pointer"
              fontSize="sm"
              fontWeight={on ? "700" : "500"}
              color={on && pill === "solid" ? "bg.surface" : "text.heading"}
              bg={on && pill === "solid" ? "text.heading" : on && pill === "ice" ? "bg.hielo" : "transparent"}
              border="2px solid"
              borderColor={on && pill === "outline" ? "text.heading" : "transparent"}
              borderRadius={v.radius ?? "full"}
              _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
            >
              <button type="button" aria-pressed={on} onClick={() => setActive(label)}>
                {v.icons && <Icon size={16} aria-hidden="true" />}
                {label}
                {v.dot && on && <Box as="span" boxSize="1.5" borderRadius="full" bg="accent.coral" />}
              </button>
            </Box>
          );
        })}
      </HStack>
      {v.cta && (
        <Button variant="outline" size="sm" minH="11" borderRadius={v.radius ?? "full"}>
          Contacto
        </Button>
      )}
    </HStack>
  );
};

export const NavbarVariants: React.FC = () => (
  <ShowcaseCard
    title="Barra de escritorio: vidrio con píldora"
    description="Diez variantes para aprobar. La franja marino simula el paso sobre una foto oscura. Dígame la letra."
    badge="Por aprobar"
  >
    <VStack align="stretch" gap="6">
      {VARIANTS.map((v) => (
        <Box key={v.id} minW="0">
          <Text fontSize="sm" fontWeight="700" color="text.heading">
            {v.id} · {v.name}
          </Text>
          <Text fontSize="xs" color="text.muted" mb="2">
            {v.note}
          </Text>
          <Box position="relative" borderRadius="card" border="1px solid" borderColor="border.default" overflowX="auto">
            <Box position="absolute" insetX="0" bottom="0" h="1/2" bg="brand.ink" aria-hidden="true" />
            <Box position="relative" display="flex" justifyContent="center" p="6" minW="max-content">
              <NavbarPreview v={v} />
            </Box>
          </Box>
        </Box>
      ))}
    </VStack>
  </ShowcaseCard>
);
