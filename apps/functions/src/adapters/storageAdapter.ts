// Adaptador de Firebase Storage para subida de PDFs con token de descarga.
import crypto from "node:crypto";

/**
 * Construye la URL de descarga pública de Firebase Storage usando el token de descarga.
 * @param {string} bucketName
 * @param {string} filePath
 * @param {string} token
 * @return {string | null}
 */
function buildDownloadUrl(bucketName: string, filePath: string, token: string) {
  if (!bucketName || !filePath || !token) return null;
  const encodedBucket = encodeURIComponent(bucketName);
  const encodedPath = encodeURIComponent(filePath);
  const encodedToken = encodeURIComponent(token);
  return `https://firebasestorage.googleapis.com/v0/b/${encodedBucket}/o/${encodedPath}?alt=media&token=${encodedToken}`;
}

/**
 * Crea el adaptador de Storage sobre un bucket de Firebase Admin.
 * @param {object} bucket admin.storage().bucket()
 * @param {{ generateToken?: () => string }} [options]
 * @return {{ uploadPdf: Function, buildDownloadUrl: Function }}
 */
function createStorageAdapter(
  bucket: any,
  { generateToken = () => crypto.randomUUID() }: any = {},
) {
  async function uploadPdf({ path, content, filename, cacheControl = "private, max-age=0" }: any) {
    const token = generateToken();
    const metadata: Record<string, any> = {
      cacheControl,
      // Token de descarga: permite que el panel obtenga el enlace con getDownloadURL.
      metadata: { firebaseStorageDownloadTokens: token },
    };
    if (filename) {
      metadata.contentDisposition = `inline; filename="${filename}"`;
    }

    await bucket.file(path).save(content, {
      resumable: false,
      contentType: "application/pdf",
      metadata,
    });

    const downloadUrl = buildDownloadUrl(bucket && bucket.name, path, token);
    return { path, token, downloadUrl };
  }

  return {
    uploadPdf,
    buildDownloadUrl,
  };
}

export { createStorageAdapter, buildDownloadUrl };
