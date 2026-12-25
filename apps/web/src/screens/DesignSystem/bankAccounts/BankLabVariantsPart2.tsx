"use client";

/**
 * @file BankLabVariantsPart2.tsx
 * @description Variantes 06 a 10 del laboratorio de `/cuentas-bancarias`:
 * 06 Guía en 3 Pasos · 07 Tarjetas tipo Wallet · 08 Compacta Móvil First ·
 * 09 Corporativo y Empresas · 10 Hero Marino + Azul Hielo.
 */

import React from "react";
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
  CheckCircle2,
  FileText,
  Mail,
  MessageCircle,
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

/* ── 06 · Guía en 3 Pasos ───────────────────────────────────────────────── */

export const Variant06FlujoTresPasos: React.FC = () => (
  <VStack align="stretch" gap="6">
    <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
      {[
        {
          step: "Paso 01",
          title: "Confirme su presupuesto",
          desc: "Tiene 24 horas de vigencia. Se requiere 50 % de anticipo para iniciar fabricación e instalación (plazo estimado: 12 días hábiles).",
        },
        {
          step: "Paso 02",
          title: "Realice el abono",
          desc: "Sin comisión por transferencia BBVA, Yape o Plin. Con Visa o Mastercard aplica recargo administrativo del 5 %.",
        },
        {
          step: "Paso 03",
          title: "Envíe su comprobante",
          desc: "Comparta la constancia por WhatsApp o correo para emitir su Boleta o Factura electrónica y agendar la instalación.",
        },
      ].map((s) => (
        <VStack key={s.step} align="start" gap="2" p="5" bg="bg.tint" borderRadius="card" borderWidth="1px" borderColor="border.default">
          <Badge variant="chipInk">{s.step}</Badge>
          <Heading as="h3" fontFamily="heading" fontSize="md" color="text.heading">{s.title}</Heading>
          <Text fontSize="xs" color="text.muted" lineHeight="relaxed">{s.desc}</Text>
        </VStack>
      ))}
    </SimpleGrid>

    <Grid templateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap="4">
      <Box p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card">
        <HStack justify="space-between" mb="4">
          <HStack gap="2">
            <YapeMark />
            <PlinMark />
            <VisaMark size="sm" />
            <MastercardMark size="sm" />
          </HStack>
          <Badge variant="chip">Rápido</Badge>
        </HStack>
        <Flex direction={{ base: "column", sm: "row" }} gap="4" align="center">
          <Box w="32" p="2" bg="white" borderRadius="field" borderWidth="1px" borderColor="border.subtle" flexShrink={0}>
            <chakra.img src={QR_SRC} alt="QR de pago" w="full" h="auto" />
          </Box>
          <VStack align="start" gap="2" flex="1">
            <Text fontSize="xs" color="text.muted">Yape / Plin sin comisión al:</Text>
            <HStack gap="2">
              <Text fontSize="md" fontWeight="700" fontFamily="mono" color="text.heading">{companyData.whatsappDisplay}</Text>
              <CopyButton value={companyData.whatsappDisplay} label="Número" />
            </HStack>
            <Text fontSize="2xs" color="text.muted">Visa / Mastercard: +5 % administrativo.</Text>
          </VStack>
        </Flex>
      </Box>

      <VStack align="stretch" gap="3">
        {bankAccountsData.map((bank) => (
          <Box key={bank.bankName} p="4" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card">
            <HStack justify="space-between" mb="2">
              <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} size="sm" />
              <Text fontSize="2xs" color="text.muted">{bank.accountType}</Text>
            </HStack>
            <Stack gap="1.5">
              {bank.accounts.map((acc) => (
                <HStack key={acc.label} justify="space-between" p="2" bg="bg.subtle" borderRadius="field">
                  <Text fontSize="xs" fontFamily="mono" fontWeight="700" color="text.heading">
                    {acc.label}: {acc.value}
                  </Text>
                  <CopyButton value={acc.value} label={acc.label} />
                </HStack>
              ))}
            </Stack>
          </Box>
        ))}
      </VStack>
    </Grid>

    <HStack p="4" bg="bg.subtle" borderRadius="card" borderWidth="1px" borderColor="border.default" justify="space-between" wrap="wrap" gap="3">
      <Text fontSize="xs" color="text.body">
        <strong>Garantía de 3 meses</strong> en toda venta de productos o instalación · Emitimos Boleta y Factura electrónica.
      </Text>
      <Button asChild variant="whatsapp" size="sm" minH="11">
        <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={15} aria-hidden="true" style={{ marginRight: 6 }} />
          Enviar constancia
        </a>
      </Button>
    </HStack>
  </VStack>
);

