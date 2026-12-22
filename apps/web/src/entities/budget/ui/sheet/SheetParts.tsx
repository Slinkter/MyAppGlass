/**
 * @file SheetParts.tsx
 * @description Bloques de la hoja 1 del presupuesto (diseño de Figma, nodo 21:2). Los usa la hoja de
 * solo lectura (detalle y PDF) y el editor, que reemplaza solo el cliente y la tabla por campos.
 * Colores por tokens `sheet.*`; la hoja es papel y no cambia con el modo oscuro.
 * @module entities/budget/ui/sheet
 */
import React from "react";
import { Box, HStack, Text, VStack, chakra } from "@chakra-ui/react";
import { SHEET_COMPANY, SHEET_PAYMENT } from "@/shared/config/company";
import { vanoEsquema } from "@gya/shared/lib/vano-dibujo";
import { TERMS_FIRST_COLUMN } from "@gya/shared/lib/hoja-presupuesto";
import { sheetSoles } from "../../lib/sheetLayout";
import type { CroquisCard, SheetModelItem } from "../../lib/sheetModel";
import { SHEET_COLS, rem } from "./sheetUnits";
import { SheetVanoDrawing } from "./SheetVanoDrawing";

const LABEL = { fontSize: rem(12), fontWeight: "600", color: "sheet.soft", letterSpacing: rem(0.4) } as const;

/** Hoja de papel A4 (794 px de diseño). La altura mínima es la de un A4; si el contenido crece, sigue en otra hoja al imprimir. */
export const SheetPaper: React.FC<React.PropsWithChildren<{ label?: string; paperRef?: React.Ref<HTMLDivElement> }>> = ({ children, label, paperRef }) => (
  <Box
    ref={paperRef}
    className="budget-sheet-page"
    role="group"
    aria-label={label}
    bg="sheet.paper"
    color="sheet.ink"
    boxShadow="md"
    mx="auto"
    mb="4"
    w="full"
    maxW={rem(794)}
    minH={{ md: "297mm" }}
    px={{ base: "3", md: rem(44) }}
    py={rem(40)}
    display="flex"
    flexDirection="column"
    gap={rem(12)}
  >
    {children}
  </Box>
);

export const SheetHeader: React.FC<{ numero: string; fecha: string }> = ({ numero, fecha }) => (
  <>
    <HStack justify="space-between" align="start" wrap="wrap" gap="4">
      <HStack gap={rem(12)} align="center" minW="0">
        <chakra.img src={SHEET_COMPANY.logo} alt={`Logo de ${SHEET_COMPANY.nombre}`} w={rem(54)} h={rem(54)} flexShrink={0} />
        <VStack align="start" gap={rem(2)} minW="0">
          <Text fontSize={rem(13)} fontWeight="700">
            {SHEET_COMPANY.nombre}
          </Text>
          <Text className="sheet-print-xs" fontSize={rem(12)} color="sheet.soft">
            {SHEET_COMPANY.giro} · R.U.C. {SHEET_COMPANY.ruc}
          </Text>
          <Text className="sheet-print-xs" fontSize={rem(12)} color="sheet.soft">
            {SHEET_COMPANY.direccion}
          </Text>
          <Text className="sheet-print-xs" fontSize={rem(12)} color="sheet.soft">
            {SHEET_COMPANY.telefono} · {SHEET_COMPANY.web}
          </Text>
        </VStack>
      </HStack>
      <VStack className="sheet-head-right" align={{ base: "start", md: "end" }} ml={{ md: "auto" }} gap={rem(3)}>
        <Text fontFamily="heading" fontSize={rem(28)} fontWeight="700" color="sheet.red" letterSpacing={rem(1)} lineHeight="1.1">
          PRESUPUESTO
        </Text>
        <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="600">
          N.º {numero}
        </Text>
        <Text className="sheet-print-sm" fontSize={rem(12)} color="sheet.soft">
          {fecha}
        </Text>
      </VStack>
    </HStack>
    <Box h={rem(2)} bg="sheet.navy" w="full" />
  </>
);

export const SheetField: React.FC<React.PropsWithChildren<{ label: string; grow?: boolean }>> = ({ label, grow, children }) => (
  <VStack align="start" gap={rem(2)} flex={grow ? "1" : undefined} minW={grow ? "0" : undefined}>
    <Text className="sheet-print-xs" {...LABEL}>{label}</Text>
    {children}
  </VStack>
);

