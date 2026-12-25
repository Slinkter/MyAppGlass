// Lógica del presupuesto formal (colección `presupuestos`, id PRES-0001).
// Los totales y el correlativo se calculan aquí, dentro de una transacción; el cliente nunca los envía.
import { HttpsError } from "firebase-functions/v2/https";
import { calcularTotales, IGV_RATE } from "@gya/shared/lib/presupuesto-totales";
import {
  guardarPresupuestoInputSchema,
  cambiarEstadoInputSchema,
  cambiarEtapaInputSchema,
  puedeCambiarEstado,
  puedeCambiarEtapa,
  ESTADO_PRESUPUESTO_LABELS,
  ETAPA_PRESUPUESTO_LABELS,
  ETAPA_PRESUPUESTO_DEFECTO,
} from "@gya/shared/schemas/presupuesto-schema";
import { validarEntrada } from "../guards/requireAdmin";
import {
  createPresupuestoRepository,
  COL_PRESUPUESTOS,
  CONTADOR_ID,
} from "../repositories/presupuestoRepository";

const DIA_MS = 24 * 60 * 60 * 1000;

// Correo de relleno que generaba el panel anterior cuando el cliente no tenía correo.
const CORREO_DE_RELLENO = /^cliente_\d+@gyacompany\.com$/i;

/** Copia de los datos del cliente que queda fija en el presupuesto. */
function copiarCliente(c) {
  const email = typeof c.email === "string" && !CORREO_DE_RELLENO.test(c.email) ? c.email : "";
  return {
    fullName: String(c.fullName || ""),
    dniRuc: String(c.dniRuc || ""),
    contactName: String(c.contactName || ""),
    phone: String(c.phone || ""),
    email,
    address: String(c.address || ""),
    district: String(c.district || ""),
  };
}

/** Datos escritos en la hoja: solo los que traen texto pisan a los del directorio. */
function escritos(c) {
  const salida = {};
  for (const [k, v] of Object.entries(c || {})) {
    if (typeof v === "string" && v.trim() !== "") salida[k] = v.trim();
  }
  return salida;
}

/**
 * Factory del servicio de presupuestos formales con repositorio inyectado.
 * @param {{ presupuestoRepo: object }} deps
 * @return {{ guardarPresupuesto: Function, cambiarEstadoPresupuesto: Function, cambiarEtapaPresupuesto: Function }}
 */
