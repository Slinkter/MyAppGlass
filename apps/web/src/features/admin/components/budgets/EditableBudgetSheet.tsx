"use client";

/**
 * @file EditableBudgetSheet.tsx
 * @description Hoja A4 del presupuesto formal que se edita escribiendo directo sobre ella: cliente,
 * líneas (descripción, cantidad y precio), medidas, notas y condiciones. Es lo único del editor: no hay
 * formularios, ventanas ni paneles aparte. Solo son automáticos la fecha, el número y los totales.
 * Las medidas y el dibujo CAD de cada vano se ven aquí; la hoja del cliente nunca lleva cotas y sus
 * planos van en lámina aparte (`entities/budget`).
 */

import React, { useMemo, useState } from "react";
import { Box, HStack, SimpleGrid, Text, chakra } from "@chakra-ui/react";
import { Plus, Ruler, Save, Trash2 } from "lucide-react";
import { GARANTIA_ALCANCE, TERM_GARANTIA, buildTerms } from "@gya/shared/lib/hoja-presupuesto";
import { Button } from "@/shared/ui/button";
import { NativeSelectField, NativeSelectRoot } from "@/shared/ui/native-select";
import {
  APERTURA_LABELS,
  ClientCardFrame,
  MAX_ITEMS_PRESUPUESTO,
  SheetDetailTitle,
  SheetFooter,
  SheetHeader,
  SheetPayQr,
  SheetAnnexPage,
  SheetPaper,
  SheetTotal,
  SheetSection,
  SheetVanoDrawing,
  SheetSignatures,
  SheetTerms,
  VALIDEZ_DIAS_DEFECTO,
  aperturaSchema,
  buildCroquisPages,
  formatSheetDate,
  sheetSoles,
  type Condiciones,
} from "@/entities/budget";
import {
  newEmptyLine,
  parseDecimal,
  previewTotals,
  vanoFromDraft,
  type BudgetLineDraft,
  type ClienteDraft,
  type VanoDraft,
} from "./budgetForm";

/** Campo de la hoja: papel limpio con target táctil >= 44 px (DESIGN.md) y foco en gris suave. */
const Campo = chakra("input", {
  base: {
    w: "full",
    minH: "11",
    bg: "transparent",
    border: "none",
    borderBottom: "1px solid",
    borderColor: "brand.line",
    borderRadius: "0",
    px: "1.5",
    fontSize: "sm",
    color: "brand.marino",
    outline: "none",
    _focus: { bg: "sheet.tint", borderColor: "brand.marino" },
    _placeholder: { color: "brand.grisTexto" },
  },
});

const Texto = chakra("textarea", {
  base: {
    w: "full",
    minH: "11",
    bg: "transparent",
    border: "none",
    borderBottom: "1px solid",
    borderColor: "brand.line",
    borderRadius: "0",
    px: "1.5",
    py: "2",
    fontSize: "sm",
    lineHeight: "1.45",
    color: "brand.marino",
    resize: "none",
    overflow: "hidden",
    outline: "none",
    _focus: { bg: "sheet.tint", borderColor: "brand.marino" },
    _placeholder: { color: "brand.grisTexto" },
  },
});

/** Ajusta la altura de un textarea al contenido (fallback cuando field-sizing no aplica). */
const autoResize = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
  // Con field-sizing el navegador ajusta la altura solo (también al girar el celular); sin él se calcula a mano.
  if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) {
    el.style.height = "";
    return;
  }
  el.style.height = "auto";
  el.style.height = `${Math.max(44, el.scrollHeight)}px`;
};

interface EditableBudgetSheetProps {
  numero?: string;
  cliente: ClienteDraft;
  onCliente: (c: ClienteDraft) => void;
  lines: BudgetLineDraft[];
  onLines: (l: BudgetLineDraft[]) => void;
  notas: string;
  onNotas: (n: string) => void;
  condiciones: Condiciones;
  onCondiciones: (c: Condiciones) => void;
  validezDias: string;
  onSave: () => void;
  saving: boolean;
  error: string | null;
  saveLabel: string;
}

