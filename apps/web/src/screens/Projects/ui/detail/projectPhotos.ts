import type { GalleryItem } from "@/shared/types/gallery";
import type { ProjectPhoto } from "@shared/types/project";
import { localImageUrl } from "@/shared/utils/localImages";

export interface NormalizedPhoto {
  id: string;
  src: string;
  thumbSrc: string;
  alt: string;
}

export interface ProjectPhotoSource {
  id?: string | number;
  image?: string;
  photos?: Array<GalleryItem | string | ProjectPhoto>;
  photosObra?: Array<GalleryItem | string | ProjectPhoto>;
}

export function extractPhotoUrl(photo: GalleryItem | string | ProjectPhoto): string {
  if (typeof photo === "string") return photo.trim();
  return (
    (photo as { src?: string }).src ??
    (photo as { image?: string }).image ??
    ""
  ).trim();
}

export function normalizeProjectPhotos(
  project: ProjectPhotoSource | null | undefined,
  title: string,
): NormalizedPhoto[] {
  if (!project) return [];
  const rawList = project.photos ?? project.photosObra ?? [];
  const urls: string[] = [];
  const seen = new Set<string>();

  const pushUrl = (raw: string) => {
    if (!raw || seen.has(raw)) return;
    seen.add(raw);
    urls.push(raw);
  };

  if (project.image) pushUrl(project.image.trim());
  for (const entry of rawList) {
    pushUrl(extractPhotoUrl(entry));
  }

  return urls.map((url, idx) => ({
    id: `${project.id ?? "p"}-${idx}`,
    src: localImageUrl(url, 1600),
    thumbSrc: localImageUrl(url, 240),
    alt: `${title} — Fotografía ${idx + 1}`,
  }));
}
