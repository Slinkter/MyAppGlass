/**
 * Registro de errores del navegador para depuración (solo para el equipo, nunca para clientes).
 *
 * Se activa con `?debug=1` en cualquier URL (queda guardado en este navegador) y se apaga con
 * `?debug=0`. Si no está activo, no instala ningún escuchador: cero costo para los visitantes.
 *
 * Captura: errores de JavaScript, promesas rechazadas, `console.error` / `console.warn` (incluye
 * el logger del proyecto) y recursos que no cargan (imágenes, scripts, hojas de estilo).
 * Los listeners se instalan al evaluar el módulo, antes de la hidratación, para no perder
 * errores como los de hidratación de React.
 */

export type ErrorLogKind = "error" | "promesa" | "console.error" | "console.warn" | "recurso";

export interface ErrorLogEntry {
  id: number;
  kind: ErrorLogKind;
  message: string;
  stack?: string;
  /** Ruta de la página donde ocurrió (pathname + search). */
  page: string;
  time: Date;
  /** Veces seguidas que se repitió el mismo error. */
  count: number;
}

const STORAGE_KEY = "gya-debug";
const MAX_ENTRIES = 200;
const MAX_STACK_LINES = 8;

const entries: ErrorLogEntry[] = [];
const listeners = new Set<() => void>();
let nextId = 1;
let installed = false;

/** Lee `?debug=1|0`, lo guarda y devuelve si el registro está activo en este navegador. */
export function isErrorLogEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const param = new URLSearchParams(window.location.search).get("debug");
    if (param === "1") window.localStorage.setItem(STORAGE_KEY, "1");
    if (param === "0") window.localStorage.removeItem(STORAGE_KEY);
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function stringify(value: unknown): string {
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function trimStack(stack?: string): string | undefined {
  return stack?.split("\n").slice(0, MAX_STACK_LINES).join("\n");
}

function add(kind: ErrorLogKind, message: string, stack?: string) {
  const page = `${window.location.pathname}${window.location.search}`;
  const last = entries[entries.length - 1];
  // Agrupa repeticiones seguidas (p. ej. un error dentro de un bucle de render).
  if (last && last.kind === kind && last.message === message && last.page === page) {
    last.count += 1;
    last.time = new Date();
  } else {
    entries.push({ id: nextId++, kind, message, stack: trimStack(stack), page, time: new Date(), count: 1 });
    if (entries.length > MAX_ENTRIES) entries.shift();
  }
  emit();
}

/** Instala los escuchadores una sola vez, solo si el modo depuración está activo. */
export function installErrorLog(): boolean {
  if (installed) return true;
  if (!isErrorLogEnabled()) return false;
  installed = true;

  window.addEventListener(
    "error",
    (event) => {
      const target = event.target as (HTMLElement & { src?: string; href?: string }) | null;
      // Recurso que no cargó: el evento llega en fase de captura con el elemento como target.
      if (target && target !== (window as unknown as EventTarget) && "tagName" in target) {
        add("recurso", `No cargó <${target.tagName.toLowerCase()}> ${target.src || target.href || ""}`.trim());
        return;
      }
      const err = (event as ErrorEvent).error;
      add("error", (event as ErrorEvent).message || stringify(err), err instanceof Error ? err.stack : undefined);
    },
    true,
  );

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    add("promesa", stringify(reason), reason instanceof Error ? reason.stack : undefined);
  });

  for (const level of ["error", "warn"] as const) {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => {
      original(...args);
      const err = args.find((a): a is Error => a instanceof Error);
      add(level === "error" ? "console.error" : "console.warn", args.map(stringify).join(" "), err?.stack);
    };
  }

  return true;
}

export function getErrorLog(): readonly ErrorLogEntry[] {
  return entries;
}

export function clearErrorLog() {
  entries.length = 0;
  emit();
}

export function subscribeErrorLog(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Texto listo para pegar en un chat: contexto del navegador y cada error con su pila. */
export function formatErrorLog(): string {
  const root = document.documentElement;
  const header = [
    "=== Registro de errores · Glass & Aluminum Company S.A.C. ===",
    `URL: ${window.location.href}`,
    `Fecha: ${new Date().toLocaleString("es-PE")}`,
    `Navegador: ${navigator.userAgent}`,
    `Pantalla: ${window.innerWidth}x${window.innerHeight} (DPR ${window.devicePixelRatio})`,
    `Tema: ${root.getAttribute("data-theme") ?? root.className.match(/\b(light|dark)\b/)?.[1] ?? "?"}`,
    `Errores: ${entries.length}`,
    "",
  ];
  const body = entries.map((e, i) => {
    const hora = e.time.toLocaleTimeString("es-PE", { hour12: false });
    const veces = e.count > 1 ? ` ×${e.count}` : "";
    const lines = [`#${i + 1} [${hora}] ${e.kind}${veces} · ${e.page}`, e.message];
    if (e.stack && !e.message.includes(e.stack)) lines.push(e.stack);
    return lines.join("\n");
  });
  return [...header, ...body].join("\n").trim();
}

// Instala lo antes posible (al evaluar el módulo en el navegador), antes de la hidratación.
if (typeof window !== "undefined") installErrorLog();
