"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Input,
  Textarea,
  chakra,
} from "@chakra-ui/react";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Field } from "@/shared/ui/field";
import { Send, Lock, AlertCircle } from "lucide-react";

/**
 * @file ContactFormSection.tsx
 * @description Formulario directo de cotización con validación inline usando Chakra UI v3 Field.
 * @module features/contacto/components
 */

import { MathCaptchaField } from "@/shared/components/MathCaptchaField";

interface ContactFormSectionProps {
  formData: {
    name: string;
    email: string;
    phone: string;
    message: string;
    acceptedTerms: boolean;
    middleName: string;
    mathAnswer: string;
    mathToken: string;
  };
  errors: {
    name?: string;
    email?: string;
    phone?: string;
    message?: string;
    acceptedTerms?: string;
    mathAnswer?: string;
  };
  isSubmitting: boolean;
  validationAttempt: number;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleCheckedChange: (checked: boolean) => void;
  handleMathChange: (answer: string, token: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
}

/**
 * @component ContactFormSection
 * @description Renderiza el formulario unificado de cotización técnica en tarjeta de cristal.
 */
export function ContactFormSection({
  formData,
  errors,
  isSubmitting,
  validationAttempt,
  handleChange,
  handleBlur,
  handleCheckedChange,
  handleMathChange,
  handleSubmit,
}: ContactFormSectionProps) {
  // Condiciones CSS (base/_dark) en lugar del hook de color mode: mismo HTML en servidor y cliente
  const inputBg = { base: "bg.subtle", _dark: "bg.subtle" };
  const inputBorderColor = { base: "border.input", _dark: "border.input" };
  const inputHoverBorderColor = { base: "border.inputHover", _dark: "border.inputHover" };
  const inputFocusBg = { base: "white", _dark: "blackAlpha.800" };

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  // Cada error actual con el id del control al que debe llevar el foco.
  const errorEntries = useMemo(() => {
    const entries: Array<{ field: keyof typeof errors; id: string; label: string; message: string }> = [];
    if (errors.name) entries.push({ field: "name", id: "contact-name", label: "Nombre completo", message: errors.name });
    if (errors.email) entries.push({ field: "email", id: "contact-email", label: "Correo electrónico", message: errors.email });
    if (errors.phone) entries.push({ field: "phone", id: "contact-phone", label: "Teléfono de contacto", message: errors.phone });
    if (errors.message) entries.push({ field: "message", id: "contact-message", label: "Detalles del proyecto", message: errors.message });
    if (errors.acceptedTerms) entries.push({ field: "acceptedTerms", id: "contact-terms", label: "Términos y privacidad", message: errors.acceptedTerms });
    if (errors.mathAnswer) entries.push({ field: "mathAnswer", id: "contact-math-captcha", label: "Verificación de seguridad", message: errors.mathAnswer });
    return entries;
  }, [errors]);

  const hasErrors = errorEntries.length > 0;
  const showErrorSummary = hasErrors && validationAttempt > 0;

  // Al fallar el envío, llevar el foco al resumen para que el lector de pantalla lo anuncie.
  useEffect(() => {
    if (validationAttempt > 0 && hasErrors) {
      errorSummaryRef.current?.focus();
    }
  }, [validationAttempt, hasErrors]);

  return (
    <Box w="full">
      <VStack
        align="flex-start"
        gap="7"
        as="form"
        onSubmit={handleSubmit}
        pb={{ base: "24", md: "0" }}
        css={{ "& input, & textarea": { scrollMarginBottom: "24" } }}
      >
        <VStack align="flex-start" gap="1">
          <HStack gap="2">
            <Box w="2" h="2" borderRadius="full" bg="text.accent" />
            <Text fontSize="xs" fontWeight="700" color="text.accent" letterSpacing="0.2em" textTransform="uppercase">
              Solicitud Directa
            </Text>
          </HStack>
          <Heading size="lg" color="text.heading" fontWeight="700" letterSpacing="tight">
            Formulario de Cotización
          </Heading>
          <Text fontSize="sm" color="text.muted">
            Ingrese sus datos y le respondemos en 24 horas hábiles.
          </Text>
        </VStack>

        {showErrorSummary && (
          <Box
            ref={errorSummaryRef}
            role="alert"
            tabIndex={-1}
            aria-labelledby="contact-error-summary-title"
            w="full"
            p="4"
            borderRadius="card"
            borderWidth="1px"
            borderColor="status.dangerBorder"
            bg="status.dangerSoft"
            _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
          >
            <VStack align="flex-start" gap="2" w="full">
              <HStack gap="2" color="status.dangerText">
                <AlertCircle size={16} style={{ flexShrink: 0 }} aria-hidden="true" />
                <Text id="contact-error-summary-title" fontSize="sm" fontWeight="700">
                  Revise los campos marcados
                </Text>
              </HStack>
              <Box as="ul" w="full" listStyle="none" m="0" p="0">
                {errorEntries.map((entry) => (
                  <Box as="li" key={entry.field}>
                    <chakra.button
                      type="button"
                      onClick={() => document.getElementById(entry.id)?.focus()}
                      display="inline-flex"
                      alignItems="center"
                      minH="11"
                      py="1"
                      textAlign="left"
                      fontSize="sm"
                      fontWeight="600"
                      color="status.dangerText"
                      textDecoration="underline"
                      cursor="pointer"
                      borderRadius="sm"
                      _hover={{ color: "text.heading" }}
                      _focusVisible={{ outline: "2px solid", outlineColor: "ring.primary", outlineOffset: "2px" }}
                    >
                      {entry.label}: {entry.message}
                    </chakra.button>
                  </Box>
                ))}
              </Box>
            </VStack>
          </Box>
        )}

        <VStack w="full" gap="5">
          <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
            <input 
              type="text" 
              name="middleName" 
              tabIndex={-1} 
              autoComplete="off"
              value={formData.middleName}
              onChange={handleChange}
            />
          </div>

          {/* Campo Nombre usando Chakra UI Field */}
          <Field 
            id="contact-name"
            label="NOMBRE COMPLETO" 
            invalid={!!errors?.name}
            errorText={errors?.name}
            required
            w="full"
          >
            <Input 
              id="contact-name"
              variant="outline" 
              w="full" 
              placeholder="Ej. Juan Pérez" 
              name="name"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              borderRadius="field"
              size="lg"
              bg={inputBg}
              borderWidth="1px"
              borderColor={errors?.name ? "status.dangerText" : inputBorderColor}
              _hover={{ borderColor: errors?.name ? "status.dangerText" : inputHoverBorderColor }}
              _focusVisible={{ 
                bg: inputFocusBg,
                borderColor: errors?.name ? "status.dangerText" : "ring.primary",
                outline: "2px solid",
                outlineColor: errors?.name ? "status.dangerText" : "ring.primary",
                outlineOffset: "0px",
              }}
            />
          </Field>

          {/* Campo Correo usando Chakra UI Field */}
          <Field 
            id="contact-email"
            label="CORREO ELECTRÓNICO" 
            invalid={!!errors?.email}
            errorText={errors?.email}
            required
            w="full"
          >
            <Input 
              id="contact-email"
              variant="outline" 
              w="full" 
              placeholder="nombre@correo.com" 
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              type="email"
              borderRadius="field"
              size="lg"
              bg={inputBg}
              borderWidth="1px"
              borderColor={errors?.email ? "status.dangerText" : inputBorderColor}
              _hover={{ borderColor: errors?.email ? "status.dangerText" : inputHoverBorderColor }}
              _focusVisible={{ 
                bg: inputFocusBg,
                borderColor: errors?.email ? "status.dangerText" : "ring.primary",
                outline: "2px solid",
                outlineColor: errors?.email ? "status.dangerText" : "ring.primary",
                outlineOffset: "0px",
              }}
            />
          </Field>

          {/* Campo Teléfono usando Chakra UI Field */}
          <Field 
            id="contact-phone"
            label="TELÉFONO DE CONTACTO (OPCIONAL)" 
            invalid={!!errors?.phone}
            errorText={errors?.phone}
            w="full"
          >
            <Input 
              id="contact-phone"
              variant="outline" 
              w="full" 
              placeholder="Ej. +51 987 654 321" 
              name="phone"
              autoComplete="tel"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              type="tel"
              borderRadius="field"
              size="lg"
              bg={inputBg}
              borderWidth="1px"
              borderColor={errors?.phone ? "status.dangerText" : inputBorderColor}
              _hover={{ borderColor: errors?.phone ? "status.dangerText" : inputHoverBorderColor }}
              _focusVisible={{ 
                bg: inputFocusBg,
                borderColor: errors?.phone ? "status.dangerText" : "ring.primary",
                outline: "2px solid",
                outlineColor: errors?.phone ? "status.dangerText" : "ring.primary",
                outlineOffset: "0px",
              }}
            />
          </Field>

          {/* Campo Detalles usando Chakra UI Field */}
          <Field 
            id="contact-message"
            label="DETALLES DEL PROYECTO" 
            invalid={!!errors?.message}
            errorText={errors?.message}
            required
            w="full"
          >
            <Textarea 
              id="contact-message"
              variant="outline" 
              w="full" 
              placeholder="Describa las medidas aproximadas, ubicación de obra o tipo de sistema..." 
              rows={4} 
              name="message"
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
              borderRadius="field"
              bg={inputBg}
              borderWidth="1px"
              borderColor={errors?.message ? "status.dangerText" : inputBorderColor}
              _hover={{ borderColor: errors?.message ? "status.dangerText" : inputHoverBorderColor }}
              _focusVisible={{ 
                bg: inputFocusBg,
                borderColor: errors?.message ? "status.dangerText" : "ring.primary",
                outline: "2px solid",
                outlineColor: errors?.message ? "status.dangerText" : "ring.primary",
                outlineOffset: "0px",
              }}
            />
          </Field>

          {/* Reto Matemático de Seguridad Anti-Bots */}
          <MathCaptchaField
            value={formData.mathAnswer}
            onChange={handleMathChange}
            error={errors?.mathAnswer}
            id="contact-math-captcha"
          />

          {/* Checkbox Términos usando Chakra UI Field */}
          <Field 
            id="contact-terms-field"
            invalid={!!errors?.acceptedTerms}
            errorText={errors?.acceptedTerms}
            w="full"
            pt={1}
          >
            <VStack align="flex-start" gap="1" w="full">
              <Box
                w="full"
                minH="11"
                display="flex"
                alignItems="center"
              >
                <Checkbox 
                  name="acceptedTerms"
                  inputProps={{ id: "contact-terms" }}
                  checked={formData.acceptedTerms}
                  onCheckedChange={(details) => handleCheckedChange(!!details.checked)}
                  minH="11"
                  cursor="pointer"
                  py="2"
                  alignItems="flex-start"
                >
                  <Text fontSize="xs" color="text.muted" fontWeight="600" lineHeight="tall">
                    He leído y acepto las Políticas de Privacidad (Ley N° 29733) y el tratamiento de mis datos para la cotización solicitada.
                  </Text>
                </Checkbox>
              </Box>

              <Box pl="7">
                <Link
                  href="/politicas-empresa"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: "44px",
                    minWidth: "44px",
                  }}
                >
                  <Text
                    fontSize="xs"
                    color="text.accent"
                    fontWeight="600"
                    textDecoration="underline"
                  >
                    Ver Políticas de Privacidad (Ley N° 29733) →
                  </Text>
                </Link>
              </Box>
            </VStack>
          </Field>
        </VStack>

        <VStack w="full" gap="3" pt={2}>
          <Button 
            type="submit"
            variant="primary" 
            size="xl" 
            w="full" 
            borderRadius="full"
            fontWeight="700"
            letterSpacing="widest"
            loading={isSubmitting}
            loadingText="ENVIANDO SOLICITUD..."
            boxShadow="elevatedLg"
            _hover={{ transform: "translateY(-2px)", boxShadow: "cardLift" }}
            transition="transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
          >
            ENVIAR SOLICITUD <Send size={18} style={{ marginLeft: '8px', flexShrink: 0 }} />
          </Button>
          <HStack gap="1" color="text.muted" fontSize="xs" justify="center">
            <Lock size={12} />
            <Text fontWeight="600">Sus datos están protegidos. Respuesta en 24 horas hábiles.</Text>
          </HStack>
        </VStack>
      </VStack>
    </Box>
  );
}
