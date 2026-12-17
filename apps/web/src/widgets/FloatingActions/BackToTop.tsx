"use client";

import React, { useEffect, useState } from "react";
import { Box } from "@chakra-ui/react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/shared/ui/button";

/** Botón flotante «Volver arriba», solo escritorio: aparece al bajar una pantalla (no hay navbar). */
export const BackToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <Box
      position="fixed"
      right="4"
      zIndex="sticky"
      display={{ base: "none", md: "flex" }}
      css={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + var(--chakra-spacing-24))", "body[data-scroll-locked] &": { display: "none" } }}
    >
      <Button
        variant="outline"
        bg="surface.card"
        w="16"
        h="16"
        p="0"
        boxShadow="md"
        aria-label="Volver arriba"
        onClick={() => {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }}
      >
        <ArrowUp size={24} />
      </Button>
    </Box>
  );
};
