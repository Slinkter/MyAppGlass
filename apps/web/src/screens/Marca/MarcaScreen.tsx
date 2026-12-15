"use client";

import React from "react";
import { Box, Container, Heading, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { Badge } from "@/shared/ui/badge";
import { BRAND_DONTS, BRAND_DOS, BRAND_SWATCHES, BRAND_TYPOGRAPHY } from "@/shared/config/brandPalette";
import { companyData } from "@/shared/config/company-data";

/** Manual de marca vigente: paleta, tipografía, usos y prohibidos (datos en brandPalette.ts). */
export const MarcaScreen: React.FC = () => (
  <Box minH="dvh" bg="bg.page" py={{ base: "8", md: "14" }}>
    <Container maxW="pageDefault" px={{ base: "4", md: "6" }}>
      <VStack align="stretch" gap={{ base: "8", md: "12" }}>
        <VStack align="flex-start" gap="3">
          <Badge variant="chipInk">Manual de marca v2</Badge>
          <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize={{ base: "4xl", md: "5xl" }} lineHeight="display" letterSpacing="display" color="text.heading">
            Marca de {companyData.razonSocial}
          </Heading>
          <Text color="text.muted" fontSize={{ base: "md", md: "lg" }} maxW="3xl">
            Marino para escribir, azul hielo para los fondos y coral como único acento.
          </Text>
        </VStack>

        <VStack align="stretch" gap="4" as="section" aria-labelledby="marca-color">
          <Heading as="h2" id="marca-color" fontFamily="heading" fontSize="2xl" color="text.heading">Color</Heading>
          <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="4">
            {BRAND_SWATCHES.map((s) => (
              <Box key={s.id} borderWidth="1px" borderColor="border.default" borderRadius="card" overflow="hidden" bg="bg.surface">
                <Box h="20" bg={s.token} />
                <VStack align="flex-start" gap="1" p="4">
                  <Text fontWeight="600" color="text.heading">{s.nombre}</Text>
                  <Text fontSize="sm" color="text.muted" css={{ fontVariantNumeric: "tabular-nums" }}>{s.hex}</Text>
                  <Text fontSize="sm" color="text.body">{s.uso}</Text>
                  <Text fontSize="xs" color="text.muted">{s.contraste}</Text>
                </VStack>
              </Box>
            ))}
          </SimpleGrid>
        </VStack>

        <VStack align="stretch" gap="4" as="section" aria-labelledby="marca-tipo">
          <Heading as="h2" id="marca-tipo" fontFamily="heading" fontSize="2xl" color="text.heading">Tipografía</Heading>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
            {BRAND_TYPOGRAPHY.map((t) => (
              <Box key={t.id} borderWidth="1px" borderColor="border.default" borderRadius="card" p="5" bg="bg.surface">
                <Text fontSize="xs" color="text.muted" mb="1">{t.nombre} · {t.uso}</Text>
                <Text fontFamily={t.familia} fontWeight={t.familia === "heading" ? "700" : "400"} fontSize="2xl" color="text.heading">{t.muestra}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </VStack>

        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4" as="section" aria-label="Usos y prohibidos">
          <Box borderWidth="1px" borderColor="status.successBorder" bg="status.successSoft" borderRadius="card" p="5">
            <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading" mb="3">Usos correctos</Heading>
            <VStack as="ul" align="stretch" gap="2" pl="5" css={{ listStyle: "disc" }}>
              {BRAND_DOS.map((t) => <Text as="li" key={t} fontSize="sm" color="text.body">{t}</Text>)}
            </VStack>
          </Box>
          <Box borderWidth="1px" borderColor="status.dangerBorder" bg="status.dangerSoft" borderRadius="card" p="5">
            <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading" mb="3">Prohibido</Heading>
            <VStack as="ul" align="stretch" gap="2" pl="5" css={{ listStyle: "disc" }}>
              {BRAND_DONTS.map((t) => <Text as="li" key={t} fontSize="sm" color="text.body">{t}</Text>)}
            </VStack>
          </Box>
        </SimpleGrid>
      </VStack>
    </Container>
  </Box>
);