/* ── 07 · Tarjetas tipo Wallet ──────────────────────────────────────────── */

export const Variant07TarjetasWallet: React.FC = () => (
  <VStack align="stretch" gap="6">
    <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
      {/* Tarjeta BBVA Marino */}
      <VStack
        align="stretch"
        justify="space-between"
        p="6"
        bg="brand.primary"
        color="white"
        borderRadius="modal"
        gap="5"
      >
        <HStack justify="space-between">
          <BankLogoMark bank="bbva" size="sm" />
          <Badge variant="chip">Cuenta Corriente Soles</Badge>
        </HStack>
        <VStack align="stretch" gap="2.5">
          {bankAccountsData[0].accounts.map((acc) => (
            <HStack key={acc.label} justify="space-between" p="3" bg="whiteAlpha.100" borderRadius="field">
              <Box>
                <Text fontSize="2xs" color="whiteAlpha.800">{acc.label}</Text>
                <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="white">{acc.value}</Text>
              </Box>
              <CopyButton value={acc.value} label={`BBVA ${acc.label}`} />
            </HStack>
          ))}
        </VStack>
        <Text fontSize="2xs" color="whiteAlpha.800">
          Titular: {companyData.razonSocial} · RUC {companyData.ruc}
        </Text>
      </VStack>

      {/* Tarjeta Billeteras + QR */}
      <VStack
        align="stretch"
        justify="space-between"
        p="6"
        bg="bg.tint"
        borderWidth="1px"
        borderColor="border.default"
        borderRadius="modal"
        gap="4"
      >
        <HStack justify="space-between">
          <HStack gap="2">
            <YapeMark />
            <PlinMark />
          </HStack>
          <Badge variant="success">Sin comisión</Badge>
        </HStack>
        <Flex align="center" gap="4">
          <Box w="28" p="2" bg="white" borderRadius="card" boxShadow="sm" flexShrink={0}>
            <chakra.img src={QR_SRC} alt="QR Yape Plin" w="full" h="auto" />
          </Box>
          <VStack align="start" gap="1.5">
            <Text fontSize="sm" fontWeight="700" color="text.heading">Depósito directo con QR</Text>
            <Text fontSize="xs" fontFamily="mono" fontWeight="700" color="text.heading">{companyData.whatsappDisplay}</Text>
            <CopyButton value={companyData.whatsappDisplay} label="Yape/Plin" />
          </VStack>
        </Flex>
      </VStack>

      {/* Tarjeta Banco de la Nación */}
      <VStack align="stretch" justify="space-between" p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="modal" gap="4">
        <HStack justify="space-between">
          <BankLogoMark bank="bn" size="sm" />
          <Badge variant="chip">Detracciones</Badge>
        </HStack>
        <HStack justify="space-between" p="3" bg="bg.subtle" borderRadius="field">
          <Box>
            <Text fontSize="2xs" color="text.muted">Cuenta de Detracciones</Text>
            <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">
              {bankAccountsData[1].accounts[0].value}
            </Text>
          </Box>
          <CopyButton value={bankAccountsData[1].accounts[0].value} label="Detracciones" />
        </HStack>
        <Text fontSize="2xs" color="text.muted">Obligatorio para facturas sujetas a detracción.</Text>
      </VStack>

      {/* Tarjeta Visa / Mastercard */}
      <VStack align="stretch" justify="space-between" p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="modal" gap="4">
        <HStack justify="space-between">
          <HStack gap="2">
            <VisaMark />
            <MastercardMark />
          </HStack>
          <Badge variant="warning">+5 % recargo</Badge>
        </HStack>
        <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
          Aceptamos pagos con tarjeta de crédito o débito Visa y Mastercard con un recargo administrativo del 5 %.
        </Text>
        <Button asChild variant="outline" size="sm" minH="11" w="full">
          <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
            Solicitar enlace o POS
          </a>
        </Button>
      </VStack>
    </SimpleGrid>

    <SimpleGrid columns={{ base: 2, md: 3 }} gap="3">
      {PAYMENT_POLICIES.map((pol) => (
        <Box key={pol.id} p="3" bg="bg.subtle" borderRadius="field" borderWidth="1px" borderColor="border.subtle">
          <Text fontSize="xs" fontWeight="700" color="text.heading">{pol.title} · {pol.badge}</Text>
          <Text fontSize="2xs" color="text.muted" mt="0.5">{pol.detail}</Text>
        </Box>
      ))}
    </SimpleGrid>
  </VStack>
);

