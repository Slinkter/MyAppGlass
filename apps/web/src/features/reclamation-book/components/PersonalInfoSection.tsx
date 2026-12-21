import React from "react";
import {
  Input,
  SimpleGrid,
  Heading,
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
import { ReclamationFormState, InputChangeEvent } from "@features/reclamation-book/types";

interface FormFieldProps {
  label: string;
  name: keyof ReclamationFormState;
  value: string;
  onChange: (e: InputChangeEvent) => void;
  error?: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  value,
  onChange,
  error,
  required = true,
  type = "text",
  autoComplete,
  inputMode,
}) => (
  <Field 
    label={label} 
    invalid={!!error} 
    errorText={error} 
    required={required}
  >
    <Input
      variant="outline"
      type={type}
      autoComplete={autoComplete}
      inputMode={inputMode}
      name={name}
      value={value}
      onChange={onChange}
    />
  </Field>
);

interface FormSelectProps {
  label: string;
  name: keyof ReclamationFormState;
  value: string;
  onChange: (e: InputChangeEvent) => void;
  error?: string;
  children: React.ReactNode;
}

const FormSelect: React.FC<FormSelectProps> = ({
  label,
  name,
  value,
  onChange,
  error,
  children,
}) => (
  <Field 
    label={label} 
    invalid={!!error} 
    errorText={error} 
    required
  >
    <NativeSelectRoot variant="outline">
      <NativeSelectField
        name={name}
        value={value}
        onChange={onChange}
        placeholder="Seleccionar"
      >
        {children}
      </NativeSelectField>
    </NativeSelectRoot>
  </Field>
);

/**
 * @component PersonalInfoSection
 * @description Sección de información personal del formulario de reclamaciones
 */
const PersonalInfoSection: React.FC = () => {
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
          1
        </Box>
        <Heading
          as="h2"
          size="lg"
          fontWeight="700"
          color="text.heading"
          letterSpacing="tight"
        >
          Identificación del Consumidor
        </Heading>
      </HStack>

      <FormField
        label="Nombre Completo"
        name="nombreCompleto"
        autoComplete="name"
        value={formData.nombreCompleto}
        onChange={handleInputsChange}
        error={errors.nombreCompleto}
      />

      <FormField
        label="Domicilio"
        name="domicilio"
        autoComplete="street-address"
        value={formData.domicilio}
        onChange={handleInputsChange}
        error={errors.domicilio}
      />

      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField
          label="Correo Electrónico"
          type="email"
          name="email"
          autoComplete="email"
          value={formData.email}
          onChange={handleInputsChange}
          error={errors.email}
        />

        <FormField
          label="Teléfono de Contacto"
          type="tel"
          name="telefono"
          autoComplete="tel"
          value={formData.telefono}
          onChange={handleInputsChange}
          error={errors.telefono}
        />
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormSelect
          label="Tipo de Documento"
          name="tipoDocumento"
          value={formData.tipoDocumento}
          onChange={handleInputsChange}
          error={errors.tipoDocumento}
        >
          <option value="DNI">DNI (Documento Nacional de Identidad)</option>
          <option value="CE">CE (Carnet de Extranjería)</option>
          <option value="PASAPORTE">Pasaporte</option>
        </FormSelect>

        <FormField
          label="Número de Documento"
          name="numeroDocumento"
          autoComplete="off"
          inputMode={formData.tipoDocumento === "DNI" ? "numeric" : "text"}
          value={formData.numeroDocumento}
          onChange={handleInputsChange}
          error={errors.numeroDocumento}
        />
      </SimpleGrid>

      <FormField
        label="Padre, Madre o Tutor (Obligatorio en caso de menores de edad)"
        name="nombrePadreMadre"
        autoComplete="off"
        value={formData.nombrePadreMadre || ""}
        onChange={handleInputsChange}
        required={false}
      />
    </FormCard>
  );
};

export default PersonalInfoSection;
