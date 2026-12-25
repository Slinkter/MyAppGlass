"use client";

/**
 * @file PaymentBrandIcons.tsx
 * @description Marcas oficiales de medios de pago compartidas entre `/cuentas-bancarias`
 * y el laboratorio del design system: Yape y Plin (idénticos a `SheetParts.tsx`),
 * BBVA, Banco de la Nación, Visa y Mastercard.
 */

import React from "react";
import { Box, HStack, Text, chakra } from "@chakra-ui/react";
import bbvaLogo from "@/assets/bbva.svg";
import bnLogo from "@/assets/banconacion.svg";

export const YapeMark: React.FC<{ size?: "sm" | "md" }> = ({ size = "md" }) => {
  const isSm = size === "sm";
  return (
    <Box
      bg="brand.yape"
      w={isSm ? "1.75rem" : "2.125rem"}
      h={isSm ? "1.75rem" : "2.125rem"}
      borderRadius="full"
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
    >
      <chakra.img
        src="/pago/yape-glyph.svg"
        alt="Yape"
        w={isSm ? "0.997rem" : "1.21125rem"}
        h={isSm ? "1.187rem" : "1.441875rem"}
        display="block"
      />
    </Box>
  );
};

export const PlinMark: React.FC<{ size?: "sm" | "md" }> = ({ size = "md" }) => {
  const dim = size === "sm" ? "1.75rem" : "2.125rem";
  return (
    <chakra.img
      src="/pago/plin.svg"
      alt="Plin"
      w={dim}
      h={dim}
      flexShrink={0}
      display="block"
    />
  );
};

export const VisaMark: React.FC<{ size?: "sm" | "md" }> = ({ size = "md" }) => {
  const h = size === "sm" ? "6" : "8";
  const w = size === "sm" ? "11" : "14";
  return (
    <Box
      h={h}
      w={w}
      px="1.5"
      bg="white"
      borderWidth="1px"
      borderColor="border.default"
      borderRadius="field"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      aria-label="Visa"
    >
      <svg viewBox="0 0 64 22" width="100%" height="100%" role="img" aria-label="Visa">
        <text
          x="32"
          y="16.5"
          textAnchor="middle"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="16"
          letterSpacing="0.5"
          fill="#1434CB"
        >
          VISA
        </text>
      </svg>
    </Box>
  );
};

export const MastercardMark: React.FC<{ size?: "sm" | "md" }> = ({ size = "md" }) => {
  const h = size === "sm" ? "6" : "8";
  const w = size === "sm" ? "11" : "14";
  return (
    <Box
      h={h}
      w={w}
      px="1.5"
      bg="white"
      borderWidth="1px"
      borderColor="border.default"
      borderRadius="field"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      aria-label="Mastercard"
    >
      <svg viewBox="0 0 48 30" width="100%" height="100%" role="img" aria-label="Mastercard">
        <circle cx="18" cy="15" r="10.5" fill="#EB001B" />
        <circle cx="30" cy="15" r="10.5" fill="#F79E1B" />
        <path
          d="M24 6.8a10.48 10.48 0 0 0-3.9 8.2c0 3.26 1.49 6.17 3.9 8.2a10.48 10.48 0 0 0 3.9-8.2c0-3.26-1.49-6.17-3.9-8.2Z"
          fill="#FF5F00"
        />
      </svg>
    </Box>
  );
};

export const BankLogoMark: React.FC<{ bank: "bbva" | "bn"; size?: "sm" | "md" }> = ({
  bank,
  size = "md",
}) => {
  const isBbva = bank === "bbva";
  return (
    <Box
      bg="white"
      px="2.5"
      py="1.5"
      h={size === "sm" ? "7" : "9"}
      borderRadius="field"
      borderWidth="1px"
      borderColor="border.subtle"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
    >
      <chakra.img
        src={isBbva ? bbvaLogo.src : bnLogo.src}
        alt={isBbva ? "BBVA Perú" : "Banco de la Nación"}
        h={size === "sm" ? "3.5" : "4.5"}
        w="auto"
        maxW="24"
        objectFit="contain"
      />
    </Box>
  );
};

export const AllPaymentMarksStrip: React.FC<{ size?: "sm" | "md"; showLabels?: boolean }> = ({
  size = "md",
  showLabels = false,
}) => (
  <HStack gap="2" wrap="wrap" align="center">
    <YapeMark size={size} />
    <PlinMark size={size} />
    <VisaMark size={size} />
    <MastercardMark size={size} />
    <BankLogoMark bank="bbva" size={size} />
    <BankLogoMark bank="bn" size={size} />
    {showLabels && (
      <Text fontSize="xs" color="text.muted" ml="1">
        Billeteras, transferencias y tarjetas
      </Text>
    )}
  </HStack>
);
