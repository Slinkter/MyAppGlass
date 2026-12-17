"use client";

import React from "react";
import Image from "next/image";
import { Box, Flex, Text } from "@chakra-ui/react";
import { companyData } from "@/shared/config/company-data";
import yapeLogo from "@/assets/branding/B1-Yape.svg";
import plinLogo from "@/assets/branding/B2-plin.svg";
import bbvaLogo from "@/assets/bbva.svg";

/** Medios de pago autorizados con logos, compartidos por las hojas de presupuesto. */
export const QuotePaymentMethods: React.FC = () => (
  <Box mt="3" pt="2.5" borderTop="1px dashed" borderColor="gray.300">
    <Text fontWeight="semibold" fontSize="2xs" color="gray.800" textTransform="uppercase" letterSpacing="0.06em" mb="2">
      Medios de pago autorizados
    </Text>
    <Flex wrap="wrap" gap="2.5" align="center">
      {/* Billeteras Digitales (Yape y Plin) */}
      <Flex
        align="center"
        gap="2"
        bg="gray.50"
        px="2.5"
        py="1.5"
        borderRadius="md"
        border="1px solid"
        borderColor="gray.200"
      >
        <Box
          position="relative"
          w="36px"
          h="20px"
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          borderRadius="sm"
          bg="payment.yape"
        >
          <Image
            src={yapeLogo}
            alt="Logo Yape"
            width={36}
            height={20}
            style={{ objectFit: "contain", height: "100%", width: "auto" }}
            unoptimized
          />
        </Box>
        <Box
          position="relative"
          w="20px"
          h="20px"
          display="flex"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          borderRadius="sm"
        >
          <Image
            src={plinLogo}
            alt="Logo Plin"
            width={20}
            height={20}
            style={{ objectFit: "contain", height: "100%", width: "auto" }}
            unoptimized
          />
        </Box>
        <Box lineHeight="1.15">
          <Text fontSize="2xs" fontWeight="bold" color="gray.800">
            Yape / Plin
          </Text>
          <Text fontSize="2xs" color="gray.600">
            {companyData.whatsappDisplay}
          </Text>
        </Box>
      </Flex>

      {/* Cuenta Corriente BBVA */}
      <Flex
        align="center"
        gap="2.5"
        bg="gray.50"
        px="2.5"
        py="1.5"
        borderRadius="md"
        border="1px solid"
        borderColor="gray.200"
      >
        <Box
          position="relative"
          w="48px"
          h="16px"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Image
            src={bbvaLogo}
            alt="Logo BBVA"
            width={48}
            height={16}
            style={{ objectFit: "contain", height: "100%", width: "auto" }}
            unoptimized
          />
        </Box>
        <Box lineHeight="1.15">
          <Text fontSize="2xs" fontWeight="bold" color="gray.800">
            BBVA Soles
          </Text>
          <Text fontSize="2xs" color="gray.600">
            Cta: 0011-0106-0100041622
          </Text>
        </Box>
      </Flex>
    </Flex>
  </Box>
);
