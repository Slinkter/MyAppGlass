"use client";

/**
 * Panel flotante del registro de errores (modo depuración, `?debug=1`).
 * Muestra cuántos errores hubo y permite copiarlos todos con un toque para pegarlos en el chat.
 * Empieza oculto y solo aparece tras montar: no cambia el HTML del servidor (sin errores de hidratación).
 */

import React, { useCallback, useEffect, useState } from "react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { Bug, Copy, Trash2, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  clearErrorLog,
  formatErrorLog,
  getErrorLog,
  installErrorLog,
  subscribeErrorLog,
} from "@/shared/lib/debug/errorLog";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Sin permiso de portapapeles (p. ej. http en el celular): selección manual de respaldo.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export const ErrorLogPanel: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  // El registro es un arreglo mutable: cada error nuevo fuerza un re-render con este contador.
  const [, force] = useState(0);

  useEffect(() => {
    setEnabled(installErrorLog());
    return subscribeErrorLog(() => force((n) => n + 1));
  }, []);

  const handleCopy = useCallback(async () => {
    const ok = await copyText(formatErrorLog());
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2000);
  }, []);

  if (!enabled) return null;

  const log = getErrorLog();
  const total = log.reduce((sum, e) => sum + e.count, 0);

  return (
    <Box position="fixed" left="4" bottom="24" zIndex="toast" maxW="calc(100vw - 32px)">
      {open ? (
        <VStack
          align="stretch"
          gap="3"
          w={{ base: "calc(100vw - 32px)", md: "440px" }}
          maxH="60dvh"
          p="4"
          bg="bg.surface"
          color="text.body"
          borderWidth="1px"
          borderColor="border.strong"
          borderRadius="card"
          boxShadow="xl"
          role="dialog"
          aria-label="Registro de errores"
        >
          <HStack justify="space-between">
            <Text fontSize="sm" fontWeight="700" color="text.heading">
              Registro de errores ({total})
            </Text>
            <Button variant="ghost" size="sm" minW="11" minH="11" p="0" aria-label="Cerrar registro" onClick={() => setOpen(false)}>
              <X size={16} aria-hidden="true" />
            </Button>
          </HStack>

          <Box overflowY="auto" flex="1" fontFamily="mono" fontSize="xs" minH="0">
            {log.length === 0 ? (
              <Text color="text.muted">Sin errores registrados en esta visita.</Text>
            ) : (
              log.map((e) => (
                <Box key={e.id} py="2" borderBottomWidth="1px" borderColor="border.default">
                  <Text color="text.muted">
                    {e.time.toLocaleTimeString("es-PE", { hour12: false })} · {e.kind}
                    {e.count > 1 ? ` ×${e.count}` : ""} · {e.page}
                  </Text>
                  <Text color="text.heading" wordBreak="break-word" lineClamp={4}>
                    {e.message}
                  </Text>
                </Box>
              ))
            )}
          </Box>

          <HStack gap="2">
            <Button variant="primary" size="sm" flex="1" minH="11" onClick={handleCopy} disabled={log.length === 0}>
              <Copy size={15} aria-hidden="true" />
              {copied ? "Copiado" : "Copiar todo"}
            </Button>
            <Button variant="outline" size="sm" minH="11" onClick={clearErrorLog} disabled={log.length === 0}>
              <Trash2 size={15} aria-hidden="true" />
              Limpiar
            </Button>
          </HStack>
          <Text fontSize="xs" color="text.muted">
            Para apagar este panel abra la página con ?debug=0.
          </Text>
        </VStack>
      ) : (
        <Button
          variant={total > 0 ? "danger" : "outline"}
          size="sm"
          minH="11"
          borderRadius="full"
          boxShadow="md"
          onClick={() => setOpen(true)}
          aria-label={`Abrir registro de errores: ${total}`}
        >
          <Bug size={15} aria-hidden="true" />
          {total}
        </Button>
      )}
    </Box>
  );
};

export default ErrorLogPanel;
