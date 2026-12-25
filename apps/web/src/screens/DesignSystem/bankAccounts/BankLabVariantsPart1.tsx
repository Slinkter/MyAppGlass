"use client";

/**
 * @file BankLabVariantsPart1.tsx
 * @description Variantes 01 a 05 del laboratorio de `/cuentas-bancarias`:
 * 01 Editorial Marino · 02 Bento Financiero · 03 Ficha Bancaria Oficial ·
 * 04 Dos Columnas Sticky · 05 Selector Interactivo por Medio de Pago.
 */

import React, { useState } from "react";
import {
  Box,
  Flex,
  Grid,
  Heading,
  HStack,
  SimpleGrid,
  Stack,
  Text,
  VStack,
  chakra,
} from "@chakra-ui/react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  MessageCircle,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { CopyButton } from "@/shared/components/CopyButton";
import { companyData } from "@/shared/config/companyData";
import { bankAccountsData } from "@/shared/data/bankAccounts";
import {
  FISCAL_FIELDS,
  PAYMENT_POLICIES,
  WHATSAPP_PAYMENT_CONFIRM_URL,
} from "./bankAccountsLabData";
import {
  AllPaymentMarksStrip,
  BankLogoMark,
  MastercardMark,
  PlinMark,
  VisaMark,
  YapeMark,
} from "./PaymentBrandIcons";

const QR_SRC = "/images/glassqr2026.webp";

/* ── 01 · Editorial Marino ──────────────────────────────────────────────── */

