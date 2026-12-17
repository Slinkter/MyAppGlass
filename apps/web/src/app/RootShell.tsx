"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Box } from "@chakra-ui/react";

/**
 * Contenedor principal del layout raíz.
 * En `/admin` reduce el padding lateral a `base: 3, md: 6` para aprovechar mejor
 * el ancho útil en pantallas de 360 px; en rutas públicas mantiene el gutter estándar.
 */
export const RootShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  return (
    <Box
      position="relative"
      maxW="1440px"
      mx="auto"
      pl={
        isAdmin
          ? { base: "max(var(--chakra-spacing-3), env(safe-area-inset-left, 0px))", md: "6" }
          : { base: "max(var(--chakra-spacing-6), env(safe-area-inset-left, 0px))", md: "14" }
      }
      pr={
        isAdmin
          ? { base: "max(var(--chakra-spacing-3), env(safe-area-inset-right, 0px))", md: "6" }
          : { base: "max(var(--chakra-spacing-6), env(safe-area-inset-right, 0px))", md: "14" }
      }
      pt="env(safe-area-inset-top, 0px)"
      pb="calc(var(--chakra-spacing-6) + env(safe-area-inset-bottom, 0px))"
      zIndex={1}
    >
      {children}
    </Box>
  );
};
