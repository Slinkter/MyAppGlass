"use client";

import React from "react";
import { HStack, Text, VStack } from "@chakra-ui/react";
import { Check, Lock } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  ETAPAS_PRESUPUESTO,
  ETAPA_PRESUPUESTO_DEFECTO,
  ETAPA_PRESUPUESTO_LABELS,
  formatBudgetDate,
  puedeCambiarEtapa,
  type EtapaPresupuesto,
  type Presupuesto,
} from "@/entities/budget";

export interface BudgetStageStepperProps {
  budget: Presupuesto;
  disabled: boolean;
  onChangeStage: (etapa: EtapaPresupuesto) => void;
}

const getStageHelperText = (budget: Presupuesto): string => {
  if (budget.estado === "aprobado") {
    return budget.etapaEl
      ? `Actualizada el ${formatBudgetDate(budget.etapaEl)}.`
      : "Marque cada avance del trabajo (solo interno, no se imprime).";
  }
  if (budget.estado === "rechazado") {
    return "Un presupuesto rechazado ya no avanza de etapa.";
  }
  return "Fecha de instalación y Entregado requieren estado aprobado.";
};

export const BudgetStageStepper: React.FC<BudgetStageStepperProps> = ({
  budget,
  disabled,
  onChangeStage,
}) => {
  const currentStage = budget.etapa ?? ETAPA_PRESUPUESTO_DEFECTO;
  const currentStageIndex = ETAPAS_PRESUPUESTO.indexOf(currentStage);

  return (
    <VStack align="stretch" gap="2" pt="2" borderTop="1px solid" borderColor="border.default">
      <Text
        fontSize="xs"
        fontWeight="bold"
        color="text.muted"
        textTransform="uppercase"
        letterSpacing="wider"
      >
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

          const statusIndicator = isCurrent ? (
            "Actual"
          ) : requiresApproved ? (
            <Lock size={12} aria-label="Requiere aprobado" />
          ) : isCompleted ? (
            "Completado"
          ) : null;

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
              disabled={disabled || !allowed}
              onClick={() => {
                if (!isCurrent && allowed && !disabled) {
                  onChangeStage(et);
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
                {statusIndicator}
              </Text>
            </Button>
          );
        })}
      </VStack>
      <Text fontSize="xs" color="text.muted">
        {getStageHelperText(budget)}
      </Text>
    </VStack>
  );
};