/* ── 08 · Compacta Móvil First ──────────────────────────────────────────── */

export const Variant08MovilCompacta: React.FC = () => (
  <Box maxW="xl" mx="auto" w="full">
    <VStack align="stretch" gap="3.5" p={{ base: "4", md: "6" }} bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="modal">
      <HStack justify="space-between" align="start">
        <Box>
          <Text fontSize="2xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.12em" color="text.muted">
            Pago rápido
          </Text>
          <Heading as="h2" fontFamily="heading" fontSize="xl" color="text.heading">
            Cuentas oficiales
          </Heading>
        </Box>
        <CopyButton value={companyData.ruc} label="RUC" />
      </HStack>

      <AllPaymentMarksStrip size="sm" />

      {/* Bloque QR compacto */}
      <HStack p="3.5" bg="bg.tint" borderRadius="card" gap="4" align="center">
        <Box w="24" p="1.5" bg="white" borderRadius="field" flexShrink={0}>
          <chakra.img src={QR_SRC} alt="QR móvil" w="full" h="auto" />
        </Box>
        <VStack align="start" gap="1" flex="1" minW="0">
          <Text fontSize="xs" fontWeight="700" color="text.heading">Yape / Plin (0 % comisión)</Text>
          <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">{companyData.whatsappDisplay}</Text>
          <CopyButton value={companyData.whatsappDisplay} label="Número" />
        </VStack>
      </HStack>

      {/* Lista ultra-compacta de cuentas */}
      {bankAccountsData.flatMap((bank) =>
        bank.accounts.map((acc) => (
          <HStack
            key={`${bank.bankName}-${acc.label}`}
            p="3"
            bg="bg.subtle"
            borderRadius="field"
            justify="space-between"
            gap="2"
          >
            <Box minW="0">
              <Text fontSize="2xs" color="text.muted" fontWeight="semibold">
                {bank.bankName} · {acc.label}
              </Text>
              <Text fontSize="xs" fontWeight="700" fontFamily="mono" color="text.heading">
                {acc.value}
              </Text>
            </Box>
            <CopyButton value={acc.value} label={acc.label} />
          </HStack>
        )),
      )}

      {/* Tarjetas + Políticas en chips */}
      <Box p="3" bg="bg.subtle" borderRadius="field">
        <Text fontSize="xs" fontWeight="700" color="text.heading" mb="2">
          Condiciones rápidas
        </Text>
        <HStack gap="1.5" wrap="wrap">
          {PAYMENT_POLICIES.map((pol) => (
            <Badge key={pol.id} variant="chip" size="sm">
              {pol.title}: {pol.badge}
            </Badge>
          ))}
        </HStack>
      </Box>

      <Button asChild variant="whatsapp" minH="12" w="full">
        <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" style={{ marginRight: 8 }} />
          Enviar constancia por WhatsApp
        </a>
      </Button>
    </VStack>
  </Box>
);

