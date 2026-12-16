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
import { vanoPrimitivas } from "@gya/shared/lib/vano-dibujo";
import { Button } from "@/shared/ui/button";
import { NativeSelectField, NativeSelectRoot } from "@/shared/ui/native-select";
import {
  APERTURA_LABELS,
  ClientCardFrame,
  MAX_ITEMS_PRESUPUESTO,
  SheetDetailTitle,
  SheetField,
  SheetFooter,
  SheetHeader,
  SheetPayQr,
  SheetPaper,
  SheetPaymentStrip,
  SheetSignatures,
  SheetStages,
  SheetTerms,
  VALIDEZ_DIAS_DEFECTO,
  aperturaSchema,
  buildSheetTerms,
  calcularAnticipo,
  formatSheetDate,
  hojasDeCroquis,
  parseAnticipoPct,
  sheetRem,
  sheetSoles,
  type Condiciones,
} from "@/entities/budget";
import {
  newEmptyLine,
  previewTotals,
  vanoFromDraft,
  type BudgetLineDraft,
  type ClienteDraft,
  type VanoDraft,
} from "./budgetForm";

/** Campo de la hoja: papel limpio con target táctil >= 44 px (DESIGN.md) y foco en azul hielo. */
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
    _focus: { bg: "hielo.100", borderColor: "brand.marino" },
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
    _focus: { bg: "hielo.100", borderColor: "brand.marino" },
    _placeholder: { color: "brand.grisTexto" },
  },
});