export const Variant01EditorialMarino: React.FC = () => (
  <VStack align="stretch" gap="8">
    <VStack align="start" gap="2">
      <Badge variant="chipInk">Información Bancaria Oficial</Badge>
      <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "3xl" }} color="text.heading">
        Cuentas Bancarias y Medios de Pago
      </Heading>
      <Text fontSize="sm" color="text.muted" maxW="2xl">
        Datos fiscales, billeteras digitales, transferencias bancarias y tarjetas autorizadas de{" "}
        <strong>{companyData.razonSocial}</strong>.
      </Text>
      <Box pt="1">
        <AllPaymentMarksStrip size="sm" />
      </Box>
    </VStack>

    {/* Identificación Fiscal */}
    <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
      {FISCAL_FIELDS.map((field) => (
        <HStack
          key={field.label}
          p="4"
          bg="surface.card"
          borderWidth="1px"
          borderColor="border.default"
          borderRadius="card"
          justify="space-between"
          gap="3"
        >
          <VStack align="start" gap="0.5" minW="0">
            <Text fontSize="xs" fontWeight="semibold" color="text.muted">
              {field.label}
            </Text>
            <Text fontSize="sm" fontWeight="700" color="text.heading" wordBreak="break-word">
              {field.value}
            </Text>
          </VStack>
          {field.copyable && <CopyButton value={field.value} label={field.label} />}
        </HStack>
      ))}
    </SimpleGrid>

    {/* Billeteras + Tarjetas */}
    <Grid templateColumns={{ base: "1fr", lg: "1.35fr 1fr" }} gap="4">
      <Box p={{ base: "5", md: "6" }} bg="bg.tint" borderWidth="1px" borderColor="border.default" borderRadius="card">
        <Flex direction={{ base: "column", sm: "row" }} align="center" gap="6">
          <Box w={{ base: "44", sm: "40" }} p="2.5" bg="white" borderRadius="card" boxShadow="sm" flexShrink={0}>
            <chakra.img src={QR_SRC} alt="QR Yape y Plin" w="full" h="auto" borderRadius="field" />
          </Box>
          <VStack align="start" gap="3" flex="1" minW="0">
            <HStack gap="2">
              <YapeMark />
              <PlinMark />
              <Badge variant="success">Sin comisión</Badge>
            </HStack>
            <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
              Yape y Plin con código QR
            </Heading>
            <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
              Escanee el QR desde su aplicación o transfiera al número oficial y envíe su constancia por WhatsApp.
            </Text>
            <HStack w="full" p="3" bg="surface.card" borderRadius="field" borderWidth="1px" borderColor="border.default" justify="space-between">
              <VStack align="start" gap="0">
                <Text fontSize="2xs" color="text.muted">Número Yape / Plin</Text>
                <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">
                  {companyData.whatsappDisplay}
                </Text>
              </VStack>
              <CopyButton value={companyData.whatsappDisplay} label="Número Yape/Plin" />
            </HStack>
          </VStack>
        </Flex>
      </Box>

      <VStack
        align="stretch"
        justify="space-between"
        p={{ base: "5", md: "6" }}
        bg="surface.card"
        borderWidth="1px"
        borderColor="border.default"
        borderRadius="card"
        gap="4"
      >
        <VStack align="start" gap="3">
          <HStack gap="2">
            <VisaMark />
            <MastercardMark />
            <Badge variant="warning">+5 % comisión</Badge>
          </HStack>
          <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
            Tarjetas de Crédito y Débito
          </Heading>
          <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
            Aceptamos Visa y Mastercard. Los pagos con tarjeta tienen un recargo administrativo del 5 % sobre el importe.
          </Text>
        </VStack>
        <Button asChild variant="whatsapp" minH="11" w="full">
          <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={16} aria-hidden="true" style={{ marginRight: 8 }} />
            Enviar comprobante por WhatsApp
          </a>
        </Button>
      </VStack>
    </Grid>

    {/* Cuentas Bancarias */}
    <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
      {bankAccountsData.map((bank) => (
        <Box key={bank.bankName} p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card">
          <HStack justify="space-between" mb="4" gap="3">
            <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} />
            <Badge variant="chip">{bank.accountType}</Badge>
          </HStack>
          <VStack align="stretch" gap="2.5">
            {bank.accounts.map((acc) => (
              <HStack key={acc.label} p="3" bg="bg.subtle" borderRadius="field" justify="space-between" gap="2">
                <VStack align="start" gap="0" minW="0">
                  <Text fontSize="2xs" color="text.muted" fontWeight="semibold">{acc.label}</Text>
                  <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">{acc.value}</Text>
                  {acc.note && <Text fontSize="2xs" color="text.muted">{acc.note}</Text>}
                </VStack>
                <CopyButton value={acc.value} label={`${bank.bankName} ${acc.label}`} />
              </HStack>
            ))}
          </VStack>
        </Box>
      ))}
    </SimpleGrid>

    {/* Políticas de pago */}
    <Box p={{ base: "5", md: "6" }} bg="bg.subtle" borderWidth="1px" borderColor="border.default" borderRadius="card">
      <HStack gap="2" mb="4">
        <ShieldCheck size={18} aria-hidden="true" />
        <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
          Políticas comerciales y de pago
        </Heading>
      </HStack>
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
        {PAYMENT_POLICIES.map((pol) => (
          <VStack key={pol.id} align="start" gap="1.5" p="3.5" bg="surface.card" borderRadius="field" borderWidth="1px" borderColor="border.subtle">
            <Badge variant="chip">{pol.badge}</Badge>
            <Text fontSize="sm" fontWeight="700" color="text.heading">{pol.title}</Text>
            <Text fontSize="xs" color="text.muted" lineHeight="relaxed">{pol.detail}</Text>
          </VStack>
        ))}
      </SimpleGrid>
    </Box>
  </VStack>
);

/* ── 02 · Bento Financiero ──────────────────────────────────────────────── */

