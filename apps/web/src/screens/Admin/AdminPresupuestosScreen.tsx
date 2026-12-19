"use client";

/**
 * @file AdminPresupuestosScreen.tsx
 * @description /admin/presupuestos: los presupuestos formales que arma el admin (PRES-0001, colección
 * `presupuestos`). La vista "Solicitudes de la web" (cotizador público, GYA-AAAA-XXXX) está oculta
 * mientras el cotizador no sea público; se reactiva poniendo `SHOW_WEB_REQUESTS` en true.
 */

import React, { useState } from "react";
import Link from "next/link";
import { Box, VStack, HStack, Heading, Icon, Text } from "@chakra-ui/react";
import { Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { adminPageProps } from "@/features/admin/lib/adminLayout";
import { BudgetsPanel } from "./budgets/BudgetsPanel";
import { WebRequestsPanel } from "./budgets/WebRequestsPanel";

const SHOW_WEB_REQUESTS = false;

type View = "formales" | "solicitudes";

const ALL_VIEWS: { id: View; label: string; hint: string }[] = [
  { id: "formales", label: "Presupuestos", hint: "Presupuestos que usted arma para un cliente, con número PRES." },
  { id: "solicitudes", label: "Solicitudes de la web", hint: "Cotizaciones que los clientes generan en el cotizador de la web." },
];
const VIEWS = SHOW_WEB_REQUESTS ? ALL_VIEWS : ALL_VIEWS.filter((v) => v.id === "formales");

export const AdminPresupuestosScreen: React.FC = () => {
  const [view, setView] = useState<View>("formales");
  const current = VIEWS.find((v) => v.id === view) ?? VIEWS[0];

  return (
    <Box bg="bg.page" minH="100dvh">
      <AdminNav />
      <Box {...adminPageProps}>
        <VStack align="stretch" gap="6">
          <HStack justify="space-between" align="start" flexWrap="wrap" gap="4">
            <VStack align="start" gap="1">
              <Heading as="h1" size="2xl" color="text.heading">
                Presupuestos
              </Heading>
              <Text color="text.muted" fontSize="sm">
                {current.hint}
              </Text>
            </VStack>
            <Button asChild variant="primary" minH="11">
              <Link href="/admin/presupuestos/editor">
                <Icon as={Plus} boxSize="4" mr="1.5" flexShrink={0} />
                Nuevo presupuesto
              </Link>
            </Button>
          </HStack>

          {VIEWS.length > 1 && (
            <HStack gap="2" wrap="wrap" role="tablist" aria-label="Tipo de presupuesto">
              {VIEWS.map((v) => (
                <Button
                  key={v.id}
                  role="tab"
                  aria-selected={view === v.id}
                  variant={view === v.id ? "primary" : "outline"}
                  size="sm"
                  minH="11"
                  borderRadius="full"
                  onClick={() => setView(v.id)}
                >
                  {v.label}
                </Button>
              ))}
            </HStack>
          )}

          <Box role="tabpanel" aria-label={current.label}>
            {view === "formales" ? <BudgetsPanel /> : <WebRequestsPanel />}
          </Box>
        </VStack>
      </Box>
    </Box>
  );
};
