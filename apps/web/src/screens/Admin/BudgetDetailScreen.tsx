"use client";

/**
 * @file BudgetDetailScreen.tsx
 * @description Detalle del presupuesto formal: datos, cambio de estado, etapa del servicio y PDF archivado.
 * Todas las escrituras pasan por las Cloud Functions; la pantalla solo lee en tiempo real.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Box, HStack, Heading, Spinner, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirmDialog";
import { logger } from "@/shared/utils/logger";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { adminCardProps, adminPageProps } from "@/features/admin/lib/adminLayout";
import {
  BudgetSheet,
  BudgetStatusBadge,
  budgetErrorMessage,
  budgetToSheetData,
  budgetWhatsappText,
  changeBudgetStage,
  changeBudgetStatus,
  formatVigencia,
  generateBudgetPdf,
  getBudgetPdfUrl,
  isBudgetExpired,
  subscribeToBudget,
  type EtapaPresupuesto,
  type Presupuesto,
} from "@/entities/budget";
import {
  BudgetActionsCard,
  type BudgetBusyAction,
  type BudgetNextStatus,
} from "./budgets/BudgetActionsCard";

interface BudgetDetailScreenProps {
  numero: string;
}

const CONFIRM_COPY: Record<
  BudgetNextStatus,
  { title: string; description: string; confirmLabel: string }
> = {
  enviado: {
    title: "Marcar como enviado",
    description:
      "Desde este momento corre la validez y el presupuesto ya no se podrá editar. Hágalo cuando se lo haya entregado al cliente.",
    confirmLabel: "Marcar enviado",
  },
  aprobado: {
    title: "Marcar como aprobado",
    description: "Confirme que el cliente aceptó el presupuesto. Este estado es definitivo.",
    confirmLabel: "Marcar aprobado",
  },
  rechazado: {
    title: "Marcar como rechazado",
    description: "Confirme que el cliente no aceptó el presupuesto. Este estado es definitivo.",
    confirmLabel: "Marcar rechazado",
  },
};

export const BudgetDetailScreen: React.FC<BudgetDetailScreenProps> = ({ numero }) => {
  const [budget, setBudget] = useState<Presupuesto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [pendingStatus, setPendingStatus] = useState<BudgetNextStatus | null>(null);
  const [busy, setBusy] = useState<BudgetBusyAction>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [fallbackPdfUrl, setFallbackPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToBudget(
      numero,
      (data) => {
        setBudget(data);
        setLoadError(data ? null : `No existe el presupuesto ${numero}.`);
        setLoading(false);
      },
      (error) => {
        logger.warn("No se pudo leer el presupuesto", error);
        setLoadError("No se pudo cargar el presupuesto. Revise su conexión e inténtelo nuevamente.");
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, [numero]);

  const handleConfirmStatus = async () => {
    if (!pendingStatus) return;
    setBusy("status");
    setMessage(null);
    try {
      await changeBudgetStatus({ numero, estado: pendingStatus });
      setMessage({ type: "success", text: "Estado actualizado." });
    } catch (error: unknown) {
      logger.warn("No se pudo cambiar el estado del presupuesto", error);
      setMessage({ type: "error", text: budgetErrorMessage(error) });
    } finally {
      setBusy(null);
      setPendingStatus(null);
    }
  };

  const handleChangeStage = async (etapa: EtapaPresupuesto) => {
    setBusy("stage");
    setMessage(null);
    try {
      await changeBudgetStage({ numero, etapa });
      setMessage({ type: "success", text: "Etapa actualizada." });
    } catch (error: unknown) {
      logger.warn("No se pudo cambiar la etapa del presupuesto", error);
      setMessage({ type: "error", text: budgetErrorMessage(error) });
    } finally {
      setBusy(null);
    }
  };

  const handleGeneratePdf = async () => {
    setBusy("pdf");
    setMessage(null);
    setFallbackPdfUrl(null);
    try {
      await generateBudgetPdf(numero);
      setMessage({ type: "success", text: "PDF generado y archivado. Ya puede abrirlo." });
    } catch (error: unknown) {
      logger.warn("No se pudo generar el PDF", error);
      setMessage({ type: "error", text: budgetErrorMessage(error) });
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!budget?.pdf?.path) return;
    setBusy("download");
    setMessage(null);
    setFallbackPdfUrl(null);
    // Abrir la pestaña de forma síncrona antes del await evita bloqueos de popup en Safari iOS y Chrome móvil.
    const popup = window.open("", "_blank");
    if (popup) {
      popup.opener = null;
    }
    try {
      const url = await getBudgetPdfUrl(budget.pdf.path);
      if (popup && !popup.closed) {
        popup.location.replace(url);
      } else {
        setFallbackPdfUrl(url);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.click();
      }
    } catch (error: unknown) {
      if (popup && !popup.closed) {
        popup.close();
      }
      logger.warn("No se pudo obtener el enlace del PDF", error);
      setMessage({
        type: "error",
        text: "No se pudo abrir el PDF. Genérelo otra vez e inténtelo nuevamente.",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleCopyWhatsapp = async () => {
    if (!budget) return;
    try {
      await navigator.clipboard.writeText(budgetWhatsappText(budgetToSheetData(budget)));
      setMessage({ type: "success", text: "Texto copiado. Péguelo en WhatsApp junto al PDF." });
    } catch {
      setMessage({ type: "error", text: "No se pudo copiar el texto. Cópielo a mano desde la hoja." });
    }
  };

  const expired = budget ? isBudgetExpired(budget) : false;

  return (
    <Box {...adminPageProps}>
      <AdminNav />

      <Button asChild variant="ghost" size="sm" minH="11" px="0" mb="2">
        <Link href="/admin/presupuestos">
          <ArrowLeft size={16} style={{ flexShrink: 0, marginRight: 6 }} />
          Volver a presupuestos
        </Link>
      </Button>

      {loading ? (
        <HStack justify="center" py="16">
          <Spinner size="lg" color="brand.primary" />
        </HStack>
      ) : !budget ? (
        <Box {...adminCardProps} role="alert">
          <Text color="text.heading" fontWeight="600">
            {loadError}
          </Text>
        </Box>
      ) : (
        <>
          <HStack justify="space-between" align="start" flexWrap="wrap" gap="4" mb="6">
            <VStack align="start" gap="2">
              <Heading as="h1" size="2xl" color="text.heading" letterSpacing="-0.02em" whiteSpace="nowrap">
                {budget.numero}
              </Heading>
              <HStack gap="3" wrap="wrap">
                <BudgetStatusBadge estado={budget.estado} expired={expired} />
                <Text fontSize="sm" color="text.muted">
                  Validez: {formatVigencia(budget.validezDias)}
                </Text>
              </HStack>
            </VStack>
            {budget.estado === "borrador" && (
              <Button asChild variant="outline" minH="11" flexShrink={0}>
                <Link href={`/admin/presupuestos/editor?numero=${encodeURIComponent(budget.numero)}`}>
                  <Pencil size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                  Editar borrador
                </Link>
              </Button>
            )}
          </HStack>

          {/* ≥1024 px: hojas a la izquierda (794 px) y una sola card sticky de 340 px a la derecha; debajo, la card va arriba */}
          <Box
            display="grid"
            gridTemplateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 49.625rem) 21.25rem" }}
            columnGap="8"
            rowGap="6"
            alignItems="start"
            justifyContent="start"
          >
            <BudgetActionsCard
              budget={budget}
              busy={busy}
              message={message}
              fallbackPdfUrl={fallbackPdfUrl}
              onRequestStatus={setPendingStatus}
              onChangeStage={(etapa) => {
                void handleChangeStage(etapa);
              }}
              onCopyWhatsapp={() => {
                void handleCopyWhatsapp();
              }}
              onGeneratePdf={() => {
                void handleGeneratePdf();
              }}
              onDownloadPdf={() => {
                void handleDownloadPdf();
              }}
            />

            <Box gridColumn={{ lg: "1" }} gridRow={{ lg: "1" }} minW="0">
              <BudgetSheet data={budgetToSheetData(budget)} />
            </Box>
          </Box>
        </>
      )}

      {pendingStatus && (
        <ConfirmDialog
          isOpen
          onClose={() => setPendingStatus(null)}
          onConfirm={handleConfirmStatus}
          loading={busy === "status"}
          isDestructive={pendingStatus === "rechazado"}
          {...CONFIRM_COPY[pendingStatus]}
        />
      )}
    </Box>
  );
};
