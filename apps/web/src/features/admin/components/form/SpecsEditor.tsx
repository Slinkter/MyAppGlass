"use client";

import React, { useState } from "react";
import { Box, Button, HStack, Input, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { Plus } from "lucide-react";
import type { ServiceSpec } from "@/shared/api/firebase/types";
import { createItemKey } from "./itemKey";
import { RowActionButtons } from "./RowActionButtons";

export interface SpecsEditorProps {
  specs: ServiceSpec[];
  onChange: (specs: ServiceSpec[]) => void;
  addButtonLabel?: string;
}

function moveSpec(list: ServiceSpec[], from: number, to: number): ServiceSpec[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Editor de especificaciones técnicas ({ grupo?, label, value }) con reordenamiento. */
export const SpecsEditor: React.FC<SpecsEditorProps> = ({
  specs,
  onChange,
  addButtonLabel = "Agregar especificación",
}) => {
  // Claves estables por fila: el índice cambia al reordenar/eliminar y rompe el foco.
  const [rowKeys, setRowKeys] = useState<string[]>(() => specs.map(() => createItemKey("spec")));

  const handleAdd = () => {
    setRowKeys((prev) => [...prev, createItemKey("spec")]);
    onChange([...specs, { grupo: "", label: "", value: "" }]);
  };

  const handleUpdate = (index: number, patch: Partial<ServiceSpec>) => {
    onChange(specs.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const handleRemove = (index: number) => {
    setRowKeys((prev) => prev.filter((_, i) => i !== index));
    onChange(specs.filter((_, i) => i !== index));
  };

  const handleMove = (from: number, to: number) => {
    if (to < 0 || to >= specs.length) return;
    setRowKeys((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    onChange(moveSpec(specs, from, to));
  };

  return (
    <VStack align="stretch" gap="3">
      {specs.length === 0 ? (
        <Box
          p="3"
          borderRadius="card"
          border="1px dashed"
          borderColor="border.default"
          bg="bg.subtle"
        >
          <Text fontSize="xs" color="text.muted">
            Sin especificaciones técnicas registradas.
          </Text>
        </Box>
      ) : (
        <VStack align="stretch" gap="2.5">
          {specs.map((spec, idx) => (
            <Box
              key={rowKeys[idx]}
              p="3"
              borderRadius="card"
              border="1px solid"
              borderColor="border.default"
              bg="surface.card"
              transition="border-color 0.2s ease, background-color 0.2s ease"
            >
              <VStack align="stretch" gap="2">
                <SimpleGrid columns={{ base: 1, md: 3 }} gap="2">
                  <Input
                    size="sm"
                    placeholder="Grupo (opcional, ej. Perfilería)"
                    value={spec.grupo ?? ""}
                    onChange={(e) => handleUpdate(idx, { grupo: e.target.value })}
                  />
                  <Input
                    size="sm"
                    placeholder="Etiqueta (ej. Espesor de vidrio)"
                    value={spec.label}
                    onChange={(e) => handleUpdate(idx, { label: e.target.value })}
                  />
                  <Input
                    size="sm"
                    placeholder="Valor (ej. 6 mm / 8 mm templado)"
                    value={spec.value}
                    onChange={(e) => handleUpdate(idx, { value: e.target.value })}
                  />
                </SimpleGrid>

                <HStack justify="space-between">
                  <Text fontSize="xs" color="text.muted">
                    Especificación #{idx + 1}
                  </Text>
                  <RowActionButtons
                    itemLabel="especificación"
                    index={idx}
                    total={specs.length}
                    onMoveUp={() => handleMove(idx, idx - 1)}
                    onMoveDown={() => handleMove(idx, idx + 1)}
                    onRemove={() => handleRemove(idx)}
                  />
                </HStack>
              </VStack>
            </Box>
          ))}
        </VStack>
      )}

      <Box>
        <Button
          type="button"
          size="sm"
          minH="11"
          variant="outline"
          borderColor="border.default"
          onClick={handleAdd}
        >
          <Plus size={16} style={{ flexShrink: 0 }} />
          {addButtonLabel}
        </Button>
      </Box>
    </VStack>
  );
};
