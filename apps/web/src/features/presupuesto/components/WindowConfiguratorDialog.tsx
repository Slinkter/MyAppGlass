"use client";

/**
 * @file WindowConfiguratorDialog.tsx
 * @description Configurador de ventana Nova en un diálogo, para armar una línea del presupuesto
 * formal. Reutiliza `WindowForm` y el motor de `entities/quote`; no guarda nada por su cuenta.
 */

import React from "react";
import { HStack } from "@chakra-ui/react";
import { DialogBody, DialogCloseTrigger, DialogContent, DialogHeader, DialogRoot, DialogTitle } from "@/shared/ui/dialog";
import type { WindowQuoteItem } from "@/entities/quote";
import { WindowForm } from "./WindowForm";
import { windowLineData, type WindowLineData } from "./windowLine";

interface WindowConfiguratorDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (line: WindowLineData) => void;
}

export const WindowConfiguratorDialog: React.FC<WindowConfiguratorDialogProps> = ({ open, onClose, onAdd }) => {
  const handleSubmit = (item: Omit<WindowQuoteItem, "id">) => {
    onAdd(windowLineData(item));
    onClose();
  };

  return (
    <DialogRoot open={open} onOpenChange={(d) => !d.open && onClose()} placement="center" scrollBehavior="inside" size="lg">
      <DialogContent maxW={{ base: "calc(100% - var(--chakra-spacing-4))", md: "640px" }} borderRadius="2xl" p="0">
        <DialogHeader p={{ base: "4", md: "5" }} borderBottom="1px solid" borderColor="border.subtle">
          <HStack justify="space-between" align="center">
            <DialogTitle fontSize="md" fontWeight="bold" color="text.heading">
              Agregar ventana al presupuesto
            </DialogTitle>
            <DialogCloseTrigger />
          </HStack>
        </DialogHeader>
        <DialogBody p={{ base: "3", md: "4" }}>
          <WindowForm systemLabel="Sistema Nova" onSubmit={handleSubmit} />
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};
