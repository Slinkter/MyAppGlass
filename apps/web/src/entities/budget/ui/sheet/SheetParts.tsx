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
import { croquisPrimitivas } from "@gya/shared/lib/vano-dibujo";
import { TERMS_FIRST_COLUMN } from "@gya/shared/lib/hoja-presupuesto";
import { sheetSoles } from "../../lib/sheetLayout";
import type { CroquisCard, SheetModelItem } from "../../lib/sheetModel";
import { SHEET_COLS, rem } from "./sheetUnits";

const LABEL = { fontSize: rem(10), fontWeight: "600", color: "sheet.soft", letterSpacing: rem(0.4) } as const;

/** Hoja de papel A4 (794 px de diseño). La altura mínima es la de un A4; si el contenido crece, sigue en otra hoja al imprimir. */
export const SheetPaper: React.FC<React.PropsWithChildren<{ label?: string }>> = ({ children, label }) => (
  <Box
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
    px={{ base: "4", md: rem(44) }}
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
      <HStack gap={rem(12)} align="center">
        <chakra.img src={SHEET_COMPANY.logo} alt={`Logo de ${SHEET_COMPANY.nombre}`} w={rem(54)} h={rem(54)} flexShrink={0} />
        <VStack align="start" gap={rem(2)}>
          <Text fontSize={rem(12.5)} fontWeight="700">
            {SHEET_COMPANY.nombre}
          </Text>
          <Text fontSize={rem(10)} color="sheet.soft">
            {SHEET_COMPANY.giro} · R.U.C. {SHEET_COMPANY.ruc}
          </Text>
          <Text fontSize={rem(10)} color="sheet.soft">
            {SHEET_COMPANY.direccion}
          </Text>
          <Text fontSize={rem(10)} color="sheet.soft">
            {SHEET_COMPANY.telefono} · {SHEET_COMPANY.web}
          </Text>
        </VStack>
      </HStack>
      <VStack className="sheet-head-right" align={{ base: "start", md: "end" }} gap={rem(3)}>
        <Text fontFamily="heading" fontSize={rem(28)} fontWeight="700" color="sheet.red" letterSpacing={rem(1)} lineHeight="1.1">
          PRESUPUESTO
        </Text>
        <Text fontSize={rem(11)} fontWeight="600">
          N.º {numero}
        </Text>
        <Text fontSize={rem(11)} color="sheet.soft">
          {fecha}
        </Text>
      </VStack>
    </HStack>
    <Box h={rem(2)} bg="sheet.navy" w="full" />
  </>
);

export const SheetField: React.FC<React.PropsWithChildren<{ label: string; grow?: boolean }>> = ({ label, grow, children }) => (
  <VStack align="start" gap={rem(2)} flex={grow ? "1" : undefined} minW={grow ? "0" : undefined}>
    <Text {...LABEL}>{label}</Text>
    {children}
  </VStack>
);

/** Tarjeta "Cliente" de solo lectura. */
export const SheetClientCard: React.FC<{ nombre: string; dniRuc: string; telefono: string; comprobante: string; direccion: string }> = (p) => (
  <ClientCardFrame nombre={<Text fontFamily="heading" fontSize={rem(19)} fontWeight="600" color="sheet.navy">{p.nombre}</Text>}>
    <SheetField label="DNI / RUC"><Text fontSize={rem(11)}>{p.dniRuc}</Text></SheetField>
    <SheetField label="TELÉFONO"><Text fontSize={rem(11)}>{p.telefono}</Text></SheetField>
    <SheetField label="COMPROBANTE"><Text fontSize={rem(11)}>{p.comprobante}</Text></SheetField>
    <SheetField label="DIRECCIÓN" grow><Text fontSize={rem(11)}>{p.direccion}</Text></SheetField>
  </ClientCardFrame>
);

/** Marco de la tarjeta Cliente; el editor pone campos en `nombre` y en los hijos. */
export const ClientCardFrame: React.FC<React.PropsWithChildren<{ nombre: React.ReactNode }>> = ({ nombre, children }) => (
  <VStack align="stretch" gap="2" bg="sheet.tint" borderRadius="lg" p="4">
    <Text {...LABEL}>CLIENTE</Text>
    {nombre}
    <HStack align="start" gap={{ base: "4", md: rem(28) }} wrap="wrap">
      {children}
    </HStack>
  </VStack>
);

const ETAPAS = ["Presupuesto aprobado", "Anticipo", "Fecha de instalación", "Entrega"];

