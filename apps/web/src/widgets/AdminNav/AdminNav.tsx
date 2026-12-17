"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HStack } from "@chakra-ui/react";
import { ArrowLeft, Globe } from "lucide-react";
import { Button } from "@/shared/ui/button";

/** Los módulos se eligen en las tarjetas de /admin; aquí solo se vuelve al panel o al sitio. */
export const AdminNav: React.FC = () => {
  const pathname = usePathname();

  return (
    <HStack asChild justify="space-between" gap="3" mb="4">
      <nav aria-label="Administración">
        {pathname === "/admin" ? (
          <span />
        ) : (
          <Button asChild variant="outline" size="sm" minH="11">
            <Link href="/admin">
              <ArrowLeft size={16} aria-hidden />
              Panel
            </Link>
          </Button>
        )}
        <Button asChild variant="ghost" size="sm" minH="11">
          <Link href="/">
            <Globe size={16} aria-hidden />
            Sitio web
          </Link>
        </Button>
      </nav>
    </HStack>
  );
};
