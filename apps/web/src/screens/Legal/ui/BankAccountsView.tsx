"use client";

/**
 * @file BankAccountsView.tsx
 * @description Vista oficial de `/cuentas-bancarias` basada en la Variante 11 (Editorial Bento Marino):
 * identificación fiscal copiable, billeteras QR (Yape/Plin) y tarjetas (Visa/Mastercard) en igualdad
 * de jerarquía, cuentas bancarias (BBVA Perú y Banco de la Nación) en igualdad de jerarquía y
 * políticas comerciales vigentes de Glass & Aluminum Company S.A.C.
 */

import React from "react";
import { Box, Flex, Heading, HStack, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import { FISCAL_FIELDS, WHATSAPP_PAYMENT_CONFIRM_URL } from "@/shared/data/bankAccounts";
import AuraContainer from "@/shared/components/aura/AuraContainer";
import AuraHeader from "@/shared/components/aura/AuraHeader";
import { CopyButton } from "@/shared/components/CopyButton";
import { AllPaymentMarksStrip } from "@/shared/components/payment/PaymentBrandIcons";
import {
  BankAccountsGrid,
  InstantPaymentCards,
  PaymentPoliciesSection,
} from "../components/BankPaymentSections";

const BankAccountsView: React.FC = () => {
  return (
    <AuraContainer>
      <VStack gap={{ base: "8", md: "10" }} align="stretch">
        {/* Cabecera Editorial + Tira de medios autorizados */}
        <VStack align="stretch" gap="4">
          <AuraHeader
            title="Cuentas Bancarias y Medios de Pago"
            overline="Información Bancaria Oficial"
            description={`Encuentre a continuación nuestros datos fiscales, medios de pago autorizados y políticas comerciales de ${companyData.razonSocial}.`}
            headingAs="h1"
            mb={0}
          />
          <AllPaymentMarksStrip size="sm" showLabels />
        </VStack>

        {/* Identificación Fiscal */}
        <Box as="section" aria-labelledby="fiscal-heading">
          <Heading as="h2" id="fiscal-heading" fontFamily="heading" size="lg" mb="4" color="text.heading">
            Identificación Fiscal
          </Heading>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="3">
            {FISCAL_FIELDS.map((field) => (
              <HStack
                key={field.label}
                p="4"
                bg="surface.card"
                borderWidth="1px"
                borderColor="border.default"
                borderRadius="card"
                justify="space-between"
                align="center"
                gap="2"
              >
                <VStack align="start" gap="0.5" minW="0">
                  <Text fontSize="2xs" fontWeight="semibold" color="text.muted">
                    {field.label}
                  </Text>
                  <Text fontSize="xs" fontWeight="700" color="text.heading" wordBreak="break-word">
                    {field.value}
                  </Text>
                </VStack>
                {field.copyable && <CopyButton value={field.value} label={field.label} />}
              </HStack>
            ))}
          </SimpleGrid>
        </Box>

        {/* Fila 1: Billeteras QR y Pago con Tarjeta (misma jerarquía 50/50) */}
        <Box as="section" aria-labelledby="medios-instantaneos-heading">
          <Heading as="h2" id="medios-instantaneos-heading" fontFamily="heading" size="lg" mb="4" color="text.heading">
            Billeteras Digitales y Tarjetas
          </Heading>
          <InstantPaymentCards />
        </Box>

        {/* Fila 2: Cuentas Bancarias BBVA y Banco de la Nación (misma jerarquía 50/50) */}
        <Box as="section" aria-labelledby="cuentas-bancarias-heading">
          <Heading as="h2" id="cuentas-bancarias-heading" fontFamily="heading" size="lg" mb="4" color="text.heading">
            Cuentas Bancarias
          </Heading>
          <BankAccountsGrid />
        </Box>

        {/* Políticas comerciales y de pago */}
        <PaymentPoliciesSection />

        {/* Banner de confirmación */}
        <Flex
          direction={{ base: "column", sm: "row" }}
          justify="space-between"
          align="center"
          gap="4"
          p={{ base: "5", md: "6" }}
          borderColor="border.default"
          borderWidth="1px"
          bg="bg.tint"
          borderRadius="card"
        >
          <Text fontSize="sm" color="text.body" textAlign={{ base: "center", sm: "left" }}>
            ¿Necesita confirmar un pago o requiere asistencia adicional? Escríbanos a{" "}
            <Text as="span" fontWeight="700" color="text.heading">
              {companyData.contactEmail}
            </Text>{" "}
            o envíe su constancia por WhatsApp.
          </Text>
          <Button asChild variant="whatsapp" size="sm" minH="11" flexShrink={0}>
            <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={15} aria-hidden="true" style={{ marginRight: 6 }} />
              Enviar constancia
            </a>
          </Button>
        </Flex>
      </VStack>
    </AuraContainer>
  );
};

export default BankAccountsView;
