"use client";

import React, { useMemo } from "react";
import { Box, HStack, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { formatSoles } from "@/entities/quote";
import { ESTADO_PRESUPUESTO_LABELS, statsByMonth, statsByStatus, type Presupuesto } from "@/entities/budget";

/** Panel de cifras: lo cotizado por estado y por mes (nunca se llama "ventas"). */
export const BudgetStats: React.FC<{ budgets: Presupuesto[] }> = ({ budgets }) => {
  const byStatus = useMemo(() => statsByStatus(budgets), [budgets]);
  const byMonth = useMemo(() => statsByMonth(budgets), [budgets]);
  const maxMonth = Math.max(1, ...byMonth.map((m) => m.total));
  const cotizado = budgets.reduce((s, b) => s + b.total, 0);

  return (
    <VStack align="stretch" gap="4" aria-label="Cifras de presupuestos">
      <SimpleGrid columns={{ base: 2, md: 5 }} gridTemplateColumns={{ md: "1.6fr repeat(4, 1fr)" }} gap="3">
        <Box bg="bg.hielo" borderRadius="card" p="4" gridColumn={{ base: "span 2", md: "auto" }}>
          <Text fontSize="sm" color="text.muted">Total cotizado</Text>
          <Text fontFamily="heading" fontSize="xl" fontWeight="700" color="text.heading" whiteSpace="nowrap" css={{ fontVariantNumeric: "tabular-nums" }}>{formatSoles(cotizado)}</Text>
          <Text fontSize="sm" color="text.muted">{budgets.length} {budgets.length === 1 ? "presupuesto" : "presupuestos"}</Text>
        </Box>
        {byStatus.map((s) => (
          <Box key={s.estado} borderWidth="1px" borderColor="border.default" borderRadius="card" p="4" bg="bg.surface">
            <Text fontSize="sm" color="text.muted">{ESTADO_PRESUPUESTO_LABELS[s.estado]}</Text>
            <Text fontFamily="heading" fontSize="xl" fontWeight="700" color="text.heading">{s.cantidad}</Text>
            <Text fontSize="sm" color="text.muted" css={{ fontVariantNumeric: "tabular-nums" }}>{formatSoles(s.total)}</Text>
          </Box>
        ))}
      </SimpleGrid>

      {byMonth.length > 0 && (
        <Box borderWidth="1px" borderColor="border.default" borderRadius="card" p="4" bg="bg.surface">
          <Text fontSize="sm" fontWeight="600" color="text.heading" mb="3">Cotizado por mes</Text>
          <VStack align="stretch" gap="2" as="ul" css={{ listStyle: "none", margin: 0, padding: 0 }}>
            {byMonth.map((m) => (
              <HStack as="li" key={m.key} gap="3">
                <Text w="20" fontSize="xs" color="text.muted" flexShrink={0}>{m.label}</Text>
                <Box flex="1" h="3" bg="bg.subtle" borderRadius="full" overflow="hidden">
                  <Box h="full" bg="brand.primary" borderRadius="full" style={{ width: `${(m.total / maxMonth) * 100}%` }} />
                </Box>
                <Text fontSize="xs" color="text.heading" w="28" textAlign="right" flexShrink={0} css={{ fontVariantNumeric: "tabular-nums" }}>{formatSoles(m.total)}</Text>
              </HStack>
            ))}
          </VStack>
        </Box>
      )}
    </VStack>
  );
};
