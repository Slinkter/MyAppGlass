import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
  limit,
  writeBatch,
  increment,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/shared/lib/firebase";
import { Order, orderSchema, OrderItem } from "@/shared/schemas/ecommerce-schemas";
import { logger } from "@/shared/utils/logger";

const ORDERS_COLL = "pedidos";
const PRODUCTS_COLL = "productos";

export interface CreateOrderPayload {
  adminUid: string;
  adminName: string;
  clientId: string;
  clientName: string;
  clientDniRuc?: string;
  clientPhone?: string;
  clientAddress?: string;
  clientDistrict?: string;
  items: OrderItem[];
  subtotal: number;
  igv: number;
  total: number;
  paymentMethod?:
    | "EFECTIVO"
    | "TRANSFERENCIA_BCP"
    | "TRANSFERENCIA_INTERBANK"
    | "YAPE_PLIN"
    | "TARJETA"
    | "CREDITO";
  notes?: string;
}

export const orderService = {
  /**
   * Guarda la orden y descuenta el stock de cada producto en una transacción atómica (writeBatch).
   * Propaga cualquier error de Firestore para que la UI informe el fallo real.
   */
  async saveOrderAndDecreaseStock(payload: CreateOrderPayload): Promise<string> {
    if (!payload.items || payload.items.length === 0) {
      throw new Error("La orden debe contener al menos un producto agregado");
    }

    const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    logger.info(`[GYA Transacción] Iniciando despacho atómico para ${orderNumber}`, {
      cliente: payload.clientName,
      items: payload.items.length,
      total: payload.total,
    });

    try {
      const batch = writeBatch(db);
      const newOrderRef = doc(collection(db, ORDERS_COLL));

      const orderData = {
        id: newOrderRef.id,
        orderNumber,
        adminUid: payload.adminUid,
        adminName: payload.adminName,
        clientId: payload.clientId,
        clientName: payload.clientName,
        clientDniRuc: payload.clientDniRuc || "",
        clientPhone: payload.clientPhone || "",
        clientAddress: payload.clientAddress || "",
        clientDistrict: payload.clientDistrict || "",
        items: payload.items,
        subtotal: payload.subtotal,
        igv: payload.igv,
        total: payload.total,
        status: "DESPACHADO" as const,
        paymentMethod: payload.paymentMethod || "TRANSFERENCIA_BCP",
        notes: payload.notes || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // 1. Asignar nuevo documento de orden
      batch.set(newOrderRef, orderData);

      // 2. Descontar stock atómicamente por cada ítem usando set con merge: true
      payload.items.forEach((item) => {
        const prodId =
          item.productId ||
          (item.sku
            ? `prod_${item.sku.toLowerCase().replace(/[^a-z0-9]/g, "_")}`
            : `prod_${Date.now()}`);
        const productRef = doc(db, PRODUCTS_COLL, prodId);
        batch.set(
          productRef,
          {
            id: prodId,
            sku: item.sku || "N/A",
            name: item.name,
            stock: increment(-item.quantity),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      });

      // 3. Commit atómico
      await batch.commit();
      logger.info(
        `[GYA Transacción Exitosa] Orden ${orderNumber} (ID: ${newOrderRef.id}) commit completado en Firestore.`,
      );
      return newOrderRef.id;
    } catch (err: unknown) {
      logger.error(
        `[GYA Transacción Error] No se pudo guardar la orden ${orderNumber} en Firestore`,
        err,
        {
          orderNumber,
          clientId: payload.clientId,
        },
      );
      throw err;
    }
  },

  /**
   * Obtiene la lista histórica de órdenes desde Firestore.
   */
  async getAllOrders(limitCount: number = 50): Promise<Order[]> {
    try {
      const q = query(collection(db, ORDERS_COLL), orderBy("createdAt", "desc"), limit(limitCount));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => {
        const data = { id: docSnap.id, ...docSnap.data() };
        return orderSchema.parse(data);
      });
    } catch (err: unknown) {
      logger.error("Error al cargar órdenes de Firestore", err);
      throw err;
    }
  },

  /**
   * Listener en tiempo real de órdenes con onSnapshot.
   */
  listenToOrders(
    onData: (orders: Order[]) => void,
    onError?: (err: unknown) => void,
    limitCount: number = 50,
  ): () => void {
    try {
      const q = query(collection(db, ORDERS_COLL), orderBy("createdAt", "desc"), limit(limitCount));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const remoteOrders = snapshot.docs.map((docSnap) => {
            const data = { id: docSnap.id, ...docSnap.data() };
            return orderSchema.parse(data);
          });
          onData(remoteOrders);
        },
        (error) => {
          logger.error("Error en listener de órdenes Firestore", error);
          if (onError) onError(error);
        },
      );
      return unsubscribe;
    } catch (err: unknown) {
      logger.error("No se pudo iniciar listener de órdenes remoto", err);
      if (onError) onError(err);
      return () => {};
    }
  },

  /**
   * Obtiene una orden por su ID desde Firestore.
   */
  async getOrderById(id: string): Promise<Order | null> {
    try {
      const docRef = doc(db, ORDERS_COLL, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return orderSchema.parse({ id: docSnap.id, ...docSnap.data() });
      }
      return null;
    } catch (err: unknown) {
      logger.error("Error al buscar orden por ID en Firestore", err, { orderId: id });
      throw err;
    }
  },
};