export const SheetStages: React.FC = () => (
  <VStack align="stretch" gap="2" bg="sheet.paper" border="1px solid" borderColor="sheet.line" borderRadius="lg" px="4" pt="3" pb="4">
    <Text fontFamily="heading" fontSize={rem(13)} fontWeight="600" color="sheet.navy">
      Etapas de tu servicio
    </Text>
    <HStack align="start" gap="2" wrap="wrap">
      {ETAPAS.map((t, i) => (
        <HStack key={t} flex="1" minW={rem(130)} gap="2">
          <Box
            bg="sheet.navy"
            color="sheet.paper"
            w={rem(20)}
            h={rem(20)}
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize={rem(10.5)}
            fontWeight="700"
            flexShrink={0}
          >
            {i + 1}
          </Box>
          <Text fontSize={rem(11)} fontWeight="600" lineHeight={rem(13)}>
            {t}
          </Text>
        </HStack>
      ))}
    </HStack>
  </VStack>
);

export const SheetDetailTitle: React.FC<{ conDibujo: boolean }> = ({ conDibujo }) => (
  <HStack justify="space-between" align="baseline" wrap="wrap" gap="2">
    <Text fontFamily="heading" fontSize={rem(15)} fontWeight="600" color="sheet.navy">
      Detalle del presupuesto
    </Text>
    {conDibujo && (
      <Text fontSize={rem(10.5)} color="sheet.soft">
        Croquis de los vanos en la hoja 2 (Anexo)
      </Text>
    )}
  </HStack>
);

export const SheetTableHead: React.FC = () => (
  <HStack gap={rem(10)} px={rem(10)} py={rem(6)} borderBottom="1px solid" borderColor="sheet.navy" {...LABEL}>
    <Text w={SHEET_COLS.n}>ÍT.</Text>
    <Text flex="1">DESCRIPCIÓN</Text>
    <Text w={SHEET_COLS.cant} textAlign="center">CANT.</Text>
    <Text w={SHEET_COLS.importe} textAlign="right">IMPORTE</Text>
  </HStack>
);

export const SheetItemsTable: React.FC<{ items: SheetModelItem[] }> = ({ items }) => (
  <Box w="full">
    <SheetTableHead />
    {items.map((it) => (
      <HStack key={it.n} gap={rem(10)} p={rem(10)} borderBottom="1px solid" borderColor="sheet.line" align="center" css={{ breakInside: "avoid" }}>
        <Text w={SHEET_COLS.n} fontSize={rem(11)} fontWeight="600" color="sheet.navy">
          {it.n}
        </Text>
        <VStack flex="1" minW="0" align="start" gap={rem(3)}>
          <Text fontSize={rem(11.5)} fontWeight="600">{it.titulo}</Text>
          {it.detalle && (
            <Text fontSize={rem(11)} color="sheet.soft" lineHeight={rem(15)}>
              {it.detalle}
            </Text>
          )}
        </VStack>
        <Text w={SHEET_COLS.cant} fontSize={rem(11)} textAlign="center">{it.cantidad}</Text>
        <Text w={SHEET_COLS.importe} fontSize={rem(11)} fontWeight="600" textAlign="right" css={{ fontVariantNumeric: "tabular-nums" }}>
          {sheetSoles(it.importe)}
        </Text>
      </HStack>
    ))}
  </Box>
);

export const SheetNotes: React.FC<{ notas: string }> = ({ notas }) =>
  notas ? (
    <Box bg="sheet.tint" borderRadius="md" px="4" py="3" css={{ breakInside: "avoid" }}>
      <Text fontSize={rem(10)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)} mb="1">NOTAS</Text>
      <Text fontSize={rem(10)} lineHeight={rem(14)} whiteSpace="pre-line">{notas}</Text>
    </Box>
  ) : null;

const PayBox: React.FC<{ title: string; subtitle: string; amount: number; pctSlot?: React.ReactNode }> = ({ title, subtitle, amount, pctSlot }) => (
  <VStack className="sheet-paybox" align="start" justify="center" gap={rem(2)} bg="sheet.tint" px={rem(12)} py={rem(8)} w={{ base: "full", md: rem(200) }} flexShrink={0}>
    <HStack gap="1" fontSize={rem(11)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)}>
      <span>{title}</span>
      {pctSlot}
    </HStack>
    <Text fontSize={rem(10.5)} color="sheet.soft">{subtitle}</Text>
    <Text fontFamily="heading" fontSize={rem(18)} fontWeight="700" color="sheet.navy">{sheetSoles(amount)}</Text>
  </VStack>
);

