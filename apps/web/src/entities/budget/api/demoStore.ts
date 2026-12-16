/**
 * @file demoStore.ts
 * @description Almacén en memoria (con `localStorage` opcional) del presupuesto formal para el modo demo.
 * Imita las reglas de las functions: correlativo PRES-0001, totales con `calcularTotales` y transiciones
 * de `TRANSICIONES_PRESUPUESTO`. Los datos son ficticios (ADR 0008).
 * @module entities/budget/api
 */
import { DEMO_CLIENTS } from "@/shared/demo/demoClients";
import {
  calcularTotales,
  IGV_RATE,
  puedeCambiarEstado,
  puedeCambiarEtapa,
  ETAPA_PRESUPUESTO_DEFECTO,
  type CambiarEtapaInput,
  type CambiarEtapaOutput,
  type CambiarEstadoInput,
  type CambiarEstadoOutput,
  type EstadoPresupuesto,
  type GuardarPresupuestoInput,
  type GuardarPresupuestoOutput,
  type Presupuesto,
  type PresupuestoCategoria,
  type PresupuestoCliente,
} from "../model";

const EMPTY_CLIENTE: PresupuestoCliente = {
  fullName: "",
  dniRuc: "",
  contactName: "",
  phone: "",
  email: "",
  address: "",
  district: "",
};

function normalizeBudget(b: Presupuesto): Presupuesto {
  return {
    ...b,
    clienteId: b.clienteId ?? "",
    cliente: { ...EMPTY_CLIENTE, ...(b.cliente ?? {}) },
    items: (b.items ?? []).map((it) => ({
      ...it,
      ...(it.categoria ? { categoria: it.categoria } : {}),
    })),
  };
}

const STORAGE_KEY = "gya-demo-presupuestos-v1";
const DAY = 86_400_000;

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: Presupuesto[] | null = null;

/** Fecha en ISO (el modelo acepta Date, ISO o Timestamp). */
const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * DAY).toISOString();

function build(
  seq: number,
  clienteIdx: number,
  estado: EstadoPresupuesto,
  daysAgo: number,
  items: { descripcion: string; unidad: "m2" | "ml" | "unidad" | "servicio"; cantidad: number; precioUnitario: number; categoria?: PresupuestoCategoria }[],
  notas = ""
): Presupuesto {
  const c = DEMO_CLIENTS[clienteIdx];
  const t = calcularTotales(items);
  const enviado = estado !== "borrador";
  return {
    numero: `PRES-${String(seq).padStart(4, "0")}`,
    estado,
    etapa: estado === "aprobado" ? "instalacion" : ETAPA_PRESUPUESTO_DEFECTO,
    etapaEl: iso(daysAgo),
    clienteId: c.userId,
    cliente: { fullName: c.fullName, dniRuc: c.dniRuc, contactName: c.contactName ?? "", phone: c.phone, email: c.email, address: c.address, district: c.district },
    items: items.map((it, i) => ({ ...it, tipo: "servicio" as const, importe: t.importes[i] })),
    subtotal: t.subtotal,
    igv: t.igv,
    total: t.total,
    igvRate: IGV_RATE,
    moneda: "PEN",
    validezDias: 1,
    venceEl: enviado ? iso(daysAgo - 1) : null,
    notas,
    createdAt: iso(daysAgo),
    updatedAt: iso(Math.max(daysAgo - 1, 0)),
    enviadoEl: enviado ? iso(daysAgo - 1) : null,
    resueltoEl: estado === "aprobado" || estado === "rechazado" ? iso(Math.max(daysAgo - 4, 0)) : null,
  };
}

function seed(): Presupuesto[] {
  return [
    build(1, 0, "aprobado", 70, [{ descripcion: "Ventana corrediza de 2 hojas, vidrio templado", unidad: "unidad", cantidad: 4, precioUnitario: 620 }, { descripcion: "Instalación", unidad: "servicio", cantidad: 1, precioUnitario: 480 }]),
    build(2, 1, "enviado", 12, [{ descripcion: "Mampara de ducha, vidrio templado", unidad: "unidad", cantidad: 12, precioUnitario: 890 }, { descripcion: "Instalación", unidad: "servicio", cantidad: 1, precioUnitario: 1500 }], "Entrega por departamentos."),
    build(3, 2, "rechazado", 40, [{ descripcion: "Parapeto de vidrio laminado", unidad: "ml", cantidad: 18, precioUnitario: 410 }]),
    build(4, 3, "borrador", 2, [{ descripcion: "Cierre de terraza, aluminio y vidrio", unidad: "m2", cantidad: 9.5, precioUnitario: 310 }]),
    build(5, 1, "enviado", 30, [{ descripcion: "Ventana proyectante, vidrio laminado", unidad: "unidad", cantidad: 20, precioUnitario: 540 }]),
    build(6, 0, "aprobado", 110, [{ descripcion: "Espejo con arenado", unidad: "unidad", cantidad: 2, precioUnitario: 260 }]),
  ];
}

function load(): Presupuesto[] {
  if (cache) return cache;
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      cache = (JSON.parse(raw) as Presupuesto[]).map(normalizeBudget);
      return cache;
    }
  } catch {
    /* localStorage no disponible: se trabaja en memoria */
  }
  cache = seed();
  return cache;
}

