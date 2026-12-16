"use client";

import React from "react";
import { HStack } from "@chakra-ui/react";
import { X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ColorModeButton } from "@/shared/ui/color-mode";

export interface MenuHeaderProps {
  onClose: () => void;
}

/**
 * Cabecera de la hoja móvil: botón de tema a la izquierda y cierre accesible a la derecha.
 */
export const MenuHeader: React.FC<MenuHeaderProps> = React.memo(({ onClose }) => {
  return (
    <HStack flexShrink={0} justify="space-between" align="center" w="full" px="6" pt="1">
      <ColorModeButton
        aria-label="Cambiar modo claro u oscuro"
        iconSize={20}
        minH="11"
        minW="11"
        flexShrink={0}
      />

      <Button
        variant="ghost"
        minH="11"
        minW="11"
        p="0"
        borderRadius="full"
        aria-label="Cerrar menú"
        onClick={onClose}
      >
        <X size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
      </Button>
    </HStack>
  );
});

MenuHeader.displayName = "MenuHeader";
