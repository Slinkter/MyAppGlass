"use client";

/**
 * @file BudgetEditorScreen.tsx
 * @description Alta y edición del presupuesto formal (PRES-0001) como prototipo: la hoja A4 es el único
 * formulario. Todo se escribe sobre ella; solo la fecha, el número y los totales son automáticos. Los
 * totales y el número definitivos los fija la Cloud Function `guardarPresupuesto` (o el almacén en
 * memoria del modo demo); lo que se ve mientras se edita es una vista previa.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, HStack, Heading, Spinner, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { logger } from "@/shared/utils/logger";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { subscribeToClients } from "@/entities/client";
import {
  VALIDEZ_DIAS_DEFECTO,
  budgetErrorMessage,
  emptyCondiciones,
  getBudget,
  guardarPresupuestoInputSchema,
  joinNotas,
  saveBudget,
  splitNotas,
  type Condiciones,
} from "@/entities/budget";
import { EditableBudgetSheet } from "@/features/admin/components/budgets/EditableBudgetSheet";
import {
  budgetToLines,
  emptyCliente,
  newEmptyLine,
  previewTotals,
  toSaveInput,
  type ClienteDraft,
  type BudgetLineDraft,
} from "@/features/admin/components/budgets/budgetForm";

interface BudgetEditorScreenProps {
  /** Número del borrador a editar; sin él se crea uno nuevo. */
  numero?: string;
  /** Cliente que rellena la hoja al llegar desde /admin/clientes. */
  initialClienteId?: string;
}

const detailHref = (numero: string) => `/admin/presupuestos/ver?numero=${encodeURIComponent(numero)}`;

export const BudgetEditorScreen: React.FC<BudgetEditorScreenProps> = ({ numero, initialClienteId = "" }) => {
  const router = useRouter();

  const clienteIdRef = useRef("");
  const savingRef = useRef(false);
  const [cliente, setCliente] = useState<ClienteDraft>(() => emptyCliente());
  const [lines, setLines] = useState<BudgetLineDraft[]>(() => (numero ? [] : [newEmptyLine("producto")]));
  /** Regla de negocio: el presupuesto vale 24 horas (1 día); no se escribe en la hoja. */
  const validezDias = String(VALIDEZ_DIAS_DEFECTO);
  const [notas, setNotas] = useState("");
  const [condiciones, setCondiciones] = useState<Condiciones>(() => emptyCondiciones());

  const [loadingBudget, setLoadingBudget] = useState(Boolean(numero));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Llegada desde /admin/clientes ("Armar presupuesto"): rellena la hoja una vez; se puede seguir editando.
  useEffect(() => {
    if (!initialClienteId || numero) return;
    let rellenado = false;
    const unsubscribe = subscribeToClients(
      (data) => {
        const c = data.find((x) => x.userId === initialClienteId);
        if (!c || rellenado) return;
        rellenado = true;
        clienteIdRef.current = c.userId;
        setCliente({ fullName: c.fullName ?? "", dniRuc: c.dniRuc ?? "", contactName: c.contactName ?? "", phone: c.phone ?? "", email: c.email ?? "", address: c.address ?? "", district: c.district ?? "" });
      },
      (error) => logger.warn("No se pudo cargar el cliente", error)
    );
    return () => unsubscribe();
  }, [initialClienteId, numero]);

  // Edición: carga el borrador una sola vez (no en tiempo real, para no pisar lo que se escribe).
  useEffect(() => {
    if (!numero) return;
    let cancelled = false;
    getBudget(numero)
      .then((budget) => {
        if (cancelled) return;
        if (!budget) {
          setLoadError(`No existe el presupuesto ${numero}.`);
        } else if (budget.estado !== "borrador") {
          router.replace(detailHref(numero));
          return;
        } else {
          const separadas = splitNotas(budget.notas);
          clienteIdRef.current = budget.clienteId ?? "";
          setCliente({ ...emptyCliente(), ...budget.cliente });
          setLines(budgetToLines(budget));
          setNotas(separadas.notas);
          setCondiciones(separadas.condiciones);
        }
        setLoadingBudget(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        logger.warn("No se pudo cargar el presupuesto", error);
        setLoadError("No se pudo cargar el presupuesto. Revise su conexión e inténtelo nuevamente.");
        setLoadingBudget(false);
      });
    return () => {
      cancelled = true;
    };
  }, [numero, router]);

  const totals = useMemo(() => previewTotals(lines), [lines]);

  const handleSave = async () => {
    setFormError(null);
    const input = toSaveInput({ numero, clienteId: clienteIdRef.current, cliente, lines, validezDias, notas: joinNotas(notas, condiciones) });
    const parsed = guardarPresupuestoInputSchema.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const lineIndex = issue?.path[0] === "items" && typeof issue.path[1] === "number" ? issue.path[1] + 1 : null;
      const field = issue?.path[2];
      const detail =
        field === "cantidad"
          ? "escriba una cantidad mayor a 0"
          : field === "precioUnitario"
            ? "escriba el precio"
            : field === "descripcion"
              ? "escriba la descripción"
              : issue?.message ?? "revise los datos";
      setFormError(lineIndex ? `Línea ${lineIndex}: ${detail}.` : issue?.message ?? "Revise los datos del presupuesto.");
      return;
    }
    if (totals.total <= 0) {
      setFormError("El total debe ser mayor a 0. Revise los precios.");
      return;
    }

    // Evita doble envío con doble clic mientras el router navega tras guardar con éxito.
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const result = await saveBudget(input);
      router.push(detailHref(result.numero));
    } catch (error: unknown) {
      logger.warn("No se pudo guardar el presupuesto", error);
      setFormError(budgetErrorMessage(error));
      savingRef.current = false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box maxW="64rem" mx="auto" py={{ base: "4", md: "8" }} px={{ base: "0", md: "2" }}>
      <AdminNav />

      <VStack align="start" gap="1" mb="6">
        <Button asChild variant="ghost" size="sm" minH="11" px="0">
          <Link href={numero ? detailHref(numero) : "/admin/presupuestos"}>
            <ArrowLeft size={16} style={{ flexShrink: 0, marginRight: 6 }} />
            {numero ? `Volver a ${numero}` : "Volver a presupuestos"}
          </Link>
        </Button>
        <Heading as="h1" size="2xl" color="text.heading" letterSpacing="-0.02em">
          {numero ? `Editar ${numero}` : "Nuevo presupuesto"}
        </Heading>
        <Text color="text.muted" fontSize="sm">
          Escriba directamente sobre la hoja. La fecha, el número y los totales se completan solos.
        </Text>
      </VStack>

      {loadingBudget ? (
        <HStack justify="center" py="16">
          <Spinner size="lg" color="brand.primary" />
        </HStack>
      ) : loadError ? (
        <Box p="6" borderRadius="card" bg="surface.card" border="1px solid" borderColor="border.default" role="alert">
          <Text color="text.heading" fontWeight="600">
            {loadError}
          </Text>
        </Box>
      ) : (
        <EditableBudgetSheet
          numero={numero}
          cliente={cliente}
          onCliente={setCliente}
          lines={lines}
          onLines={setLines}
          notas={notas}
          onNotas={setNotas}
          condiciones={condiciones}
          onCondiciones={setCondiciones}
          validezDias={validezDias}
          onSave={handleSave}
          saving={saving}
          error={formError}
          saveLabel={numero ? "Guardar cambios" : "Guardar presupuesto"}
        />
      )}
    </Box>
  );
};