function createPresupuestoService({ presupuestoRepo }) {
  /**
   * Crea un presupuesto en borrador (sin `numero`) o edita uno existente en borrador.
   * @param {unknown} entrada ver `guardarPresupuestoInputSchema`
   * @param {{ uid: string }} actor administrador que guarda
   * @param {Date} [ahora]
   * @return {Promise<{ numero: string, estado: string, subtotal: number, igv: number, total: number }>}
   */
  async function guardarPresupuesto(entrada, actor, ahora = new Date()) {
    const datos = validarEntrada(guardarPresupuestoInputSchema, entrada);
    const totales = calcularTotales(datos.items, IGV_RATE);
    if (totales.total <= 0) {
      throw new HttpsError("invalid-argument", "El total del presupuesto debe ser mayor a 0.");
    }

    return presupuestoRepo.runInTransaction(async (txRepo) => {
      // --- Lecturas (todas antes de escribir) ---
      let cliente: Record<string, unknown> = {};
      if (datos.clienteId) {
        const clienteDoc = await txRepo.getCliente(datos.clienteId);
        if (!clienteDoc) {
          throw new HttpsError("not-found", "El cliente elegido ya no existe.");
        }
        cliente = clienteDoc;
        if (cliente.isActive === false) {
          throw new HttpsError(
            "failed-precondition",
            "El cliente está desactivado. Actívelo para cotizarle.",
          );
        }
      }

      const idsProducto = [...new Set(datos.items.map((i) => i.productoId).filter(Boolean))];
      const productos = new Map();
      for (const id of idsProducto) {
        const productoDoc = await txRepo.getProducto(id);
        if (productoDoc) productos.set(id, productoDoc);
      }

      const items = datos.items.map((item, indice) => {
        const producto = item.productoId ? productos.get(item.productoId) : null;
        if (item.productoId && !producto) {
          throw new HttpsError(
            "not-found",
            `El ítem ${indice + 1} ya no está en el catálogo. Quítelo y vuelva a agregarlo.`,
          );
        }
        if (producto && producto.isActive === false) {
          throw new HttpsError(
            "failed-precondition",
            `El ítem ${indice + 1} está desactivado en el catálogo.`,
          );
        }
        const tipo = producto
          ? producto.category === "servicio"
            ? "servicio"
            : "producto"
          : item.tipo || "producto";
        const linea: Record<string, unknown> = {
          descripcion: item.descripcion,
          tipo,
          unidad: item.unidad,
          cantidad: item.cantidad,
          precioUnitario: item.precioUnitario,
          importe: totales.importes[indice],
          ...(item.categoria ? { categoria: item.categoria } : {}),
        };
        if (item.productoId) linea.productoId = item.productoId;
        if (item.vano) linea.vano = item.vano;
        if (producto && producto.sku) linea.sku = String(producto.sku);
        return linea;
      });

      const comunes = {
        clienteId: datos.clienteId,
        cliente: { ...copiarCliente(cliente), ...escritos(datos.cliente) },
        items,
        subtotal: totales.subtotal,
        igv: totales.igv,
        total: totales.total,
        igvRate: IGV_RATE,
        moneda: "PEN",
        validezDias: datos.validezDias,
        notas: datos.notas || "",
        actualizadoPor: actor.uid,
        updatedAt: ahora,
      };

      if (datos.numero) {
        // --- Edición de un borrador ---
        const actual = await txRepo.getPresupuesto(datos.numero);
        if (!actual) {
          throw new HttpsError("not-found", `No existe el presupuesto ${datos.numero}.`);
        }
        if (actual.estado !== "borrador") {
          throw new HttpsError(
            "failed-precondition",
            "Solo se puede editar un presupuesto en borrador.",
          );
        }
        txRepo.setPresupuesto(datos.numero, comunes, { merge: true });
        return {
          numero: datos.numero,
          estado: "borrador",
          subtotal: totales.subtotal,
          igv: totales.igv,
          total: totales.total,
        };
      }

      // --- Alta: reserva del correlativo ---
      const numero = await txRepo.nextCorrelativo();
      txRepo.setPresupuesto(numero, {
        ...comunes,
        numero,
        estado: "borrador",
        etapa: ETAPA_PRESUPUESTO_DEFECTO,
        etapaEl: ahora,
        venceEl: null,
        pdf: null,
        enviadoEl: null,
        resueltoEl: null,
        creadoPor: actor.uid,
        createdAt: ahora,
      });
      return {
        numero,
        estado: "borrador",
        subtotal: totales.subtotal,
        igv: totales.igv,
        total: totales.total,
      };
    });
  }

  /**
   * Cambia el estado: borrador → enviado → aprobado | rechazado.
   * @param {unknown} entrada ver `cambiarEstadoInputSchema`
   * @param {{ uid: string }} actor
   * @param {Date} [ahora]
   * @return {Promise<{ numero: string, estado: string, venceEl?: string }>}
   */
  async function cambiarEstadoPresupuesto(entrada, actor, ahora = new Date()) {
    const datos = validarEntrada(cambiarEstadoInputSchema, entrada);

    return presupuestoRepo.runInTransaction(async (txRepo) => {
      const actual = await txRepo.getPresupuesto(datos.numero);
      if (!actual) {
        throw new HttpsError("not-found", `No existe el presupuesto ${datos.numero}.`);
      }
      if (!puedeCambiarEstado(actual.estado, datos.estado)) {
        const desde = ESTADO_PRESUPUESTO_LABELS[actual.estado] || actual.estado;
        const hacia = ESTADO_PRESUPUESTO_LABELS[datos.estado];
        throw new HttpsError(
          "failed-precondition",
          `Un presupuesto en estado "${desde}" no puede pasar a "${hacia}".`,
        );
      }

      const cambios: Record<string, unknown> = {
        estado: datos.estado,
        actualizadoPor: actor.uid,
        updatedAt: ahora,
      };
      const salida: { numero: string; estado: string; venceEl?: string } = {
        numero: datos.numero,
        estado: datos.estado,
      };
      if (datos.estado === "enviado") {
        const venceEl = new Date(ahora.getTime() + Number(actual.validezDias || 0) * DIA_MS);
        cambios.enviadoEl = ahora;
        cambios.venceEl = venceEl;
        salida.venceEl = venceEl.toISOString();
      } else {
        cambios.resueltoEl = ahora;
      }
      txRepo.setPresupuesto(datos.numero, cambios, { merge: true });
      return salida;
    });
  }

  /**
   * Cambia la etapa del servicio (visita técnica, presupuesto, instalación, entregado). Es independiente del
   * estado, pero la instalación y la entrega exigen el presupuesto aprobado.
   * @param {unknown} entrada ver `cambiarEtapaInputSchema`
   * @param {{ uid: string }} actor
   * @param {Date} [ahora]
   * @return {Promise<{ numero: string, etapa: string, etapaEl: string }>}
   */
  async function cambiarEtapaPresupuesto(entrada, actor, ahora = new Date()) {
    const datos = validarEntrada(cambiarEtapaInputSchema, entrada);

    return presupuestoRepo.runInTransaction(async (txRepo) => {
      const actual = await txRepo.getPresupuesto(datos.numero);
      if (!actual) {
        throw new HttpsError("not-found", `No existe el presupuesto ${datos.numero}.`);
      }
      if (!puedeCambiarEtapa(actual.estado, datos.etapa)) {
        const mensaje =
          actual.estado === "rechazado"
            ? "Un presupuesto rechazado ya no avanza de etapa."
            : `Apruebe el presupuesto antes de pasar a "${ETAPA_PRESUPUESTO_LABELS[datos.etapa]}".`;
        throw new HttpsError("failed-precondition", mensaje);
      }
      txRepo.setPresupuesto(
        datos.numero,
        { etapa: datos.etapa, etapaEl: ahora, actualizadoPor: actor.uid, updatedAt: ahora },
        { merge: true },
      );
      return { numero: datos.numero, etapa: datos.etapa, etapaEl: ahora.toISOString() };
    });
  }

  return {
    guardarPresupuesto,
    cambiarEstadoPresupuesto,
    cambiarEtapaPresupuesto,
  };
}

