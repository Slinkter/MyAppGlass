"use client";

import React from "react";
import { HStack, IconButton } from "@chakra-ui/react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

export interface RowActionButtonsProps {
  /** Nombre accesible del elemento, p. ej. "pregunta" o "especificación". */
  itemLabel: string;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

/** Botones estándar de reordenar/eliminar usados en editores de filas del admin. */
export const RowActionButtons: React.FC<RowActionButtonsProps> = ({
  itemLabel,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
}) => (
  <HStack gap="1">
    <IconButton
      type="button"
      aria-label={`Subir ${itemLabel} ${index + 1}`}
      size="sm"
      minW="11"
      minH="11"
      variant="outline"
      borderColor="border.subtle"
      onClick={onMoveUp}
      disabled={index === 0}
    >
      <ArrowUp size={14} style={{ flexShrink: 0 }} />
    </IconButton>
    <IconButton
      type="button"
      aria-label={`Bajar ${itemLabel} ${index + 1}`}
      size="sm"
      minW="11"
      minH="11"
      variant="outline"
      borderColor="border.subtle"
      onClick={onMoveDown}
      disabled={index === total - 1}
    >
      <ArrowDown size={14} style={{ flexShrink: 0 }} />
    </IconButton>
    <IconButton
      type="button"
      aria-label={`Eliminar ${itemLabel} ${index + 1}`}
      size="sm"
      minW="11"
      minH="11"
      variant="ghost"
      color="status.dangerText"
      onClick={onRemove}
    >
      <Trash2 size={14} style={{ flexShrink: 0 }} />
    </IconButton>
  </HStack>
);