export const Variant02BentoFinanciero: React.FC = () => (
  <VStack align="stretch" gap="5">
    <Grid templateColumns={{ base: "1fr", lg: "repeat(12, 1fr)" }} gap="4">
      {/* Tile QR protagonista */}
      <Box
        gridColumn={{ lg: "span 5" }}
        p="6"
        bg="bg.tint"
        borderRadius="modal"
        borderWidth="1px"
        borderColor="border.default"
      >
        <VStack align="stretch" gap="4" h="full" justify="space-between">
          <HStack justify="space-between">
            <HStack gap="2">
              <YapeMark />
              <PlinMark />
            </HStack>
            <Badge variant="success">0 % comisión</Badge>
          </HStack>
          <Box mx="auto" w="48" p="3" bg="white" borderRadius="card" boxShadow="md">
            <chakra.img src={QR_SRC} alt="QR oficial" w="full" h="auto" borderRadius="field" />
          </Box>
          <HStack p="3" bg="surface.card" borderRadius="field" borderWidth="1px" borderColor="border.default" justify="space-between">
            <VStack align="start" gap="0">
              <Text fontSize="2xs" color="text.muted">{companyData.razonSocial}</Text>
              <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">
                RUC {companyData.ruc}
              </Text>
            </VStack>
            <CopyButton value={companyData.ruc} label="RUC" />
          </HStack>
        </VStack>
      </Box>

      {/* Tile Bancos + Tarjetas */}
      <VStack gridColumn={{ lg: "span 7" }} align="stretch" gap="4">
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          {bankAccountsData.map((bank) => (
            <VStack
              key={bank.bankName}
              align="stretch"
              p="5"
              bg="surface.card"
              borderRadius="modal"
              borderWidth="1px"
              borderColor="border.default"
              gap="3"
            >
              <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} size="sm" />
              <Text fontSize="xs" fontWeight="semibold" color="text.muted">{bank.accountType}</Text>
              {bank.accounts.map((acc) => (
                <HStack key={acc.label} justify="space-between" p="2.5" bg="bg.subtle" borderRadius="field">
                  <Box minW="0">
                    <Text fontSize="2xs" color="text.muted">{acc.label}</Text>
                    <Text fontSize="xs" fontWeight="700" fontFamily="mono" color="text.heading">{acc.value}</Text>
                  </Box>
                  <CopyButton value={acc.value} label={acc.label} />
                </HStack>
              ))}
            </VStack>
          ))}
        </SimpleGrid>

        {/* Tile Tarjetas + Políticas clave */}
        <Box p="5" bg="surface.card" borderRadius="modal" borderWidth="1px" borderColor="border.default">
          <Flex direction={{ base: "column", sm: "row" }} justify="space-between" align={{ sm: "center" }} gap="3" mb="3">
            <HStack gap="2">
              <VisaMark />
              <MastercardMark />
              <Text fontSize="sm" fontWeight="700" color="text.heading">Tarjetas Visa y Mastercard</Text>
            </HStack>
            <Badge variant="warning">Recargo administrativo 5 %</Badge>
          </Flex>
          <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
            Para evitar el recargo del 5 %, puede abonar sin comisión mediante transferencia BBVA, Yape o Plin. Emitimos boleta o factura electrónica.
          </Text>
        </Box>

        <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
          {PAYMENT_POLICIES.slice(0, 3).map((pol) => (
            <Box key={pol.id} p="3.5" bg="bg.subtle" borderRadius="card" borderWidth="1px" borderColor="border.subtle">
              <Text fontSize="lg" fontFamily="heading" fontWeight="700" color="text.heading">{pol.badge}</Text>
              <Text fontSize="xs" fontWeight="600" color="text.heading" mt="0.5">{pol.title}</Text>
              <Text fontSize="2xs" color="text.muted" mt="1">{pol.detail}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </VStack>
    </Grid>

    <SimpleGrid columns={{ base: 1, md: 3 }} gap="3">
      {PAYMENT_POLICIES.slice(3).map((pol) => (
        <HStack key={pol.id} p="3.5" bg="surface.card" borderRadius="card" borderWidth="1px" borderColor="border.default" align="start" gap="3">
          <CheckCircle2 size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <Box>
            <Text fontSize="xs" fontWeight="700" color="text.heading">{pol.title} ({pol.badge})</Text>
            <Text fontSize="xs" color="text.muted">{pol.detail}</Text>
          </Box>
        </HStack>
      ))}
    </SimpleGrid>
  </VStack>
);

/* ── 03 · Ficha Bancaria Oficial (Comprobante) ──────────────────────────── */

export const Variant03ComprobanteCaja: React.FC = () => (
  <Box
    bg="surface.card"
    borderRadius="card"
    borderWidth="1px"
    borderColor="border.strong"
    borderTopWidth="4px"
    borderTopColor="brand.primary"
    overflow="hidden"
  >
    {/* Cabecera de ficha */}
    <Flex
      direction={{ base: "column", md: "row" }}
      justify="space-between"
      align={{ md: "center" }}
      gap="4"
      p={{ base: "5", md: "6" }}
      bg="bg.subtle"
      borderBottomWidth="1px"
      borderColor="border.default"
    >
      <VStack align="start" gap="1">
        <Text fontSize="2xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.14em" color="text.muted">
          Ficha Oficial de Cobranza y Facturación
        </Text>
        <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading">
          {companyData.razonSocial}
        </Heading>
        <Text fontSize="xs" color="text.muted">
          RUC {companyData.ruc} · {companyData.direccion}
        </Text>
      </VStack>
      <AllPaymentMarksStrip size="sm" />
    </Flex>

    {/* Tabla de cuentas copiables */}
    <VStack align="stretch" gap="0" divideY="1px" divideColor="border.subtle" px={{ base: "4", md: "6" }}>
      {bankAccountsData.flatMap((bank) =>
        bank.accounts.map((acc) => (
          <Flex
            key={`${bank.bankName}-${acc.label}`}
            py="4"
            direction={{ base: "column", sm: "row" }}
            justify="space-between"
            align={{ sm: "center" }}
            gap="3"
          >
            <HStack gap="3">
              <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} size="sm" />
              <VStack align="start" gap="0">
                <Text fontSize="xs" fontWeight="700" color="text.heading">
                  {bank.bankName} — {acc.label}
                </Text>
                <Text fontSize="xs" color="text.muted">{bank.accountType}{acc.note ? ` · ${acc.note}` : ""}</Text>
              </VStack>
            </HStack>
            <HStack gap="3" justify="space-between">
              <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">
                {acc.value}
              </Text>
              <CopyButton value={acc.value} label={`${bank.bankName} ${acc.label}`} />
            </HStack>
          </Flex>
        )),
      )}

      {/* Fila Yape/Plin + Tarjetas */}
      <Flex py="4" direction={{ base: "column", md: "row" }} justify="space-between" align={{ md: "center" }} gap="4">
        <HStack gap="3">
          <Box w="16" p="1.5" bg="white" borderRadius="field" borderWidth="1px" borderColor="border.default" flexShrink={0}>
            <chakra.img src={QR_SRC} alt="QR Yape Plin" w="full" h="auto" />
          </Box>
          <VStack align="start" gap="1">
            <HStack gap="2">
              <YapeMark size="sm" />
              <PlinMark size="sm" />
              <Text fontSize="xs" fontWeight="700" color="text.heading">{companyData.whatsappDisplay}</Text>
            </HStack>
            <HStack gap="2">
              <VisaMark size="sm" />
              <MastercardMark size="sm" />
              <Text fontSize="xs" color="text.muted">Crédito / Débito (+5 % administrativo)</Text>
            </HStack>
          </VStack>
        </HStack>
        <CopyButton value={companyData.whatsappDisplay} label="Número Yape/Plin" />
      </Flex>
    </VStack>

    {/* Cláusulas numeradas */}
    <Box p={{ base: "5", md: "6" }} bg="bg.tint" borderTopWidth="1px" borderColor="border.default">
      <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.1em" color="text.heading" mb="3">
        Condiciones comerciales vigentes
      </Text>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
        {PAYMENT_POLICIES.map((pol, idx) => (
          <Text key={pol.id} fontSize="xs" color="text.body" lineHeight="relaxed">
            <strong>{idx + 1}. {pol.title}:</strong> {pol.detail}
          </Text>
        ))}
      </SimpleGrid>
    </Box>
  </Box>
);

/* ── 04 · Dos Columnas Sticky (Pagos + Políticas) ───────────────────────── */

export const Variant04DosColumnasSticky: React.FC = () => (
  <Grid templateColumns={{ base: "1fr", lg: "1.4fr 1fr" }} gap="6" alignItems="start">
    <VStack align="stretch" gap="4">
      {/* QR y Billeteras */}
      <Box p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card">
        <HStack justify="space-between" mb="4">
          <HStack gap="2">
            <YapeMark />
            <PlinMark />
          </HStack>
          <Badge variant="success">Acreditación inmediata</Badge>
        </HStack>
        <Flex direction={{ base: "column", sm: "row" }} gap="5" align="center">
          <Box w="36" p="2" bg="white" borderRadius="card" borderWidth="1px" borderColor="border.subtle" flexShrink={0}>
            <chakra.img src={QR_SRC} alt="QR de pago" w="full" h="auto" />
          </Box>
          <VStack align="start" gap="2.5" flex="1">
            <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
              Billeteras digitales sin comisión
            </Heading>
            <Text fontSize="xs" color="text.muted">
              Escanee el QR o utilice el número oficial {companyData.whatsappDisplay}.
            </Text>
            <CopyButton value={companyData.whatsappDisplay} label="Número Yape/Plin" />
          </VStack>
        </Flex>
      </Box>

      {/* Transferencias */}
      {bankAccountsData.map((bank) => (
        <Box key={bank.bankName} p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card">
          <HStack justify="space-between" mb="3">
            <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} size="sm" />
            <Text fontSize="xs" fontWeight="semibold" color="text.muted">{bank.accountType}</Text>
          </HStack>
          <Stack gap="2">
            {bank.accounts.map((acc) => (
              <HStack key={acc.label} p="3" bg="bg.subtle" borderRadius="field" justify="space-between">
                <Box>
                  <Text fontSize="2xs" color="text.muted">{acc.label}</Text>
                  <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">{acc.value}</Text>
                </Box>
                <CopyButton value={acc.value} label={acc.label} />
              </HStack>
            ))}
          </Stack>
        </Box>
      ))}

      {/* Tarjetas */}
      <HStack p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card" justify="space-between" wrap="wrap" gap="3">
        <HStack gap="3">
          <VisaMark />
          <MastercardMark />
          <Box>
            <Text fontSize="sm" fontWeight="700" color="text.heading">Visa y Mastercard</Text>
            <Text fontSize="xs" color="text.muted">Crédito o débito con recargo administrativo del 5 %.</Text>
          </Box>
        </HStack>
        <Badge variant="warning">+5 %</Badge>
      </HStack>
    </VStack>

    {/* Columna derecha sticky: Fiscal + Políticas */}
    <VStack
      align="stretch"
      gap="4"
      p="5"
      bg="bg.tint"
      borderWidth="1px"
      borderColor="border.default"
      borderRadius="modal"
      position={{ lg: "sticky" }}
      top={{ lg: "6" }}
    >
      <VStack align="start" gap="1">
        <Badge variant="chipInk">Resumen Fiscal y Políticas</Badge>
        <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
          {companyData.razonSocial}
        </Heading>
        <HStack gap="2">
          <Text fontSize="xs" fontFamily="mono" color="text.body">RUC: {companyData.ruc}</Text>
          <CopyButton value={companyData.ruc} label="RUC" />
        </HStack>
      </VStack>

      <VStack align="stretch" gap="2.5">
        {PAYMENT_POLICIES.map((pol) => (
          <Box key={pol.id} p="3" bg="surface.card" borderRadius="field" borderWidth="1px" borderColor="border.subtle">
            <HStack justify="space-between" mb="0.5">
              <Text fontSize="xs" fontWeight="700" color="text.heading">{pol.title}</Text>
              <Badge variant="chip" size="sm">{pol.badge}</Badge>
            </HStack>
            <Text fontSize="2xs" color="text.muted">{pol.detail}</Text>
          </Box>
        ))}
      </VStack>

      <Button asChild variant="whatsapp" minH="11" w="full">
        <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" style={{ marginRight: 8 }} />
          Confirmar pago por WhatsApp
        </a>
      </Button>
    </VStack>
  </Grid>
);

