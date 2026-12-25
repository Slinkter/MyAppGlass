"use client";

import React from "react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { Check, Copy, Download, FileText, Printer, Send, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { IS_DEMO } from "@/shared/config/demo";
import { adminCardProps } from "@/features/admin/lib/adminLayout";
import {
  BudgetTimeline,
  BudgetTotals,
  formatBudgetDate,
  toDate,
  type EtapaPresupuesto,
  type Presupuesto,
} from "@/entities/budget";
import { BudgetStageStepper } from "./BudgetStageStepper";

export type BudgetNextStatus = "enviado" | "aprobado" | "rechazado";
export type BudgetBusyAction = "status" | "stage" | "pdf" | "download" | null;

export interface BudgetActionsCardProps {
  budget: Presupuesto;
  busy: BudgetBusyAction;
  message: { type: "success" | "error"; text: string } | null;
  fallbackPdfUrl: string | null;
  onRequestStatus: (nextStatus: BudgetNextStatus) => void;
  onChangeStage: (etapa: EtapaPresupuesto) => void;
  onCopyWhatsapp: () => void;
  onGeneratePdf: () => void;
  onDownloadPdf: () => void;
}

const MESSAGE_STYLE = {
  success: {
    role: "status" as const,
    bg: "status.successSoft",
    color: "status.successText",
    borderColor: "status.successBorder",
  },
  error: {
    role: "alert" as const,
    bg: "status.dangerSoft",
    color: "status.dangerText",
    borderColor: "status.dangerBorder",
  },
};

const BudgetStatusTransitionButtons: React.FC<{
  estado: Presupuesto["estado"];
  disabled: boolean;
  onRequestStatus: (nextStatus: BudgetNextStatus) => void;
}> = ({ estado, disabled, onRequestStatus }) => {
  if (estado === "borrador") {
    return (
      <Button
        variant="primary"
        minH="12"
        disabled={disabled}
        onClick={() => onRequestStatus("enviado")}
      >
        <Send size={16} style={{ flexShrink: 0, marginRight: 8 }} />
        Marcar como enviado
      </Button>
    );
  }
  if (estado === "enviado") {
    return (
      <HStack gap="2">
        <Button
          variant="primary"
          flex="1"
          minH="12"
          disabled={disabled}
          onClick={() => onRequestStatus("aprobado")}
        >
          <Check size={16} style={{ flexShrink: 0, marginRight: 6 }} />
          Aprobado
        </Button>
        <Button
          variant="outline"
          flex="1"
          minH="12"
          disabled={disabled}
          onClick={() => onRequestStatus("rechazado")}
        >
          <X size={16} style={{ flexShrink: 0, marginRight: 6 }} />
          Rechazado
        </Button>
      </HStack>
    );
  }
  return null;
};

const BudgetServerPdfSection: React.FC<{
  budget: Presupuesto;
  busy: BudgetBusyAction;
  onGeneratePdf: () => void;
  onDownloadPdf: () => void;
}> = ({ budget, busy, onGeneratePdf, onDownloadPdf }) => {
  if (IS_DEMO) return null;

  const pdfDate = toDate(budget.pdf?.generadoEl);
  const updatedDate = toDate(budget.updatedAt);
  const pdfOutdated = Boolean(pdfDate && updatedDate && updatedDate.getTime() > pdfDate.getTime());

  return (
    <>
      <Button
        variant="outline"
        minH="12"
        loading={busy === "pdf"}
        disabled={busy !== null}
        onClick={onGeneratePdf}
      >
        <FileText size={16} style={{ flexShrink: 0, marginRight: 8 }} />
        {budget.pdf ? "Volver a generar el PDF archivado" : "Archivar PDF en el servidor"}
      </Button>
      {budget.pdf && (
        <>
          <Button
            variant="outline"
            minH="12"
            loading={busy === "download"}
            disabled={busy !== null}
            onClick={onDownloadPdf}
          >
            <Download size={16} style={{ flexShrink: 0, marginRight: 8 }} />
            Abrir PDF (versión {budget.pdf.version})
          </Button>
          <Text fontSize="xs" color="text.muted">
            Generado el {formatBudgetDate(budget.pdf.generadoEl)}.
            {budget.estado === "borrador" ? " Un PDF de borrador lleva la marca «BORRADOR»." : ""}
            {pdfOutdated
              ? " El presupuesto cambió después: vuelva a generarlo antes de entregarlo."
              : ""}
          </Text>
        </>
      )}
    </>
  );
};

export const BudgetActionsCard: React.FC<BudgetActionsCardProps> = ({
  budget,
  busy,
  message,
  fallbackPdfUrl,
  onRequestStatus,
  onChangeStage,
  onCopyWhatsapp,
  onGeneratePdf,
  onDownloadPdf,
}) => {
  const msgStyle = message ? MESSAGE_STYLE[message.type] : null;

  return (
    <Box
      {...adminCardProps}
      gridColumn={{ lg: "2" }}
      gridRow={{ lg: "1" }}
      position={{ lg: "sticky" }}
      top={{ lg: "6" }}
      data-noprint
      className="no-print"
    >
      <VStack align="stretch" gap="4">
        <BudgetTotals
          subtotal={budget.subtotal}
          igv={budget.igv}
          total={budget.total}
          igvRate={budget.igvRate}
        />

        <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
          <Text
            fontSize="xs"
            fontWeight="bold"
            color="text.muted"
            textTransform="uppercase"
            letterSpacing="wider"
          >
            Historial
          </Text>
          <BudgetTimeline budget={budget} />
        </VStack>

        <BudgetStageStepper
          budget={budget}
          disabled={busy !== null}
          onChangeStage={onChangeStage}
        />

        {message && msgStyle && (
          <Box
            role={msgStyle.role}
            p="3"
            borderRadius="md"
            fontSize="sm"
            border="1px solid"
            bg={msgStyle.bg}
            color={msgStyle.color}
            borderColor={msgStyle.borderColor}
          >
            {message.text}
          </Box>
        )}

        {fallbackPdfUrl && (
          <Box
            p="3"
            borderRadius="md"
            bg="bg.tint"
            border="1px solid"
            borderColor="border.default"
            fontSize="sm"
          >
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

        <BudgetStatusTransitionButtons
          estado={budget.estado}
          disabled={busy !== null}
          onRequestStatus={onRequestStatus}
        />

        <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
          <Button variant="whatsapp" minH="12" onClick={onCopyWhatsapp}>
            <Copy size={16} style={{ flexShrink: 0, marginRight: 8 }} />
            Copiar para WhatsApp
          </Button>
          <Button variant="outline" minH="12" onClick={() => window.print()}>
            <Printer size={16} style={{ flexShrink: 0, marginRight: 8 }} />
            Imprimir / Guardar PDF
          </Button>
          <BudgetServerPdfSection
            budget={budget}
            busy={busy}
            onGeneratePdf={onGeneratePdf}
            onDownloadPdf={onDownloadPdf}
          />
        </VStack>
      </VStack>
    </Box>
  );
};
