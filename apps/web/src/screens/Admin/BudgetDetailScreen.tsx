"use client";

/**
 * @file BudgetDetailScreen.tsx
 * @description Detalle del presupuesto formal: datos, cambio de estado y PDF archivado.
 * Todas las escrituras pasan por las Cloud Functions; la pantalla solo lee en tiempo real.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Box, HStack, Heading, Spinner, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, Check, Copy, Download, FileText, Pencil, Printer, Send, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { NativeSelectField, NativeSelectRoot } from "@/shared/ui/native-select";
import { logger } from "@/shared/utils/logger";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { IS_DEMO } from "@/shared/config/demo";
import {
  BudgetStatusBadge,
  BudgetTotals,
  BudgetTimeline,
  BudgetSheet,
  ETAPAS_PRESUPUESTO,
  ETAPA_PRESUPUESTO_DEFECTO,
  ETAPA_PRESUPUESTO_LABELS,
  changeBudgetStage,
  puedeCambiarEtapa,
  type EtapaPresupuesto,
  budgetToSheetData,
  budgetWhatsappText,
  budgetErrorMessage,
  changeBudgetStatus,
  formatBudgetDate,
  formatVigencia,
  generateBudgetPdf,
  getBudgetPdfUrl,
  isBudgetExpired,
  subscribeToBudget,
  toDate,
  type Presupuesto,
} from "@/entities/budget";

interface BudgetDetailScreenProps {
  numero: string;
}

type NextStatus = "enviado" | "aprobado" | "rechazado";

const CONFIRM_COPY: Record<NextStatus, { title: string; description: string; confirmLabel: string }> = {
  enviado: {
    title: "Marcar como enviado",
    description: "Desde este momento corre la validez y el presupuesto ya no se podrá editar. Hágalo cuando se lo haya entregado al cliente.",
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

const cardProps = {
  p: { base: "4", md: "6" },
  borderRadius: "2xl",
  bg: "surface.card",
  border: "1px solid",
  borderColor: "border.default",
} as const;

export const BudgetDetailScreen: React.FC<BudgetDetailScreenProps> = ({ numero }) => {
  const [budget, setBudget] = useState<Presupuesto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [pendingStatus, setPendingStatus] = useState<NextStatus | null>(null);
  const [busy, setBusy] = useState<"status" | "stage" | "pdf" | "download" | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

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
      }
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
    try {
      await generateBudgetPdf(numero);
      setMessage({ type: "success", text: "PDF generado y archivado. Ya puede descargarlo." });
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
    try {
      const url = await getBudgetPdfUrl(budget.pdf.path);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error: unknown) {
      logger.warn("No se pudo obtener el enlace del PDF", error);
      setMessage({ type: "error", text: "No se pudo abrir el PDF. Genérelo otra vez e inténtelo nuevamente." });
    } finally {
      setBusy(null);
    }
  };

  const expired = budget ? isBudgetExpired(budget) : false;
  // El PDF quedó atrás si el presupuesto cambió después de generarlo (se editó o cambió de estado).
  const handleCopyWhatsapp = async () => {
    if (!budget) return;
    try {
      await navigator.clipboard.writeText(budgetWhatsappText(budgetToSheetData(budget)));
      setMessage({ type: "success", text: "Texto copiado. Péguelo en WhatsApp junto al PDF." });
    } catch {
      setMessage({ type: "error", text: "No se pudo copiar el texto. Cópielo a mano desde la hoja." });
    }
  };

  const pdfDate = toDate(budget?.pdf?.generadoEl);
  const updatedDate = toDate(budget?.updatedAt);
  const pdfOutdated = Boolean(pdfDate && updatedDate && updatedDate.getTime() > pdfDate.getTime());

  return (
    <Box maxW="84rem" mx="auto" py={{ base: "5", md: "8" }} px={{ base: "4", md: "6" }}>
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
        <Box {...cardProps} role="alert">
          <Text color="text.heading" fontWeight="600">
            {loadError}
          </Text>
        </Box>
      ) : (
        <>
          {/* ≥1024 px: hojas a la izquierda (794 px) y una sola card sticky de 340 px a la derecha; debajo, la card va arriba */}
          <Box
            display="grid"
            gridTemplateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 49.625rem) 21.25rem" }}
            columnGap="8"
            rowGap="6"
            alignItems="start"
            justifyContent="start"
          >
            <Box {...cardProps} gridColumn={{ lg: "2" }} gridRow={{ lg: "1" }} position={{ lg: "sticky" }} top={{ lg: "6" }}>
              <VStack align="stretch" gap="4">
                {/* 1. Número, estado y editar */}
                <HStack justify="space-between" align="start" gap="3" wrap="wrap">
                  <VStack align="start" gap="2">
                    <Heading as="h1" size="lg" color="text.heading" letterSpacing="-0.02em" whiteSpace="nowrap">
                      {budget.numero}
                    </Heading>
                    <BudgetStatusBadge estado={budget.estado} expired={expired} />
                  </VStack>
                  {budget.estado === "borrador" && (
                    <Button asChild variant="outline" size="sm" minH="11" flexShrink={0}>
                      <Link href={`/admin/presupuestos/editor?numero=${encodeURIComponent(budget.numero)}`}>
                        <Pencil size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                        Editar borrador
                      </Link>
                    </Button>
                  )}
                </HStack>

                {/* 2. Subtotal, IGV y total */}
                <BudgetTotals subtotal={budget.subtotal} igv={budget.igv} total={budget.total} igvRate={budget.igvRate} />

                {/* 3. Fechas */}
                <VStack align="stretch" gap="1" fontSize="sm" color="text.muted">
                  <HStack justify="space-between">
                    <Text>Creado</Text>
                    <Text color="text.heading">{formatBudgetDate(budget.createdAt)}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text>Validez</Text>
                    <Text color="text.heading">{formatVigencia(budget.validezDias)}</Text>
                  </HStack>
                  {budget.enviadoEl && (
                    <HStack justify="space-between">
                      <Text>Enviado</Text>
                      <Text color="text.heading">{formatBudgetDate(budget.enviadoEl)}</Text>
                    </HStack>
                  )}
                  {budget.venceEl && (
                    <HStack justify="space-between">
                      <Text>Vence</Text>
                      <Text color="text.heading">{formatBudgetDate(budget.venceEl)}</Text>
                    </HStack>
                  )}
                  {budget.resueltoEl && (
                    <HStack justify="space-between">
                      <Text>{budget.estado === "aprobado" ? "Aprobado" : "Rechazado"}</Text>
                      <Text color="text.heading">{formatBudgetDate(budget.resueltoEl)}</Text>
                    </HStack>
                  )}
                </VStack>

                {/* 4. Historial */}
                <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
                  <Text fontSize="xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider">
                    Historial
                  </Text>
                  <BudgetTimeline budget={budget} />
                </VStack>

                {/* 5. Etapa del servicio: se guarda en el registro y no se imprime en la hoja */}
                <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
                  <Text fontSize="xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider">
                    Etapa del servicio
                  </Text>
                  <NativeSelectRoot disabled={busy !== null || budget.estado === "rechazado"}>
                    <NativeSelectField
                      aria-label="Etapa del servicio"
                      minH="11"
                      value={budget.etapa ?? ETAPA_PRESUPUESTO_DEFECTO}
                      onChange={(e) => void handleChangeStage(e.target.value as EtapaPresupuesto)}
                    >
                      {ETAPAS_PRESUPUESTO.map((et) => (
                        <option key={et} value={et} disabled={!puedeCambiarEtapa(budget.estado, et)}>
                          {ETAPA_PRESUPUESTO_LABELS[et]}
                        </option>
                      ))}
                    </NativeSelectField>
                  </NativeSelectRoot>
                  <Text fontSize="xs" color="text.muted">
                    {budget.estado === "aprobado"
                      ? budget.etapaEl
                        ? `Actualizada el ${formatBudgetDate(budget.etapaEl)}.`
                        : "Marque cada avance del trabajo."
                      : budget.estado === "rechazado"
                        ? "Un presupuesto rechazado ya no avanza de etapa."
                        : "La instalación y la entrega se habilitan al aprobar el presupuesto."}
                  </Text>
                </VStack>

                {message && (
                  <Box
                    role={message.type === "error" ? "alert" : "status"}
                    p="3"
                    borderRadius="xl"
                    fontSize="sm"
                    border="1px solid"
                    bg={message.type === "success" ? "status.successSoft" : "status.dangerSoft"}
                    color={message.type === "success" ? "status.successText" : "status.dangerText"}
                    borderColor={message.type === "success" ? "status.successBorder" : "status.dangerBorder"}
                  >
                    {message.text}
                  </Box>
                )}

                {/* Estado */}
                {budget.estado === "borrador" && (
                  <Button variant="primary" minH="12" disabled={busy !== null} onClick={() => setPendingStatus("enviado")}>
                    <Send size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                    Marcar como enviado
                  </Button>
                )}
                {budget.estado === "enviado" && (
                  <HStack gap="2">
                    <Button variant="primary" flex="1" minH="12" disabled={busy !== null} onClick={() => setPendingStatus("aprobado")}>
                      <Check size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                      Aprobado
                    </Button>
                    <Button variant="outline" flex="1" minH="12" disabled={busy !== null} onClick={() => setPendingStatus("rechazado")}>
                      <X size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                      Rechazado
                    </Button>
                  </HStack>
                )}

                {/* 6. Hoja A4: se imprime desde el navegador (Guardar como PDF) */}
                <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
                  <Button variant="outline" minH="12" onClick={() => window.print()}>
                    <Printer size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                    Imprimir o guardar PDF
                  </Button>
                  <Button variant="outline" minH="12" onClick={handleCopyWhatsapp}>
                    <Copy size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                    Copiar texto para WhatsApp
                  </Button>
                  {!IS_DEMO && (
                    <Button variant="outline" minH="12" loading={busy === "pdf"} disabled={busy !== null} onClick={handleGeneratePdf}>
                      <FileText size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                      {budget.pdf ? "Volver a generar el PDF archivado" : "Archivar PDF en el servidor"}
                    </Button>
                  )}
                  {!IS_DEMO && budget.pdf && (
                    <>
                      <Button variant="outline" minH="12" loading={busy === "download"} disabled={busy !== null} onClick={handleDownloadPdf}>
                        <Download size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                        Abrir PDF (versión {budget.pdf.version})
                      </Button>
                      <Text fontSize="xs" color="text.muted">
                        Generado el {formatBudgetDate(budget.pdf.generadoEl)}.
                        {budget.estado === "borrador" ? " Un PDF de borrador lleva la marca «BORRADOR»." : ""}
                        {pdfOutdated ? " El presupuesto cambió después: vuelva a generarlo antes de entregarlo." : ""}
                      </Text>
                    </>
                  )}
                </VStack>
              </VStack>
            </Box>

            {/* Hojas A4 (hoja 1 y anexo), pegadas a la izquierda y una debajo de la otra */}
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
          {...CONFIRM_COPY[pendingStatus]}
        />
      )}
    </Box>
  );
};
