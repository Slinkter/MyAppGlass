"use client";

import React from "react";
import Link from "next/link";
import { Box, Heading, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import {
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  FileText,
  Layers,
  Package,
  Plus,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { useRealtimeProducts } from "@/entities/product/api/useRealtimeProducts";
import { AdminNav } from "@/widgets/AdminNav/AdminNav";

const MODULES = [
  { title: "Presupuestos", href: "/admin/presupuestos", icon: FileText },
  { title: "Ventas", href: "/admin/ventas", icon: ShoppingCart },
  { title: "Inventario", href: "/admin/inventario", icon: Package },
  { title: "Pedidos", href: "/admin/pedidos", icon: Truck },
  { title: "Clientes", href: "/admin/clientes", icon: Users },
  { title: "Reportes", href: "/admin/reportes", icon: BarChart3 },
  { title: "Servicios", href: "/admin/servicios", icon: Layers },
  { title: "Proyectos", href: "/admin/proyectos", icon: Building2 },
  { title: "Sistemas", href: "/admin/sistemas", icon: Boxes },
  { title: "Blog", href: "/admin/blog", icon: BookOpen },
];

export const AdminHubScreen: React.FC = () => {
  const { products } = useRealtimeProducts();
  const agotados = products.filter((p) => !p.stock).length;

  return (
    <Box maxW="pageWide" mx="auto" py={{ base: "4", md: "8" }} px={{ base: "0", md: "2" }}>
      <AdminNav />

      <VStack align="stretch" gap="4">
        <Heading as="h1" size={{ base: "xl", md: "2xl" }} color="text.heading">
          Panel
        </Heading>

        <Button asChild variant="primary" size="lg" minH="12" alignSelf={{ base: "stretch", sm: "flex-start" }}>
          <Link href="/admin/presupuestos/editor">
            <Plus size={18} aria-hidden />
            Nuevo presupuesto
          </Link>
        </Button>

        <SimpleGrid columns={{ base: 2, md: 3, lg: 5 }} gap="3">
          {MODULES.map(({ title, href, icon: Icon }) => (
            <VStack
              key={href}
              asChild
              align="start"
              gap="3"
              p="4"
              minH="28"
              borderRadius="card"
              bg="bg.surface"
              border="1px solid"
              borderColor="border.default"
              color="text.heading"
              _hover={{ borderColor: "border.strong" }}
              _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
            >
              <Link href={href}>
                <Icon size={24} strokeWidth={1.8} aria-hidden />
                <Text fontWeight="600">{title}</Text>
                {href === "/admin/inventario" && agotados > 0 && (
                  <Text fontSize="xs" color="text.muted">
                    {agotados} agotados
                  </Text>
                )}
              </Link>
            </VStack>
          ))}
        </SimpleGrid>
      </VStack>
    </Box>
  );
};
