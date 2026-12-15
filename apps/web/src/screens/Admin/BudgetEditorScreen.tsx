"use client";

/**
 * @file BudgetEditorScreen.tsx
 * @description Alta y edición del presupuesto formal (PRES-0001). Se elige el cliente, se agregan
 * productos y servicios y se guarda como borrador. Los totales y el número los fija la Cloud
 * Function `guardarPresupuesto`; lo que se ve aquí mientras se edita es una vista previa.
 */

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, HStack, Heading, Spinner, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, Save, SquarePlus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { NativeSelectField, NativeSelectRoot } from "@/shared/ui/native-select";
import { logger } from "@/shared/utils/logger";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { subscribeToClients, type ClientProfile } from "@/entities/client";
import { useRealtimeProducts } from "@/entities/product";
import {
  MAX_ITEMS_PRESUPUESTO,
  VALIDEZ_DIAS_DEFECTO,
  budgetErrorMessage,
  getBudget,
  guardarPresupuestoInputSchema,
  saveBudget,
} from "@/entities/budget";
import { BudgetClientPicker } from "@/features/admin/components/budgets/BudgetClientPicker";
import { WindowConfiguratorDialog } from "@/features/presupuesto/components/WindowConfiguratorDialog";
import type { WindowLineData } from "@/features/presupuesto/components/windowLine";
import { OrderTextCard } from "@/features/admin/components/budgets/OrderTextCard";
import type { ParsedOrder } from "@/features/admin/components/budgets/parseOrder";
import { EditableBudgetSheet } from "@/features/admin/components/budgets/EditableBudgetSheet";
import {
  budgetToLines,
  emptyCliente,
  newEmptyLine,
  newLineFromProduct,
  type ClienteDraft,
  previewTotals,
  toSaveInput,
  type BudgetLineDraft,
} from "@/features/admin/components/budgets/budgetForm";

interface BudgetEditorScreenProps {
  /** Número del borrador a editar; sin él se crea uno nuevo. */
  numero?: string;
  /** Cliente preseleccionado al llegar desde /admin/clientes. */
  initialClienteId?: string;
}

const detailHref = (numero: string) => `/admin/presupuestos/ver?numero=${encodeURIComponent(numero)}`;

