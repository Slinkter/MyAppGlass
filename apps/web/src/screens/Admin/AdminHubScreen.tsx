"use client";

import React from "react";
import Link from "next/link";
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  SimpleGrid,
} from "@chakra-ui/react";
import {
  Package,
  ShoppingCart,
  BarChart3,
  Users,
  ArrowUpRight,
  Plus,
  Sparkles,
  CircleAlert,
  CircleCheck,
  Circle,
  Truck,
  Boxes,
  BookOpen,
  FileText,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useRealtimeProducts } from "@/entities/product/api/useRealtimeProducts";
import { useRealtimeOrders } from "@/entities/order/api/useRealtimeOrders";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";

interface AdminModule {
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ElementType;
  href: string;
  secondaryHref?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  stat: string;
  statDetail: string;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
}

export const AdminHubScreen: React.FC = () => {
  const { user } = useAuth();
  const { products } = useRealtimeProducts();
  const { orders } = useRealtimeOrders();

  const { totalUnits, criticalStock, lowStock } = React.useMemo(() => {
    let units = 0;
    let critical = 0;
    let low = 0;
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const stock = p.stock || 0;
      units += stock;
      if (stock === 0) {
        critical++;
      } else if (stock <= p.minStockAlert) {
        low++;
      }
    }
    return { totalUnits: units, criticalStock: critical, lowStock: low };
  }, [products]);

  const totalRevenue = orders.reduce((acc, o) => acc + (o.total || 0), 0);

  const modules: AdminModule[] = [
    {
      title: "Presupuestos formales",
      subtitle: "PRES-0001",
      desc: "Arme presupuestos con ventanas medidas, productos y servicios; envíelos, apruebe y genere el PDF membretado para el cliente.",
      icon: FileText,
      href: "/admin/presupuestos/editor",
      secondaryHref: "/admin/presupuestos",
      primaryCtaLabel: "Nuevo presupuesto",
      secondaryCtaLabel: "Ver todos",
      stat: "Presupuestos",
      statDetail: "Borrador, enviado y aprobado",
      accentColor: "brand.primary",
      accentBg: "bg.tint",
      accentBorder: "border.default",
    },
    {
      title: "Control de Inventario",
      subtitle: "Stock y Catálogo",
      desc: "Administración integral de vidrios templados, perfiles de aluminio y accesorios. Control de existencias y reposición rápida.",
      icon: Package,
      href: "/admin/inventario",
      stat: `${products.length} productos`,
      statDetail: `${totalUnits} unidades en almacén`,
      accentColor: "status.infoText",
      accentBg: "status.infoSoft",
      accentBorder: "status.infoBorder",
    },
    {
      title: "Módulo de Ventas",
      subtitle: "Despacho Atómico",
      desc: "Emisión de órdenes de salida para clientes y obras con descuento atómico de inventario en Firebase en un solo commit.",
      icon: ShoppingCart,
      href: "/admin/ventas",
      stat: "Venta Directa",
      statDetail: "Validación de stock en vivo",
      accentColor: "status.successText",
      accentBg: "status.successSoft",
      accentBorder: "status.successBorder",
    },
    {
      title: "Historial & Reportes",
      subtitle: "Auditoría Financiera",
      desc: "Histórico completo de ventas despachadas, exportación a Excel (.xlsx) y generación de Guías de Salida en PDF A4 con QR.",
      icon: BarChart3,
      href: "/admin/reportes",
      stat: `${orders.length} órdenes`,
      statDetail: `S/ ${totalRevenue.toLocaleString("es-PE", { minimumFractionDigits: 2 })} recaudados`,
      accentColor: "brand.primary",
      accentBg: "bg.tint",
      accentBorder: "border.default",
    },
    {
      title: "Directorio de Clientes",
      subtitle: "Empresas & Particulares",
      desc: "Base de datos unificada de constructoras, arquitectos e instaladores registrados con contacto directo y emisión de ventas.",
      icon: Users,
      href: "/admin/clientes",
      stat: "Base de Clientes",
      statDetail: "Gestión comercial y obras",
      accentColor: "status.warningText",
      accentBg: "status.warningSoft",
      accentBorder: "status.warningBorder",
    },
    {
      title: "Pedidos a Proveedores",
      subtitle: "Compras",
      desc: "Arme el pedido con el catálogo de los proveedores, separado por proveedor, con vista previa en A4 y aprobación.",
      icon: Truck,
      href: "/admin/pedidos",
      stat: "Pedido de compra",
      statDetail: "Catálogo de proveedores",
      accentColor: "status.infoText",
      accentBg: "status.infoSoft",
      accentBorder: "status.infoBorder",
    },
    {
      title: "Sistemas por Servicio",
      subtitle: "Catálogo",
      desc: "Revise los sistemas armados a partir de los catálogos de proveedores. Publique los que ofrece y elimine los que no.",
      icon: Boxes,
      href: "/admin/sistemas",
      stat: "Borradores",
      statDetail: "Publicar o eliminar",
      accentColor: "status.infoText",
      accentBg: "status.infoSoft",
      accentBorder: "status.infoBorder",
    },
    {
      title: "Blog Corporativo",
      subtitle: "Contenido & SEO",
      desc: "Redacte, previsualice y publique artículos técnicos sobre vidrio y aluminio con sanitización HTML y portada en Storage.",
      icon: BookOpen,
      href: "/admin/blog",
      stat: "Artículos",
      statDetail: "Publicación y vista previa",
      accentColor: "status.infoText",
      accentBg: "status.infoSoft",
      accentBorder: "status.infoBorder",
    },
  ];

  return (
    <Box maxW="pageWide" mx="auto" py={{ base: "4", md: "8" }} px={{ base: "0", md: "2" }}>
      <AdminNav />

      {/* Hero Administrativo Ejecutivo */}
      <Box
        p={{ base: "4", md: "8" }}
        borderRadius="card"
        bg="bg.surface"
        border="1px solid"
        borderColor="border.default"
        mb="8"
      >
        <VStack align="stretch" gap={{ base: "4", md: "6" }}>
          <HStack justify="space-between" align="start" wrap="wrap" gap="4">
            <VStack align="start" gap="2" flex="1" minW={{ base: "full", md: "sm" }}>
              <HStack gap="2" wrap="wrap">
                <Badge variant="chipInfo" display="inline-flex" alignItems="center" gap="1.5">
                  <Sparkles size={12} aria-hidden />
                  CENTRO DE COMANDO GYA
                </Badge>
                {criticalStock > 0 ? (
                  <Badge variant="chipDanger" display="inline-flex" alignItems="center" gap="1.5">
                    <CircleAlert size={12} aria-hidden /> {criticalStock} AGOTADOS
                  </Badge>
                ) : lowStock > 0 ? (
                  <Badge variant="chipWarning" display="inline-flex" alignItems="center" gap="1.5">
                    <Circle size={12} aria-hidden /> {lowStock} EN ALERTA DE STOCK
                  </Badge>
                ) : (
                  <Badge variant="chipSuccess" display="inline-flex" alignItems="center" gap="1.5">
                    <CircleCheck size={12} aria-hidden /> INVENTARIO EN NIVEL ÓPTIMO
                  </Badge>
                )}
              </HStack>

              <Heading size={{ base: "xl", md: "3xl" }} color="text.heading" letterSpacing="-0.02em">
                Panel de Control y Gestión Operativa
              </Heading>

              <Text color="text.muted" fontSize="sm" maxW="2xl">
                Bienvenido, <strong>{user?.displayName || user?.email}</strong>. Administra presupuestos formales, existencias de cristales, perfiles de aluminio Serie 25 y Nova, y órdenes de despacho en tiempo real.
              </Text>
            </VStack>

            <HStack gap="3" wrap="wrap" w={{ base: "full", sm: "auto" }}>
              <Button
                asChild
                variant="primary"
                size="lg"
                minH="12"
                w={{ base: "full", sm: "auto" }}
              >
                <Link href="/admin/presupuestos/editor">
                  <FileText size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                  Nuevo Presupuesto
                </Link>
              </Button>
              <Button
                asChild
                size="md"
                variant="outline"
                minH="11"
                w={{ base: "full", sm: "auto" }}
              >
                <Link href="/admin/ventas">
                  <ShoppingCart size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                  Nueva Venta
                </Link>
              </Button>
              <Button
                asChild
                size="md"
                variant="outline"
                minH="11"
                w={{ base: "full", sm: "auto" }}
              >
                <Link href="/admin/inventario">
                  <Plus size={16} style={{ flexShrink: 0, marginRight: 6 }} />
                  Ingresar Stock
                </Link>
              </Button>
            </HStack>
          </HStack>

          {/* Mini Tira de Estadísticas del Taller */}
          <SimpleGrid columns={{ base: 2, sm: 4 }} gap="4" pt="4" borderTop="1px solid" borderColor="border.default">
            <VStack align="start" gap="0">
              <Text fontSize="xs" color="text.muted" textTransform="uppercase" fontWeight="bold" letterSpacing="wider">
                Catálogo Activo
              </Text>
              <Heading size="lg" color="text.heading" css={{ fontVariantNumeric: "tabular-nums" }}>
                {products.length} <Text as="span" fontSize="sm" color="text.muted" fontWeight="normal">ítems</Text>
              </Heading>
            </VStack>

            <VStack align="start" gap="0">
              <Text fontSize="xs" color="text.muted" textTransform="uppercase" fontWeight="bold" letterSpacing="wider">
                Stock Total
              </Text>
              <Heading size="lg" color="text.heading" css={{ fontVariantNumeric: "tabular-nums" }}>
                {totalUnits} <Text as="span" fontSize="sm" color="text.muted" fontWeight="normal">unidades</Text>
              </Heading>
            </VStack>

            <VStack align="start" gap="0">
              <Text fontSize="xs" color="text.muted" textTransform="uppercase" fontWeight="bold" letterSpacing="wider">
                Despachos Realizados
              </Text>
              <Heading size="lg" color="text.heading" css={{ fontVariantNumeric: "tabular-nums" }}>
                {orders.length} <Text as="span" fontSize="sm" color="text.muted" fontWeight="normal">órdenes</Text>
              </Heading>
            </VStack>

            <VStack align="start" gap="0">
              <Text fontSize="xs" color="text.muted" textTransform="uppercase" fontWeight="bold" letterSpacing="wider">
                Facturación Total
              </Text>
              <Heading size="lg" color="status.successText" css={{ fontVariantNumeric: "tabular-nums" }}>
                S/ {totalRevenue.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </Heading>
            </VStack>
          </SimpleGrid>
        </VStack>
      </Box>

      {/* Grid de Módulos del Sistema */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={{ base: "4", md: "6" }}>
        {modules.map((mod) => {
          const IconComp = mod.icon;
          return (
            <Box
              key={mod.href}
              p={{ base: "4", md: "6" }}
              borderRadius="card"
              bg="bg.surface"
              border="1px solid"
              borderColor="border.default"
              display="flex"
              flexDirection="column"
              justifyContent="space-between"
            >
              <VStack align="start" gap="5">
                <HStack justify="space-between" w="full">
                  <Box
                    p="3.5"
                    borderRadius="md"
                    bg={mod.accentBg}
                    color={mod.accentColor}
                    border="1px solid"
                    borderColor={mod.accentBorder}
                  >
                    <IconComp size={26} style={{ flexShrink: 0 }} strokeWidth={1.8} />
                  </Box>

                  <VStack align="end" gap="0">
                    <Text fontSize="xs" fontWeight="bold" color="text.heading" css={{ fontVariantNumeric: "tabular-nums" }}>
                      {mod.stat}
                    </Text>
                    <Text fontSize="xs" color="text.muted" css={{ fontVariantNumeric: "tabular-nums" }}>
                      {mod.statDetail}
                    </Text>
                  </VStack>
                </HStack>

                <VStack align="start" gap="1.5">
                  <Text fontSize="xs" color="text.muted" textTransform="uppercase" fontWeight="bold" letterSpacing="wider">
                    {mod.subtitle}
                  </Text>
                  <Heading size="md" color="text.heading" letterSpacing="-0.01em">
                    {mod.title}
                  </Heading>
                  <Text fontSize="xs" color="text.muted" lineHeight="tall">
                    {mod.desc}
                  </Text>
                </VStack>
              </VStack>

              <Box pt="6" w="full">
                {mod.secondaryHref ? (
                  <HStack gap="2" flexWrap="wrap" w="full">
                    <Button
                      asChild
                      variant="primary"
                      size="sm"
                      minH="11"
                      w={{ base: "full", sm: "auto" }}
                      flex={{ base: "1 1 100%", sm: "1" }}
                    >
                      <Link href={mod.href}>
                        <Plus size={14} style={{ flexShrink: 0, marginRight: 6 }} />
                        <span>{mod.primaryCtaLabel ?? "Nuevo"}</span>
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      minH="11"
                      w={{ base: "full", sm: "auto" }}
                      flex={{ base: "1 1 100%", sm: "1" }}
                    >
                      <Link href={mod.secondaryHref}>
                        <span>{mod.secondaryCtaLabel ?? "Ver todos"}</span>
                        <ArrowUpRight size={14} style={{ flexShrink: 0, marginLeft: 6 }} />
                      </Link>
                    </Button>
                  </HStack>
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    minH="11"
                    w="full"
                  >
                    <Link href={mod.href}>
                      <span>Ingresar al Módulo</span>
                      <ArrowUpRight size={14} style={{ flexShrink: 0, marginLeft: 6 }} />
                    </Link>
                  </Button>
                )}
              </Box>
            </Box>
          );
        })}
      </SimpleGrid>
    </Box>
  );
};
