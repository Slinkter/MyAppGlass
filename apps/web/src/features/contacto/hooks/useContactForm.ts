"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toaster } from "@/shared/ui/toasterInstance";
import { submitContactAction, checkStatusAction } from "@features/contacto/actions";
import { validateMathChallengeLocally } from "@/shared/utils/mathCaptcha";
import { executeRecaptcha, preloadRecaptcha } from "@/shared/utils/recaptcha";
import { contactFormSchema } from "@/shared/schemas/contactSchema";

interface ContactFormState {
  name: string;
  email: string;
  phone: string;
  message: string;
  acceptedTerms: boolean;
  middleName: string;
  mathAnswer: string;
  mathToken: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  acceptedTerms?: string;
  mathAnswer?: string;
}

export interface TrackingResult {
  id: string;
  type: string;
  name: string;
  status: string;
  createdAt: string | number | Date;
}

export const useContactForm = () => {
  const [formData, setFormData] = useState<ContactFormState>({
    name: "",
    email: "",
    phone: "",
    message: "",
    acceptedTerms: false,
    middleName: "",
    mathAnswer: "",
    mathToken: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [formLoadTime] = useState<number>(() => Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Se incrementa solo en un intento de envío fallido; el formulario lo usa para enfocar el resumen.
  const [validationAttempt, setValidationAttempt] = useState(0);

  const [trackingId, setTrackingId] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [trackingResult, setTrackingResult] = useState<TrackingResult | null>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  const validateField = (fieldName: keyof FormErrors, value: string | boolean): string | undefined => {
    if (fieldName === "mathAnswer") {
      if (!String(value).trim()) return "Debe responder la pregunta de seguridad";
      if (!validateMathChallengeLocally(String(value), formData.mathToken)) {
        return "Respuesta incorrecta. Por favor, verifique su cálculo.";
      }
      return undefined;
    }

    if (fieldName === "acceptedTerms") {
      return !value ? "Debe aceptar las políticas de privacidad" : undefined;
    }

    const fieldSchema = contactFormSchema.shape[fieldName as keyof typeof contactFormSchema.shape];
    if (fieldSchema) {
      const result = fieldSchema.safeParse(value);
      if (!result.success) {
        return result.error.issues[0]?.message;
      }
    }
    return undefined;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    void preloadRecaptcha();
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    void preloadRecaptcha();
    const { name, value } = e.target;
    const error = validateField(name as keyof FormErrors, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleCheckedChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, acceptedTerms: checked }));
    if (errors.acceptedTerms) {
      setErrors((prev) => ({ ...prev, acceptedTerms: undefined }));
    }
  };

  const handleMathChange = (answer: string, token: string) => {
    setFormData((prev) => ({ ...prev, mathAnswer: answer, mathToken: token }));
    if (errors.mathAnswer) {
      setErrors((prev) => ({ ...prev, mathAnswer: undefined }));
    }
  };

  const handleTrackingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTrackingId(e.target.value);
    if (trackingError) setTrackingError(null);
  };

  const handleTrackingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId.trim()) {
      setTrackingError("Ingrese su código de seguimiento.");
      return;
    }

    setTrackingError(null);
    setIsTracking(true);
    setTrackingResult(null);

    try {
      const result = await checkStatusAction(trackingId);
      if (result.success) {
        setTrackingResult(result.data as TrackingResult);
      } else {
        setTrackingError(result.error);
        toaster.create({
          title: result.notFound ? "Solicitud no encontrada" : "No se pudo consultar el estado",
          description: result.error,
          type: "error",
        });
      }
    } finally {
      setIsTracking(false);
    }
  };

  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [successTrackingId, setSuccessTrackingId] = useState("");
  const router = useRouter();

  const handleCloseModal = () => {
    setIsSuccessOpen(false);
    router.push("/");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const zodResult = contactFormSchema.safeParse(formData);
    const newErrors: FormErrors = {};

    if (!zodResult.success) {
      for (const issue of zodResult.error.issues) {
        const field = issue.path[0] as keyof FormErrors;
        if (field && !newErrors[field]) {
          newErrors[field] = issue.message;
        }
      }
    }

    if (!formData.mathAnswer || !formData.mathAnswer.trim()) {
      newErrors.mathAnswer = "Debe responder la pregunta de seguridad";
    } else if (!validateMathChallengeLocally(formData.mathAnswer, formData.mathToken)) {
      newErrors.mathAnswer = "Respuesta incorrecta. Por favor, verifique su cálculo.";
    }

    if (!formData.acceptedTerms) {
      newErrors.acceptedTerms = "Debe aceptar las políticas de privacidad";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setValidationAttempt((prev) => prev + 1);
      return;
    }

    setIsSubmitting(true);

    try {
      const recaptchaToken = await executeRecaptcha("contact_submit");

      const result = await submitContactAction({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        acceptedTerms: formData.acceptedTerms,
        middleName: formData.middleName,
        _ts: formLoadTime,
        recaptchaToken,
        mathAnswer: formData.mathAnswer,
        mathToken: formData.mathToken,
      });
      
      if (result.success && result.id) {
        setSuccessTrackingId(result.id);
        setIsSuccessOpen(true);
        setFormData({
          name: "",
          email: "",
          phone: "",
          message: "",
          acceptedTerms: false,
          middleName: "",
          mathAnswer: "",
          mathToken: "",
        });
        setErrors({});
        setValidationAttempt(0);
      } else {
        throw new Error(result.error);
      }
    } catch (error: unknown) {
      toaster.create({
        title: "Fallo en el servidor",
        description: error instanceof Error ? error.message : "Hubo un problema al enviar su mensaje.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    errors,
    validationAttempt,
    isSubmitting,
    handleChange,
    handleBlur,
    handleCheckedChange,
    handleMathChange,
    handleSubmit,
    trackingId,
    isTracking,
    trackingResult,
    trackingError,
    handleTrackingChange,
    handleTrackingSubmit,
    isSuccessOpen,
    handleCloseModal,
    successTrackingId,
  };
};