/** Tarjeta "Cliente" de solo lectura: dos filas, nombre y DNI/RUC arriba, dirección y teléfono abajo. */
export const SheetClientCard: React.FC<{ nombre: string; dniRuc: string; telefono: string; direccion: string }> = (p) => (
  <ClientCardFrame
    cliente={<Text fontFamily="heading" fontSize={rem(19)} fontWeight="600" color="sheet.navy">{p.nombre}</Text>}
    dniRuc={<Text className="sheet-print-sm" fontSize={rem(12)}>{p.dniRuc}</Text>}
    direccion={<Text className="sheet-print-sm" fontSize={rem(12)}>{p.direccion}</Text>}
    telefono={<Text className="sheet-print-sm" fontSize={rem(12)}>{p.telefono}</Text>}
  />
);

/** Datos del cliente (2 × 2), sin caja ni fondo; el editor pone campos en cada celda. */
export const ClientCardFrame: React.FC<{
  cliente: React.ReactNode;
  dniRuc: React.ReactNode;
  direccion: React.ReactNode;
  telefono: React.ReactNode;
}> = (p) => (
  <Box
    className="sheet-client-grid"
    display="grid"
    gridTemplateColumns={{ base: "1fr", md: `1fr ${rem(190)}` }}
    columnGap={{ base: "4", md: rem(28) }}
    rowGap="2"
  >
    <SheetField label="CLIENTE" grow>{p.cliente}</SheetField>
    <SheetField label="DNI / RUC">{p.dniRuc}</SheetField>
    <SheetField label="DIRECCIÓN" grow>{p.direccion}</SheetField>
    <SheetField label="TELÉFONO">{p.telefono}</SheetField>
  </Box>
);

export const SheetDetailTitle: React.FC = () => (
  <HStack justify="space-between" align="baseline" wrap="wrap" gap="2">
    <Text fontFamily="heading" fontSize={rem(15)} fontWeight="600" color="sheet.navy">
      Detalle del presupuesto
    </Text>
    <Text className="sheet-print-xs" fontSize={rem(12)} fontWeight="600" color="sheet.soft" letterSpacing={rem(0.8)}>
      SUMINISTRO + INSTALACIÓN
    </Text>
  </HStack>
);

/** Cabecera de la tabla: barra suave con DESCRIPCIÓN, CANT. e IMPORTE. */
export const SheetTableHead: React.FC<{ descripcion?: string }> = ({ descripcion = "DESCRIPCIÓN" }) => (
  <HStack className="sheet-print-xs" gap={rem(10)} px={rem(12)} py={rem(8)} bg="sheet.tint" borderRadius="lg" {...LABEL}>
    <Text flex="1">{descripcion}</Text>
    <Text w={SHEET_COLS.cant} textAlign="center">CANT.</Text>
    <Text w={SHEET_COLS.importe} textAlign="right">IMPORTE</Text>
  </HStack>
);

/** Tabla del cliente: número, título, detalle, cantidad e importe. El dibujo va solo en el Anexo. */
export const SheetItemsTable: React.FC<{ items: SheetModelItem[] }> = ({ items }) => (
  <Box w="full">
    <SheetTableHead />
    {items.map((it) => (
      <HStack key={it.n} gap={rem(10)} px={rem(12)} py={rem(12)} borderBottom="1px solid" borderColor="sheet.line" align="center" css={{ breakInside: "avoid" }}>
        <VStack flex="1" minW="0" align="start" gap={rem(3)}>
          <Text className="sheet-print-xs" fontSize={rem(12)} color="sheet.soft">{it.n}</Text>
          <Text fontFamily="heading" fontSize={rem(15)} fontWeight="700" color="sheet.navy" lineHeight="1.2">{it.titulo}</Text>
          {it.detalle && (
            <Text className="sheet-print-sm" fontSize={rem(12)} color="sheet.soft" lineHeight={rem(16)}>
              {it.detalle}
            </Text>
          )}
        </VStack>
        <Text className="sheet-print-sm" w={SHEET_COLS.cant} fontSize={rem(12)} textAlign="center">{it.cantidad}</Text>
        <Text w={SHEET_COLS.importe} fontSize={rem(12)} fontWeight="700" textAlign="right" css={{ fontVariantNumeric: "tabular-nums" }}>
          {sheetSoles(it.importe)}
        </Text>
      </HStack>
    ))}
  </Box>
);

/** Bloque sin caja: título y texto bajo un filete, para no llenar la hoja de recuadros. */
export const SheetSection: React.FC<React.PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <VStack align="stretch" gap="1" borderTop="1px solid" borderColor="sheet.line" pt="3" css={{ breakInside: "avoid" }}>
    <Text className="sheet-print-xs" fontSize={rem(12)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)}>
      {title}
    </Text>
    {children}
  </VStack>
);

export const SheetNotes: React.FC<{ notas: string }> = ({ notas }) =>
  notas ? (
    <SheetSection title="NOTAS">
      <Text className="sheet-print-xs" fontSize={rem(12)} lineHeight={rem(17)} whiteSpace="pre-line">{notas}</Text>
    </SheetSection>
  ) : null;

