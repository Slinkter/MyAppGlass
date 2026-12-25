import { sanitizeBlogHtml } from "../../lib/sanitizeBlogHtml";

export const BLOG_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const BLOG_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface BlogPostRawFields {
  title: string;
  slug: string;
  description: string;
  excerpt: string;
  date: string;
  author: string;
  image: string;
  content: string;
  tags: string[];
  published: boolean;
}

export const getTodayIsoDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const parseTagsInput = (raw: string): string[] =>
  Array.from(
    new Set(
      raw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  );

export const getDescriptionStatus = (length: number): { label: string; color: string } => {
  if (length === 0) {
    return { label: "Recomendado: 120–160 caracteres", color: "text.muted" };
  }
  if (length < 120) {
    return {
      label: `${length}/160 caracteres (muy corta, ideal 120–160)`,
      color: "status.warning",
    };
  }
  if (length <= 160) {
    return {
      label: `${length}/160 caracteres (longitud óptima SEO)`,
      color: "status.success",
    };
  }
  return { label: `${length}/160 caracteres (excede 160)`, color: "status.danger" };
};

export type BlogPostValidationResult =
  | { ok: false; error: string }
  | { ok: true; data: BlogPostRawFields };

export const validateAndNormalizeBlogPost = (
  raw: BlogPostRawFields,
): BlogPostValidationResult => {
  const title = raw.title.trim();
  const slug = raw.slug.trim();
  const description = raw.description.trim();
  const excerpt = raw.excerpt.trim();
  const date = raw.date.trim();
  const author = raw.author.trim();
  const image = raw.image.trim();
  const content = sanitizeBlogHtml(raw.content);

  if (!title) return { ok: false, error: "El título del artículo es obligatorio." };
  if (!slug || !BLOG_SLUG_REGEX.test(slug)) {
    return {
      ok: false,
      error: "El slug es obligatorio y solo puede contener minúsculas, números y guiones.",
    };
  }
  if (!description) return { ok: false, error: "La meta descripción es obligatoria." };
  if (!excerpt) return { ok: false, error: "El extracto del artículo es obligatorio." };
  if (!BLOG_DATE_REGEX.test(date)) {
    return { ok: false, error: "La fecha debe tener formato YYYY-MM-DD." };
  }
  if (!author) return { ok: false, error: "El autor es obligatorio." };
  if (!image) {
    return { ok: false, error: "Debes subir una portada o ingresar una URL de imagen." };
  }
  if (!content) return { ok: false, error: "El contenido HTML del artículo es obligatorio." };

  return {
    ok: true,
    data: {
      title,
      slug,
      description,
      excerpt,
      date,
      author,
      image,
      tags: raw.tags,
      content,
      published: raw.published,
    },
  };
};
