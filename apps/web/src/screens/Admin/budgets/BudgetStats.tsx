"use client";

import React, { useMemo } from "react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { sheetSoles, statsByMonth, type Presupuesto } from "@/entities/budget";
import { adminCardProps } from "@/features/admin/lib/adminLayout";

/**
 * Cifras de lo que se ve en la lista: total cotizado y barras por mes. No repite los conteos por estado
 * (ya están en los filtros) y nunca se llama "ventas".
 */
export const BudgetStats: React.FC<{ budgets: Presupuesto[] }> = ({ budgets }) => {
  const byMonth = useMemo(() => statsByMonth(budgets), [budgets]);
  const maxMonth = Math.max(1, ...byMonth.map((m) => m.total));
  const cotizado = budgets.reduce((s, b) => s + b.total, 0);

  return (
    <Box {...adminCardProps} aria-label="Cifras de presupuestos">
      <HStack justify="space-between" align="baseline" gap="3" flexWrap="wrap">
        <Text fontSize="sm" color="text.muted">Total cotizado</Text>
        <Text fontFamily="heading" fontSize="xl" fontWeight="700" color="text.heading" whiteSpace="nowrap" css={{ fontVariantNumeric: "tabular-nums" }}>
          {sheetSoles(cotizado)}
        </Text>
      </HStack>

      {byMonth.length > 0 && (
        <VStack align="stretch" gap="2" mt="4" pt="4" borderTop="1px solid" borderColor="border.default" as="ul" css={{ listStyle: "none", margin: 0 }}>
          {byMonth.map((m) => (
            <HStack as="li" key={m.key} gap="3">
              <Text w="20" fontSize="xs" color="text.muted" flexShrink={0}>{m.label}</Text>
              <Box flex="1" h="3" bg="sheet.tint" borderRadius="full" overflow="hidden">
                <Box h="full" bg="brand.primary" borderRadius="full" style={{ width: `${(m.total / maxMonth) * 100}%` }} />
              </Box>
              <Text fontSize="xs" color="text.heading" w="28" textAlign="right" flexShrink={0} css={{ fontVariantNumeric: "tabular-nums" }}>{sheetSoles(m.total)}</Text>
            </HStack>
          ))}
        </VStack>
      )}
    </Box>
  );
};
