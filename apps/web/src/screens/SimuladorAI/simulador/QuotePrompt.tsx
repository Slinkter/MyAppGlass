"use client";

import React from "react";
import { Box, Heading, Text, HStack } from "@chakra-ui/react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import type { AISimulatorProduct } from "@/features/ai-simulator/data/aiProducts";

interface QuotePromptProps {
  selectedProduct: AISimulatorProduct;
}

export const QuotePrompt: React.FC<QuotePromptProps> = ({ selectedProduct }) => {
  return (
    <Box
          bg="surface.card"
          p={{ base: "4", md: "6" }}
          borderRadius="card"
          border="2px solid"
          borderColor="accent.ink"
          boxShadow="md"
        >
          <HStack justify="space-between" mb="3">
            <Heading size="md" color="text.accent" display="flex" alignItems="center" gap="2">
              <Eye size={20} style={{ flexShrink: 0 }} /> Simulación Compuesta Lista
            </Heading>
            <Badge variant="success">Listo para Cotizar</Badge>
          </HStack>
          <Text fontSize="sm" color="text.muted" mb="4">
            ¿Le gusta cómo encaja {selectedProduct.name} en tu habitación? Puede solicitar su cotización con nuestro equipo.
          </Text>
          <Button asChild variant="primary" w="full" size="lg">
            <Link href={"/contacto"}>
              Solicitar cotización <ArrowRight size={18} style={{ flexShrink: 0 }} />
            </Link>
          </Button>
        </Box>
  );
};