/** Franja ANTICIPO · FINIQUITO · TOTAL. `pctSlot` deja que el editor escriba el porcentaje. */
export const SheetPaymentStrip: React.FC<{ total: number; pct: number; anticipo: number; finiquito: number; pctSlot?: React.ReactNode }> = (p) => (
  <HStack className="sheet-pay-strip" align="stretch" gap="2" wrap={{ base: "wrap", md: "nowrap" }} css={{ breakInside: "avoid" }}>
    <PayBox title={p.pctSlot ? "ANTICIPO" : `ANTICIPO ${p.pct} %`} subtitle="Al aprobar el presupuesto" amount={p.anticipo} pctSlot={p.pctSlot} />
    <PayBox title={`FINIQUITO ${Number((100 - p.pct).toFixed(2))} %`} subtitle="A la entrega" amount={p.finiquito} />
    <VStack align="start" justify="center" gap={rem(2)} bg="sheet.navy" color="sheet.paper" px={rem(12)} py={rem(8)} flex="1" minW={rem(160)}>
      <Text fontSize={rem(11)} fontWeight="700" letterSpacing={rem(0.4)}>TOTAL</Text>
      <Text fontSize={rem(10.5)}>Incluye IGV</Text>
      <Text fontFamily="heading" fontSize={rem(28)} fontWeight="700" lineHeight="1.1">{sheetSoles(p.total)}</Text>
    </VStack>
  </HStack>
);

export const SheetTerms: React.FC<{ terms: string[] }> = ({ terms }) => {
  const col = (list: string[], from: number) => (
    <VStack flex="1" align="stretch" gap="1" minW="0">
      {list.map((t, i) => (
        <Text key={from + i} fontSize={rem(10)} lineHeight={rem(14)}>
          {from + i + 1}. {t}
        </Text>
      ))}
    </VStack>
  );
  return (
    <VStack align="stretch" gap="1" bg="sheet.tint" borderRadius="md" px="4" py="3" css={{ breakInside: "avoid" }}>
      <Text fontSize={rem(10)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)}>
        TÉRMINOS Y CONDICIONES
      </Text>
      <HStack className="sheet-terms-cols" align="start" gap={rem(20)} flexDirection={{ base: "column", md: "row" }}>
        {col(terms.slice(0, TERMS_FIRST_COLUMN), 0)}
        {col(terms.slice(TERMS_FIRST_COLUMN), TERMS_FIRST_COLUMN)}
      </HStack>
    </VStack>
  );
};

const PayTitle: React.FC<React.PropsWithChildren> = ({ children }) => (
  <Text fontSize={rem(10)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)}>
    {children}
  </Text>
);

export const SheetPayQr: React.FC<{ anticipo: number }> = ({ anticipo }) => {
  const { qr, billeteras, transferencia } = SHEET_PAYMENT;
  return (
    <HStack className="sheet-qr" align="center" gap="4" bg="sheet.tint" borderRadius="md" px="4" py="3" wrap={{ base: "wrap", md: "nowrap" }} css={{ breakInside: "avoid" }}>
      <Box bg="sheet.paper" w={rem(104)} h={rem(104)} flexShrink={0}>
        <chakra.img src={qr.src} alt={qr.alt} w="full" h="full" objectFit="contain" />
      </Box>
      <VStack flex="1" align="start" gap="2" minW={rem(180)}>
        <PayTitle>PAGA POR QR</PayTitle>
        <Text fontSize={rem(10.5)} lineHeight={rem(14)}>
          Escanea el QR con Yape, Plin o la app de tu banco e ingresa el monto.
        </Text>
        <Text fontSize={rem(12)} fontWeight="700" color="sheet.navy" letterSpacing={rem(0.4)}>
          ANTICIPO A PAGAR: {sheetSoles(anticipo)}
        </Text>
        <HStack gap="2">
          <Box bg="brand.yape" w={rem(34)} h={rem(34)} borderRadius="full" display="flex" alignItems="center" justifyContent="center" flexShrink={0}>
            <chakra.img src={billeteras.yape.glyph} alt={billeteras.yape.nombre} w={rem(19.38)} h={rem(23.07)} />
          </Box>
          <chakra.img src={billeteras.plin.src} alt={billeteras.plin.nombre} w={rem(34)} h={rem(34)} flexShrink={0} />
          <Text fontSize={rem(10.5)} fontWeight="500">Aceptamos Yape y Plin</Text>
        </HStack>
      </VStack>
      <Box className="sheet-qr-divider" alignSelf="stretch" w="1px" bg="sheet.line" display={{ base: "none", md: "block" }} />
      <VStack align="start" gap="1.5">
        <PayTitle>TRANSFERENCIA</PayTitle>
        <chakra.img src={transferencia.logo} alt={transferencia.banco} w={rem(64)} h={rem(19.18)} />
        <VStack align="start" gap="1px" fontSize={rem(10)} fontWeight="500">
          <Text>Cuenta corriente soles: {transferencia.cuentaCorrienteSoles}</Text>
          <Text>C.C.I.: {transferencia.cci}</Text>
        </VStack>
      </VStack>
    </HStack>
  );
};

