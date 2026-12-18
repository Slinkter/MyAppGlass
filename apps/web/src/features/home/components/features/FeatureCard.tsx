"use client";

import React from "react";
import { Card, Flex, Heading, Text, VStack } from "@chakra-ui/react";
import { TRANSITIONS } from "@/shared/constants/motion";

interface FeatureCardProps {
  heading: string;
  description: string;
  icon?: React.ReactElement | null;
}

/**
 * @component FeatureCard
 * @description Tarjeta de beneficio: superficie plana con borde fino y contenido centrado.
 * No es interactiva; el hover solo insinúa relieve con borde y fondo (200 ms, dos propiedades).
 */
const FeatureCard: React.FC<FeatureCardProps> = React.memo(({ heading, description, icon }) => (
  <Card.Root
    w="full"
    h="full"
    bg="bg.surface"
    borderWidth="1px"
    borderColor="border.default"
    borderRadius="card"
    boxShadow="none"
    transition={TRANSITIONS.surface}
    _hover={{ borderColor: "border.strong", bg: "bg.subtle" }}
    _motionReduce={{ transition: "none" }}
  >
    <Card.Body
      p={{ base: "5", md: "6" }}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="flex-start"
      textAlign="center"
      gap="3"
      w="full"
      h="full"
    >
      {icon && (
        <Flex
          flexShrink={0}
          boxSize="11"
          align="center"
          justify="center"
          borderRadius="lg"
          bg="bg.tint"
          color="text.heading"
        >
          {React.isValidElement(icon)
            ? React.cloneElement(
                icon as React.ReactElement<{
                  size?: number;
                  strokeWidth?: number;
                  "aria-hidden"?: string;
                  style?: React.CSSProperties;
                }>,
                {
                  size: 20,
                  strokeWidth: 1.8,
                  "aria-hidden": "true",
                  style: { flexShrink: 0 },
                },
              )
            : icon}
        </Flex>
      )}

      <VStack gap="1.5" align="center" justify="flex-start" flex="1" w="full" minW="0">
        <Heading
          as="h3"
          fontFamily="heading"
          fontSize={{ base: "md", md: "lg" }}
          fontWeight="700"
          lineHeight="1.25"
          color="text.heading"
          textWrap="balance"
        >
          {heading}
        </Heading>
        <Text fontSize="sm" color="text.muted" lineHeight="1.5" textWrap="pretty">
          {description}
        </Text>
      </VStack>
    </Card.Body>
  </Card.Root>
));

FeatureCard.displayName = "FeatureCard";

export default FeatureCard;
