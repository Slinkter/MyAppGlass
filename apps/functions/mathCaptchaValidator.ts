// Shim de compatibilidad: re-exporta el captcha matemático (la implementación vive en src/guards/captcha.js).
import { validateMathCaptcha, computeSignature } from "./src/guards/captcha";

export { validateMathCaptcha, computeSignature };
