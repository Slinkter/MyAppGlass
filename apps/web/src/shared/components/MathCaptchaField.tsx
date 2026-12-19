"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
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
  // Empieza en null para que servidor y primer render de cliente coincidan (sin Math.random ni Date.now en render).
  const [challenge, setChallenge] = useState<MathChallenge | null>(null);
  const [isRotating, setIsRotating] = useState(false);

  // Última versión de value/onChange, para leerla en el efecto de montaje sin re-ejecutarlo.
  const latestRef = useRef({ value, onChange });
  useEffect(() => {
    latestRef.current = { value, onChange };
  });

  // Tras la hidratación genera el reto y emite su token al padre, para que el token
  // nunca quede vacío mientras el campo ya muestra una pregunta.
  useEffect(() => {
    const first = generateMathChallenge();
    setChallenge(first);
    const { value: currentValue, onChange: emit } = latestRef.current;
    emit(currentValue, first.token);
  }, []);

  const refreshChallenge = useCallback(() => {
    setIsRotating(true);
    const newChallenge = generateMathChallenge();
    setChallenge(newChallenge);
    onChange("", newChallenge.token);
    setTimeout(() => setIsRotating(false), 300);
  }, [onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!challenge) return;
    onChange(e.target.value, challenge.token);
  };

  return (
    <Box
      w="full"
      p="3.5"
      bg={error ? "status.dangerSoft" : "bg.subtle"}
      borderRadius="card"
      borderWidth="1.5px"
      borderColor={error ? "status.dangerBorder" : "border.input"}
      transition="background-color 0.2s ease, border-color 0.2s ease"
      _motionReduce={{ transition: "none" }}
    >
      <VStack align="stretch" gap="2.5">
        <HStack justify="space-between" align="center">
          <HStack gap="1.5" color={error ? "status.dangerText" : "text.accent"}>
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
            _motionReduce={{ transition: "none", transform: "none" }}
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
            bg="bg.surface"
            borderRadius="field"
            borderWidth="1px"
            borderColor={error ? "status.dangerBorder" : "border.input"}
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
            placeholder="Su respuesta"
            value={value}
            onChange={handleInputChange}
            size="md"
            w={{ base: "full", sm: "auto" }}
            flex={{ base: "none", sm: "1" }}
            minW="0"
            minH="12"
            variant="field"
            {...(error ? { borderColor: "status.dangerBorder" } : {})}
            _focusVisible={{
              borderColor: error ? "status.dangerText" : "ring.primary",
              outline: "2px solid",
              outlineColor: error ? "status.dangerText" : "ring.primary",
              outlineOffset: "0px",
            }}
            fontWeight="700"
            fontSize="md"
            textAlign="center"
            maxLength={4}
            autoComplete="off"
          />
        </Flex>

        {error && (
          <HStack id={`${id}-error`} role="alert" aria-live="polite" gap="1.5" color="status.dangerText" fontSize="xs" fontWeight="600" pt="0.5">
            <AlertCircle size={14} style={{ flexShrink: 0 }} />
            <Text>{error}</Text>
          </HStack>
        )}
      </VStack>
    </Box>
  );
};
