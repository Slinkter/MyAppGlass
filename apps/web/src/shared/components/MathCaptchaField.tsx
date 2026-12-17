"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Box, Flex, HStack, VStack, Text, Input, IconButton, chakra } from "@chakra-ui/react";
import { RotateCcw, ShieldCheck, AlertCircle } from "lucide-react";
import { generateMathChallenge, MathChallenge } from "@/shared/utils/mathCaptcha";

interface MathCaptchaFieldProps {
  value: string;
  onChange: (value: string, token: string) => void;
  error?: string;
  id?: string;
  name?: string;
}

export const MathCaptchaField: React.FC<MathCaptchaFieldProps> = ({
  value,
  onChange,
  error,
  id = "math-captcha-input",
  name = "mathCaptchaAnswer",
}) => {
  const [challenge, setChallenge] = useState<MathChallenge | null>(null);
  const [isRotating, setIsRotating] = useState(false);

  const refreshChallenge = useCallback(() => {
    setIsRotating(true);
    const newChallenge = generateMathChallenge();
    setChallenge(newChallenge);
    onChange("", newChallenge.token);
    setTimeout(() => setIsRotating(false), 300);
  }, [onChange]);

  // Generar reto inicial al montar el componente
  useEffect(() => {
    const initial = generateMathChallenge();
    setChallenge(initial);
    onChange("", initial.token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!challenge) return;
    onChange(e.target.value, challenge.token);
  };

  return (
    <Box
      w="full"
      p="3.5"
      bg={error ? { base: "red.50/40", _dark: "red.950/20" } : { base: "gray.50", _dark: "whiteAlpha.50" }}
      borderRadius="xl"
      borderWidth="1.5px"
      borderColor={error ? "red.500" : { base: "gray.200", _dark: "whiteAlpha.200" }}
      transition="background-color 0.2s ease, border-color 0.2s ease"
    >
      <VStack align="stretch" gap="2.5">
        <HStack justify="space-between" align="center">
          <HStack gap="1.5" color={error ? "red.500" : "text.accent"}>
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <Text fontSize="xs" fontWeight="700" letterSpacing="wide" textTransform="uppercase">
              Verificación de Seguridad
            </Text>
          </HStack>

          <IconButton
            size="xs"
            variant="ghost"
            minW="11"
            minH="11"
            w="11"
            h="11"
            aria-label="Generar nueva operación matemática"
            title="Cambiar operación"
            onClick={refreshChallenge}
            transform={isRotating ? "rotate(180deg)" : "rotate(0deg)"}
            transition="transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
          >
            <RotateCcw size={14} style={{ flexShrink: 0 }} />
          </IconButton>
        </HStack>

        <Flex
          flexDirection={{ base: "column", sm: "row" }}
          alignItems={{ base: "stretch", sm: "center" }}
          gap="3"
          w="full"
        >
          <chakra.label
            htmlFor={id}
            px="3.5"
            py="2"
            minH="12"
            w={{ base: "full", sm: "auto" }}
            flexShrink={0}
            display="flex"
            alignItems="center"
            justifyContent="center"
            textAlign="center"
            bg={{ base: "white", _dark: "whiteAlpha.100" }}
            borderRadius="lg"
            borderWidth="1px"
            borderColor={error ? "red.300" : { base: "gray.300", _dark: "whiteAlpha.300" }}
            fontWeight="700"
            fontSize="md"
            color="text.heading"
            userSelect="none"
            cursor="pointer"
          >
            {challenge ? challenge.question : "¿Cuánto es ...?"}
          </chakra.label>

          <Input
            id={id}
            name={name}
            type="text"
            inputMode="numeric"
            aria-label={challenge ? `Pregunta de seguridad: ${challenge.question}` : "Respuesta al reto de seguridad matemático"}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            placeholder="Tu respuesta"
            value={value}
            onChange={handleInputChange}
            size="md"
            w={{ base: "full", sm: "auto" }}
            flex={{ base: "none", sm: "1" }}
            minW="0"
            minH="12"
            borderRadius="lg"
            bg={{ base: "white", _dark: "blackAlpha.600" }}
            borderWidth="1px"
            borderColor={error ? "red.500" : { base: "gray.300", _dark: "whiteAlpha.300" }}
            _focus={{
              borderColor: error ? "red.500" : "primary.500",
              boxShadow: error
                ? "0 0 0 1px var(--chakra-colors-red-500)"
                : "0 0 0 1px var(--chakra-colors-primary-500)",
            }}
            fontWeight="700"
            fontSize="md"
            textAlign="center"
            maxLength={4}
            autoComplete="off"
          />
        </Flex>

        {error && (
          <HStack id={`${id}-error`} role="alert" aria-live="polite" gap="1.5" color="red.500" fontSize="xs" fontWeight="600" pt="0.5">
            <AlertCircle size={14} style={{ flexShrink: 0 }} />
            <Text>{error}</Text>
          </HStack>
        )}
      </VStack>
    </Box>
  );
};
