"use client";

import React, { createContext, useContext, useState, useMemo, useCallback, useRef, useEffect } from "react";
import type { OrderItem, Product } from "@/shared/schemas/ecommerceSchemas";

export interface OrderClientData {
  id: string;
  name: string;
  dniRuc?: string;
  phone?: string;
  address?: string;
  district?: string;
}

export type PaymentMethod =
  | "EFECTIVO"
  | "TRANSFERENCIA_BCP"
  | "TRANSFERENCIA_INTERBANK"
  | "YAPE_PLIN"
  | "TARJETA"
  | "CREDITO";

interface OrderDraftContextType {
  client: OrderClientData | null;
  items: OrderItem[];
  paymentMethod: PaymentMethod;
  notes: string;
  subtotal: number;
  igv: number;
  total: number;
  totalUnits: number;
  isSubmitting: boolean;
  setClient: (client: OrderClientData | null) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setNotes: (notes: string) => void;
  addItem: (product: Product, quantity: number) => { success: boolean; message?: string };
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number, maxStock: number) => { success: boolean; message?: string };
  clearDraft: () => void;
  submitOrder: (adminUid: string, adminName: string) => Promise<{ success: boolean; orderId?: string; error?: string }>;
}

const OrderDraftContext = createContext<OrderDraftContextType | undefined>(undefined);

export const OrderDraftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [client, setClient] = useState<OrderClientData | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("TRANSFERENCIA_BCP");
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const { subtotal, igv, total, totalUnits } = useMemo(() => {
    let rawSubtotal = 0;
    let units = 0;
    for (const item of items) {
      rawSubtotal += item.totalPrice;
      units += item.quantity;
    }
    const sub = Math.round(rawSubtotal * 100) / 100;
    const tax = Math.round(sub * 0.18 * 100) / 100;
    return {
      subtotal: sub,
      igv: tax,
      total: Math.round((sub + tax) * 100) / 100,
      totalUnits: units,
    };
  }, [items]);

  const draftRef = useRef({ client, items, subtotal, igv, total, paymentMethod, notes });
  useEffect(() => {
    draftRef.current = { client, items, subtotal, igv, total, paymentMethod, notes };
  }, [client, items, subtotal, igv, total, paymentMethod, notes]);

  const addItem = useCallback(
    (product: Product, quantity: number) => {
      if (!product.id) return { success: false, message: "Producto no identificado" };
      if (quantity <= 0) return { success: false, message: "La cantidad debe ser mayor a 0" };

      const currentItems = draftRef.current.items;
      const existingIndex = currentItems.findIndex((i) => i.productId === product.id);
      const currentQtyInDraft = existingIndex >= 0 ? currentItems[existingIndex].quantity : 0;
      const newTotalQty = currentQtyInDraft + quantity;

      if (newTotalQty > product.stock) {
        return {
          success: false,
          message: `Stock insuficiente. Stock actual: ${product.stock}, ya en orden: ${currentQtyInDraft}`,
        };
      }

      setItems((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id);
        if (idx >= 0) {
          const updated = [...prev];
          const newQty = updated[idx].quantity + quantity;
          updated[idx] = {
            ...updated[idx],
            quantity: newQty,
            totalPrice: Math.round(newQty * updated[idx].unitPrice * 100) / 100,
          };
          return updated;
        }
        const newItem: OrderItem = {
          productId: product.id!,
          sku: product.sku,
          name: product.name,
          category: product.category,
          unit: product.unit,
          unitPrice: product.unitPrice,
          quantity,
          totalPrice: Math.round(quantity * product.unitPrice * 100) / 100,
        };
        return [...prev, newItem];
      });

      return { success: true };
    },
    [],
  );

  const removeItem = useCallback(
    (productId: string) => {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, maxStock: number) => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => i.productId !== productId));
        return { success: true };
      }

      if (quantity > maxStock) {
        return {
          success: false,
          message: `No puede exceder el stock disponible de ${maxStock} unidades`,
        };
      }

      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity,
                totalPrice: Math.round(quantity * item.unitPrice * 100) / 100,
              }
            : item
        )
      );
      return { success: true };
    },
    [],
  );

  const clearDraft = useCallback(() => {
    setClient(null);
    setItems([]);
    setPaymentMethod("TRANSFERENCIA_BCP");
    setNotes("");
  }, []);

  const submitOrder = useCallback(
    async (adminUid: string, adminName: string) => {
      const snap = draftRef.current;
      if (!snap.client) {
        return { success: false, error: "Debe seleccionar o registrar un cliente para emitir la orden" };
      }
      if (snap.items.length === 0) {
        return { success: false, error: "La orden debe contener al menos un producto" };
      }

      setIsSubmitting(true);
      try {
        const { orderService } = await import("@/entities/order/api/orderService");
        const orderId = await orderService.saveOrderAndDecreaseStock({
          adminUid,
          adminName,
          clientId: snap.client.id,
          clientName: snap.client.name,
          clientDniRuc: snap.client.dniRuc,
          clientPhone: snap.client.phone,
          clientAddress: snap.client.address,
          clientDistrict: snap.client.district,
          items: snap.items,
          subtotal: snap.subtotal,
          igv: snap.igv,
          total: snap.total,
          paymentMethod: snap.paymentMethod,
          notes: snap.notes,
        });

        setClient(null);
        setItems([]);
        setPaymentMethod("TRANSFERENCIA_BCP");
        setNotes("");
        return { success: true, orderId };
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : "Error desconocido al procesar la orden";
        return { success: false, error: errorMsg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const contextValue = useMemo(
    () => ({
      client,
      items,
      paymentMethod,
      notes,
      subtotal,
      igv,
      total,
      totalUnits,
      isSubmitting,
      setClient,
      setPaymentMethod,
      setNotes,
      addItem,
      removeItem,
      updateQuantity,
      clearDraft,
      submitOrder,
    }),
    [client, items, paymentMethod, notes, subtotal, igv, total, totalUnits, isSubmitting, addItem, removeItem, updateQuantity, clearDraft, submitOrder],
  );

  return (
    <OrderDraftContext.Provider value={contextValue}>
      {children}
    </OrderDraftContext.Provider>
  );
};

export const useOrderDraft = () => {
  const context = useContext(OrderDraftContext);
  if (!context) {
    throw new Error("useOrderDraft debe ser usado dentro de un OrderDraftProvider");
  }
  return context;
};