export const BudgetEditorScreen: React.FC<BudgetEditorScreenProps> = ({ numero, initialClienteId = "" }) => {
  const router = useRouter();
  const { products, loading: loadingProducts } = useRealtimeProducts();

  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  const [clienteId, setClienteId] = useState(initialClienteId);
  const [cliente, setCliente] = useState<ClienteDraft>(emptyCliente());
  const [lines, setLines] = useState<BudgetLineDraft[]>([]);
  const [validezDias, setValidezDias] = useState(String(VALIDEZ_DIAS_DEFECTO));
  const [notas, setNotas] = useState("");
  const [windowOpen, setWindowOpen] = useState(false);

  const [loadingBudget, setLoadingBudget] = useState(Boolean(numero));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToClients(
      (data) => {
        setClients(data);
        setLoadingClients(false);
      },
      (error) => {
        logger.warn("No se pudo cargar el directorio de clientes", error);
        setLoadingClients(false);
      }
    );
    return () => unsubscribe();
  }, []);

  /** Rellena la hoja con los datos de un cliente registrado (se pueden seguir editando). */
  const fillFromDirectory = (id: string) => {
    setClienteId(id);
    const c = clients.find((x) => x.userId === id);
    if (c) setCliente({ fullName: c.fullName ?? "", dniRuc: c.dniRuc ?? "", contactName: c.contactName ?? "", phone: c.phone ?? "", email: c.email ?? "", address: c.address ?? "", district: c.district ?? "" });
  };

  useEffect(() => {
    if (initialClienteId && !numero && clients.length) fillFromDirectory(initialClienteId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clients, initialClienteId, numero]);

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
          setClienteId(budget.clienteId ?? "");
          setCliente({ ...emptyCliente(), ...budget.cliente });
          setLines(budgetToLines(budget));
          setValidezDias(String(budget.validezDias));
          setNotas(budget.notas ?? "");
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

  const addWindowLine = ({ descripcion, precioUnitario, vano }: WindowLineData) => {
    setLines((prev) => [
      ...prev,
      {
        ...newEmptyLine("producto"),
        descripcion,
        precioUnitario: String(precioUnitario),
        vano: { ...vano, anchoM: String(vano.anchoM), altoM: String(vano.altoM) },
      },
    ]);
  };

  const totals = useMemo(() => previewTotals(lines), [lines]);

  /** Aplica el pedido leído del texto libre: cliente, líneas con dibujo y plazo (en las notas). */
  const applyOrder = (order: ParsedOrder): string[] => {
    const avisos: string[] = [];
    if (order.cliente) {
      const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
      const wanted = norm(order.cliente);
      const found = clients.filter((c) => norm(c.fullName).includes(wanted) || wanted.includes(norm(c.fullName)));
      if (found.length >= 1) {
        fillFromDirectory(found[0].userId);
        if (found.length > 1) avisos.push(`Hay ${found.length} clientes parecidos a «${order.cliente}»; se eligió el primero. Revíselo.`);
      } else {
        setCliente((prev) => ({ ...prev, fullName: order.cliente ?? prev.fullName }));
      }
    }
    const nuevas: BudgetLineDraft[] = order.items.map((it) => ({
      ...newEmptyLine(it.tipo),
      descripcion: it.descripcion,
      cantidad: String(it.cantidad),
      precioUnitario: it.precio === null ? "" : String(it.precio),
      ...(it.vano ? { vano: { ...it.vano, anchoM: String(it.vano.anchoM), altoM: String(it.vano.altoM) } } : {}),
    }));
    setLines((prev) => [...prev, ...nuevas].slice(0, MAX_ITEMS_PRESUPUESTO));
    if (order.plazo) {
      setNotas((prev) => (prev.trim() ? `${prev.trim()}\nPlazo de instalación: ${order.plazo}.` : `Plazo de instalación: ${order.plazo}.`));
    }
    return avisos;
  };

  const handleSave = async () => {
    setFormError(null);
    const input = toSaveInput({ numero, clienteId, cliente, lines, validezDias, notas });
    const parsed = guardarPresupuestoInputSchema.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const lineIndex = issue?.path[0] === "items" && typeof issue.path[1] === "number" ? issue.path[1] + 1 : null;
      const field = issue?.path[2];
      const detail =
        field === "cantidad"
          ? "escriba una cantidad mayor a 0"
          : field === "precioUnitario"
            ? "escriba el precio unitario"
            : issue?.message ?? "revise los datos";
      setFormError(lineIndex ? `Ítem ${lineIndex}: ${detail}.` : issue?.message ?? "Revise los datos del presupuesto.");
      return;
    }
    if (totals.total <= 0) {
      setFormError("El total debe ser mayor a 0. Revise los precios.");
      return;
    }

    setSaving(true);
    try {
      const saved = await saveBudget(input);
      router.push(detailHref(saved.numero));
    } catch (error: unknown) {
      logger.warn("No se pudo guardar el presupuesto", error);
      setFormError(budgetErrorMessage(error));
      setSaving(false);
    }
  };

  return (
    <Box maxW="84rem" mx="auto" py={{ base: "5", md: "8" }} px={{ base: "4", md: "6" }}>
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
          {numero
            ? "Mientras esté en borrador puede cambiar el cliente, los ítems y la validez."
            : "Se guarda como borrador y recibe su número al guardar. Luego podrá enviarlo y generar el PDF."}
        </Text>
      </VStack>

      {loadingBudget ? (
        <HStack justify="center" py="16">
          <Spinner size="lg" color="brand.primary" />
        </HStack>
      ) : loadError ? (
        <Box p="6" borderRadius="2xl" bg="surface.card" border="1px solid" borderColor="border.default" role="alert">
          <Text color="text.heading" fontWeight="600">
            {loadError}
          </Text>
        </Box>
      ) : (
        <VStack align="stretch" gap={{ base: "4", md: "6" }}>
          <HStack gap="3" wrap="wrap" data-noprint>
            <Button variant="outline" minH="11" disabled={lines.length >= MAX_ITEMS_PRESUPUESTO} onClick={() => setWindowOpen(true)}>
              <SquarePlus size={18} style={{ flexShrink: 0, marginRight: 8 }} />
              Agregar ventana Nova con medidas
            </Button>
            <NativeSelectRoot maxW="22rem" size="md" disabled={loadingProducts}>
              <NativeSelectField
                aria-label="Agregar producto o servicio del catálogo"
                value=""
                onChange={(e) => {
                  const p = products.find((x) => x.id === e.target.value);
                  if (p) setLines((prev) => [...prev, newLineFromProduct(p)]);
                }}
              >
                <option value="">{loadingProducts ? "Cargando catálogo…" : "Agregar del catálogo…"}</option>
                {products.filter((p) => p.isActive !== false && Boolean(p.id)).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </NativeSelectField>
            </NativeSelectRoot>
          </HStack>

          <Box data-noprint>
            <OrderTextCard onApply={applyOrder} />
          </Box>
          <Box as="details" data-noprint>
            <Box as="summary" cursor="pointer" minH="11" display="flex" alignItems="center" fontWeight="600" color="text.heading">
              Rellenar el cliente desde uno registrado
            </Box>
            <BudgetClientPicker clients={clients} loading={loadingClients} selectedId={clienteId} onSelect={fillFromDirectory} />
          </Box>
          <WindowConfiguratorDialog open={windowOpen} onClose={() => setWindowOpen(false)} onAdd={addWindowLine} />

          <EditableBudgetSheet
            numero={numero}
            cliente={cliente}
            onCliente={setCliente}
            lines={lines}
            onLines={setLines}
            notas={notas}
            onNotas={setNotas}
            validezDias={validezDias}
            onValidezDias={setValidezDias}
          />

          {formError && (
            <Box role="alert" p="3" borderRadius="xl" bg="status.dangerSoft" color="status.dangerText" border="1px solid" borderColor="status.dangerBorder" fontSize="sm">
              {formError}
            </Box>
          )}
          <Button variant="primary" size="lg" w={{ base: "full", md: "auto" }} alignSelf="flex-end" minH="12" loading={saving} onClick={handleSave} data-noprint>
            <Save size={18} style={{ flexShrink: 0, marginRight: 8 }} />
            {numero ? "Guardar cambios" : "Guardar borrador"}
          </Button>
          <Text fontSize="xs" color="text.muted" data-noprint>
            Al guardar, la hoja del cliente sale sin medidas y los dibujos van en una hoja aparte. Las medidas solo se ven aquí.
          </Text>
        </VStack>
      )}
    </Box>
  );
};
