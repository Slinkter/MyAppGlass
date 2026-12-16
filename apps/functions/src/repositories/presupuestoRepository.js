// Repositorio de presupuestos formales (`presupuestos`, `clientes`, `productos`, `contadores/presupuestos-formales`).
const { DomainError, ERROR_CODES } = require("../domain/errors");
const { formatNumeroPresupuesto } = require("../shared/presupuesto-totales");

const COL_PRESUPUESTOS = "presupuestos";
const COL_CLIENTES = "clientes";
const COL_PRODUCTOS = "productos";
const COL_CONTADORES = "contadores";
const CONTADOR_ID = "presupuestos-formales";

/**
 * Crea el repositorio de acceso a Firestore para presupuestos formales y su Unit of Work transaccional.
 * @param {object} db Firestore (Admin SDK)
 * @return {object}
 */
function createPresupuestoRepository(db) {
  function buildTxRepo(tx) {
    return {
      async getPresupuesto(numero) {
        const snap = await tx.get(db.collection(COL_PRESUPUESTOS).doc(numero));
        return snap.exists ? snap.data() : null;
      },

      setPresupuesto(numero, data, options) {
        const ref = db.collection(COL_PRESUPUESTOS).doc(numero);
        if (options) tx.set(ref, data, options);
        else tx.set(ref, data);
      },

      async getCliente(clienteId) {
        const snap = await tx.get(db.collection(COL_CLIENTES).doc(clienteId));
        return snap.exists ? snap.data() : null;
      },

      async getProducto(productoId) {
        const snap = await tx.get(db.collection(COL_PRODUCTOS).doc(productoId));
        return snap.exists ? snap.data() : null;
      },

      async nextCorrelativo() {
        const contadorRef = db.collection(COL_CONTADORES).doc(CONTADOR_ID);
        const contadorSnap = await tx.get(contadorRef);
        const previo = contadorSnap.exists ? Number(contadorSnap.data().seq) || 0 : 0;
        const seq = previo + 1;
        const numero = formatNumeroPresupuesto(seq);
        const existente = await tx.get(db.collection(COL_PRESUPUESTOS).doc(numero));
        if (existente.exists) {
          throw new DomainError(
            ERROR_CODES.INTERNAL,
            `El correlativo ${numero} ya está en uso. Avise al administrador del sistema.`
          );
        }
        tx.set(contadorRef, { seq });
        return numero;
      },
    };
  }

  return {
    async getPresupuesto(numero) {
      const snap = await db.collection(COL_PRESUPUESTOS).doc(numero).get();
      return snap.exists ? snap.data() : null;
    },

    setPresupuesto(numero, data, options) {
      const ref = db.collection(COL_PRESUPUESTOS).doc(numero);
      return options ? ref.set(data, options) : ref.set(data);
    },

    async getCliente(clienteId) {
      const snap = await db.collection(COL_CLIENTES).doc(clienteId).get();
      return snap.exists ? snap.data() : null;
    },

    async getProducto(productoId) {
      const snap = await db.collection(COL_PRODUCTOS).doc(productoId).get();
      return snap.exists ? snap.data() : null;
    },

    runInTransaction(fn) {
      return db.runTransaction((tx) => fn(buildTxRepo(tx)));
    },
  };
}

module.exports = {
  createPresupuestoRepository,
  COL_PRESUPUESTOS,
  COL_CLIENTES,
  COL_PRODUCTOS,
  COL_CONTADORES,
  CONTADOR_ID,
};