/* ── 09 · Corporativo y Empresas (Detracciones) ─────────────────────────── */

export const Variant09CorporativoDetracciones: React.FC = () => (
  <VStack align="stretch" gap="5">
    {/* Banda de datos tributarios */}
    <Box p="5" bg="surface.card" borderWidth="1px" borderColor="border.strong" borderRadius="card">
      <HStack justify="space-between" wrap="wrap" gap="3" mb="4">
        <HStack gap="2">
          <FileText size={18} aria-hidden="true" />
          <Heading as="h2" fontFamily="heading" fontSize="lg" color="text.heading">
            Datos Tributarios para Proveedores y Empresas (SUNAT)
          </Heading>
        </HStack>
        <Badge variant="chipInk">Boleta / Factura Electrónica</Badge>
      </HStack>
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="3">
        {FISCAL_FIELDS.map((f) => (
          <Box key={f.label} p="3" bg="bg.subtle" borderRadius="field">
            <Text fontSize="2xs" color="text.muted">{f.label}</Text>
            <Text fontSize="xs" fontWeight="700" color="text.heading" mt="0.5" wordBreak="break-word">
              {f.value}
            </Text>
            {f.copyable && (
              <Box mt="2">
                <CopyButton value={f.value} label={f.label} />
              </Box>
            )}
          </Box>
        ))}
      </SimpleGrid>
    </Box>

    {/* Detracciones destacada + BBVA */}
    <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
      <Box p="5" bg="bg.tint" borderWidth="1px" borderColor="border.strong" borderRadius="card">
        <HStack justify="space-between" mb="3">
          <BankLogoMark bank="bn" />
          <Badge variant="info">Detracciones SUNAT</Badge>
        </HStack>
        <Text fontSize="xs" color="text.body" mb="3">
          Cuenta obligatoria para abonos de detracción en facturas de servicios de instalación y obras corporativas.
        </Text>
        <HStack p="3" bg="surface.card" borderRadius="field" justify="space-between">
          <Text fontSize="md" fontWeight="700" fontFamily="mono" color="text.heading">
            {bankAccountsData[1].accounts[0].value}
          </Text>
          <CopyButton value={bankAccountsData[1].accounts[0].value} label="Cuenta Detracciones" />
        </HStack>
      </Box>

      <Box p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card">
        <HStack justify="space-between" mb="3">
          <BankLogoMark bank="bbva" />
          <Badge variant="success">Cuenta Corriente Soles</Badge>
        </HStack>
        <Stack gap="2">
          {bankAccountsData[0].accounts.map((acc) => (
            <HStack key={acc.label} p="2.5" bg="bg.subtle" borderRadius="field" justify="space-between">
              <Box>
                <Text fontSize="2xs" color="text.muted">{acc.label}</Text>
                <Text fontSize="sm" fontWeight="700" fontFamily="mono" color="text.heading">{acc.value}</Text>
              </Box>
              <CopyButton value={acc.value} label={acc.label} />
            </HStack>
          ))}
        </Stack>
      </Box>
    </SimpleGrid>

    {/* Otros medios + Condiciones contractuales */}
    <Grid templateColumns={{ base: "1fr", lg: "1fr 1.6fr" }} gap="4">
      <VStack align="stretch" p="5" bg="surface.card" borderWidth="1px" borderColor="border.default" borderRadius="card" gap="3">
        <Text fontSize="xs" fontWeight="700" color="text.heading">Otros medios habilitados</Text>
        <HStack gap="2" wrap="wrap">
          <YapeMark size="sm" />
          <PlinMark size="sm" />
          <VisaMark size="sm" />
          <MastercardMark size="sm" />
        </HStack>
        <Text fontSize="xs" color="text.muted">
          Yape / Plin ({companyData.whatsappDisplay}) sin comisión. Tarjetas Visa y Mastercard con recargo del 5 %.
        </Text>
        <HStack gap="2" fontSize="xs" color="text.body">
          <Mail size={14} aria-hidden="true" />
          <Text>{companyData.contactEmail}</Text>
        </HStack>
      </VStack>

      <Box p="5" bg="bg.subtle" borderWidth="1px" borderColor="border.default" borderRadius="card">
        <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em" color="text.heading" mb="3">
          Políticas contractuales vigentes
        </Text>
        <SimpleGrid columns={{ base: 1, sm: 2 }} gap="2.5">
          {PAYMENT_POLICIES.map((pol) => (
            <HStack key={pol.id} align="start" gap="2">
              <CheckCircle2 size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: 3 }} />
              <Text fontSize="xs" color="text.body">
                <strong>{pol.title} ({pol.badge}):</strong> {pol.detail}
              </Text>
            </HStack>
          ))}
        </SimpleGrid>
      </Box>
    </Grid>
  </VStack>
);

