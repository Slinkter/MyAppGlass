"use client";

import { ChakraProvider } from "@chakra-ui/react";
import { system } from "@/shared/providers/theme";
import { ColorModeProvider } from "@/shared/ui/colorMode";
import { Toaster } from "@/shared/ui/toaster";
import { ErrorLogPanel } from "@/shared/components/debug/ErrorLogPanel";
import * as React from "react";

import { AuthProvider } from "@/features/auth/context/AuthContext";
import { OrderDraftProvider } from "@/features/admin/context/OrderDraftContext";

// Providers root (Chakra UI v3 + Aura Design System v2)
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ColorModeProvider defaultTheme="light" enableSystem={false}>
      <ChakraProvider value={system}>
        <AuthProvider>
          <OrderDraftProvider>
            {children}
          </OrderDraftProvider>
        </AuthProvider>
        <Toaster />
        {/* Solo visible con ?debug=1; para copiar errores de la consola rápido. */}
        <ErrorLogPanel />
      </ChakraProvider>
    </ColorModeProvider>
  );
}
