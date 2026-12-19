"use client";

import React, { useState } from "react";
import { Box, Button, HStack, Input, Text, Textarea, VStack } from "@chakra-ui/react";
import { Field } from "@/shared/ui/field";
import { Plus } from "lucide-react";
import type { ServiceFaq } from "@/shared/api/firebase/types";
import { createItemKey } from "./itemKey";
import { RowActionButtons } from "./RowActionButtons";

export interface FaqsEditorProps {
  faqs: ServiceFaq[];
  onChange: (faqs: ServiceFaq[]) => void;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function moveFaq(list: ServiceFaq[], from: number, to: number): ServiceFaq[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Editor de preguntas frecuentes ({ question, answer }) con contador de palabras. */
export const FaqsEditor: React.FC<FaqsEditorProps> = ({ faqs, onChange }) => {
  // Claves estables por fila: el índice cambia al reordenar/eliminar y rompe el foco.
  const [rowKeys, setRowKeys] = useState<string[]>(() => faqs.map(() => createItemKey("faq")));

  const handleAdd = () => {
    setRowKeys((prev) => [...prev, createItemKey("faq")]);
    onChange([...faqs, { question: "", answer: "" }]);
  };

  const handleUpdate = (index: number, patch: Partial<ServiceFaq>) => {
    onChange(faqs.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const handleRemove = (index: number) => {
    setRowKeys((prev) => prev.filter((_, i) => i !== index));
    onChange(faqs.filter((_, i) => i !== index));
  };

  const handleMove = (from: number, to: number) => {
    if (to < 0 || to >= faqs.length) return;
    setRowKeys((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    onChange(moveFaq(faqs, from, to));
  };

  return (
    <VStack align="stretch" gap="3">
      {faqs.length === 0 ? (
        <Box
          p="3"
          borderRadius="card"
          border="1px dashed"
          borderColor="border.default"
          bg="bg.subtle"
        >
          <Text fontSize="xs" color="text.muted">
            Sin preguntas frecuentes registradas.
          </Text>
        </Box>
      ) : (
        <VStack align="stretch" gap="3">
          {faqs.map((faq, idx) => {
            const words = countWords(faq.answer);
            return (
              <Box
                key={rowKeys[idx]}
                p="3"
                borderRadius="card"
                border="1px solid"
                borderColor="border.default"
                bg="surface.card"
                transition="border-color 0.2s ease, background-color 0.2s ease"
              >
                <VStack align="stretch" gap="2.5">
                  <HStack justify="space-between" wrap="wrap" gap="2">
                    <Text fontSize="xs" fontWeight="semibold" color="text.heading">
                      Pregunta #{idx + 1}
                    </Text>
                    <RowActionButtons
                      itemLabel="pregunta"
                      index={idx}
                      total={faqs.length}
                      onMoveUp={() => handleMove(idx, idx - 1)}
                      onMoveDown={() => handleMove(idx, idx + 1)}
                      onRemove={() => handleRemove(idx)}
                    />
                  </HStack>

                  <Field label="Pregunta">
                    <Input
                      size="sm"
                      placeholder="Ej. ¿Cuánto tiempo demora la instalación?"
                      value={faq.question}
                      onChange={(e) => handleUpdate(idx, { question: e.target.value })}
                    />
                  </Field>

                  <Field
                    label="Respuesta"
                    helperText={`${words} ${words === 1 ? "palabra" : "palabras"}`}
                  >
                    <Textarea
                      size="sm"
                      rows={3}
                      placeholder="Escribe una respuesta clara y directa para el cliente..."
                      value={faq.answer}
                      onChange={(e) => handleUpdate(idx, { answer: e.target.value })}
                    />
                  </Field>
                </VStack>
              </Box>
            );
          })}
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
          Agregar pregunta frecuente
        </Button>
      </Box>
    </VStack>
  );
};
