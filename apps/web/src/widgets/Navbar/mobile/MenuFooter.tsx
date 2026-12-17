"use client";

import React from "react";
import { Box, Text } from "@chakra-ui/react";
import { WhatsAppIcon } from "@/shared/components/icons/WhatsAppIcon";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/company-data";

export interface MenuFooterProps {
  contained?: boolean;
  onClose: () => void;
  onNavClick?: () => void;
}

/**
 * Pie sticky de la hoja móvil: CTA "WhatsApp · {número}" a ancho completo.
 */
export const MenuFooter: React.FC<MenuFooterProps> = React.memo(
  ({ contained = false, onClose }) => {
    const whatsappQuoteUrl = `https://wa.me/${companyData.whatsappNumber}?text=${encodeURIComponent(
      companyData.whatsappMessage
    )}`;

    return (
      <Box
        flexShrink={0}
        px="6"
        pt="3"
        pb="calc(env(safe-area-inset-bottom, 0px) + 0.75rem)"
        borderTopWidth="1px"
        borderTopColor="border.warm"
        bg="bg.surface"
      >
        <Button
          asChild
          variant="whatsapp"
          size="lg"
          w="full"
          minH="12"
          borderRadius="full"
          gap="2.5"
          _active={{ transform: "scale(0.98)" }}
        >
          <a
            href={whatsappQuoteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (contained) e.preventDefault();
              onClose();
            }}
          >
            <WhatsAppIcon size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
            <Text as="span" fontWeight="600" fontSize="sm" whiteSpace="nowrap">
              WhatsApp · {companyData.whatsappDisplay}
            </Text>
          </a>
        </Button>
      </Box>
    );
  }
);

MenuFooter.displayName = "MenuFooter";
