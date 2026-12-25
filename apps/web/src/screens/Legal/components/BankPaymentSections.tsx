"use client";

/**
 * @file BankPaymentSections.tsx
 * @description Secciones componibles de `/cuentas-bancarias` (Variante 11 Editorial Bento Marino):
 * pie compartido de titular/RUC, fila 50/50 de billeteras QR y tarjetas, fila 50/50 de cuentas
 * bancarias (BBVA Perú y Banco de la Nación) y bloque de políticas comerciales vigentes.
 */

import React from "react";
import RouterLink from "next/link";
import {
  Box,
  Flex,
  Heading,
  HStack,
  SimpleGrid,
  Text,
  VStack,
  chakra,
} from "@chakra-ui/react";
import { ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import {
  bankAccountsData,
  PAYMENT_POLICIES,
  WHATSAPP_PAYMENT_CONFIRM_URL,
} from "@/shared/data/bankAccounts";
import { CopyButton } from "@/shared/components/CopyButton";
import {
  BankLogoMark,
  MastercardMark,
  PlinMark,
  VisaMark,
  YapeMark,
} from "@/shared/components/payment/PaymentBrandIcons";

const QR_SRC = "/images/glassqr2026.webp";

const HolderFooterStrip: React.FC<{ label: string }> = ({ label }) => (
  <HStack
    p="3"
    bg="bg.tint"
    borderRadius="field"
    borderWidth="1px"
    borderColor="border.subtle"
    justify="space-between"
    gap="2"
  >
    <VStack align="start" gap="0" minW="0">
      <Text fontSize="2xs" color="text.muted">
        {label}
      </Text>
      <Text fontSize="xs" fontWeight="700" color="text.heading" wordBreak="break-word">
        {companyData.razonSocial}
      </Text>
    </VStack>
    <CopyButton value={companyData.ruc} label="RUC" />
  </HStack>
);

export const InstantPaymentCards: React.FC = () => (
  <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
    {/* Card QR Yape / Plin */}
    <VStack
      align="stretch"
      justify="space-between"
      p={{ base: "5", md: "6" }}
      bg="surface.card"
      borderRadius="modal"
      borderWidth="1px"
      borderColor="border.default"
      gap="4"
      h="full"
    >
      <VStack align="stretch" gap="3">
        <HStack justify="space-between" align="center" wrap="wrap" gap="2">
          <HStack gap="2">
            <YapeMark />
            <PlinMark />
          </HStack>
          <Badge variant="success">0 % comisión</Badge>
        </HStack>

        <Flex direction={{ base: "column", sm: "row" }} align="center" gap="5" pt="1">
          <Box
            w={{ base: "40", sm: "36" }}
            p="2.5"
            bg="white"
            borderRadius="card"
            borderWidth="1px"
            borderColor="border.subtle"
            boxShadow="sm"
            flexShrink={0}
          >
            <chakra.img
              src={QR_SRC}
              alt="Código QR para pagos con Yape y Plin"
              w="full"
              h="auto"
              borderRadius="field"
            />
          </Box>
          <VStack align="start" gap="1.5" flex="1" minW="0">
            <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
              Billeteras Digitales (QR)
            </Heading>
            <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
              Escanee el código QR desde Yape, Plin o la app de su banco para realizar un depósito directo y sin comisión adicional.
            </Text>
          </VStack>
        </Flex>
      </VStack>

      <HolderFooterStrip label="Titular verificado del QR" />
    </VStack>

    {/* Card Pago con Tarjeta (Visa / Mastercard) */}
    <VStack
      align="stretch"
      justify="space-between"
      p={{ base: "5", md: "6" }}
      bg="surface.card"
      borderRadius="modal"
      borderWidth="1px"
      borderColor="border.default"
      gap="4"
      h="full"
    >
      <VStack align="stretch" gap="3">
        <HStack justify="space-between" align="center" wrap="wrap" gap="2">
          <HStack gap="2">
            <VisaMark />
            <MastercardMark />
          </HStack>
          <Badge variant="warning">Recargo 5 %</Badge>
        </HStack>

        <VStack align="start" gap="1.5" pt="1">
          <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
            Tarjetas de Crédito y Débito
          </Heading>
          <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
            Aceptamos tarjetas Visa y Mastercard en modalidad presencial (POS) o mediante enlace de pago. Incluye un recargo administrativo del 5 % sobre el importe total.
          </Text>
        </VStack>

        <SimpleGrid columns={2} gap="2.5">
          <Box p="2.5" bg="bg.subtle" borderRadius="field">
            <Text fontSize="2xs" color="text.muted">Modalidad</Text>
            <Text fontSize="xs" fontWeight="700" color="text.heading">POS o Enlace de pago</Text>
          </Box>
          <Box p="2.5" bg="bg.subtle" borderRadius="field">
            <Text fontSize="2xs" color="text.muted">Comprobante</Text>
            <Text fontSize="xs" fontWeight="700" color="text.heading">Boleta o Factura</Text>
          </Box>
        </SimpleGrid>
      </VStack>

      <HStack
        p="3"
        bg="bg.tint"
        borderRadius="field"
        borderWidth="1px"
        borderColor="border.subtle"
        justify="space-between"
        wrap="wrap"
        gap="2"
      >
        <VStack align="start" gap="0">
          <Text fontSize="2xs" color="text.muted">Confirmación y habilitación</Text>
          <Text fontSize="xs" fontWeight="700" color="text.heading">
            Coordine su pago o envíe su constancia
          </Text>
        </VStack>
        <Button asChild variant="whatsapp" size="sm" minH="11" flexShrink={0}>
          <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={15} aria-hidden="true" style={{ marginRight: 6 }} />
            WhatsApp
          </a>
        </Button>
      </HStack>
    </VStack>
  </SimpleGrid>
);

export const BankAccountsGrid: React.FC = () => (
  <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
    {bankAccountsData.map((bank) => {
      const isBbva = bank.bankName.includes("BBVA");
      return (
        <VStack
          key={bank.bankName}
          align="stretch"
          justify="space-between"
          p={{ base: "5", md: "6" }}
          bg="surface.card"
          borderRadius="modal"
          borderWidth="1px"
          borderColor="border.default"
          gap="4"
          h="full"
        >
          <VStack align="stretch" gap="3">
            <HStack justify="space-between" align="center" wrap="wrap" gap="2">
              <BankLogoMark bank={isBbva ? "bbva" : "bn"} />
              <Badge variant={isBbva ? "success" : "info"}>
                {isBbva ? "0 % comisión" : "Detracciones SUNAT"}
              </Badge>
            </HStack>

            <VStack align="start" gap="0.5">
              <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
                {bank.bankName}
              </Heading>
              <Text fontSize="xs" color="text.muted">
                {bank.accountType}
              </Text>
            </VStack>

            <VStack align="stretch" gap="2.5">
              {bank.accounts.map((acc) => (
                <HStack
                  key={acc.label}
                  justify="space-between"
                  p="3"
                  bg="bg.subtle"
                  borderRadius="field"
                  gap="2"
                >
                  <Box minW="0">
                    <Text fontSize="2xs" color="text.muted" fontWeight="semibold">
                      {acc.label}
                    </Text>
                    <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">
                      {acc.value}
                    </Text>
                    {acc.note && (
                      <Text fontSize="2xs" color="text.muted" mt="0.5">
                        {acc.note}
                      </Text>
                    )}
                  </Box>
                  <CopyButton value={acc.value} label={`${bank.bankName} ${acc.label}`} />
                </HStack>
              ))}
            </VStack>
          </VStack>

          <HolderFooterStrip label="Titular de la cuenta" />
        </VStack>
      );
    })}
  </SimpleGrid>
);

export const PaymentPoliciesSection: React.FC = () => (
  <Box
    as="section"
    aria-labelledby="politicas-pago-heading"
    p={{ base: "5", md: "6" }}
    bg="bg.subtle"
    borderWidth="1px"
    borderColor="border.default"
    borderRadius="modal"
  >
    <Flex
      direction={{ base: "column", sm: "row" }}
      justify="space-between"
      align={{ sm: "center" }}
      gap="3"
      mb="4"
    >
      <HStack gap="2">
        <ShieldCheck size={18} aria-hidden="true" />
        <Heading as="h2" id="politicas-pago-heading" fontFamily="heading" fontSize="lg" color="text.heading">
          Políticas comerciales y de pago
        </Heading>
      </HStack>
      <Button asChild variant="outline" size="sm" minH="11">
        <RouterLink href="/politicas-empresa">
          Ver políticas completas
          <ArrowRight size={14} aria-hidden="true" style={{ marginLeft: 6 }} />
        </RouterLink>
      </Button>
    </Flex>
    <SimpleGrid columns={{ base: 1, md: 3 }} gap="3.5">
      {PAYMENT_POLICIES.map((pol) => (
        <VStack
          key={pol.id}
          align="start"
          gap="1.5"
          p="4"
          bg="surface.card"
          borderRadius="card"
          borderWidth="1px"
          borderColor="border.subtle"
        >
          <HStack justify="space-between" w="full" align="center" gap="2">
            <Text fontSize="sm" fontWeight="700" color="text.heading">
              {pol.title}
            </Text>
            <Badge variant="chip" size="sm">
              {pol.badge}
            </Badge>
          </HStack>
          <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
            {pol.detail}
          </Text>
        </VStack>
      ))}
    </SimpleGrid>
  </Box>
);