/* ── 05 · Selector Interactivo por Medio de Pago ────────────────────────── */

type MethodTab = "billetera" | "banco" | "tarjeta";

export const Variant05SelectorMedioPago: React.FC = () => {
  const [method, setMethod] = useState<MethodTab>("billetera");

  return (
    <VStack align="stretch" gap="6">
      <HStack gap="2" wrap="wrap">
        <Button
          variant={method === "billetera" ? "primary" : "outline"}
          minH="11"
          onClick={() => setMethod("billetera")}
        >
          <QrCode size={16} aria-hidden="true" style={{ marginRight: 8 }} />
          Yape / Plin (0 %)
        </Button>
        <Button
          variant={method === "banco" ? "primary" : "outline"}
          minH="11"
          onClick={() => setMethod("banco")}
        >
          <Landmark size={16} aria-hidden="true" style={{ marginRight: 8 }} />
          Transferencia BBVA / BN (0 %)
        </Button>
        <Button
          variant={method === "tarjeta" ? "primary" : "outline"}
          minH="11"
          onClick={() => setMethod("tarjeta")}
        >
          <CreditCard size={16} aria-hidden="true" style={{ marginRight: 8 }} />
          Visa / Mastercard (+5 %)
        </Button>
      </HStack>

      <Box p={{ base: "5", md: "6" }} bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="modal">
        {method === "billetera" && (
          <Flex direction={{ base: "column", md: "row" }} gap="6" align="center">
            <Box w="44" p="3" bg="white" borderRadius="card" boxShadow="sm" flexShrink={0}>
              <chakra.img src={QR_SRC} alt="QR Yape Plin" w="full" h="auto" />
            </Box>
            <VStack align="start" gap="3" flex="1">
              <HStack gap="2">
                <YapeMark />
                <PlinMark />
                <Badge variant="success">Sin recargo</Badge>
              </HStack>
              <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
                Pague al instante con Yape o Plin
              </Heading>
              <Text fontSize="sm" color="text.muted">
                Escanee el QR o ingrese nuestro número oficial. Válido para anticipos del 50 % y saldos finales.
              </Text>
              <HStack gap="3">
                <Text fontSize="md" fontWeight="700" fontFamily="mono" color="text.heading">
                  {companyData.whatsappDisplay}
                </Text>
                <CopyButton value={companyData.whatsappDisplay} label="Yape/Plin" />
              </HStack>
            </VStack>
          </Flex>
        )}

        {method === "banco" && (
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
            {bankAccountsData.map((bank) => (
              <Box key={bank.bankName} p="4" bg="bg.subtle" borderRadius="card" borderWidth="1px" borderColor="border.subtle">
                <HStack justify="space-between" mb="3">
                  <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} size="sm" />
                  <Badge variant="chip">{bank.accountType}</Badge>
                </HStack>
                <VStack align="stretch" gap="2">
                  {bank.accounts.map((acc) => (
                    <HStack key={acc.label} p="2.5" bg="surface.card" borderRadius="field" justify="space-between">
                      <Box>
                        <Text fontSize="2xs" color="text.muted">{acc.label}</Text>
                        <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">{acc.value}</Text>
                      </Box>
                      <CopyButton value={acc.value} label={acc.label} />
                    </HStack>
                  ))}
                </VStack>
              </Box>
            ))}
          </SimpleGrid>
        )}

        {method === "tarjeta" && (
          <VStack align="start" gap="4">
            <HStack gap="3">
              <VisaMark />
              <MastercardMark />
              <Badge variant="warning">Recargo administrativo del 5 %</Badge>
            </HStack>
            <Heading as="h3" fontFamily="heading" fontSize="xl" color="text.heading">
              Pago presencial o enlace con tarjeta
            </Heading>
            <Text fontSize="sm" color="text.muted" maxW="2xl">
              Aceptamos tarjetas de crédito y débito Visa y Mastercard. De acuerdo con nuestra política comercial, los pagos con tarjeta incluyen un recargo administrativo del 5 %. Solicite la habilitación al confirmar su presupuesto.
            </Text>
            <Button asChild variant="whatsapp" minH="11">
              <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} aria-hidden="true" style={{ marginRight: 8 }} />
                Coordinar pago con tarjeta
              </a>
            </Button>
          </VStack>
        )}
      </Box>

      {/* Tira compacta de políticas + RUC */}
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="3">
        <HStack p="3.5" bg="bg.tint" borderRadius="card" justify="space-between">
          <HStack gap="2">
            <Building2 size={16} aria-hidden="true" />
            <Box>
              <Text fontSize="2xs" color="text.muted">RUC Oficial</Text>
              <Text fontSize="xs" fontWeight="700" fontFamily="mono" color="text.heading">{companyData.ruc}</Text>
            </Box>
          </HStack>
          <CopyButton value={companyData.ruc} label="RUC" />
        </HStack>
        {PAYMENT_POLICIES.slice(0, 2).map((pol) => (
          <Box key={pol.id} p="3.5" bg="bg.subtle" borderRadius="card" borderWidth="1px" borderColor="border.subtle">
            <Text fontSize="xs" fontWeight="700" color="text.heading">{pol.title} ({pol.badge})</Text>
            <Text fontSize="2xs" color="text.muted" mt="0.5">{pol.detail}</Text>
          </Box>
        ))}
      </SimpleGrid>
    </VStack>
  );
};
