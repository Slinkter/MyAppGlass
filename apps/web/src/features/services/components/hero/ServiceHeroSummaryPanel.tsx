"use client";

import React from "react";
import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import { Clock, FileText, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/shared/ui/button";

export interface ServiceHeroSummaryPanelProps {
  systemLabel: string;
  conciseSummary: string;
  ctaHref: string;
}

export const ServiceHeroSummaryPanel: React.FC<ServiceHeroSummaryPanelProps> = ({
  systemLabel,
  conciseSummary,
  ctaHref,
}) => (
  <VStack
    className="service-stage-card"
    align="stretch"
    justify="space-between"
    gap="5"
    p={{ base: "5", md: "6" }}
    mx={{ base: "6", md: "0" }}
    borderRadius="card"
    borderWidth="1px"
    borderColor="border.default"
    bg="bg.surface"
    h="full"
  >
    <VStack align="stretch" gap="3">
      <Text fontSize="xs" fontWeight="600" color="text.muted">
        {systemLabel}
      </Text>
      <Text fontSize="md" color="text.body" lineHeight="body">
        {conciseSummary}
      </Text>
    </VStack>

    <VStack align="stretch" gap="5">
      <VStack
        align="stretch"
        gap="2.5"
        pt="4"
        borderTopWidth="1px"
        borderColor="border.subtle"
        fontVariantNumeric="tabular-nums"
      >
        <HStack gap="2.5" color="text.body">
          <Box color="text.muted" flexShrink={0} aria-hidden="true">
            <Clock size={16} />
          </Box>
          <Text fontSize="sm">
            <Text as="span" fontWeight="600" color="text.heading">Instalación:</Text>{" "}
            12 días hábiles
          </Text>
        </HStack>
        <HStack gap="2.5" color="text.body">
          <Box color="text.muted" flexShrink={0} aria-hidden="true">
            <ShieldCheck size={16} />
          </Box>
          <Text fontSize="sm">
            <Text as="span" fontWeight="600" color="text.heading">Garantía:</Text>{" "}
            3 meses
          </Text>
        </HStack>
        <HStack gap="2.5" color="text.body" align="flex-start">
          <Box color="text.muted" flexShrink={0} mt="0.5" aria-hidden="true">
            <MapPin size={16} />
          </Box>
          <Text fontSize="sm">
            <Text as="span" fontWeight="600" color="text.heading">Cobertura:</Text>{" "}
            Solo La Molina
          </Text>
        </HStack>
        <HStack gap="2.5" color="text.body">
          <Box color="text.muted" flexShrink={0} aria-hidden="true">
            <FileText size={16} />
          </Box>
          <Text fontSize="sm">
            <Text as="span" fontWeight="600" color="text.heading">Comprobante:</Text>{" "}
            Boleta o factura
          </Text>
        </HStack>
      </VStack>

      <Button asChild variant="primary" w="full" minH="12">
        <a href={ctaHref} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" />
          Cotizar por WhatsApp
        </a>
      </Button>
    </VStack>
  </VStack>
);
