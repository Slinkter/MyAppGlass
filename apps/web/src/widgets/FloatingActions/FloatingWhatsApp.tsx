"use client";

import { Box } from "@chakra-ui/react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/company-data";
import { WhatsAppIcon } from "@/shared/components/icons/WhatsAppIcon";

const WHATSAPP_URL = `https://wa.me/${companyData.whatsappNumber}?text=${encodeURIComponent(companyData.whatsappMessage)}`;

export const FloatingWhatsAppButton: React.FC = () => (
  <Button asChild variant="whatsapp" h="12" px="5" gap="2" boxShadow="md">
    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon size={24} />
      Escribir por WhatsApp
    </a>
  </Button>
);

/**
 * @component FloatingWhatsApp
 * @description Único acceso flotante a WhatsApp, abajo a la derecha, solo en escritorio.
 */
const FloatingWhatsApp = () => (
  <Box
    position="fixed"
    right="4"
    zIndex="sticky"
    display={{ base: "none", md: "flex" }}
    css={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + var(--chakra-spacing-4))", "body[data-scroll-locked] &": { display: "none" } }}
  >
    <FloatingWhatsAppButton />
  </Box>
);

export default FloatingWhatsApp;
