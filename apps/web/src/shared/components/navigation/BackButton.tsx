/**
 * @file BackButton.tsx
 * @description Botón para volver a la página anterior o a una ruta fija.
 * - Escritorio (md en adelante): botón de texto "Regresar" dentro del flujo de la página.
 * - Móvil: ícono flotante abajo a la izquierda, al mismo nivel y tamaño (56 px) que el botón
 *   flotante del menú (`MenuFab`, abajo a la derecha), para no gastar una fila de alto en la
 *   cabecera. Va en un `Portal` porque `position: fixed` falla dentro de ancestros con `transform`
 *   (p. ej. las animaciones `Reveal`).
 * @module shared/components/navigation
 */
import React from "react";
import RouterLink from "next/link";
import { Box, Portal } from "@chakra-ui/react";
import { Button } from "@/shared/ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  to?: string;
}

/**
 * @component BackButton
 * @description Renders a button that navigates to a specified path or one level back.
 */
const BackButton: React.FC<BackButtonProps> = ({ to }) => {
  const router = useRouter();

  const desktopProps = {
    variant: "ghost" as const,
    size: "sm" as const,
    color: "text.muted",
    fontWeight: "600",
    display: { base: "none", md: "inline-flex" },
    _hover: { color: "text.accent" },
  };

  const floatingProps = {
    variant: "outline" as const,
    size: "sm" as const,
    p: "0",
    boxSize: "14",
    minW: "14",
    borderRadius: "full",
    bg: "surface.card",
    color: "text.heading",
    boxShadow: "md",
    "aria-label": "Regresar",
  };

  const desktop = to ? (
    <Button asChild {...desktopProps}>
      <RouterLink href={to} transitionTypes={["nav-back"]}>
        <ArrowLeft size={16} style={{ flexShrink: 0 }} /> Regresar
      </RouterLink>
    </Button>
  ) : (
    <Button {...desktopProps} onClick={() => router.back()}>
      <ArrowLeft size={16} style={{ flexShrink: 0 }} /> Regresar
    </Button>
  );

  const icon = <ArrowLeft size={24} aria-hidden="true" style={{ flexShrink: 0 }} />;

  const floating = to ? (
    <Button asChild {...floatingProps}>
      <RouterLink href={to} transitionTypes={["nav-back"]}>
        {icon}
      </RouterLink>
    </Button>
  ) : (
    <Button {...floatingProps} onClick={() => router.back()}>
      {icon}
    </Button>
  );

  return (
    <>
      {desktop}
      <Portal>
        <Box
          position="fixed"
          left="4"
          zIndex="sticky"
          display={{ base: "flex", md: "none" }}
          css={{
            bottom: "calc(env(safe-area-inset-bottom, 0px) + var(--chakra-spacing-4))",
            "body[data-scroll-locked] &": { display: "none" },
          }}
        >
          {floating}
        </Box>
      </Portal>
    </>
  );
};

export default BackButton;
