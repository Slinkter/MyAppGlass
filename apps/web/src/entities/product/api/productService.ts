import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  onSnapshot,
  increment,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/shared/lib/firebase";
import { Product, productSchema } from "@/shared/schemas/ecommerceSchemas";
import { INITIAL_PRODUCTS } from "../data/initialProducts";
import { logger } from "@/shared/utils/logger";
import { createLookupMap } from "@/shared/utils/algorithmUtils";

const PRODUCTS_COLL = "productos";
const LEGACY_MISSING_PRODUCT_IMAGES_PREFIX = "/images/products/";

/**
 * Limpia rutas locales heredadas de semillas antiguas (`/images/products/...`) que no existen
 * en `public/` para evitar 404 en `/admin/inventario` y `/tienda` hasta subir una foto real.
 */
function parseProductDoc(id: string, raw: Record<string, unknown>): Product {
  const parsed = productSchema.parse({ id, ...raw });
  if (parsed.imageUrl?.startsWith(LEGACY_MISSING_PRODUCT_IMAGES_PREFIX)) {
    return { ...parsed, imageUrl: "" };
  }
  return parsed;
}

// Mapa indexado O(1) para fallback y consultas instantáneas
const INITIAL_PRODUCTS_MAP = createLookupMap(INITIAL_PRODUCTS, (p) => p.id ?? "");

export const productService = {
  /**
   * Si la colección está vacía en Firestore, auto-siembra el catálogo inicial de productos.
   */
  async seedInitialProductsIfEmpty(): Promise<void> {
    try {
      const q = query(collection(db, PRODUCTS_COLL));
      const snapshot = await getDocs(q);
      if (snapshot.empty) {
        logger.info("[GYA Almacén] Sembrando catálogo inicial de productos en Firestore...");
        const batch = writeBatch(db);
        INITIAL_PRODUCTS.forEach((prod) => {
          const docId = prod.id || `prod_${prod.sku.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
          const prodRef = doc(db, PRODUCTS_COLL, docId);
          batch.set(
            prodRef,
            {
              ...prod,
              id: docId,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        });
        await batch.commit();
        logger.info("[GYA Almacén] Catálogo inicial sembrado con éxito en Firestore.");
      }
    } catch (_err) {
      logger.warn(
        "No se pudo auto-sembrar productos en Firestore (modo offline o reglas pendientes)",
      );
    }
  },

  async getAllProducts(): Promise<Product[]> {
    try {
      const q = query(collection(db, PRODUCTS_COLL));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        return snapshot.docs.map((docSnap) =>
          parseProductDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
        );
      }
    } catch (_err) {
      logger.warn("Error al obtener productos de Firestore, usando catálogo base");
    }
    return INITIAL_PRODUCTS;
  },

  listenToProducts(
    onData: (products: Product[]) => void,
    onError?: (err: unknown) => void,
  ): () => void {
    try {
      const q = query(collection(db, PRODUCTS_COLL));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const products = snapshot.docs.map((docSnap) =>
              parseProductDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
            );
            onData(products);
          } else {
            onData(INITIAL_PRODUCTS);
          }
        },
        (error) => {
          logger.warn("Listener de productos Firestore falló, activando catálogo base en memoria");
          if (onError) onError(error);
          onData(INITIAL_PRODUCTS);
        },
      );
      return unsubscribe;
    } catch (_err) {
      logger.warn("No se pudo iniciar el listener de productos");
      onData(INITIAL_PRODUCTS);
      return () => {};
    }
  },

  async getProductById(id: string): Promise<Product | null> {
    try {
      const docRef = doc(db, PRODUCTS_COLL, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return parseProductDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
      }
    } catch (_err) {
      logger.warn("Error al buscar producto por ID en Firestore");
    }
    const fallback = INITIAL_PRODUCTS_MAP.get(id);
    return fallback || null;
  },

  async createProduct(productData: Omit<Product, "id">): Promise<string> {
    const validated = productSchema.parse(productData);
    const docRef = await addDoc(collection(db, PRODUCTS_COLL), {
      ...validated,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<void> {
    const docRef = doc(db, PRODUCTS_COLL, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  async replenishStock(id: string, quantityToAdd: number): Promise<void> {
    if (quantityToAdd <= 0) {
      throw new Error("La cantidad a ingresar debe ser mayor a 0");
    }
    const docRef = doc(db, PRODUCTS_COLL, id);
    await updateDoc(docRef, {
      stock: increment(quantityToAdd),
      updatedAt: serverTimestamp(),
    });
  },

  async updateStock(id: string, quantityToDecrease: number): Promise<void> {
    if (quantityToDecrease <= 0) {
      throw new Error("La cantidad a descontar debe ser mayor a 0");
    }
    const docRef = doc(db, PRODUCTS_COLL, id);
    await updateDoc(docRef, {
      stock: increment(-quantityToDecrease),
      updatedAt: serverTimestamp(),
    });
  },

  /**
   * Activa o desactiva un producto o servicio. Un ítem inactivo no se puede cotizar.
   */
  async setProductActive(id: string, isActive: boolean): Promise<void> {
    await updateDoc(doc(db, PRODUCTS_COLL, id), { isActive, updatedAt: serverTimestamp() });
  },

  async deleteProduct(id: string): Promise<void> {
    const docRef = doc(db, PRODUCTS_COLL, id);
    await deleteDoc(docRef);
  },
};
