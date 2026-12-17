"use client";

/**
 * @file EditableBudgetSheet.tsx
 * @description Hoja A4 del presupuesto formal que se edita escribiendo directo sobre ella: cliente,
 * líneas (categoría, descripción, unidad, cantidad y precio), medidas, notas y condiciones.
 * Solo son automáticos la fecha, el número y los totales.
 * Las medidas y el dibujo CAD de cada vano se ven aquí; la hoja del cliente nunca lleva cotas y sus
 * planos van en lámina aparte (`entities/budget`).
 */

import React, { useMemo, useState } from "react";
import { Box, HStack, SimpleGrid, Text, chakra } from "@chakra-ui/react";
import { Plus, Ruler, Save, Trash2 } from "lucide-react";
import { GARANTIA_FIJA, buildTerms } from "@gya/shared/lib/hoja-presupuesto";
import {
  PRESUPUESTO_CATEGORIAS,
  PRESUPUESTO_CATEGORIA_LABELS,
  type PresupuestoCategoria,
} from "@/shared/schemas/presupuesto-schema";
import { Button } from "@/shared/ui/button";
import { NativeSelectField, NativeSelectRoot } from "@/shared/ui/native-select";
import {
  APERTURA_LABELS,
  ClientCardFrame,
  MAX_ITEMS_PRESUPUESTO,
  SheetAnnexPage,
  SheetDetailTitle,
  SheetFooter,
  SheetHeader,
  SheetPaper,
  SheetPayQr,
  SheetSection,
  SheetSignatures,
  SheetTerms,
  SheetTotal,
  SheetVanoDrawing,
  UNIDAD_LABELS,
  VALIDEZ_DIAS_DEFECTO,
  aperturaSchema,
  buildCroquisPages,
  formatSheetDate,
  sheetSoles,
  unidadSchema,
  type Condiciones,
  type Unidad,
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

/** Plantillas base editables al elegir una categoría de servicio (en "otros" queda libre). */
const CATEGORIA_TEMPLATES: Record<Exclude<PresupuestoCategoria, "otros">, string> = {
  ventana: "Ventana corrediza en aluminio, cristal incoloro 6 mm – ",
  mampara: "Mampara corrediza en cristal templado 8 mm – ",
  ducha: "Puerta de ducha en cristal templado 8 mm con accesorios de acero – ",
  pvidrio: "Puerta batiente en cristal templado 10 mm con accesorios – ",
  pserie: "Puerta de aluminio con cristal templado – ",
  parapeto: "Parapeto en cristal templado 10 mm – ",
  baranda: "Baranda en cristal templado 10 mm y pasamano – ",
  balcones: "Cerramiento para balcón en vidrio y aluminio – ",
  techo: "Techo en policarbonato alveolar con estructura de aluminio – ",
  celosias: "Celosía en aluminio – ",
  espejos: "Espejo biselado de 4 mm instalado – ",
  "frenos-hidraulicos": "Suministro e instalación de freno hidráulico para puerta de vidrio – ",
  mantenimiento: "Servicio de mantenimiento y regulación – ",
};

const TEMPLATE_SET = new Set<string>(Object.values(CATEGORIA_TEMPLATES));

/** Campo de la hoja: papel limpio con target táctil >= 44 px, 16 px (cero auto-zoom iOS) y foco visible. */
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
    fontSize: "md",
    color: "brand.marino",
    _focus: { bg: "sheet.tint", borderColor: "brand.marino" },
    _focusVisible: {
      outline: "2px solid",
      outlineColor: "ring.primary",
      outlineOffset: "2px",
    },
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
    fontSize: "md",
    lineHeight: "1.45",
    color: "brand.marino",
    resize: "none",
    overflow: "hidden",
    _focus: { bg: "sheet.tint", borderColor: "brand.marino" },
    _focusVisible: {
      outline: "2px solid",
      outlineColor: "ring.primary",
      outlineOffset: "2px",
    },
    _placeholder: { color: "brand.grisTexto" },
  },
});

