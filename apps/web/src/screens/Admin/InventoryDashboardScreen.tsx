"use client";

import React, { useState, useMemo } from "react";
import { Box, VStack, HStack, Heading, Text, Button } from "@chakra-ui/react";
import { Plus, FileSpreadsheet } from "lucide-react";
import { useRealtimeProducts } from "@/entities/product/api/useRealtimeProducts";
import { productService } from "@/entities/product/api/productService";
import { Product } from "@/shared/schemas/ecommerce-schemas";
import { exportInventoryToExcel } from "@/shared/utils/excel-export";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";
import { adminPageProps } from "@/features/admin/lib/adminLayout";
import { SearchFilters } from "./inventory/SearchFilters";
import { ProductTable } from "./inventory/ProductTable";
import { ReplenishStockModal } from "@/features/admin/components/inventory/ReplenishStockModal";
import { CreateProductModal } from "@/features/admin/components/inventory/CreateProductModal";
import { EMPTY_PRODUCT_FORM, type InventoryStatusMessage, type ProductFormData } from "@/features/admin/components/inventory/productForm";

export const InventoryDashboardScreen: React.FC = () => {
  const { products, loading } = useRealtimeProducts();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("todos");

  // Estados de modales
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isReplenishModalOpen, setIsReplenishModalOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [replenishQty, setReplenishQty] = useState<number>(10);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<InventoryStatusMessage>(null);

  // Formulario de Producto (Nuevo / Editar)
  const [formData, setFormData] = useState<ProductFormData>(EMPTY_PRODUCT_FORM);

  // Filtrado de productos
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesCat = selectedCategory === "todos" || p.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, searchQuery, selectedCategory]);

  // Valorización a precio de venta: una sola cifra en el encabezado; el resto ya está en la tabla.
  const valorizacion = useMemo(() => products.reduce((s, p) => s + (p.stock || 0) * p.unitPrice, 0), [products]);

  const openCreateModal = (productToEdit?: Product) => {
    if (productToEdit) {
      setSelectedProduct(productToEdit);
      setFormData({
        id: productToEdit.id,
        sku: productToEdit.sku,
        name: productToEdit.name,
        description: productToEdit.description || "",
        category: productToEdit.category,
        unit: productToEdit.unit,
        stock: productToEdit.stock,
        minStockAlert: productToEdit.minStockAlert,
        unitPrice: productToEdit.unitPrice,
        costPrice: productToEdit.costPrice || 0,
        imageUrl: productToEdit.imageUrl || "",
      });
    } else {
      setSelectedProduct(null);
      setFormData({
        sku: `GYA-${Math.floor(100 + Math.random() * 900)}`,
        name: "",
        description: "",
        category: "vidrio",
        unit: "m2",
        stock: 10,
        minStockAlert: 5,
        unitPrice: 120,
        costPrice: 75,
        imageUrl: "",
      });
    }
    setIsCreateModalOpen(true);
    setStatusMessage(null);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setStatusMessage(null);

    try {
      if (selectedProduct && selectedProduct.id) {
        await productService.updateProduct(selectedProduct.id, {
          sku: formData.sku,
          name: formData.name,
          description: formData.description,
          category: formData.category,
          unit: formData.unit,
          stock: Number(formData.stock),
          minStockAlert: Number(formData.minStockAlert),
          unitPrice: Number(formData.unitPrice),
          costPrice: Number(formData.costPrice),
          imageUrl: formData.imageUrl,
        });
        setStatusMessage({ type: "success", text: "Producto actualizado correctamente." });
      } else {
        await productService.createProduct({
          sku: formData.sku,
          name: formData.name,
          description: formData.description,
          category: formData.category,
          unit: formData.unit,
          stock: Number(formData.stock),
          minStockAlert: Number(formData.minStockAlert),
          unitPrice: Number(formData.unitPrice),
          costPrice: Number(formData.costPrice),
          imageUrl: formData.imageUrl,
          isActive: true,
        });
        setStatusMessage({ type: "success", text: "Nuevo producto registrado con éxito." });
      }
      setTimeout(() => setIsCreateModalOpen(false), 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al guardar el producto";
      setStatusMessage({ type: "error", text: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const openReplenishModal = (product: Product) => {
    setSelectedProduct(product);
    setReplenishQty(10);
    setIsReplenishModalOpen(true);
    setStatusMessage(null);
  };

  const handleReplenishStock = async () => {
    if (!selectedProduct?.id || replenishQty <= 0) return;
    setActionLoading(true);
    setStatusMessage(null);

    try {
      await productService.replenishStock(selectedProduct.id, Number(replenishQty));
      setStatusMessage({
        type: "success",
        text: `Se añadieron +${replenishQty} ${selectedProduct.unit} a "${selectedProduct.name}" exitosamente.`,
      });
      setTimeout(() => setIsReplenishModalOpen(false), 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al ingresar stock";
      setStatusMessage({ type: "error", text: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleActive = async (product: Product) => {
    if (!product.id) return;
    try {
      await productService.setProductActive(product.id, product.isActive === false);
    } catch (err: unknown) {
      alert("No se pudo cambiar el estado: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`¿Está seguro de eliminar "${name}" del catálogo?`)) return;
    try {
      await productService.deleteProduct(id);
      setIsCreateModalOpen(false);
    } catch (err: unknown) {
      alert("Error al eliminar producto: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  // Acciones secundarias del modal de edición (ver CreateProductModal).
  const toggleSelected = () => {
    if (!selectedProduct) return;
    setIsCreateModalOpen(false);
    void handleToggleActive(selectedProduct);
  };
  const deleteSelected = () => {
    if (!selectedProduct?.id) return;
    void handleDeleteProduct(selectedProduct.id, selectedProduct.name);
  };

  return (
    <Box bg="bg.page" minH="100dvh">
      <AdminNav />
      <Box {...adminPageProps}>
        <VStack align="stretch" gap="6">
          {/* Encabezado igual al de Presupuestos: una acción principal (Nuevo ítem); Excel va en contorno */}
          <HStack justify="space-between" align="start" wrap="wrap" gap="4">
            <VStack align="start" gap="1">
              <Heading as="h1" size="2xl" color="text.heading">
                Productos y servicios
              </Heading>
              <Text color="text.muted" fontSize="sm">
                Vidrios, perfiles, accesorios y servicios que se cotizan. Un ítem desactivado no aparece al armar un presupuesto.
              </Text>
              <Text color="text.muted" fontSize="sm">
                {products.length} {products.length === 1 ? "ítem" : "ítems"} · valorización S/{" "}
                {valorizacion.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} a precio de venta
              </Text>
            </VStack>

            <HStack gap="3" wrap="wrap">
              <Button variant="outline" minH="11" onClick={() => exportInventoryToExcel(products)}>
                <FileSpreadsheet size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                Exportar Excel
              </Button>
              <Button variant="primary" minH="11" onClick={() => openCreateModal()}>
                <Plus size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                Nuevo ítem
              </Button>
            </HStack>
          </HStack>

          <SearchFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          <ProductTable
            products={filteredProducts}
            loading={loading}
            onEdit={openCreateModal}
            onReplenish={openReplenishModal}
          />
        </VStack>


      {isReplenishModalOpen && selectedProduct && (
        <ReplenishStockModal
          product={selectedProduct}
          qty={replenishQty}
          onQtyChange={setReplenishQty}
          onConfirm={handleReplenishStock}
          onClose={() => setIsReplenishModalOpen(false)}
          actionLoading={actionLoading}
          statusMessage={statusMessage}
        />
      )}

      {isCreateModalOpen && (
        <CreateProductModal
          formData={formData}
          onChange={setFormData}
          isEditing={Boolean(selectedProduct)}
          onSubmit={handleSaveProduct}
          onClose={() => setIsCreateModalOpen(false)}
          actionLoading={actionLoading}
          statusMessage={statusMessage}
          isActive={selectedProduct?.isActive !== false}
          onToggleActive={toggleSelected}
          onDelete={deleteSelected}
        />
      )}
      </Box>
    </Box>
  );
};
