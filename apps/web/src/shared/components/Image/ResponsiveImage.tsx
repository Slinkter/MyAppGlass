/**
 * @file ResponsiveImage.tsx
 * @description Responsive image component optimized with next/image.
 * @module shared/components
 * @remarks
 * Migrated to next/image for automatic optimization and layout stability.
 * Use isLCP prop for above-the-fold images to enable priority loading.
 * Si la foto falla se reintenta una vez; si vuelve a fallar se avisa con `onError`
 * y se muestra `fallback` en lugar de la imagen rota.
 */

import React, { useCallback, useState } from "react";
import Image from "next/image";
import { Box, BoxProps } from "@chakra-ui/react";
import { getAssetUrl } from "@/shared/utils/assetUtils";
import { hasImageVariants } from "@/shared/utils/imageLoader";
import { blurFor } from "@/shared/utils/localImages";

interface ResponsiveImageProps extends Omit<BoxProps, 'onLoad' | 'onError'> {
  src?: string;
  alt?: string;
  isLCP?: boolean;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  onLoad?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  /** Se llama una sola vez, cuando la foto falló también en el reintento. */
  onError?: () => void;
  /** Contenido que sustituye a la foto cuando no pudo cargarse. */
  fallback?: React.ReactNode;
  sizes?: string;
  loading?: "eager" | "lazy";
  decoding?: "async" | "auto" | "sync";
  fetchPriority?: "auto" | "high" | "low";
  quality?: number;
}

/**
 * @component ResponsiveImage
 * @description Componente de imagen responsive optimizado con next/image
 */
const ResponsiveImage: React.FC<ResponsiveImageProps> = React.memo(
  ({
    src,
    alt = "",
    sizes = "(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw",
    isLCP = false,
    onLoad,
    onError,
    fallback,
    objectFit = "cover",
    loading,
    decoding,
    fetchPriority,
    quality = 75,
    ...restProps
  }) => {
    // `attempt` fuerza un <img> nuevo para el reintento; `failed` marca el fallo definitivo.
    const [state, setState] = useState<{ src?: string; attempt: number; failed: boolean }>({
      src,
      attempt: 0,
      failed: false,
    });
    // Una foto distinta reinicia el estado (patrón "ajustar estado durante el render").
    if (state.src !== src) {
      setState({ src, attempt: 0, failed: false });
    }

    const handleLoad = useCallback(
      (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        if (onLoad) onLoad(e);
      },
      [onLoad]
    );

    const handleError = useCallback(() => {
      if (state.attempt === 0) {
        setState((s) => ({ ...s, attempt: 1 }));
        return;
      }
      setState((s) => ({ ...s, failed: true }));
      if (onError) onError();
    }, [state.attempt, onError]);

    if (!src) return null;

    const resolvedSrc = getAssetUrl(src);
    const blur = blurFor(resolvedSrc);
    return (
      <Box position="relative" overflow="hidden" bg="bg.subtle" {...restProps}>
        {state.failed ? (
          fallback ?? null
        ) : (
          <Image
            key={state.attempt}
            src={resolvedSrc}
            alt={alt}
            fill
            placeholder={blur ? "blur" : "empty"}
            blurDataURL={blur}
            priority={isLCP}
            sizes={sizes}
            style={{ objectFit }}
            onLoad={handleLoad}
            onError={handleError}
            loading={isLCP ? undefined : (loading ?? "lazy")}
            decoding={decoding}
            fetchPriority={isLCP ? "high" : (fetchPriority ?? "auto")}
            quality={quality}
            // Sin variantes reales el loader devolvería el mismo archivo en todo el srcset.
            unoptimized={!hasImageVariants(resolvedSrc)}
          />
        )}
      </Box>
    );
  }
);

ResponsiveImage.displayName = "ResponsiveImage";

export default ResponsiveImage;
