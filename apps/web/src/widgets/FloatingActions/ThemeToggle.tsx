"use client";

import React from "react";
import { Box, chakra } from "@chakra-ui/react";
import { Moon, Sun } from "lucide-react";
import { useColorMode } from "@/shared/ui/colorModeHooks";

export const ThemeToggleButton: React.FC = () => {
  const { toggleColorMode } = useColorMode();

  return (
    <chakra.button
      type="button"
      onClick={toggleColorMode}
      aria-label="Cambiar entre modo claro y oscuro"
      w="11"
      h="11"
      borderRadius="full"
      bg="transparent"
      color="text.heading"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      cursor="pointer"
      transition="background-color 180ms ease, transform 180ms ease"
      _hover={{ bg: "bg.subtle" }}
      _active={{ transform: "scale(0.94)" }}
    >
      <Box as="span" display={{ base: "inline-flex", _dark: "none" }} aria-hidden="true">
        <Sun size={19} strokeWidth={1.6} />
      </Box>
      <Box as="span" display={{ base: "none", _dark: "inline-flex" }} aria-hidden="true">
        <Moon size={19} strokeWidth={1.6} />
      </Box>
    </chakra.button>
  );
};

/**
 * @component ThemeToggle
 * @description Interruptor minimalista de modo oscuro arriba a la derecha. Solo escritorio:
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
