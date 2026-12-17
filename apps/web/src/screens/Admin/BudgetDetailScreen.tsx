"use client";

/**
 * @file BudgetDetailScreen.tsx
 * @description Detalle del presupuesto formal: datos, cambio de estado, etapa del servicio y PDF archivado.
 * Todas las escrituras pasan por las Cloud Functions; la pantalla solo lee en tiempo real.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Box, HStack, Heading, Spinner, Text, VStack } from "@chakra-ui/react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileText,
  Lock,
  Pencil,
  Printer,
  Send,
  X,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { logger } from "@/shared/utils/logger";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { IS_DEMO } from "@/shared/config/demo";
import { adminCardProps, adminPageProps } from "@/features/admin/lib/adminLayout";
import {
  BudgetSheet,
  BudgetStatusBadge,
  BudgetTimeline,
  BudgetTotals,
  ETAPAS_PRESUPUESTO,
  ETAPA_PRESUPUESTO_DEFECTO,
  ETAPA_PRESUPUESTO_LABELS,
  budgetErrorMessage,
  budgetToSheetData,
  budgetWhatsappText,
  changeBudgetStage,
  changeBudgetStatus,
  formatBudgetDate,
  formatVigencia,
  generateBudgetPdf,
  getBudgetPdfUrl,
  isBudgetExpired,
  puedeCambiarEtapa,
  subscribeToBudget,
  toDate,
  type EtapaPresupuesto,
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

const cardProps = adminCardProps;

export const BudgetDetailScreen: React.FC<BudgetDetailScreenProps> = ({ numero }) => {
  const [budget, setBudget] = useState<Presupuesto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [pendingStatus, setPendingStatus] = useState<NextStatus | null>(null);
  const [busy, setBusy] = useState<"status" | "stage" | "pdf" | "download" | null>(null);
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
      setMessage({ type: "error", text: "No se pudo abrir el PDF. Genérelo otra vez e inténtelo nuevamente." });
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
  const pdfDate = toDate(budget?.pdf?.generadoEl);
  const updatedDate = toDate(budget?.updatedAt);
  const pdfOutdated = Boolean(pdfDate && updatedDate && updatedDate.getTime() > pdfDate.getTime());

  const currentStage = budget?.etapa ?? ETAPA_PRESUPUESTO_DEFECTO;
  const currentStageIndex = ETAPAS_PRESUPUESTO.indexOf(currentStage);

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
        <Box {...cardProps} role="alert">
          <Text color="text.heading" fontWeight="600">
            {loadError}
          </Text>
        </Box>
      ) : (
        <>
          {/* Encabezado igual al de la lista: número, estado y vigencia; la edición va a la derecha */}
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
            <Box
              {...cardProps}
              gridColumn={{ lg: "2" }}
              gridRow={{ lg: "1" }}
              position={{ lg: "sticky" }}
              top={{ lg: "6" }}
              data-noprint
              className="no-print"
            >
              <VStack align="stretch" gap="4">
                {/* 1. Subtotal, IGV y total */}
                <BudgetTotals subtotal={budget.subtotal} igv={budget.igv} total={budget.total} igvRate={budget.igvRate} />

                {/* 2. Historial: ya trae las fechas de creación, envío y resolución */}
                <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
                  <Text fontSize="xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider">
                    Historial
                  </Text>
                  <BudgetTimeline budget={budget} />
                </VStack>

                {/* 5. Etapa del servicio: stepper interactivo (solo en app, nunca impresa) */}
                <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
                  <Text fontSize="xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider">
                    Etapa del servicio
                  </Text>
                  <VStack align="stretch" gap="1.5" role="group" aria-label="Etapa del servicio">
                    {ETAPAS_PRESUPUESTO.map((et, idx) => {
                      const isCurrent = et === currentStage;
                      const isCompleted = idx < currentStageIndex;
                      const allowed = puedeCambiarEtapa(budget.estado, et);
                      const requiresApproved =
                        (et === "instalacion" || et === "entregado") &&
                        budget.estado !== "aprobado" &&
                        budget.estado !== "rechazado";

                      return (
                        <Button
                          key={et}
                          type="button"
                          variant="pill"
                          minH="11"
                          w="full"
                          px="3"
                          justifyContent="space-between"
                          aria-pressed={isCurrent}
                          aria-current={isCurrent ? "step" : undefined}
                          disabled={busy !== null || !allowed}
                          onClick={() => {
                            if (!isCurrent && allowed && busy === null) {
                              void handleChangeStage(et);
                            }
                          }}
                        >
                          <HStack gap="2" minW="0">
                            <Text
                              as="span"
                              fontSize="xs"
                              fontWeight="700"
                              css={{ fontVariantNumeric: "tabular-nums" }}
                              flexShrink={0}
                            >
                              {isCompleted ? <Check size={14} aria-hidden /> : `${idx + 1}.`}
                            </Text>
                            <Text as="span" fontSize="sm" truncate>
                              {ETAPA_PRESUPUESTO_LABELS[et]}
                            </Text>
                          </HStack>
                          <Text as="span" fontSize="xs" fontWeight="600" flexShrink={0}>
                            {isCurrent ? (
                              "Actual"
                            ) : requiresApproved ? (
                              <Lock size={12} aria-label="Requiere aprobado" />
                            ) : isCompleted ? (
                              "Completado"
                            ) : null}
                          </Text>
                        </Button>
                      );
                    })}
                  </VStack>
                  <Text fontSize="xs" color="text.muted">
                    {budget.estado === "aprobado"
                      ? budget.etapaEl
                        ? `Actualizada el ${formatBudgetDate(budget.etapaEl)}.`
                        : "Marque cada avance del trabajo (solo interno, no se imprime)."
                      : budget.estado === "rechazado"
                        ? "Un presupuesto rechazado ya no avanza de etapa."
                        : "Fecha de instalación y Entregado requieren estado aprobado."}
                  </Text>
                </VStack>

                {message && (
                  <Box
                    role={message.type === "error" ? "alert" : "status"}
                    p="3"
                    borderRadius="md"
                    fontSize="sm"
                    border="1px solid"
                    bg={message.type === "success" ? "status.successSoft" : "status.dangerSoft"}
                    color={message.type === "success" ? "status.successText" : "status.dangerText"}
                    borderColor={message.type === "success" ? "status.successBorder" : "status.dangerBorder"}
                  >
                    {message.text}
                  </Box>
                )}

                {fallbackPdfUrl && (
                  <Box p="3" borderRadius="md" bg="bg.tint" border="1px solid" borderColor="border.default" fontSize="sm">
                    <Text color="text.heading" fontWeight="600" mb="1">
                      Si el navegador bloqueó la pestaña:
                    </Text>
                    <Button asChild variant="primary" size="sm" minH="11" w="full">
                      <a href={fallbackPdfUrl} target="_blank" rel="noopener noreferrer">
                        <Download size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                        Abrir PDF directamente
                      </a>
                    </Button>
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

                {/* 6. Hoja A4: acciones de impresión, WhatsApp y PDF */}
                <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
                  <Button variant="whatsapp" minH="12" onClick={handleCopyWhatsapp}>
                    <Copy size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                    Copiar para WhatsApp
                  </Button>
                  <Button variant="outline" minH="12" onClick={() => window.print()}>
                    <Printer size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                    Imprimir / Guardar PDF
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
          isDestructive={pendingStatus === "rechazado"}
          {...CONFIRM_COPY[pendingStatus]}
        />
      )}
    </Box>
  );
};
