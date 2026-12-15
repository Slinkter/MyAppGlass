"use client";

/**
 * @file EditableBudgetSheet.tsx
 * @description Hoja A4 del presupuesto formal que se edita escribiendo directo sobre ella: cliente
 * (todo opcional), descripciones, cantidades y precios. La fecha se pone sola. Las medidas y el dibujo
 * de cada vano se ven y se editan solo aquí (al crear o reabrir el borrador): la hoja que ve el cliente
 * nunca lleva medidas y sus dibujos van en hoja aparte (`entities/budget`).
 */

import React, { useMemo, useState } from "react";
import { Box, HStack, SimpleGrid, Text, chakra } from "@chakra-ui/react";
import { Plus, Ruler, Trash2 } from "lucide-react";
import { vanoPrimitivas } from "@gya/shared/lib/vano-dibujo";
import { companyData } from "@/shared/config/company-data";
import { Button } from "@/shared/ui/button";
import { NativeSelectField, NativeSelectRoot } from "@/shared/ui/native-select";
import { APERTURA_LABELS, MAX_ITEMS_PRESUPUESTO, aperturaSchema, formatBudgetDate, sheetSoles } from "@/entities/budget";
import {
  newEmptyLine,
  previewTotals,
  vanoFromDraft,
  type BudgetLineDraft,
  type ClienteDraft,
  type VanoDraft,
} from "./budgetForm";

const PERFILES: [NonNullable<VanoDraft["perfil"]>, string][] = [
  ["negro", "Negro"],
  ["mate", "Mate"],
  ["blanco", "Blanco"],
  ["madera", "Madera"],
  ["champagne", "Champagne"],
];
const VIDRIOS: [NonNullable<VanoDraft["vidrio"]>, string][] = [
  ["incoloro", "Incoloro"],
  ["bronce", "Bronce"],
  ["gris", "Gris"],
];

/** Campo de la hoja: parece papel, con línea punteada si está vacío y fondo hielo al escribir. */
const Campo = chakra("input", {
  base: {
    w: "full",
    minH: "7",
    bg: "transparent",
    border: "none",
    borderBottom: "1px dotted",
    borderColor: "border.default",
    borderRadius: "0",
    px: "1",
    fontSize: "sm",
    color: "text.heading",
    outline: "none",
    _focus: { bg: "brand.hielo", borderColor: "brand.marino" },
    _placeholder: { color: "text.muted" },
  },
});

const Texto = chakra("textarea", {
  base: {
    w: "full",
    bg: "transparent",
    border: "none",
    borderBottom: "1px dotted",
    borderColor: "border.default",
    borderRadius: "0",
    px: "1",
    py: "1",
    fontSize: "sm",
    color: "text.heading",
    resize: "none",
    outline: "none",
    _focus: { bg: "brand.hielo", borderColor: "brand.marino" },
    _placeholder: { color: "text.muted" },
  },
});

/** Miniatura del vano con sus medidas: solo se ve en el editor. */
const VanoMiniatura: React.FC<{ vano: VanoDraft }> = ({ vano }) => {
  const v = vanoFromDraft(vano);
  const prims = useMemo(() => (v ? vanoPrimitivas(v, 0, 0, 60, 40, 0.3528, true) : []), [v]);
  if (!v) return <Text fontSize="xs" color="text.muted">Escriba ancho y alto para ver el dibujo.</Text>;
  return (
    <svg viewBox="0 0 60 40" width="150" height="100" role="img" aria-label="Dibujo del vano con medidas">
      {prims.map((p, i) =>
        p.t === "rect" ? (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={p.fill ?? "none"} stroke={p.stroke ?? "none"} strokeWidth={p.lw} />
        ) : p.t === "line" ? (
          <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.stroke} strokeWidth={p.lw} strokeDasharray={p.dash ? "1 .8" : undefined} opacity={p.opacity} />
        ) : (
          <text key={i} x={p.x} y={p.y} fontSize={p.size * 0.3528} fill="currentColor" textAnchor={p.align === "center" ? "middle" : "start"}>
            {p.s}
          </text>
        )
      )}
    </svg>
  );
};

interface EditableBudgetSheetProps {
  numero?: string;
  cliente: ClienteDraft;
  onCliente: (c: ClienteDraft) => void;
  lines: BudgetLineDraft[];
  onLines: (l: BudgetLineDraft[]) => void;
  notas: string;
  onNotas: (n: string) => void;
  validezDias: string;
  onValidezDias: (v: string) => void;
}