function resolveRepo(dbOrDeps) {
  if (
    dbOrDeps &&
    typeof dbOrDeps.runInTransaction === "function" &&
    typeof dbOrDeps.getPresupuesto === "function"
  ) {
    return dbOrDeps;
  }
  if (dbOrDeps && dbOrDeps.presupuestoRepo) {
    return dbOrDeps.presupuestoRepo;
  }
  return createPresupuestoRepository(dbOrDeps);
}

async function guardarPresupuesto(dbOrDeps, entrada, actor, ahora = new Date()) {
  const presupuestoRepo = resolveRepo(dbOrDeps);
  return createPresupuestoService({ presupuestoRepo }).guardarPresupuesto(entrada, actor, ahora);
}

async function cambiarEstadoPresupuesto(dbOrDeps, entrada, actor, ahora = new Date()) {
  const presupuestoRepo = resolveRepo(dbOrDeps);
  return createPresupuestoService({ presupuestoRepo }).cambiarEstadoPresupuesto(
    entrada,
    actor,
    ahora,
  );
}

async function cambiarEtapaPresupuesto(dbOrDeps, entrada, actor, ahora = new Date()) {
  const presupuestoRepo = resolveRepo(dbOrDeps);
  return createPresupuestoService({ presupuestoRepo }).cambiarEtapaPresupuesto(
    entrada,
    actor,
    ahora,
  );
}

export {
  createPresupuestoService,
  guardarPresupuesto,
  cambiarEstadoPresupuesto,
  cambiarEtapaPresupuesto,
  copiarCliente,
  COL_PRESUPUESTOS,
  CONTADOR_ID,
};