function persist(next: Presupuesto[]) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* solo memoria */
  }
  listeners.forEach((l) => l());
}

const sorted = (list: Presupuesto[]) => [...list].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

function listen<T>(read: () => T, onData: (v: T) => void): () => void {
  const fire = () => onData(read());
  listeners.add(fire);
  queueMicrotask(fire);
  return () => listeners.delete(fire);
}

export const demoSubscribeToBudgets = (onData: (b: Presupuesto[]) => void) => listen(() => sorted(load()), onData);
export const demoSubscribeToBudget = (numero: string, onData: (b: Presupuesto | null) => void) =>
  listen(() => load().find((b) => b.numero === numero) ?? null, onData);
export const demoGetBudget = async (numero: string) => load().find((b) => b.numero === numero) ?? null;

export async function demoSaveBudget(input: GuardarPresupuestoInput): Promise<GuardarPresupuestoOutput> {
  const list = load();
  const clienteId = input.clienteId?.trim() ?? "";
  const dir = clienteId ? DEMO_CLIENTS.find((c) => c.userId === clienteId) : undefined;
  if (clienteId && !dir) throw new Error("Cliente no encontrado en la demo.");
  const escritos = Object.fromEntries(
    Object.entries(input.cliente ?? {}).filter(([, v]) => typeof v === "string" && v.trim() !== "")
  );
  const cliente = { userId: dir?.userId ?? "", ...EMPTY_CLIENTE, ...(dir ? { fullName: dir.fullName, dniRuc: dir.dniRuc, contactName: dir.contactName ?? "", phone: dir.phone, email: dir.email, address: dir.address, district: dir.district } : {}), ...escritos };
  const t = calcularTotales(input.items);
  const items = input.items.map((it, i) => ({
    ...it,
    ...(it.categoria ? { categoria: it.categoria } : {}),
    tipo: it.tipo ?? ("servicio" as const),
    importe: t.importes[i],
  }));
  const base = {
    clienteId: cliente.userId,
    cliente: { fullName: cliente.fullName, dniRuc: cliente.dniRuc, contactName: cliente.contactName ?? "", phone: cliente.phone, email: cliente.email, address: cliente.address, district: cliente.district },
    items,
    subtotal: t.subtotal,
    igv: t.igv,
    total: t.total,
    validezDias: input.validezDias,
    notas: input.notas ?? "",
    updatedAt: new Date().toISOString(),
  };
  if (input.numero) {
    const current = list.find((b) => b.numero === input.numero);
    if (!current) throw new Error("Presupuesto no encontrado.");
    if (current.estado !== "borrador") throw new Error("Solo se puede editar un borrador.");
    persist(list.map((b) => (b.numero === input.numero ? { ...b, ...base } : b)));
    return { numero: current.numero, estado: current.estado, subtotal: t.subtotal, igv: t.igv, total: t.total };
  }
  const seq = list.reduce((max, b) => Math.max(max, Number(b.numero.slice(5))), 0) + 1;
  const numero = `PRES-${String(seq).padStart(4, "0")}`;
  const nuevo: Presupuesto = { numero, estado: "borrador", etapa: ETAPA_PRESUPUESTO_DEFECTO, etapaEl: new Date().toISOString(), igvRate: IGV_RATE, moneda: "PEN", venceEl: null, createdAt: new Date().toISOString(), enviadoEl: null, resueltoEl: null, ...base };
  persist([nuevo, ...list]);
  return { numero, estado: "borrador", subtotal: t.subtotal, igv: t.igv, total: t.total };
}

export async function demoChangeBudgetStatus(input: CambiarEstadoInput): Promise<CambiarEstadoOutput> {
  const list = load();
  const current = list.find((b) => b.numero === input.numero);
  if (!current) throw new Error("Presupuesto no encontrado.");
  if (!puedeCambiarEstado(current.estado, input.estado)) throw new Error("Ese cambio de estado no está permitido.");
  const now = new Date();
  const venceEl = input.estado === "enviado" ? new Date(now.getTime() + current.validezDias * DAY).toISOString() : undefined;
  persist(
    list.map((b) =>
      b.numero === input.numero
        ? { ...b, estado: input.estado, updatedAt: now.toISOString(), ...(venceEl ? { venceEl, enviadoEl: now.toISOString() } : { resueltoEl: now.toISOString() }) }
        : b
    )
  );
  return { numero: input.numero, estado: input.estado, venceEl };
}

export async function demoChangeBudgetStage(input: CambiarEtapaInput): Promise<CambiarEtapaOutput> {
  const list = load();
  const current = list.find((b) => b.numero === input.numero);
  if (!current) throw new Error("Presupuesto no encontrado.");
  if (!puedeCambiarEtapa(current.estado, input.etapa)) throw new Error("Apruebe el presupuesto antes de pasar a esa etapa.");
  const etapaEl = new Date().toISOString();
  persist(list.map((b) => (b.numero === input.numero ? { ...b, etapa: input.etapa, etapaEl, updatedAt: etapaEl } : b)));
  return { numero: input.numero, etapa: input.etapa, etapaEl };
}

/** Vuelve a los datos de ejemplo. */
export function demoReset() {
  persist(seed());
}
