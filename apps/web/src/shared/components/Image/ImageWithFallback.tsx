/**
 * @file ImageWithFallback.tsx
 * @description Enhanced image component with next/image, skeleton loaders, and fallback handling.
 * @module shared/components
 * @remarks
 * Uses next/image for better performance even in static export mode.
 * Supports opacity skeleton while loading and an opacity + scale entrance.
 */

import React, { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import { Box, BoxProps } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { getAssetUrl } from "@/shared/utils/asset-utils";
import { DUR_CSS, EASE_SOFT } from "@/shared/constants/motion";

/** Única animación de carga: solo opacity, respeta prefers-reduced-motion. */
const pulse = keyframes`
  0% { opacity: 0.6; }
  50% { opacity: 0.8; }
  100% { opacity: 0.6; }
`;

/** Reserva neutra y local (SVG transparente): deja ver el fondo del contenedor, sin servicios externos. */
const imgF =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E";

interface ImageWithFallbackProps extends BoxProps {
  src?: string;
  alt?: string;
  fallbackSrc?: string;
  onLoad?: (event: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  onError?: () => void;
  srcSet?: string;
  forceShow?: boolean;
  showOverlay?: boolean;
  priority?: boolean;
  sizes?: string;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
}

/**
 * @component ImageWithFallback
 * @description Componente base para imagen con manejo de fallback y carga optimizada
 */
const ImageWithFallback: React.FC<ImageWithFallbackProps> = React.memo(
  ({
    src,
    alt = "",
    fallbackSrc,
    onLoad,
    onError,
    w,
    h,
    sizes = "100vw",
    forceShow,
    showOverlay: _showOverlay,
    priority = false,
    objectFit = "cover",
    srcSet,
    ...restProps
  }) => {
    const [isLoaded, setIsLoaded] = useState(forceShow || false);
    const [hasError, setHasError] = useState(false);
    const [prevSrc, setPrevSrc] = useState(src);
    const [prevForceShow, setPrevForceShow] = useState(forceShow);
    const imgRef = React.useRef<HTMLImageElement | null>(null);

    const isLoading = !isLoaded;

    if (src !== prevSrc || forceShow !== prevForceShow) {
      setPrevSrc(src);
      setPrevForceShow(forceShow);
      setIsLoaded(forceShow || false);
      setHasError(false);
    }

    const imageSrc = useMemo(() => {
      if (hasError) return fallbackSrc || imgF;
      return getAssetUrl(src || fallbackSrc || imgF);
    }, [src, fallbackSrc, hasError]);

    const placeholderBg = { base: "gray.100", _dark: "gray.800" };

    const handleImageError = useCallback(() => {
      setHasError(true);
      setIsLoaded(true);
      if (onError) onError();
    }, [onError]);

    const handleLoad = useCallback(
      (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        setIsLoaded(true);
        if (onLoad) onLoad(e);
      },
      [onLoad]
    );

    return (
      <Box
        w={w}
        h={h}
        position="relative"
        overflow="hidden"
        bg={isLoading ? placeholderBg : "transparent"}
        aria-busy={isLoading}
        {...restProps}
        css={{
          "& img": {
            opacity: 0,
            transform: "scale(1.02)",
            transition: `opacity ${DUR_CSS.toggle} ${EASE_SOFT}, transform ${DUR_CSS.toggle} ${EASE_SOFT}`,
          },
          '&[aria-busy="false"] img': {
            opacity: 1,
            transform: "scale(1)",
          },
          "@media (prefers-reduced-motion: reduce)": {
            "& img": {
              transition: "none",
              transform: "none",
            },
            '&[aria-busy="false"] img': {
              transform: "none",
            },
          },
        }}
      >
        {/* Skeleton de carga: una sola animación de opacidad */}
        {isLoading && (
          <Box
            position="absolute"
            top={0}
            left={0}
            right={0}
            bottom={0}
            bg={placeholderBg}
            animation={`${pulse} 1.5s ease-in-out infinite`}
            _motionReduce={{ animation: "none" }}
            zIndex={1}
          />
        )}

        {/* Optimized Image using next/image */}
        <Image
          src={imageSrc}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          {...(srcSet ? { srcSet } : {})}
          onLoad={handleLoad}
          onError={handleImageError}
          ref={(node) => {
            imgRef.current = node;
            if (node && node.complete && !isLoaded) {
              setIsLoaded(true);
            }
          }}
          style={{
            objectFit,
          }}
        />
      </Box>
    );
  },
);

ImageWithFallback.displayName = "ImageWithFallback";

export default ImageWithFallback;
