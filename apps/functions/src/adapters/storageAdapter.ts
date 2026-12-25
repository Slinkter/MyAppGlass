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

interface StorageBucketLike {
  name?: string;
  file: (path: string) => {
    save: (
      content: Buffer | string,
      options: {
        resumable: boolean;
        contentType: string;
        metadata: Record<string, unknown>;
      },
    ) => Promise<unknown>;
  };
}

interface StorageAdapterOptions {
  generateToken?: () => string;
}

interface UploadPdfOptions {
  path: string;
  content: Buffer | string;
  filename?: string;
  cacheControl?: string;
}

/**
 * Crea el adaptador de Storage sobre un bucket de Firebase Admin.
 * @param {object} bucket admin.storage().bucket()
 * @param {{ generateToken?: () => string }} [options]
 * @return {{ uploadPdf: Function, buildDownloadUrl: Function }}
 */
function createStorageAdapter(
  bucket: StorageBucketLike,
  { generateToken = () => crypto.randomUUID() }: StorageAdapterOptions = {},
) {
  async function uploadPdf({
    path,
    content,
    filename,
    cacheControl = "private, max-age=0",
  }: UploadPdfOptions) {
    const token = generateToken();
    const metadata: Record<string, unknown> = {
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

    const downloadUrl = buildDownloadUrl(bucket?.name ?? "", path, token);
    return { path, token, downloadUrl };
  }

  return {
    uploadPdf,
    buildDownloadUrl,
  };
}

export { createStorageAdapter, buildDownloadUrl };
