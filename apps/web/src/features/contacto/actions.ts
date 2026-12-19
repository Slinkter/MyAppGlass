import { env } from "@/shared/config/env";
import { logger } from "@/shared/utils/logger";

/**
 * @file actions.ts
 * @description Client-side actions for the contact feature.
 */

export interface ContactData {
  name: string;
  email: string;
  phone?: string;
  message: string;
  acceptedTerms?: boolean;
  middleName?: string;
  _ts?: number;
  recaptchaToken?: string;
  mathAnswer?: string;
  mathToken?: string;
}

/**
 * Sends a contact inquiry to the Firebase Functions backend.
 */
export async function submitContactAction(formData: ContactData) {
  try {
    // Anti-Bot Protection: Honeypot check (middleName)
    if (formData.middleName && formData.middleName.trim() !== "") {
      logger.warn("Honeypot triggered in submitContactAction. Rejected.");
      return { success: true, id: "CNT-PROTECTED" };
    }

    // Minimum load time protection (bots submit in under 1.5 seconds)
    if (formData._ts && Date.now() - formData._ts < 1500) {
      logger.warn("Bot detected by fast submission time (< 1.5s). Rejected.");
      return { success: true, id: "CNT-PROTECTED" };
    }

    const sanitizedData = {
      name: formData.name.replace(/<[^>]*>?/gm, "").trim(),
      email: formData.email.toLowerCase().trim(),
      phone: formData.phone ? formData.phone.replace(/[^0-9+ \-()]/g, "").trim() : "",
      message: formData.message.replace(/<[^>]*>?/gm, "").trim(),
      recaptchaToken: formData.recaptchaToken || "",
      middleName: formData.middleName || "",
      _ts: formData._ts,
      mathAnswer: formData.mathAnswer || "",
      mathToken: formData.mathToken || "",
    };

    const response = await fetch(env.NEXT_PUBLIC_CONTACT_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sanitizedData),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Error del servidor.");
    }

    return { success: true, id: result.data.id };
  } catch (error: unknown) {
    logger.error("submitContactAction Error", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error al enviar el mensaje."
    };
  }
}

/**
 * Checks the status of a submission using its tracking ID.
 */
export const STATUS_NETWORK_ERROR =
  "No pudimos consultar el estado. Revise su conexión e intente nuevamente.";
export const STATUS_NOT_FOUND_ERROR = "No encontramos una solicitud con ese código. Revise que esté bien escrito.";

export type CheckStatusResult =
  | { success: true; data: unknown }
  | { success: false; error: string; notFound: boolean };

/**
 * Checks the status of a submission using its tracking ID.
 * Distingue tres casos: error de red (fetch falla), código inexistente (404)
 * y cualquier otro fallo del servidor. Los mensajes siempre van en español.
 */
export async function checkStatusAction(id: string): Promise<CheckStatusResult> {
  let response: Response;
  try {
    response = await fetch(`${env.NEXT_PUBLIC_STATUS_API_URL}?id=${encodeURIComponent(id)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error: unknown) {
    logger.error("checkStatusAction network error", error);
    return { success: false, error: STATUS_NETWORK_ERROR, notFound: false };
  }

  if (response.status === 404) {
    return { success: false, error: STATUS_NOT_FOUND_ERROR, notFound: true };
  }

  try {
    const result = await response.json();
    if (!response.ok || !result.success) {
      logger.error("checkStatusAction server error", result);
      return { success: false, error: STATUS_NETWORK_ERROR, notFound: false };
    }
    return { success: true, data: result.data };
  } catch (error: unknown) {
    logger.error("checkStatusAction parse error", error);
    return { success: false, error: STATUS_NETWORK_ERROR, notFound: false };
  }
}
