"use client";

import React from "react";
import { Box, ClientOnly, Skeleton, Switch } from "@chakra-ui/react";
import { Moon } from "lucide-react";
import { useColorMode } from "@/shared/ui/color-mode-hooks";

export const ThemeToggleButton: React.FC = () => {
  const { colorMode, toggleColorMode } = useColorMode();

  return (
    <ClientOnly fallback={<Skeleton w="24" h="11" borderRadius="full" />}>
      <Switch.Root
        checked={colorMode === "dark"}
        onCheckedChange={toggleColorMode}
        minH="11"
        px="3"
        gap="2"
        borderRadius="full"
        borderWidth="1px"
        borderColor="border.default"
        bg="surface.card"
        color="text.heading"
        cursor="pointer"
      >
        <Switch.HiddenInput aria-label="Modo oscuro" />
        <Moon size={16} aria-hidden="true" />
        <Switch.Control />
      </Switch.Root>
    </ClientOnly>
  );
};

/**
 * @component ThemeToggle
 * @description Interruptor de modo oscuro arriba a la derecha. Solo escritorio:
 * en móvil el tema vive dentro del menú.
 */
export const ThemeToggle: React.FC = () => (
  <Box
    position="fixed"
    top="4"
    right="4"
    zIndex="sticky"
    display={{ base: "none", md: "flex" }}
    css={{ "body[data-scroll-locked] &": { display: "none" } }}
  >
    <ThemeToggleButton />
  </Box>
);
