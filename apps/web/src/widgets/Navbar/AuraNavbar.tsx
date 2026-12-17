"use client";

/**
 * @file AuraNavbar.tsx
 * @description Punto de entrada del encabezado de navegación responsivo premium.
 * @module layout/navbar
 * @remarks
 * Orquesta la navegación flotante para escritorio y la barra móvil siempre visible.
 * En escritorio la cápsula flotante gana sombra al desplazarse; en móvil
 * la barra permanece visible en todo momento (decisión de producto).
 */
import React from "react";
import { Box } from "@chakra-ui/react";
import { usePathname } from "next/navigation";
import AuraDesktopNav from "./AuraDesktopNav";
import { MobileNavbarV2 } from "./mobile";

/**
 * @component AuraNavbar
 * @description Orquestador principal de navegación con revelado por desplazamiento.
 */
// Navbar de escritorio retirado a pedido del dueño (2026-12-16). Se conserva: true lo vuelve a mostrar.
const SHOW_DESKTOP_NAV: boolean = false;

const AuraNavbar = React.memo(() => {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Esconder el Navbar público en todas las rutas administrativas del dashboard
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isServicesPage = pathname.startsWith("/servicios");

  return (
    <>
      {/* DESKTOP NAVBAR: cápsula de vidrio flotante; sólida si el usuario reduce la transparencia. */}
      {SHOW_DESKTOP_NAV && !isServicesPage && (
        <Box
          as="header"
          position="sticky"
          top="0"
          zIndex="sticky"
          display={{ base: "none", md: "flex" }}
          justifyContent="center"
          w="full"
          py="2"
          pointerEvents="none"
        >
          <Box
            pointerEvents="auto"
            display="flex"
            alignItems="center"
            h="12"
            px="1"
            borderRadius="full"
            border="1px solid"
            borderColor="border.default"
            bg="bg.surface/70"
            backdropFilter="blur(16px) saturate(1.4)"
            boxShadow={isScrolled ? "navDesktop" : "none"}
            transition="box-shadow 0.3s ease"
            _motionReduce={{ transition: "none" }}
            css={{
              "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more)": {
                background: "{colors.bg.surface}",
                backdropFilter: "none",
              },
            }}
          >
            <AuraDesktopNav isScrolled={isScrolled} variant="studio" />
          </Box>
        </Box>
      )}

      {/* MOBILE NAVBAR (Always visible — no scroll-reveal).
          Se renderiza directamente, sin wrapper: un contenedor de 60 px de alto
          rompería `position: sticky` del propio header, que controla su display. */}
      <MobileNavbarV2 />
    </>
  );
});

AuraNavbar.displayName = "AuraNavbar";

export default AuraNavbar;