/** Total a pagar, en una sola barra: la forma de pago se explica en los términos y en el bloque de pago. */
export const SheetTotal: React.FC<{ total: number }> = ({ total }) => (
  <HStack justify="space-between" align="center" bg="sheet.navy" color="sheet.paper" borderRadius="lg" px="4" py="3" css={{ breakInside: "avoid" }}>
    <VStack align="start" gap={rem(1)}>
      <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="700" letterSpacing={rem(0.4)} whiteSpace="nowrap">TOTAL A PAGAR</Text>
      <Text className="sheet-print-xs" fontSize={rem(12)}>Incluye IGV</Text>
    </VStack>
    <Text fontFamily="heading" fontSize={{ base: rem(22), md: rem(28) }} fontWeight="700" lineHeight="1.1" css={{ fontVariantNumeric: "tabular-nums" }}>
      {sheetSoles(total)}
    </Text>
  </HStack>
);

/** Términos y condiciones. Cada cláusula puede ser texto o, en el editor, un campo escrito en su sitio. */
export const SheetTerms: React.FC<{ terms: React.ReactNode[] }> = ({ terms }) => {
  const col = (list: React.ReactNode[], from: number) => (
    <VStack flex="1" align="stretch" gap="1" minW="0">
      {list.map((t, i) => (
        <HStack className="sheet-print-xs" key={from + i} align="baseline" gap={rem(4)} fontSize={rem(12)} lineHeight={rem(17)}>
          <Text as="span" flexShrink={0}>{from + i + 1}.</Text>
          <Box flex="1" minW="0">{t}</Box>
        </HStack>
      ))}
    </VStack>
  );
  return (
    <SheetSection title="TÉRMINOS Y CONDICIONES">
      <HStack className="sheet-terms-cols" align="start" gap={rem(20)} flexDirection={{ base: "column", md: "row" }}>
        {col(terms.slice(0, TERMS_FIRST_COLUMN), 0)}
        {col(terms.slice(TERMS_FIRST_COLUMN), TERMS_FIRST_COLUMN)}
      </HStack>
    </SheetSection>
  );
};

const PayTitle: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Text className="sheet-print-xs" fontSize={rem(12)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)}>
    {children}
  </Text>
);

/** Cómo pagar: QR con Yape o Plin y transferencia. No lleva montos: el monto lo marca el presupuesto. */
export const SheetPayQr: React.FC = () => {
  const { qr, billeteras, transferencia } = SHEET_PAYMENT;
  return (
    <HStack className="sheet-qr" align="center" gap="4" border="1px solid" borderColor="sheet.line" borderRadius="lg" px="4" py="3" wrap={{ base: "wrap", md: "nowrap" }} css={{ breakInside: "avoid" }}>
      <Box className="sheet-qr-code" bg="sheet.paper" w={{ base: rem(88), sm: rem(104) }} h={{ base: rem(88), sm: rem(104) }} maxW="full" flexShrink={0} overflow="hidden">
        <chakra.img src={qr.src} alt={qr.alt} w="full" h="full" maxW="full" maxH="full" objectFit="contain" display="block" />
      </Box>
      <VStack className="sheet-qr-info" flex="1" align="start" gap="2" minW="0">
        <PayTitle>PAGA POR QR</PayTitle>
        <Text className="sheet-print-sm" fontSize={rem(12)} lineHeight={rem(17)}>
          Escanee el QR con Yape, Plin o la app de su banco e ingrese el monto.
        </Text>
        <HStack gap="2">
          <Box bg="brand.yape" w={rem(34)} h={rem(34)} borderRadius="full" display="flex" alignItems="center" justifyContent="center" flexShrink={0}>
            <chakra.img src={billeteras.yape.glyph} alt={billeteras.yape.nombre} w={rem(19.38)} h={rem(23.07)} />
          </Box>
          <chakra.img src={billeteras.plin.src} alt={billeteras.plin.nombre} w={rem(34)} h={rem(34)} flexShrink={0} />
          <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="500">Aceptamos Yape y Plin</Text>
        </HStack>
      </VStack>
      <Box className="sheet-qr-divider" alignSelf="stretch" w="1px" bg="sheet.line" display={{ base: "none", md: "block" }} />
      <VStack className="sheet-qr-transfer" align="start" gap="1.5" minW="0" w={{ base: "full", md: "auto" }}>
        <PayTitle>TRANSFERENCIA</PayTitle>
        <chakra.img src={transferencia.logo} alt={transferencia.banco} w={rem(64)} h={rem(19.18)} />
        <VStack className="sheet-print-xs" align="start" gap="1px" fontSize={rem(12)} fontWeight="500">
          <Text fontVariantNumeric="tabular-nums">Cuenta corriente soles: {transferencia.cuentaCorrienteSoles}</Text>
          <Text fontVariantNumeric="tabular-nums">C.C.I.: {transferencia.cci}</Text>
        </VStack>
      </VStack>
    </HStack>
  );
};