export const SheetSignatures: React.FC = () => (
  <HStack gap={{ base: "8", md: rem(56) }} align="start" pt={rem(35)} css={{ breakInside: "avoid" }}>
    <VStack flex="1" gap="1">
      <Box h="1px" bg="sheet.ink" w="full" />
      <Text fontSize={rem(10.5)} fontWeight="600">Cliente</Text>
    </VStack>
    <VStack flex="1" gap="1">
      <Box h="1px" bg="sheet.ink" w="full" />
      <Text fontSize={rem(10.5)} fontWeight="600" textAlign="center">{SHEET_COMPANY.firmante.nombre}</Text>
      <Text fontSize={rem(10)} color="sheet.soft">{SHEET_COMPANY.firmante.cargo}</Text>
    </VStack>
  </HStack>
);

export const SheetFooter: React.FC<{ hoja: number; hojas: number }> = ({ hoja, hojas }) => (
  <>
    <Box flex="1" />
    <Box borderTop="1px solid" borderColor="sheet.line" pt={rem(12)} textAlign="right">
      <Text fontSize={rem(10)} color="sheet.soft">
        {SHEET_COMPANY.nombre} · R.U.C. {SHEET_COMPANY.ruc} · Hoja {hoja} de {hojas}
      </Text>
    </Box>
  </>
);

/** Un croquis en trazo ink: el color sale del token `sheet.ink` (la hoja es papel). */
const CroquisSvg: React.FC<{ vano: CroquisCard["vano"] }> = ({ vano }) => {
  const W = 200;
  const H = 80;
  const prims = croquisPrimitivas(vano, 4, 4, W - 8, H - 8, 1.5, 14);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={rem(80)} role="img" aria-label="Croquis referencial del vano" style={{ display: "block" }}>
      {prims.map((p, i) =>
        p.t === "rect" ? (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke="var(--chakra-colors-sheet-ink)" strokeWidth={p.lw} />
        ) : p.t === "line" ? (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke="var(--chakra-colors-sheet-ink)"
            strokeWidth={p.lw}
            strokeDasharray={p.dash ? "5 4" : undefined}
            strokeLinecap="round"
          />
        ) : (
          <text key={i} x={p.x} y={p.y} fill="var(--chakra-colors-sheet-ink)" textAnchor="middle" style={{ fontSize: p.size, fontWeight: 700 }}>
            {p.s}
          </text>
        )
      )}
    </svg>
  );
};

/** Hoja 2 (anexo de croquis, nodo 21:142): hasta 9 tarjetas en 3 columnas; si hay más, sigue otra hoja. */
export const SheetAnnexPage: React.FC<{
  numero: string;
  fecha: string;
  cliente: string;
  tarjetas: CroquisCard[];
  totalVanos: number;
  totalImporte: number;
  hoja: number;
  hojas: number;
}> = (p) => (
  <SheetPaper label={`Hoja ${p.hoja} del presupuesto, anexo de croquis`}>
    <SheetHeader numero={p.numero} fecha={p.fecha} />
    <VStack align="start" gap="1">
      <Text fontFamily="heading" fontSize={rem(18)} fontWeight="600" color="sheet.navy">
        Anexo · Croquis por ambiente
      </Text>
      <Text fontSize={rem(11)} color="sheet.soft">
        Presupuesto N.º {p.numero} · Cliente: {p.cliente} · Croquis referenciales · medidas finales se confirman en obra
      </Text>
    </VStack>
    <Box className="sheet-annex-grid" display="grid" gridTemplateColumns={{ base: "1fr", sm: "repeat(3, 1fr)" }} gap={rem(12)}>
      {p.tarjetas.map((t) => (
        <VStack key={t.codigo} align="stretch" gap="2" bg="sheet.tint" borderRadius="lg" p={rem(12)} css={{ breakInside: "avoid" }}>
          <HStack justify="space-between" align="baseline">
            <Text fontFamily="heading" fontSize={rem(13)} fontWeight="700" color="sheet.navy">{t.codigo}</Text>
            <Text fontSize={rem(11)} fontWeight="600" css={{ fontVariantNumeric: "tabular-nums" }}>{sheetSoles(t.importe)}</Text>
          </HStack>
          <CroquisSvg vano={t.vano} />
          <VStack align="start" gap="1px">
            <Text fontSize={rem(11)} fontWeight="600">{t.titulo}</Text>
            {t.detalle && <Text fontSize={rem(10.5)} color="sheet.soft">{t.detalle}</Text>}
          </VStack>
        </VStack>
      ))}
    </Box>
    <HStack bg="sheet.tint" borderRadius="md" px="4" py="2.5" gap="6" wrap="wrap" fontSize={rem(10.5)}>
      <Text>F = paño fijo</Text>
      <Text>→ ← = hoja corrediza</Text>
      <Text fontWeight="600" color="sheet.navy">Total {p.totalVanos} vanos: {sheetSoles(p.totalImporte)}</Text>
    </HStack>
    <SheetFooter hoja={p.hoja} hojas={p.hojas} />
  </SheetPaper>
);
