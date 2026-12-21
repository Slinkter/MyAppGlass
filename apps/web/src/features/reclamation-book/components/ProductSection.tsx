import React from "react";
import {
  Input,
  SimpleGrid,
  Textarea,
  Heading,
  Flex,
  Text,
  HStack,
  Box,
} from "@chakra-ui/react";
import { Field } from "@/shared/ui/field";
import {
  NativeSelectField,
  NativeSelectRoot,
} from "@/shared/ui/nativeSelect";
import { useReclamationFormContext } from "./ReclamationFormContext";
import FormCard from "./FormCard";

/**
 * @component ProductSection
 * @description Sección de información del producto o servicio
 */
const ProductSection: React.FC = () => {
  const { formData, handleInputsChange, errors } = useReclamationFormContext();

  return (
    <FormCard>
      <HStack gap="2.5" pb="2" borderBottomWidth="1px" borderColor="border.default">
        <Box 
          w="24px" 
          h="24px" 
          borderRadius="full" 
          bg="primary.500" 
          color="white" 
          fontSize="xs" 
          fontWeight="700"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          2
        </Box>
        <Heading
          as="h2"
          size="lg"
          fontWeight="700"
          color="text.heading"
          letterSpacing="tight"
        >
          Identificación del Bien Contratado
        </Heading>
      </HStack>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <Field 
          label="Tipo de Bien" 
          required 
          invalid={!!errors.tipoBien} 
          errorText={errors.tipoBien}
        >
          <NativeSelectRoot variant="outline">
            <NativeSelectField
              name="tipoBien"
              value={formData.tipoBien}
              onChange={handleInputsChange}
              placeholder="Seleccionar tipo"
            >
              <option value="producto">Producto (Ej: Ventana, Mampara, Espejo)</option>
              <option value="servicio">Servicio (Ej: Instalación, Mantenimiento)</option>
            </NativeSelectField>
          </NativeSelectRoot>
        </Field>

        <Field label="Monto Reclamado (S/.)">
          <Flex
            w="full"
            minH="12"
            align="center"
            borderRadius="field"
            borderWidth="1px"
            borderColor="border.input"
            bg="bg.surface"
            overflow="hidden"
            _focusWithin={{
              borderColor: "ring.primary",
              outline: "2px solid",
              outlineColor: "ring.primary",
              outlineOffset: "0px",
            }}
          >
            <Flex
              px="3.5"
              alignSelf="stretch"
              align="center"
              bg="bg.subtle"
              borderRightWidth="1px"
              borderColor="border.input"
              flexShrink={0}
            >
              <Text fontSize="sm" fontWeight="600" color="text.heading">
                S/.
              </Text>
            </Flex>
            <Input
              unstyled
              flex="1"
              minW="0"
              minH="12"
              px="3.5"
              bg="transparent"
              color="text.heading"
              fontSize="md"
              fontVariantNumeric="tabular-nums"
              outline="none"
              type="number"
              inputMode="decimal"
              name="montoReclamado"
              value={formData.montoReclamado}
              onChange={handleInputsChange}
              placeholder="0.00"
            />
          </Flex>
        </Field>
      </SimpleGrid>

      <Field 
        label="Descripción del Producto o Servicio" 
        required 
        invalid={!!errors.descripcionBien} 
        errorText={errors.descripcionBien}
      >
        <Textarea
          variant="outline"
          name="descripcionBien"
          value={formData.descripcionBien}
          onChange={handleInputsChange}
          placeholder="Ingrese detalles del producto o servicio contratado..."
          rows={3}
        />
      </Field>
    </FormCard>
  );
};

export default ProductSection;