/** Ajusta la altura de un textarea al contenido (fallback cuando field-sizing no aplica). */
const autoResize = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.max(44, el.scrollHeight)}px`;
};

/** Miniatura del plano arquitectónico 2D con cotas reales: solo se ve en el editor. */
const VanoMiniatura: React.FC<{ vano: VanoDraft }> = ({ vano }) => {
  const v = vanoFromDraft(vano);
  const prims = useMemo(
    () => (v ? vanoPrimitivas(v, 2, 2, 72, 46, 0.3528, true) : []),
    [v],
  );
  if (!v)
    return (
      <Text fontSize="xs" color="brand.grisTexto">
        Escriba ancho y alto en metros para ver el plano 2D.
      </Text>
    );
  return (
    <Box
      bg="white"
      border="1px solid"
      borderColor="brand.line"
      borderRadius="md"
      p="2"
      display="inline-block"
    >
      <svg
        viewBox="0 0 76 50"
        width="190"
        height="125"
        role="img"
        aria-label="Plano arquitectónico 2D del vano con cotas"
      >
        {prims.map((p, i) =>
          p.t === "rect" ? (
            <rect
              key={i}
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              rx={p.rx}
              fill={p.fill ?? "none"}
              stroke={p.stroke ?? "none"}
              strokeWidth={p.lw}
            />
          ) : p.t === "line" ? (
            <line
              key={i}
              x1={p.x1}
              y1={p.y1}
              x2={p.x2}
              y2={p.y2}
              stroke={p.stroke}
              strokeWidth={p.lw}
              strokeDasharray={p.dash ? "1.4 1.0" : undefined}
              strokeLinecap={p.round ? "round" : undefined}
              opacity={p.opacity}
            />
          ) : (
            <text
              key={i}
              x={p.x}
              y={p.y}
              fill={
                p.muted
                  ? "var(--chakra-colors-brand-gris-texto)"
                  : "var(--chakra-colors-brand-marino)"
              }
              textAnchor={
                p.align === "center"
                  ? "middle"
                  : p.align === "right"
                    ? "end"
                    : "start"
              }
              style={{
                fontSize: p.size * 0.3528,
                fontWeight: p.bold ? 700 : 400,
              }}
            >
              {p.s}
            </text>
          ),
        )}
      </svg>
    </Box>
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
  condiciones: Condiciones;
  onCondiciones: (c: Condiciones) => void;
  validezDias: string;
  onValidezDias: (v: string) => void;
  onSave: () => void;
  saving: boolean;
  error: string | null;
  saveLabel: string;
}

const CAMPOS_CLIENTE: [keyof ClienteDraft, string][] = [
  ["dniRuc", "DNI / RUC"],
  ["phone", "Teléfono"],
  ["address", "Dirección"],
];

/** ÍT. · DESCRIPCIÓN · CANT. · PRECIO CON IGV · IMPORTE · quitar. */
const GRID = "1.5rem 1fr 5rem 7rem 7rem 2.75rem";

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
  onValidezDias,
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

  const dibujos = lines.filter((l) => vanoFromDraft(l.vano)).length;
  const pct = parseAnticipoPct(condiciones.anticipoPct);
  const { anticipo, finiquito } = calcularAnticipo(totals.total, pct);
  const terms = buildSheetTerms(
    Number(validezDias) || VALIDEZ_DIAS_DEFECTO,
    condiciones,
  );
  const setCond = (cambios: Partial<Condiciones>) =>
    onCondiciones({ ...condiciones, ...cambios });

  return (
    <SheetPaper label="Hoja A4 del presupuesto, editable">
      <SheetHeader numero={numero ?? "Se asigna al guardar"} fecha={hoy} />

      {/* Tarjeta Cliente: todo se escribe aquí; los campos son opcionales */}
      <ClientCardFrame
        nombre={
          <Campo
            aria-label="Nombre o razón social"
            placeholder="Nombre o razón social del cliente"
            value={cliente.fullName}
            maxLength={120}
            fontFamily="heading"
            fontSize="xl"
            fontWeight="600"
            onChange={(e) =>
              onCliente({ ...cliente, fullName: e.target.value })
            }
          />
        }
      >
        {CAMPOS_CLIENTE.filter(([campo]) => campo !== "address").map(([campo, etiqueta]) => (
          <SheetField key={campo} label={etiqueta.toUpperCase()}>
            <Campo
              aria-label={etiqueta}
              value={cliente[campo]}
              maxLength={120}
              w="8rem"
              onChange={(e) => onCliente({ ...cliente, [campo]: e.target.value })}
            />
          </SheetField>
        ))}
        <SheetField label="COMPROBANTE">
          <NativeSelectRoot w="8rem">
            <NativeSelectField
              aria-label="Comprobante"
              minH="11"
              value={condiciones.comprobante || "Boleta"}
              onChange={(e) => setCond({ comprobante: e.target.value })}
            >
              <option value="Boleta">Boleta</option>
              <option value="Factura">Factura</option>
            </NativeSelectField>
          </NativeSelectRoot>
        </SheetField>
        <SheetField label="DIRECCIÓN" grow>
          <Campo
            aria-label="Dirección"
            value={cliente.address}
            maxLength={200}
            w="full"
            onChange={(e) => onCliente({ ...cliente, address: e.target.value })}
          />
        </SheetField>
      </ClientCardFrame>

      <SheetStages />
      <SheetDetailTitle conDibujo={dibujos > 0} />

      <Box>
        {/* Tabla de ítems: la hoja del cliente muestra solo ÍT., DESCRIPCIÓN, CANT. e IMPORTE; el precio se escribe aquí */}
        <Box
          display={{ base: "none", md: "grid" }}
          gridTemplateColumns={GRID}
          gap="2"
          borderBottom="1px solid"
          borderColor="sheet.navy"
          px="2"
          py="1.5"
          fontSize={sheetRem(10)}
          fontWeight="600"
          color="sheet.soft"
          letterSpacing={sheetRem(0.4)}
        >
          <span>ÍT.</span>
          <span>DESCRIPCIÓN</span>
          <span style={{ textAlign: "right" }}>CANT.</span>
          <span style={{ textAlign: "right" }}>PRECIO CON IGV</span>
          <span style={{ textAlign: "right" }}>IMPORTE</span>
          <span />
        </Box>

        {lines.map((l, i) => {
          const importe = totals.importes[i] ?? 0;
          const abiertoVano = abierta === l.key;
          return (
            <Box
              key={l.key}
              borderBottom="1px solid"
              borderColor="brand.line"
              bg={i % 2 === 1 ? "hielo.50" : "white"}
              py="2.5"
              px={{ md: "1" }}
            >
              <Box
                display="grid"
                gridTemplateColumns={{ base: "1fr 1fr", md: GRID }}
                gap="2"
                alignItems="start"
                px={{ md: "2" }}
              >
                <Text
                  fontSize="sm"
                  fontWeight="700"
                  color="brand.grisTexto"
                  pt="1.5"
                >
                  {String(i + 1).padStart(2, "0")}
                </Text>
                <Box
                  gridColumn={{ base: "1 / -1", md: "auto" }}
                  order={{ base: 3, md: 0 }}
                >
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
                </Box>
                <Box>
                  <Text
                    display={{ base: "block", md: "none" }}
                    fontSize="2xs"
                    color="brand.grisTexto"
                  >
                    Cant.
                  </Text>
                  <Campo
                    aria-label={`Cantidad del ítem ${i + 1}`}
                    inputMode="decimal"
                    textAlign="right"
                    value={l.cantidad}
                    onChange={(e) =>
                      setLine(l.key, { cantidad: e.target.value })
                    }
                  />
                </Box>
                <Box>
                  <Text
                    display={{ base: "block", md: "none" }}
                    fontSize="2xs"
                    color="brand.grisTexto"
                  >
                    Precio con IGV
                  </Text>
                  <Campo
                    aria-label={`Precio con IGV del ítem ${i + 1}`}
                    inputMode="decimal"
                    textAlign="right"
                    placeholder="0.00"
                    value={l.precioUnitario}
                    onChange={(e) =>
                      setLine(l.key, { precioUnitario: e.target.value })
                    }
                  />
                </Box>
                <Box>
                  <Text
                    display={{ base: "block", md: "none" }}
                    fontSize="2xs"
                    color="brand.grisTexto"
                    textAlign="right"
                  >
                    Importe
                  </Text>
                  <Text
                    fontSize="sm"
                    fontWeight="700"
                    textAlign="right"
                    color="brand.marino"
                    pt={{ md: "2.5" }}
                    css={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {sheetSoles(importe)}
                  </Text>
                </Box>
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

              {/* Medidas y plano 2D: solo en el editor */}
              <Box mt="1" px={{ md: "2" }} data-noprint>
                <Button
                  variant="ghost"
                  size="sm"
                  minH="11"
                  onClick={() => setAbierta(abiertoVano ? null : l.key)}
                  aria-expanded={abiertoVano}
                >
                  <Ruler size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                  {l.vano
                    ? `Plano 2D: ${APERTURA_LABELS[l.vano.apertura]}${l.vano.anchoM && l.vano.altoM ? ` · ${l.vano.anchoM} × ${l.vano.altoM} m` : ""}`
                    : "Agregar medidas y plano 2D"}
                </Button>
                {abiertoVano && (
                  <Box
                    mt="2"
                    p="3.5"
                    borderRadius="md"
                    bg="hielo.100"
                    border="1px solid"
                    borderColor="brand.line"
                  >
                    <Text fontSize="xs" color="brand.grisTexto" mb="2.5">
                      Ancho y alto en metros. Las cotas solo se ven aquí: en la
                      hoja del cliente sale el plano 2D arquitectónico sin
                      medidas, en lámina aparte.
                    </Text>
                    <SimpleGrid
                      columns={{ base: 1, sm: 3 }}
                      gap="2.5"
                      alignItems="end"
                    >
                      <Box>
                        <Text
                          fontSize="xs"
                          fontWeight="600"
                          color="brand.marino"
                          mb="1"
                        >
                          Apertura
                        </Text>
                        <NativeSelectRoot>
                          <NativeSelectField
                            aria-label="Apertura"
                            minH="11"
                            value={l.vano?.apertura ?? "corrediza2"}
                            onChange={(e) =>
                              setVano(l, {
                                apertura: e.target
                                  .value as VanoDraft["apertura"],
                              })
                            }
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
                        <Text
                          fontSize="xs"
                          fontWeight="600"
                          color="brand.marino"
                          mb="1"
                        >
                          Ancho (m)
                        </Text>
                        <Campo
                          aria-label="Ancho en metros"
                          inputMode="decimal"
                          bg="white"
                          value={l.vano?.anchoM ?? ""}
                          onChange={(e) =>
                            setVano(l, { anchoM: e.target.value })
                          }
                        />
                      </Box>
                      <Box>
                        <Text
                          fontSize="xs"
                          fontWeight="600"
                          color="brand.marino"
                          mb="1"
                        >
                          Alto (m)
                        </Text>
                        <Campo
                          aria-label="Alto en metros"
                          inputMode="decimal"
                          bg="white"
                          value={l.vano?.altoM ?? ""}
                          onChange={(e) =>
                            setVano(l, { altoM: e.target.value })
                          }
                        />
                      </Box>
                    </SimpleGrid>
                    {l.vano && (
                      <HStack
                        mt="3"
                        justify="space-between"
                        align="center"
                        wrap="wrap"
                        gap="3"
                      >
                        <VanoMiniatura vano={l.vano} />
                        <Button
                          variant="outline"
                          size="sm"
                          minH="11"
                          onClick={() => setLine(l.key, { vano: undefined })}
                        >
                          Quitar plano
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

      {/* Pie de la hoja: anticipo editable, términos y pago, igual que lo que recibe el cliente */}
      <Text fontSize="xs" color="text.muted" data-noprint>
        Cada precio ya incluye IGV: el total es la suma. Desglose interno, no se
        muestra al cliente: subtotal {sheetSoles(totals.subtotal)} + IGV{" "}
        {sheetSoles(totals.igv)}.
      </Text>

      {/* Notas */}
      <Box bg="sheet.tint" borderRadius="md" p="3.5">
        <Text
          fontSize={sheetRem(10)}
          fontWeight="700"
          color="sheet.navy"
          letterSpacing={sheetRem(0.4)}
          mb="1"
        >
          NOTAS
        </Text>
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
      </Box>

      <SheetPaymentStrip
        total={totals.total}
        pct={pct}
        anticipo={anticipo}
        finiquito={finiquito}
        pctSlot={
          <HStack gap="1">
            <Campo
              aria-label="Porcentaje de anticipo"
              inputMode="numeric"
              w="12"
              textAlign="center"
              placeholder="50"
              value={condiciones.anticipoPct}
              onChange={(e) =>
                setCond({
                  anticipoPct: e.target.value.replace(/\D/g, "").slice(0, 3),
                })
              }
            />
            <span>%</span>
          </HStack>
        }
      />

      {/* Datos que alimentan los términos */}
      <Box bg="sheet.tint" borderRadius="md" p="4">
        <Text
          fontSize={sheetRem(10)}
          fontWeight="700"
          color="sheet.navy"
          letterSpacing={sheetRem(0.4)}
        >
          CONDICIONES QUE SE ESCRIBEN
        </Text>
        <HStack mt="2" gap="3" align="end">
          <Text fontSize="sm" fontWeight="600" minW="9.5rem">
            Vigencia (días)
          </Text>
          <Campo
            aria-label="Vigencia en días"
            inputMode="numeric"
            w="16"
            value={validezDias}
            onChange={(e) =>
              onValidezDias(e.target.value.replace(/\D/g, "").slice(0, 2))
            }
          />
        </HStack>
        {(
          [
            ["garantia", "Garantía"],
            ["plazo", "Plazo de instalación"],
            ["pago", "Forma de pago"],
          ] as const
        ).map(([campo, t]) => (
          <HStack key={campo} mt="1" align="end" gap="3">
            <Text fontSize="sm" fontWeight="600" minW="9.5rem">
              {t}
            </Text>
            <Campo
              aria-label={t}
              maxLength={160}
              placeholder={
                campo === "garantia"
                  ? "Ej. 1 año en vidrio y 2 años en perfiles"
                  : "Opcional — si queda vacío no se imprime"
              }
              value={condiciones[campo]}
              onChange={(e) => setCond({ [campo]: e.target.value })}
            />
          </HStack>
        ))}
      </Box>

      <SheetTerms terms={terms} />
      <SheetPayQr anticipo={anticipo} />
      <SheetSignatures />
      <SheetFooter hoja={1} hojas={1 + hojasDeCroquis(dibujos)} />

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
  );
};
