"use client";
import React from "react";
import {
  Text,
  VStack,
  HStack,
} from "@chakra-ui/react";
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Check } from "lucide-react";

interface ContactSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackingId: string;
}

/**
 * @component ContactSuccessModal
 * @description Modal de éxito para confirmación del envío del formulario de contacto.
 * Permanece abierto hasta que la persona lo cierra manualmente.
 */
export const ContactSuccessModal: React.FC<ContactSuccessModalProps> = ({
  isOpen,
  onClose,
  trackingId,
}) => {
  return (
    <DialogRoot
      open={isOpen}
      onOpenChange={(e) => !e.open && onClose()}
      placement="center"
      motionPreset="slide-in-bottom"
    >
      <DialogContent
        bg="surface.card"
        border="1px solid"
        borderColor="border.default"
        backdropFilter="blur(16px)"
        boxShadow="lg"
        borderRadius="modal"
        color="text.body"
        p={4}
      >
        <DialogHeader>
          <VStack gap={2} align="center" w="full" pb={2}>
            <HStack
              w="12"
              h="12"
              bg="status.successSoft"
              color="status.successText"
              borderRadius="full"
              justify="center"
              align="center"
              mb={2}
            >
              <Check size={24} strokeWidth={3} />
            </HStack>
            <DialogTitle fontSize="xl" fontWeight="700" textAlign="center" letterSpacing="tight">
              ¡Consulta Recibida!
            </DialogTitle>
          </VStack>
        </DialogHeader>
        
        <DialogBody>
          <VStack gap={4} align="center" textAlign="center">
            <Text fontSize="sm" color="text.body">
              Hemos registrado su solicitud de cotización correctamente.
            </Text>
            <VStack gap={1} bg="bg.subtle" p={3} borderRadius="card" border="1px solid" borderColor="border.default" w="full">
              <Text fontSize="xs" color="text.muted" fontWeight="700" letterSpacing="widest" textTransform="uppercase">
                Código de Seguimiento
              </Text>
              <Text fontSize="lg" fontWeight="700" color="text.heading">
                {trackingId}
              </Text>
            </VStack>
            <Text fontSize="xs" color="text.muted">
              Puede usar este código para consultar el estado de su cotización en cualquier momento.
            </Text>
          </VStack>
        </DialogBody>

        <DialogFooter>
          <Button variant="primary" borderRadius="full" w="full" onClick={onClose} fontWeight="700">
            Volver al Inicio
          </Button>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};