/* ── 10 · Hero Marino + Azul Hielo ──────────────────────────────────────── */

export const Variant10HeroMarinoHielo: React.FC = () => (
  <VStack align="stretch" gap="0" borderRadius="modal" overflow="hidden" borderWidth="1px" borderColor="border.default">
    {/* Hero Marino */}
    <Box p={{ base: "6", md: "8" }} bg="brand.primary" color="white">
      <Grid templateColumns={{ base: "1fr", md: "1.4fr 0.8fr" }} gap="6" alignItems="center">
        <VStack align="start" gap="4">
          <Badge variant="chip">Pagos seguros y verificados</Badge>
          <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "3xl" }} color="white" lineHeight="tight">
            Medios de Pago Oficiales
          </Heading>
          <Text fontSize="sm" color="whiteAlpha.800" maxW="lg">
            Pague sin comisión con transferencia BBVA, Yape o Plin, o elija tarjeta Visa/Mastercard (+5 %). Todas sus operaciones incluyen Boleta o Factura electrónica y 3 meses de garantía.
          </Text>
          <AllPaymentMarksStrip size="md" />
          <HStack gap="3" wrap="wrap" pt="1">
            <Button asChild variant="whatsapp" minH="11">
              <a href={WHATSAPP_PAYMENT_CONFIRM_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} aria-hidden="true" style={{ marginRight: 8 }} />
                Enviar constancia
              </a>
            </Button>
          </HStack>
        </VStack>

        <VStack align="center" gap="2.5" p="4" bg="white" borderRadius="card" color="brand.ink">
          <chakra.img src={QR_SRC} alt="QR Oficial GYA" w="44" h="auto" borderRadius="field" />
          <Text fontSize="xs" fontWeight="700" color="brand.ink">
            Yape / Plin · {companyData.whatsappDisplay}
          </Text>
          <Text fontSize="2xs" color="gray.600">
            RUC {companyData.ruc}
          </Text>
        </VStack>
      </Grid>
    </Box>

    {/* Cuerpo Azul Hielo + Tarjetas blancas */}
    <Box p={{ base: "5", md: "8" }} bg="bg.tint">
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4" mb="6">
        {bankAccountsData.map((bank) => (
          <Box key={bank.bankName} p="5" bg="surface.card" borderRadius="card" borderWidth="1px" borderColor="border.default">
            <HStack justify="space-between" mb="3">
              <BankLogoMark bank={bank.bankName.includes("BBVA") ? "bbva" : "bn"} size="sm" />
              <Text fontSize="xs" fontWeight="600" color="text.muted">{bank.accountType}</Text>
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
      </SimpleGrid>

      <Box p="5" bg="surface.card" borderRadius="card" borderWidth="1px" borderColor="border.default">
        <HStack gap="2" mb="3">
          <ShieldCheck size={18} aria-hidden="true" />
          <Heading as="h3" fontFamily="heading" fontSize="md" color="text.heading">
            Políticas oficiales de {companyData.razonSocial}
          </Heading>
        </HStack>
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="3">
          {PAYMENT_POLICIES.map((pol) => (
            <Box key={pol.id} p="3" bg="bg.subtle" borderRadius="field">
              <HStack justify="space-between" mb="1">
                <Text fontSize="xs" fontWeight="700" color="text.heading">{pol.title}</Text>
                <Badge variant="chip" size="sm">{pol.badge}</Badge>
              </HStack>
              <Text fontSize="2xs" color="text.muted">{pol.detail}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    </Box>
  </VStack>
);

/* ── 11 · Editorial Bento Marino (Combinación 01 + 02) ──────────────────── */

export const Variant11EditorialBento: React.FC = () => (
  <VStack align="stretch" gap="7">
    {/* Cabecera Editorial (de 01) */}
    <Flex
      direction={{ base: "column", md: "row" }}
      justify="space-between"
      align={{ md: "flex-end" }}
      gap="4"
    >
      <VStack align="start" gap="2" maxW="2xl">
        <Badge variant="chipInk">Información Bancaria Oficial</Badge>
        <Heading as="h2" fontFamily="heading" fontSize={{ base: "2xl", md: "3xl" }} color="text.heading">
          Cuentas Bancarias y Medios de Pago
        </Heading>
        <Text fontSize="sm" color="text.muted">
          Datos fiscales, billeteras digitales, cuentas bancarias y tarjetas autorizadas de{" "}
          <strong>{companyData.razonSocial}</strong>.
        </Text>
      </VStack>
      <AllPaymentMarksStrip size="sm" />
    </Flex>

    {/* Identificación Fiscal copiable (de 01) */}
    <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="3">
      {FISCAL_FIELDS.map((field) => (
        <HStack
          key={field.label}
          p="3.5"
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

    {/* Fila 1: Billeteras QR y Pago con Tarjeta (misma jerarquía 50/50) */}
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
              <chakra.img src={QR_SRC} alt="QR Yape y Plin" w="full" h="auto" borderRadius="field" />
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
            <Text fontSize="2xs" color="text.muted">Titular verificado del QR</Text>
            <Text fontSize="xs" fontWeight="700" color="text.heading" wordBreak="break-word">
              {companyData.razonSocial}
            </Text>
          </VStack>
          <CopyButton value={companyData.ruc} label="RUC" />
        </HStack>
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

    {/* Fila 2: Cuentas Bancarias BBVA y Banco de la Nación (misma jerarquía 50/50) */}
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
                <Text fontSize="2xs" color="text.muted">Titular de la cuenta</Text>
                <Text fontSize="xs" fontWeight="700" color="text.heading" wordBreak="break-word">
                  {companyData.razonSocial}
                </Text>
              </VStack>
              <CopyButton value={companyData.ruc} label="RUC" />
            </HStack>
          </VStack>
        );
      })}
    </SimpleGrid>

    {/* Bloque de Políticas Comerciales (de 01 + pills de 02) */}
    <Box p={{ base: "5", md: "6" }} bg="bg.subtle" borderWidth="1px" borderColor="border.default" borderRadius="modal">
      <HStack justify="space-between" wrap="wrap" gap="2" mb="4">
        <HStack gap="2">
          <ShieldCheck size={18} aria-hidden="true" />
          <Heading as="h3" fontFamily="heading" fontSize="lg" color="text.heading">
            Políticas comerciales y de pago
          </Heading>
        </HStack>
        <Badge variant="chip">Condiciones vigentes</Badge>
      </HStack>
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
            <HStack justify="space-between" w="full" align="center">
              <Text fontSize="sm" fontWeight="700" color="text.heading">{pol.title}</Text>
              <Badge variant="chip" size="sm">{pol.badge}</Badge>
            </HStack>
            <Text fontSize="xs" color="text.muted" lineHeight="relaxed">
              {pol.detail}
            </Text>
          </VStack>
        ))}
      </SimpleGrid>
    </Box>
  </VStack>
);