const CAMPOS_CLIENTE: [keyof ClienteDraft, string][] = [
  ["fullName", "Nombre o razón social"],
  ["dniRuc", "DNI o RUC"],
  ["contactName", "Contacto"],
  ["phone", "Teléfono"],
  ["email", "Correo"],
  ["address", "Dirección de obra"],
  ["district", "Distrito"],
];

export const EditableBudgetSheet: React.FC<EditableBudgetSheetProps> = ({
  numero,
  cliente,
  onCliente,
  lines,
  onLines,
  notas,
  onNotas,
  validezDias,
  onValidezDias,
}) => {
  const [abierta, setAbierta] = useState<string | null>(null);
  const totals = useMemo(() => previewTotals(lines), [lines]);
  const hoy = formatBudgetDate(new Date());

  const setLine = (key: string, cambios: Partial<BudgetLineDraft>) => onLines(lines.map((l) => (l.key === key ? { ...l, ...cambios } : l)));
  const setVano = (l: BudgetLineDraft, cambios: Partial<VanoDraft>) =>
    setLine(l.key, { vano: { anchoM: "", altoM: "", apertura: "corrediza2", ...l.vano, ...cambios } });

  return (
    <Box bg="white" boxShadow="md" mx="auto" w="full" maxW="794px" p={{ base: "4", md: "10" }} borderRadius="sm" role="group" aria-label="Hoja A4 del presupuesto, editable">
      {/* Membrete */}
      <HStack justify="space-between" align="start" borderBottom="2px solid" borderColor="brand.marino" pb="3" mb="4">
        <Box>
          <Text fontSize="xs" fontWeight="700" color="text.muted" letterSpacing="0.12em">VIDRIERÍA &amp; ALUMINIO</Text>
          <Text fontFamily="heading" fontSize="xl" fontWeight="700" color="brand.marino">Glass &amp; Aluminum Company S.A.C.</Text>
          <Text fontFamily="heading" fontSize="lg" fontWeight="700" color="brand.coral" letterSpacing="0.08em">PRESUPUESTO</Text>
          <Text fontSize="xs" color="text.muted">{companyData.direccion} · WhatsApp {companyData.whatsappDisplay} · {companyData.contactEmail}</Text>
        </Box>
        <Box textAlign="right">
          <Text fontSize="xs" color="text.muted">Fecha · N.º</Text>
          <Text fontSize="sm" fontWeight="700" color="text.heading">{hoy} · {numero ?? "Borrador"}</Text>
          <HStack justify="flex-end" gap="1" mt="1">
            <Text fontSize="xs" color="text.muted">Validez</Text>
            <Campo
              aria-label="Validez en días"
              inputMode="numeric"
              w="12"
              textAlign="center"
              value={validezDias}
              onChange={(e) => onValidezDias(e.target.value.replace(/\D/g, "").slice(0, 2))}
            />
            <Text fontSize="xs" color="text.muted">días</Text>
          </HStack>
        </Box>
      </HStack>

      {/* Cliente: todo opcional */}
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="3" mb="6">
        {CAMPOS_CLIENTE.map(([campo, etiqueta]) => (
          <Box key={campo} gridColumn={campo === "fullName" || campo === "address" ? { md: "span 2" } : undefined}>
            <Text fontSize="xs" color="text.muted">{etiqueta}</Text>
            <Campo
              aria-label={etiqueta}
              value={cliente[campo]}
              maxLength={campo === "address" ? 200 : 120}
              fontWeight={campo === "fullName" ? "700" : undefined}
              onChange={(e) => onCliente({ ...cliente, [campo]: e.target.value })}
            />
          </Box>
        ))}
      </SimpleGrid>

      {/* Tabla: solo texto de lo que se vende o instala */}
      <Box display={{ base: "none", md: "grid" }} gridTemplateColumns="2rem 1fr 7rem 7rem 7rem 2rem" gap="2" bg="brand.hielo" px="2" py="1" fontSize="2xs" fontWeight="700" color="brand.marino" letterSpacing="0.1em">
        <span>N.º</span>
        <span>DESCRIPCIÓN TÉCNICA</span>
        <span style={{ textAlign: "right" }}>CANT.</span>
        <span style={{ textAlign: "right" }}>P. UNIT.</span>
        <span style={{ textAlign: "right" }}>IMPORTE</span>
        <span />
      </Box>
      {lines.map((l, i) => {
        const importe = totals.importes[i] ?? 0;
        const abiertoVano = abierta === l.key;
        return (
          <Box key={l.key} borderBottom="1px solid" borderColor="border.default" py="2">
            <Box display="grid" gridTemplateColumns={{ base: "1fr 1fr", md: "2rem 1fr 7rem 7rem 7rem 2rem" }} gap="2" alignItems="start" px={{ md: "2" }}>
              <Text fontSize="sm" color="text.muted" pt="1">{String(i + 1).padStart(2, "0")}</Text>
              <Box gridColumn={{ base: "1 / -1", md: "auto" }} order={{ base: 3, md: 0 }}>
                <Texto
                  aria-label={`Descripción del ítem ${i + 1}`}
                  rows={2}
                  placeholder="Qué se vende o se instala (ej. Ventana corrediza Nova, vidrio incoloro, perfil negro)"
                  value={l.descripcion}
                  maxLength={300}
                  onChange={(e) => setLine(l.key, { descripcion: e.target.value })}
                />
              </Box>
              <Campo aria-label={`Cantidad del ítem ${i + 1}`} inputMode="decimal" textAlign="right" value={l.cantidad} onChange={(e) => setLine(l.key, { cantidad: e.target.value })} />
              <Campo aria-label={`Precio unitario del ítem ${i + 1}`} inputMode="decimal" textAlign="right" placeholder="0.00" value={l.precioUnitario} onChange={(e) => setLine(l.key, { precioUnitario: e.target.value })} />
              <Text fontSize="sm" fontWeight="700" textAlign="right" color="text.heading" pt="1">{sheetSoles(importe)}</Text>
              <Button
                variant="ghost"
                size="sm"
                minH="11"
                minW="11"
                aria-label={`Quitar ítem ${i + 1}`}
                data-noprint
                onClick={() => {
                  onLines(lines.filter((x) => x.key !== l.key));
                  if (abierta === l.key) setAbierta(null);
                }}
              >
                <Trash2 size={16} />
              </Button>
            </Box>

            {/* Medidas y dibujo: solo en el editor */}
            <Box mt="1" px={{ md: "2" }} data-noprint>
              <Button variant="ghost" size="sm" minH="11" onClick={() => setAbierta(abiertoVano ? null : l.key)} aria-expanded={abiertoVano}>
                <Ruler size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                {l.vano ? "Medidas y dibujo" : "Agregar medidas y dibujo"}
              </Button>
              {abiertoVano && (
                <Box mt="2" p="3" borderRadius="lg" bg="brand.hielo">
                  <Text fontSize="xs" color="text.muted" mb="2">
                    Las medidas solo se ven aquí. En la hoja del cliente salen solo el esquema y el nombre de la apertura, en hoja aparte.
                  </Text>
                  <SimpleGrid columns={{ base: 2, md: 5 }} gap="2" alignItems="end">
                    <Box>
                      <Text fontSize="xs">Apertura</Text>
                      <NativeSelectRoot>
                        <NativeSelectField aria-label="Apertura" value={l.vano?.apertura ?? "corrediza2"} onChange={(e) => setVano(l, { apertura: e.target.value as VanoDraft["apertura"] })}>
                          {aperturaSchema.options.map((a) => (
                            <option key={a} value={a}>{APERTURA_LABELS[a]}</option>
                          ))}
                        </NativeSelectField>
                      </NativeSelectRoot>
                    </Box>
                    <Box>
                      <Text fontSize="xs">Ancho (m)</Text>
                      <Campo aria-label="Ancho en metros" inputMode="decimal" value={l.vano?.anchoM ?? ""} onChange={(e) => setVano(l, { anchoM: e.target.value })} />
                    </Box>
                    <Box>
                      <Text fontSize="xs">Alto (m)</Text>
                      <Campo aria-label="Alto en metros" inputMode="decimal" value={l.vano?.altoM ?? ""} onChange={(e) => setVano(l, { altoM: e.target.value })} />
                    </Box>
                    <Box>
                      <Text fontSize="xs">Perfil</Text>
                      <NativeSelectRoot>
                        <NativeSelectField aria-label="Color del perfil" value={l.vano?.perfil ?? "negro"} onChange={(e) => setVano(l, { perfil: e.target.value as VanoDraft["perfil"] })}>
                          {PERFILES.map(([v, t]) => (
                            <option key={v} value={v}>{t}</option>
                          ))}
                        </NativeSelectField>
                      </NativeSelectRoot>
                    </Box>
                    <Box>
                      <Text fontSize="xs">Vidrio</Text>
                      <NativeSelectRoot>
                        <NativeSelectField aria-label="Color del vidrio" value={l.vano?.vidrio ?? "incoloro"} onChange={(e) => setVano(l, { vidrio: e.target.value as VanoDraft["vidrio"] })}>
                          {VIDRIOS.map(([v, t]) => (
                            <option key={v} value={v}>{t}</option>
                          ))}
                        </NativeSelectField>
                      </NativeSelectRoot>
                    </Box>
                  </SimpleGrid>
                  {l.vano && (
                    <HStack mt="2" justify="space-between" align="center">
                      <VanoMiniatura vano={l.vano} />
                      <Button variant="outline" size="sm" minH="11" onClick={() => setLine(l.key, { vano: undefined })}>
                        Quitar dibujo
                      </Button>
                    </HStack>
                  )}
                </Box>
              )}
            </Box>
          </Box>
        );
      })}
      <Box mt="2" data-noprint>
        <Button variant="outline" size="sm" minH="11" disabled={lines.length >= MAX_ITEMS_PRESUPUESTO} onClick={() => onLines([...lines, newEmptyLine("producto")])}>
          <Plus size={16} style={{ flexShrink: 0, marginRight: 6 }} />
          Agregar línea
        </Button>
      </Box>

      {/* Totales */}
      <Box ml="auto" mt="6" maxW="20rem">
        <HStack justify="space-between" fontSize="sm"><span>Subtotal</span><span>{sheetSoles(totals.subtotal)}</span></HStack>
        <HStack justify="space-between" fontSize="sm"><span>IGV (18 %)</span><span>{sheetSoles(totals.igv)}</span></HStack>
        <HStack justify="space-between" bg="brand.hielo" px="3" py="2" mt="1">
          <Text fontWeight="700" color="brand.marino">Total</Text>
          <Text fontFamily="heading" fontWeight="700" fontSize="xl" color="brand.marino">{sheetSoles(totals.total)}</Text>
        </HStack>
        <Text fontSize="2xs" color="text.muted" textAlign="right" mt="1">Precios expresados en soles (S/), IGV incluido en el total.</Text>
      </Box>

      {/* Notas */}
      <Box mt="6">
        <Text fontSize="xs" fontWeight="700" color="brand.marino" letterSpacing="0.1em">NOTAS</Text>
        <Texto aria-label="Notas para el cliente" rows={3} maxLength={1000} placeholder="Opcional (ej. plazo de instalación acordado)" value={notas} onChange={(e) => onNotas(e.target.value)} />
      </Box>

      {/* Condiciones: líneas en blanco hasta que el dueño las defina */}
      <Box mt="6">
        <Text fontSize="xs" fontWeight="700" color="brand.marino" letterSpacing="0.1em">CONDICIONES</Text>
        {["Plazo de instalación", "Garantía", "Forma de pago"].map((t) => (
          <HStack key={t} mt="2" align="end">
            <Text fontSize="sm" fontWeight="700" minW="9rem">{t}</Text>
            <Box flex="1" borderBottom="1px solid" borderColor="border.default" h="4" />
          </HStack>
        ))}
        <HStack mt="2">
          <Text fontSize="sm" fontWeight="700" minW="9rem">Vigencia</Text>
          <Text fontSize="sm">{validezDias || "—"} días desde el envío</Text>
        </HStack>
      </Box>

      <HStack justify="space-between" mt="12" gap="10" fontSize="xs" color="text.muted">
        <Box flex="1" borderTop="1px solid" borderColor="brand.marino" pt="1" textAlign="center">Cliente</Box>
        <Box flex="1" borderTop="1px solid" borderColor="brand.marino" pt="1" textAlign="center">{companyData.contactPerson} · {companyData.contactTitle}</Box>
      </HStack>
    </Box>
  );
};