export const EditableBudgetSheet: React.FC<EditableBudgetSheetProps> = ({
  numero,
  cliente,
  onCliente,
  lines,
  onLines,
  notas,
  onNotas,
  condiciones,
  onCondiciones,
  validezDias,
  onSave,
  saving,
  error,
  saveLabel,
}) => {
  const [abierta, setAbierta] = useState<string | null>(null);
  const totals = useMemo(() => previewTotals(lines), [lines]);
  const hoy = formatSheetDate(new Date());

  const setLine = (key: string, cambios: Partial<BudgetLineDraft>) =>
    onLines(lines.map((l) => (l.key === key ? { ...l, ...cambios } : l)));
  const setVano = (l: BudgetLineDraft, cambios: Partial<VanoDraft>) =>
    setLine(l.key, {
      vano: {
        anchoM: "",
        altoM: "",
        apertura: "corrediza2",
        ...l.vano,
        ...cambios,
      },
    });

  const vigencia = Number(validezDias) || VALIDEZ_DIAS_DEFECTO;
  const setCond = (cambios: Partial<Condiciones>) =>
    onCondiciones({ ...condiciones, ...cambios });

  /** Términos con la vigencia, la garantía, el plazo y la forma de pago escritos en su propia cláusula. */
  const terms: React.ReactNode[] = buildTerms({
    vigenciaDias: vigencia,
    garantia: condiciones.garantia,
  });
  terms[TERM_GARANTIA] = (
    <Box>
      <Text as="span" fontWeight="600">Garantía:</Text>
      <Campo
        display="block"
        minH="11"
        aria-label="Garantía"
        maxLength={160}
        placeholder="Ej. 1 año en vidrio y 2 años en perfiles"
        value={condiciones.garantia}
        onChange={(e) => setCond({ garantia: e.target.value })}
      />
      <Text as="span">{GARANTIA_ALCANCE}</Text>
    </Box>
  );
  (
    [
      ["plazo", "Plazo de instalación"],
      ["pago", "Forma de pago"],
    ] as const
  ).forEach(([campo, etiqueta]) =>
    terms.push(
      <Box>
        <Text as="span" fontWeight="600">{etiqueta}:</Text>
        <Campo
          display="block"
          minH="11"
          aria-label={etiqueta}
          maxLength={160}
          placeholder="Opcional"
          value={condiciones[campo]}
          onChange={(e) => setCond({ [campo]: e.target.value })}
        />
      </Box>,
    ),
  );

  /** Anexo "Croquis por ambiente" tal como saldrá, pero con las cotas (solo el editor las ve). */
  const croquis = buildCroquisPages(
    lines.map((l, i) => ({
      descripcion: l.descripcion,
      unidad: l.unidad,
      cantidad: parseDecimal(l.cantidad) || 0,
      precioUnitario: parseDecimal(l.precioUnitario) || 0,
      importe: totals.importes[i] ?? 0,
      vano: vanoFromDraft(l.vano),
    }))
  );
  const todasLasTarjetas = croquis.flat();

  return (
    <>
    <SheetPaper label="Hoja A4 del presupuesto, editable">
      <SheetHeader numero={numero ?? "Se asigna al guardar"} fecha={hoy} />

      {/* Tarjeta Cliente en dos filas: nombre + DNI/RUC y dirección + teléfono; todo es opcional */}
      <ClientCardFrame
        cliente={
          <Campo
            aria-label="Nombre o razón social"
            placeholder="Nombre o razón social del cliente"
            value={cliente.fullName}
            maxLength={120}
            fontFamily="heading"
            fontSize="xl"
            fontWeight="600"
            onChange={(e) => onCliente({ ...cliente, fullName: e.target.value })}
          />
        }
        dniRuc={
          <Campo
            aria-label="DNI / RUC"
            value={cliente.dniRuc}
            maxLength={120}
            onChange={(e) => onCliente({ ...cliente, dniRuc: e.target.value })}
          />
        }
        direccion={
          <Campo
            aria-label="Dirección"
            value={cliente.address}
            maxLength={200}
            onChange={(e) => onCliente({ ...cliente, address: e.target.value })}
          />
        }
        telefono={
          <Campo
            aria-label="Teléfono"
            value={cliente.phone}
            maxLength={120}
            onChange={(e) => onCliente({ ...cliente, phone: e.target.value })}
          />
        }
      />

      <SheetDetailTitle />

      <Box>
        {/* Cada línea en dos filas: descripción a todo el ancho y debajo cantidad, precio e importe. La hoja del cliente muestra ÍT., DESCRIPCIÓN, CANT. e IMPORTE. */}
        {lines.map((l, i) => {
          const importe = totals.importes[i] ?? 0;
          const abiertoVano = abierta === l.key;
          const vanoCotas = vanoFromDraft(l.vano);
          return (
            <Box key={l.key} borderTop="1px solid" borderColor="brand.line" py="3">
              <Box display="grid" gridTemplateColumns="2rem 1fr 2.75rem" columnGap="2" alignItems="start">
                <Text fontSize="xs" fontWeight="700" color="brand.grisTexto" pt="3">
                  {String(i + 1).padStart(2, "0")}
                </Text>
                <Texto
                  ref={autoResize}
                  aria-label={`Descripción del ítem ${i + 1}`}
                  rows={1}
                  css={{ fieldSizing: "content" }}
                  placeholder="Ej. Ventana corrediza Nova, cristal incoloro 6 mm, perfil negro – Dormitorio"
                  value={l.descripcion}
                  maxLength={300}
                  onChange={(e) => {
                    autoResize(e.currentTarget);
                    setLine(l.key, { descripcion: e.target.value });
                  }}
                />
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

              <Box display="grid" gridTemplateColumns="repeat(3, minmax(0, 1fr))" columnGap="3" pl={{ base: "0", md: "2.5rem" }} pr={{ base: "0", md: "2.75rem" }} mt="1">
                <Box>
                  <Text fontSize="2xs" color="brand.grisTexto">Cant.</Text>
                  <Campo
                    aria-label={`Cantidad del ítem ${i + 1}`}
                    inputMode="decimal"
                    textAlign="right"
                    value={l.cantidad}
                    onChange={(e) => setLine(l.key, { cantidad: e.target.value })}
                  />
                </Box>
                <Box>
                  <Text fontSize="2xs" color="brand.grisTexto" whiteSpace="nowrap">Precio con IGV</Text>
                  <Campo
                    aria-label={`Precio con IGV del ítem ${i + 1}`}
                    inputMode="decimal"
                    textAlign="right"
                    placeholder="0.00"
                    value={l.precioUnitario}
                    onChange={(e) => setLine(l.key, { precioUnitario: e.target.value })}
                  />
                </Box>
                <Box>
                  <Text fontSize="2xs" color="brand.grisTexto" textAlign="right">Importe</Text>
                  <Text fontSize="sm" fontWeight="700" textAlign="right" color="brand.marino" pt="2.5" whiteSpace="nowrap" css={{ fontVariantNumeric: "tabular-nums" }}>
                    {sheetSoles(importe)}
                  </Text>
                </Box>
              </Box>

              {/* Medidas y dibujo 2D: solo en el editor; el dibujo sale en el Anexo */}
              <Box mt="1" pl={{ base: "0", md: "2.5rem" }} data-noprint>
                <Button
                  variant="ghost"
                  size="sm"
                  minH="11"
                  h="auto"
                  py="2"
                  maxW="full"
                  whiteSpace="normal"
                  textAlign="left"
                  justifyContent="flex-start"
                  onClick={() => setAbierta(abiertoVano ? null : l.key)}
                  aria-expanded={abiertoVano}
                >
                  <Ruler size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                  {l.vano
                    ? `Dibujo 2D: ${APERTURA_LABELS[l.vano.apertura]}${l.vano.anchoM && l.vano.altoM ? ` · ${l.vano.anchoM} × ${l.vano.altoM} m` : ""}`
                    : "Agregar medidas y dibujo 2D"}
                </Button>
                {abiertoVano && (
                  <Box mt="2" p="3.5" borderRadius="md" bg="sheet.tint" border="1px solid" borderColor="brand.line">
                    <Text fontSize="xs" color="brand.grisTexto" mb="2.5">
                      Ancho y alto en metros. Las cotas solo se ven aquí; el dibujo sale en el Anexo, sin medidas.
                    </Text>
                    <SimpleGrid columns={{ base: 1, sm: 3 }} gap="2.5" alignItems="end">
                      <Box>
                        <Text fontSize="xs" fontWeight="600" color="brand.marino" mb="1">Apertura</Text>
                        <NativeSelectRoot>
                          <NativeSelectField
                            aria-label="Apertura"
                            minH="11"
                            value={l.vano?.apertura ?? "corrediza2"}
                            onChange={(e) => setVano(l, { apertura: e.target.value as VanoDraft["apertura"] })}
                          >
                            {aperturaSchema.options.map((a) => (
                              <option key={a} value={a}>
                                {APERTURA_LABELS[a]}
                              </option>
                            ))}
                          </NativeSelectField>
                        </NativeSelectRoot>
                      </Box>
                      <Box>
                        <Text fontSize="xs" fontWeight="600" color="brand.marino" mb="1">Ancho (m)</Text>
                        <Campo aria-label="Ancho en metros" inputMode="decimal" bg="white" value={l.vano?.anchoM ?? ""} onChange={(e) => setVano(l, { anchoM: e.target.value })} />
                      </Box>
                      <Box>
                        <Text fontSize="xs" fontWeight="600" color="brand.marino" mb="1">Alto (m)</Text>
                        <Campo aria-label="Alto en metros" inputMode="decimal" bg="white" value={l.vano?.altoM ?? ""} onChange={(e) => setVano(l, { altoM: e.target.value })} />
                      </Box>
                    </SimpleGrid>
                    {l.vano && (
                      <HStack mt="3" justify="space-between" align="center" wrap="wrap" gap="3">
                        {vanoCotas ? (
                          <Box maxW="12rem" w="full" bg="white" borderRadius="md" border="1px solid" borderColor="brand.line" p="1">
                            <SheetVanoDrawing vano={vanoCotas} conMedidas label={`Dibujo 2D con cotas del ítem ${i + 1}`} />
                          </Box>
                        ) : (
                          <Text fontSize="xs" color="brand.grisTexto">Escriba ancho y alto en metros para ver el dibujo.</Text>
                        )}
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

        <Box mt="3" data-noprint>
          <Button
            variant="outline"
            size="sm"
            minH="11"
            disabled={lines.length >= MAX_ITEMS_PRESUPUESTO}
            onClick={() => onLines([...lines, newEmptyLine("producto")])}
          >
            <Plus size={16} style={{ flexShrink: 0, marginRight: 6 }} />
            Agregar línea
          </Button>
        </Box>
      </Box>

      {/* Pie de la hoja: total, términos y pago, igual que lo que recibe el cliente */}
      <Text fontSize="xs" color="text.muted" data-noprint>
        Cada precio ya incluye IGV: el total es la suma. Desglose interno, no se
        muestra al cliente: subtotal {sheetSoles(totals.subtotal)} + IGV{" "}
        {sheetSoles(totals.igv)}.
      </Text>

      {/* Notas */}
      <SheetSection title="NOTAS">
        <Texto
          ref={autoResize}
          aria-label="Notas para el cliente"
          rows={1}
          css={{ fieldSizing: "content" }}
          maxLength={600}
          placeholder="Opcional (ej. incluye desmontaje de ventana existente)"
          value={notas}
          onChange={(e) => {
            autoResize(e.currentTarget);
            onNotas(e.target.value);
          }}
        />
      </SheetSection>

      <SheetTotal total={totals.total} />

      <SheetTerms terms={terms} />
      <SheetPayQr />
      <SheetSignatures />
      <SheetFooter hoja={1} hojas={1 + croquis.length} />

      {/* Un solo botón al pie de la hoja */}
      <Box data-noprint>
        {error && (
          <Box
            role="alert"
            mb="3"
            p="3"
            borderRadius="xl"
            bg="status.dangerSoft"
            color="status.dangerText"
            border="1px solid"
            borderColor="status.dangerBorder"
            fontSize="sm"
          >
            {error}
          </Box>
        )}
        <Button
          variant="primary"
          size="lg"
          w={{ base: "full", md: "auto" }}
          minH="12"
          loading={saving}
          onClick={onSave}
        >
          <Save size={18} style={{ flexShrink: 0, marginRight: 8 }} />
          {saveLabel}
        </Button>
      </Box>
    </SheetPaper>

    {croquis.map((tarjetas, k) => (
      <SheetAnnexPage
        key={k}
        numero={numero ?? "Se asigna al guardar"}
        fecha={hoy}
        cliente={cliente.fullName.trim() || "—"}
        tarjetas={tarjetas}
        totalVanos={todasLasTarjetas.length}
        totalImporte={todasLasTarjetas.reduce((acc, t) => acc + t.importe, 0)}
        hoja={k + 2}
        hojas={1 + croquis.length}
        conMedidas
      />
    ))}
    </>
  );
};
