"use client";

/**
 * @file BudgetsPanel.tsx
 * @description Listado de presupuestos formales (PRES-0001) con búsqueda y filtro por estado.
 */

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Box, HStack, Icon, Input, InputGroup, SimpleGrid, Spinner, Text, VStack } from "@chakra-ui/react";
import { FileText, Plus, Search } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { BudgetStats } from "./BudgetStats";
import { logger } from "@/shared/utils/logger";
import {
  BudgetStatusBadge,
  ESTADO_PRESUPUESTO_LABELS,
  formatBudgetDate,
  isBudgetExpired,
  sheetSoles,
  subscribeToBudgets,
  type EstadoPresupuesto,
  type Presupuesto,
} from "@/entities/budget";

type StatusFilter = "todos" | EstadoPresupuesto;

const FILTERS: StatusFilter[] = ["todos", "borrador", "enviado", "aprobado", "rechazado"];
const filterLabel = (f: StatusFilter) => (f === "todos" ? "Todos" : ESTADO_PRESUPUESTO_LABELS[f]);

export const BudgetsPanel: React.FC = () => {
  const [budgets, setBudgets] = useState<Presupuesto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("todos");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToBudgets(
      (data) => {
        setBudgets(data);
        setError(null);
        setLoading(false);
      },
      (err) => {
        logger.warn("No se pudo leer el listado de presupuestos", err);
        setError("No se pudo cargar el listado. Revise su conexión o vuelva a iniciar sesión.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [attempt]);

  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = { todos: budgets.length, borrador: 0, enviado: 0, aprobado: 0, rechazado: 0 };
    budgets.forEach((b) => {
      c[b.estado] += 1;
    });
    return c;
  }, [budgets]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return budgets.filter((b) => {
      if (status !== "todos" && b.estado !== status) return false;
      if (!term) return true;
      return (
        b.numero.toLowerCase().includes(term) ||
        b.cliente.fullName.toLowerCase().includes(term) ||
        b.cliente.dniRuc.includes(term)
      );
    });
  }, [budgets, search, status]);

  const clearFilters = () => {
    setSearch("");
    setStatus("todos");
  };

  return (
    <VStack align="stretch" gap="5">
      {/* Primero lo que se usa más: buscar y filtrar. Las cifras van debajo y siguen lo filtrado. */}
      <VStack align="stretch" gap="3">
        <InputGroup startElement={<Icon as={Search} boxSize="4" color="text.muted" />} w="full" maxW={{ md: "28rem" }}>
          <Input
            variant="field"
            ps="10"
            type="search"
            inputMode="search"
            aria-label="Buscar presupuesto"
            placeholder="Número, cliente, DNI o RUC"
            minH="12"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>

        <Box overflowX="auto" mx="-1" px="1" pb="1">
          <HStack gap="1.5" wrap="nowrap" role="group" aria-label="Filtrar por estado">
            {FILTERS.map((f) => (
              <Button
                key={f}
                size="sm"
                minH="11"
                flexShrink={0}
                justifyContent="center"
                px="3"
                variant="pill"
                aria-pressed={status === f}
                onClick={() => setStatus(f)}
              >
                {filterLabel(f)} ({counts[f]})
              </Button>
            ))}
          </HStack>
        </Box>
        <Text fontSize="sm" color="text.muted" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "presupuesto" : "presupuestos"}
          {filtered.length !== budgets.length ? ` de ${budgets.length}` : ""} · del más reciente al más antiguo
        </Text>
      </VStack>

      {!loading && !error && budgets.length > 0 && <BudgetStats budgets={filtered} />}

      {loading ? (
        <HStack justify="center" py="16">
          <Spinner size="lg" color="brand.primary" />
        </HStack>
      ) : error ? (
        <VStack role="alert" align="start" gap="3" bg="bg.surface" p="6" borderRadius="card" border="1px solid" borderColor="border.default">
          <Text color="text.heading">{error}</Text>
          <HStack gap="2" wrap="wrap">
            <Button variant="primary" minH="11" onClick={() => setAttempt((n) => n + 1)}>
              Reintentar
            </Button>
            <Button asChild variant="outline" minH="11">
              <Link href="/admin">Ir al panel</Link>
            </Button>
          </HStack>
        </VStack>
      ) : filtered.length === 0 ? (
        <VStack gap="2" bg="bg.surface" p="8" borderRadius="card" border="1px solid" borderColor="border.default" textAlign="center">
          <Icon as={FileText} boxSize="10" color="text.muted" />
          <Text fontWeight="medium" color="text.heading">
            {budgets.length === 0 ? "Aún no hay presupuestos" : "Ningún presupuesto coincide"}
          </Text>
          <Text fontSize="sm" color="text.muted">
            {budgets.length === 0 ? "Cree el primero para empezar." : "Pruebe con otro número, cliente o estado."}
          </Text>
          {budgets.length === 0 ? (
            <Button asChild variant="primary" minH="11" mt="2">
              <Link href="/admin/presupuestos/editor">
                <Icon as={Plus} boxSize="4" mr="1.5" />
                Nuevo presupuesto
              </Link>
            </Button>
          ) : (
            <Button variant="outline" minH="11" mt="2" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          )}
        </VStack>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4">
          {filtered.map((b) => {
            const clientLabel = b.cliente.fullName.trim() || "Cliente sin especificar";
            return (
              <Box
                key={b.numero}
                asChild
                bg="bg.surface"
                p="5"
                borderRadius="card"
                border="1px solid"
                borderColor="border.default"
                transition="background-color 0.2s ease, border-color 0.2s ease"
                _hover={{ bg: "state.hover", borderColor: "border.strong" }}
                _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
              >
                <Link
                  href={`/admin/presupuestos/ver?numero=${encodeURIComponent(b.numero)}`}
                  aria-label={`Abrir ${b.numero}, ${clientLabel}`}
                >
                  <VStack align="stretch" gap="3">
                    <HStack justify="space-between" align="center" gap="2" wrap="wrap">
                      <Text fontSize="sm" fontWeight="600" color="text.muted" css={{ fontVariantNumeric: "tabular-nums" }}>
                        {b.numero}
                      </Text>
                      <BudgetStatusBadge estado={b.estado} expired={isBudgetExpired(b)} />
                    </HStack>

                    <VStack align="start" gap="0.5">
                      <Text fontWeight="bold" fontSize="lg" color="text.heading" lineClamp={2}>
                        {clientLabel}
                      </Text>
                      <Text fontSize="sm" color="text.muted">
                        {b.items.length} {b.items.length === 1 ? "ítem" : "ítems"} · {formatBudgetDate(b.createdAt)}
                      </Text>
                    </VStack>

                    <HStack justify="space-between" align="baseline" pt="3" borderTop="1px solid" borderColor="border.default">
                      <Text fontSize="sm" color="text.muted">
                        Total con IGV
                      </Text>
                      <Text fontSize="lg" fontWeight="bold" color="text.heading" css={{ fontVariantNumeric: "tabular-nums" }}>
                        {sheetSoles(b.total)}
                      </Text>
                    </HStack>
                  </VStack>
                </Link>
              </Box>
            );
          })}
        </SimpleGrid>
      )}
    </VStack>
  );
};