/** Ajusta la altura de un textarea al contenido (fallback cuando field-sizing no aplica). */
const autoResize = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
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

  const handleCategoryChange = (line: BudgetLineDraft, rawValue: string) => {
    const categoria = (rawValue || undefined) as PresupuestoCategoria | undefined;
    const isEmptyOrTemplate = line.descripcion.trim() === "" || TEMPLATE_SET.has(line.descripcion);

    if (!categoria) {
      setLine(line.key, {
        categoria: undefined,
        ...(isEmptyOrTemplate ? { descripcion: "" } : {}),
      });
      return;
    }

    if (categoria === "otros") {
      setLine(line.key, {
        categoria: "otros",
        tipo: "producto",
        ...(TEMPLATE_SET.has(line.descripcion) ? { descripcion: "" } : {}),
      });
      return;
    }

    setLine(line.key, {
      categoria,
      tipo: "servicio",
      ...(isEmptyOrTemplate ? { descripcion: CATEGORIA_TEMPLATES[categoria] } : {}),
    });
  };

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

  /** Términos: vigencia fija de 24 h y garantía fija de 3 meses; plazo y pago editables. */
  const terms: React.ReactNode[] = buildTerms({
    vigenciaDias: vigencia,
    garantia: GARANTIA_FIJA,
  });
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
          id={`budget-condicion-${campo}`}
          name={`condicion_${campo}`}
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
              id="budget-cliente-nombre"
              name="clienteNombre"
              aria-label="Nombre o razón social (opcional)"
              placeholder="Cliente (opcional)"
              value={cliente.fullName}
              maxLength={120}
              fontFamily="heading"
              fontSize={{ base: "lg", md: "xl" }}
              fontWeight="600"
              onChange={(e) => onCliente({ ...cliente, fullName: e.target.value })}
            />
          }
          dniRuc={
            <Campo
              id="budget-cliente-dni-ruc"
              name="clienteDniRuc"
              aria-label="DNI / RUC (opcional)"
              placeholder="Opcional"
              value={cliente.dniRuc}
              maxLength={120}
              onChange={(e) => onCliente({ ...cliente, dniRuc: e.target.value })}
            />
          }
          direccion={
            <Campo
              id="budget-cliente-direccion"
              name="clienteDireccion"
              aria-label="Dirección (opcional)"
              placeholder="Opcional"
              value={cliente.address}
              maxLength={200}
              onChange={(e) => onCliente({ ...cliente, address: e.target.value })}
            />
          }
          telefono={
            <Campo
              id="budget-cliente-telefono"
              name="clienteTelefono"
              aria-label="Teléfono (opcional)"
              placeholder="Opcional"
              inputMode="tel"
              value={cliente.phone}
              maxLength={120}
              onChange={(e) => onCliente({ ...cliente, phone: e.target.value })}
            />
          }
        />

        <SheetDetailTitle />

        <Box>
          {lines.map((l, i) => {
            const importe = totals.importes[i] ?? 0;
            const abiertoVano = abierta === l.key;
            const vanoCotas = vanoFromDraft(l.vano);
            const descPlaceholder =
              l.categoria === "otros"
                ? "Ej. 01 seguro de ventana color negro"
                : "Ej. Ventana corrediza Nova, cristal incoloro 6 mm, perfil negro – Dormitorio";

            return (
              <Box key={l.key} borderTop="1px solid" borderColor="brand.line" py="3">
                {/* Fila 1: Número + Selector de categoría táctil + Botón eliminar */}
                <Box
                  display="grid"
                  gridTemplateColumns="2rem minmax(0, 1fr) 2.75rem"
                  columnGap="2"
                  rowGap="2"
                  alignItems="center"
                  mb="2"
                  data-noprint
                >
                  <Text fontSize="xs" fontWeight="700" color="brand.grisTexto" css={{ fontVariantNumeric: "tabular-nums" }}>
                    {String(i + 1).padStart(2, "0")}
                  </Text>
                  <NativeSelectRoot variant="field">
                    <NativeSelectField
                      id={`budget-item-${i}-categoria`}
                      name={`items[${i}].categoria`}
                      aria-label={`Categoría del ítem ${i + 1}`}
                      minH="11"
                      fontSize="md"
                      bg="sheet.paper"
                      color="brand.marino"
                      value={l.categoria ?? ""}
                      onChange={(e) => handleCategoryChange(l, e.target.value)}
                    >
                      <option value="">Categoría (opcional)</option>
                      {PRESUPUESTO_CATEGORIAS.map((cat) => (
                        <option key={cat} value={cat}>
                          {PRESUPUESTO_CATEGORIA_LABELS[cat]}
                        </option>
                      ))}
                    </NativeSelectField>
                  </NativeSelectRoot>
                  <Button
                    variant="ghost"
                    size="sm"
                    minH="11"
                    minW="11"
                    aria-label={`Quitar ítem ${i + 1}`}
                    onClick={() => {
                      onLines(lines.filter((x) => x.key !== l.key));
                      if (abierta === l.key) setAbierta(null);
                    }}
                  >
                    <Trash2 size={16} />
                  </Button>
                </Box>

                {/* Fila 2: Descripción editable a todo el ancho */}
                <Box pl={{ base: "0", md: "2.5rem" }} pr={{ base: "0", md: "2.75rem" }}>
                  <Texto
                    ref={autoResize}
                    id={`budget-item-${i}-descripcion`}
                    name={`items[${i}].descripcion`}
                    aria-label={`Descripción del ítem ${i + 1}`}
                    rows={1}
                    css={{ fieldSizing: "content" }}
                    placeholder={descPlaceholder}
                    value={l.descripcion}
                    maxLength={300}
                    onChange={(e) => {
                      autoResize(e.currentTarget);
                      setLine(l.key, { descripcion: e.target.value });
                    }}
                  />
                </Box>

                {/* Fila 3: Grilla numérica 2×2 en móvil (Unidad + Cantidad arriba; Precio c/ IGV + Importe abajo) y 4 col en md+ */}
                <Box
                  display="grid"
                  gridTemplateColumns={{
                    base: "repeat(2, minmax(0, 1fr))",
                    md: "minmax(7.5rem, 1fr) minmax(5.5rem, 0.85fr) minmax(7.5rem, 1fr) minmax(7.5rem, 1fr)",
                  }}
                  gap="3"
                  pl={{ base: "0", md: "2.5rem" }}
                  pr={{ base: "0", md: "2.75rem" }}
                  mt="2"
                  alignItems="end"
                >
                  <Box>
                    <Text fontSize="xs" fontWeight="600" color="brand.grisTexto" mb="1">
                      Unidad
                    </Text>
                    <NativeSelectRoot variant="field">
                      <NativeSelectField
                        id={`budget-item-${i}-unidad`}
                        name={`items[${i}].unidad`}
                        aria-label={`Unidad del ítem ${i + 1}`}
                        minH="12"
                        fontSize="md"
                        bg="sheet.paper"
                        color="brand.marino"
                        value={l.unidad}
                        onChange={(e) => setLine(l.key, { unidad: e.target.value as Unidad })}
                      >
                        {unidadSchema.options.map((u) => (
                          <option key={u} value={u}>
                            {UNIDAD_LABELS[u]}
                          </option>
                        ))}
                      </NativeSelectField>
                    </NativeSelectRoot>
                  </Box>

                  <Box>
                    <Text fontSize="xs" fontWeight="600" color="brand.grisTexto" mb="1">
                      Cantidad
                    </Text>
                    <Campo
                      id={`budget-item-${i}-cantidad`}
                      name={`items[${i}].cantidad`}
                      aria-label={`Cantidad del ítem ${i + 1}`}
                      minH="12"
                      inputMode="decimal"
                      textAlign="right"
                      css={{ fontVariantNumeric: "tabular-nums" }}
                      value={l.cantidad}
                      onChange={(e) => setLine(l.key, { cantidad: e.target.value })}
                    />
                  </Box>

                  <Box>
                    <Text fontSize="xs" fontWeight="600" color="brand.grisTexto" mb="1" whiteSpace="nowrap">
                      Precio c/ IGV (S/)
                    </Text>
                    <Campo
                      id={`budget-item-${i}-precio`}
                      name={`items[${i}].precioUnitario`}
                      aria-label={`Precio con IGV del ítem ${i + 1}`}
                      minH="12"
                      inputMode="decimal"
                      textAlign="right"
                      placeholder="0.00"
                      css={{ fontVariantNumeric: "tabular-nums" }}
                      value={l.precioUnitario}
                      onChange={(e) => setLine(l.key, { precioUnitario: e.target.value })}
                    />
                  </Box>

                  <Box>
                    <Text fontSize="xs" fontWeight="600" color="brand.grisTexto" mb="1" textAlign="right">
                      Importe
                    </Text>
                    <Text
                      minH="12"
                      display="flex"
                      alignItems="center"
                      justifyContent="flex-end"
                      fontSize="md"
                      fontWeight="700"
                      color="brand.marino"
                      whiteSpace="nowrap"
                      css={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {sheetSoles(importe)}
                    </Text>
                  </Box>
                </Box>

                {/* Medidas y dibujo 2D: solo en el editor; el dibujo sale en el Anexo */}
                <Box mt="2" pl={{ base: "0", md: "2.5rem" }} data-noprint>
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
                      <SimpleGrid columns={{ base: 2, sm: 3 }} gap="2.5" alignItems="end">
                        <Box gridColumn={{ base: "1 / -1", sm: "auto" }}>
                          <Text fontSize="xs" fontWeight="600" color="brand.marino" mb="1">Apertura</Text>
                          <NativeSelectRoot variant="field">
                            <NativeSelectField
                              id={`budget-item-${i}-vano-apertura`}
                              name={`items[${i}].vano.apertura`}
                              aria-label="Apertura"
                              minH="11"
                              fontSize="md"
                              bg="sheet.paper"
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
                          <Campo
                            id={`budget-item-${i}-vano-ancho`}
                            name={`items[${i}].vano.anchoM`}
                            aria-label="Ancho en metros"
                            inputMode="decimal"
                            bg="sheet.paper"
                            css={{ fontVariantNumeric: "tabular-nums" }}
                            value={l.vano?.anchoM ?? ""}
                            onChange={(e) => setVano(l, { anchoM: e.target.value })}
                          />
                        </Box>
                        <Box>
                          <Text fontSize="xs" fontWeight="600" color="brand.marino" mb="1">Alto (m)</Text>
                          <Campo
                            id={`budget-item-${i}-vano-alto`}
                            name={`items[${i}].vano.altoM`}
                            aria-label="Alto en metros"
                            inputMode="decimal"
                            bg="sheet.paper"
                            css={{ fontVariantNumeric: "tabular-nums" }}
                            value={l.vano?.altoM ?? ""}
                            onChange={(e) => setVano(l, { altoM: e.target.value })}
                          />
                        </Box>
                      </SimpleGrid>
                      {l.vano && (
                        <HStack mt="3" justify="space-between" align="center" wrap="wrap" gap="3">
                          {vanoCotas ? (
                            <Box maxW="24rem" w="full" bg="sheet.paper" borderRadius="md" border="1px solid" borderColor="brand.line" p="1">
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

        {/* Pie de la hoja: total, términos y pago */}
        <Text fontSize="xs" color="text.muted" data-noprint css={{ fontVariantNumeric: "tabular-nums" }}>
          Cada precio ya incluye IGV: el total es la suma. Desglose interno, no se
          muestra al cliente: subtotal {sheetSoles(totals.subtotal)} + IGV{" "}
          {sheetSoles(totals.igv)}.
        </Text>

        {/* Notas */}
        <SheetSection title="NOTAS">
          <Texto
            ref={autoResize}
            id="budget-notas"
            name="notas"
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
      </SheetPaper>

      {croquis.map((tarjetas, k) => (
        <SheetAnnexPage
          key={tarjetas.map((t) => t.codigo).join("|")}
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

      {/* Barra sticky inferior para guardar sin scrollear hasta el final absoluto en móvil */}
      <Box
        position="sticky"
        bottom="0"
        zIndex="sticky"
        data-noprint
        className="no-print"
        bg="bg.surface"
        borderTop="1px solid"
        borderColor="border.default"
        borderRadius="card"
        mt="4"
        px={{ base: "3", md: "6" }}
        py="3"
        pb="calc(var(--chakra-spacing-3) + env(safe-area-inset-bottom, 0px))"
      >
        {error && (
          <Box
            role="alert"
            mb="3"
            p="3"
            borderRadius="md"
            bg="status.dangerSoft"
            color="status.dangerText"
            border="1px solid"
            borderColor="status.dangerBorder"
            fontSize="sm"
          >
            {error}
          </Box>
        )}
        <HStack maxW="49.625rem" mx="auto" justify="space-between" align="center" gap="3" wrap="wrap">
          <Box>
            <Text fontSize="xs" fontWeight="700" color="text.muted" textTransform="uppercase" letterSpacing="wider">
              Total (IGV incluido)
            </Text>
            <Text
              fontFamily="heading"
              fontSize={{ base: "xl", md: "2xl" }}
              fontWeight="700"
              color="text.heading"
              lineHeight="1.1"
              css={{ fontVariantNumeric: "tabular-nums" }}
            >
              {sheetSoles(totals.total)}
            </Text>
          </Box>
          <Button
            variant="primary"
            size="lg"
            w={{ base: "full", sm: "auto" }}
            minH="12"
            loading={saving}
            onClick={onSave}
          >
            <Save size={18} style={{ flexShrink: 0, marginRight: 8 }} />
            {saveLabel || "Guardar presupuesto"}
          </Button>
        </HStack>
      </Box>
    </>
  );
};