export const SheetSignatures: React.FC = () => (
  <HStack gap={{ base: "8", md: rem(56) }} align="start" pt={rem(35)} css={{ breakInside: "avoid" }}>
    <VStack flex="1" gap="1">
      <Box h="1px" bg="sheet.ink" w="full" />
      <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="600">Cliente</Text>
    </VStack>
    <VStack flex="1" gap="1">
      <Box h="1px" bg="sheet.ink" w="full" />
      <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="600" textAlign="center">{SHEET_COMPANY.firmante}</Text>
    </VStack>
  </HStack>
);

export const SheetFooter: React.FC<{ hoja: number | string; hojas: number }> = ({ hoja, hojas }) => (
  <>
    <Box flex="1" />
    <Box borderTop="1px solid" borderColor="sheet.line" pt={rem(12)} textAlign="right">
      <Text className="sheet-print-xs" fontSize={rem(12)} color="sheet.soft">
        {SHEET_COMPANY.nombre} · R.U.C. {SHEET_COMPANY.ruc} · Hoja {hoja} de {hojas}
      </Text>
    </Box>
  </>
);

/** Hoja 2 (anexo "Croquis por ambiente"): plano 2D de cada vano, hasta 9 tarjetas en 3 columnas; si hay más, sigue otra hoja. */
export const SheetAnnexPage: React.FC<{
  numero: string;
  fecha: string;
  cliente: string;
  tarjetas: CroquisCard[];
  totalVanos: number;
  totalImporte: number;
  hoja: number;
  hojas: number;
  /** Solo el editor: con cotas y medidas reales. La hoja del cliente usa la proporción nominal, sin medidas. */
  conMedidas?: boolean;
}> = (p) => (
  <SheetPaper label={`Hoja ${p.hoja} del presupuesto, anexo de croquis`}>
    <SheetHeader numero={p.numero} fecha={p.fecha} />
    <VStack align="start" gap="1">
      <Text fontFamily="heading" fontSize={rem(18)} fontWeight="600" color="sheet.navy">
        Anexo · Croquis por ambiente
      </Text>
      <Text className="sheet-print-sm" fontSize={rem(12)} color="sheet.soft">
        Presupuesto N.º {p.numero} · Cliente: {p.cliente} · Croquis referenciales · medidas finales se confirman en obra
      </Text>
    </VStack>
    <Box className="sheet-annex-grid" display="grid" gridTemplateColumns={{ base: "1fr", sm: "repeat(3, 1fr)" }} gap={rem(12)}>
      {p.tarjetas.map((t) => (
        <VStack key={t.codigo} align="stretch" gap="2" bg="sheet.tint" borderRadius="lg" p={rem(12)} css={{ breakInside: "avoid" }}>
          <HStack justify="space-between" align="baseline">
            <Text fontFamily="heading" fontSize={rem(13)} fontWeight="700" color="sheet.navy">{t.codigo}</Text>
            <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="600" css={{ fontVariantNumeric: "tabular-nums" }}>{sheetSoles(t.importe)}</Text>
          </HStack>
          <Box maxW={rem(170)} w="full" mx="auto">
            <SheetVanoDrawing vano={p.conMedidas ? t.vano : vanoEsquema(t.vano)} conMedidas={p.conMedidas} label={`Plano 2D ${t.codigo}`} />
          </Box>
          <VStack align="start" gap="1px">
            <Text className="sheet-print-sm" fontSize={rem(12)} fontWeight="600">{t.titulo}</Text>
            {t.detalle && <Text className="sheet-print-xs" fontSize={rem(12)} color="sheet.soft">{t.detalle}</Text>}
          </VStack>
        </VStack>
      ))}
    </Box>
    <HStack className="sheet-print-sm" bg="sheet.tint" borderRadius="md" px="4" py="2.5" gap={{ base: "3", md: "6" }} wrap="wrap" fontSize={rem(12)}>
      <Text>F = paño fijo</Text>
      <Text>→ ← = hoja corrediza</Text>
      <Text>--- = batiente / proyectante / ducha</Text>
      <Text fontWeight="600" color="sheet.navy" fontVariantNumeric="tabular-nums">
        Total {p.totalVanos} {p.totalVanos === 1 ? "vano" : "vanos"}: {sheetSoles(p.totalImporte)}
      </Text>
    </HStack>
    <SheetFooter hoja={p.hoja} hojas={p.hojas} />
  </SheetPaper>
);
