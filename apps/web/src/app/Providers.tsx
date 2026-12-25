"use client";

import dynamic from "next/dynamic";
import { ChakraProvider } from "@chakra-ui/react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { system } from "@/shared/providers/theme";
import { ColorModeProvider } from "@/shared/ui/colorMode";
import { Toaster } from "@/shared/ui/toaster";
import * as React from "react";

const ErrorLogPanel = dynamic(
  () => import("@/shared/components/debug/ErrorLogPanel").then((m) => m.ErrorLogPanel),
  { ssr: false },
);

// Providers root (Chakra UI v3 + Aura Design System v2 + Motion LazyMotion)
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ColorModeProvider defaultTheme="light" enableSystem={false}>
      <ChakraProvider value={system}>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            {children}
            <Toaster />
            {/* Solo visible con ?debug=1; para copiar errores de la consola rápido. */}
            <ErrorLogPanel />
          </LazyMotion>
        </MotionConfig>
      </ChakraProvider>
    </ColorModeProvider>
  );
}
