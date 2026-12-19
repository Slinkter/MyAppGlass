"use client";

/**
 * @file MediaCard.tsx
 * @description Tarjeta con fotografía protagonista: foto, degradado de lectura, badge de vidrio,
 * título, descripción y acción circular. Base compartida de ServiceCard y ProjectCardContent.
 * El elemento raíz lo decide el consumidor vía `rootProps` (enlace o botón).
 */

import React from "react";
import { Box, Heading, Text, VStack, HStack, type BoxProps } from "@chakra-ui/react";
import { ImageOff } from "lucide-react";
import ResponsiveImage from "@shared/components/Image/ResponsiveImage";
import { ImageRevealSkeleton } from "@shared/components/Image/ImageReveal";
import { useImageReveal } from "@shared/components/Image/useImageReveal";
import { glassLightOnPhoto } from "@/shared/constants/glass";

/** Curva de desaceleración suave del sistema de movimiento de las cards. */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export interface MediaCardProps {
  image: string;
  imageAlt: string;
  /** Contenido del badge superior (texto o texto con icono). */
  badge?: React.ReactNode;
  title: string;
  /** Línea secundaria bajo el título. */
  description?: React.ReactNode;
  /** Icono de la acción circular inferior (se omite si la tarjeta no tiene destino). */
  actionIcon?: React.ElementType;
  loading?: "lazy" | "eager";
  isLCP?: boolean;
  /** Props del elemento raíz (p. ej. `role`, `onClick`, `onKeyDown`, `tabIndex`). */
  rootProps?: BoxProps;
}

/**
 * @component MediaCard
 * @description Presentational card: la foto y los textos se revelan juntos al cargar la imagen.
 */
export const MediaCard: React.FC<MediaCardProps> = React.memo(
  ({ image, imageAlt, badge, title, description, actionIcon, loading = "lazy", isLCP = false, rootProps }) => {
    const { loaded, onLoad: handleLoad, onError: handleError, reveal } = useImageReveal();

    return (
      <Box
        className="group"
        w="full"
        h={{ base: "260px", sm: "280px", md: "310px" }}
        borderRadius="card"
        overflow="hidden"
        position="relative"
        isolation="isolate"
        transform="translateZ(0)"
        boxShadow="none"
        bg="brand.ink"
        css={{
          contentVisibility: "auto",
          // Misma altura que `h` y que los skeletons: evita el salto al recorrer la lista.
          containIntrinsicSize: "auto 260px",
          "@media (min-width: 30em)": { containIntrinsicSize: "auto 280px" },
          "@media (min-width: 48em)": { containIntrinsicSize: "auto 310px" },
          // Elevación, zoom de la foto y relleno de la acción solo con puntero real: en táctil el hover queda "pegado".
          "@media (hover: hover) and (pointer: fine)": {
            "&:hover": { transform: "translateY(-4px) translateZ(0)", boxShadow: "var(--chakra-shadows-cardLift)" },
            "&:hover [data-media-photo] img": { transform: "scale(1.04)" },
            "&:hover [data-media-action]": { backgroundColor: "var(--chakra-colors-black-alpha-800)" },
            // Con el puntero encima, pulsar debe ganar al hover (mayor especificidad que `&:hover`).
            "&:hover:active": { transform: "scale(0.98) translateZ(0)", transition: "transform 100ms ease-out" },
          },
          // Respuesta al pulsar: instantánea (100 ms) y sin esperar a soltar (táctil y teclado).
          "&:active": { transform: "scale(0.98) translateZ(0)", transition: "transform 100ms ease-out" },
          // Movimiento reducido: sin desplazamientos ni zoom; el feedback pasa a un fundido de borde y sombra.
          "@media (prefers-reduced-motion: reduce)": {
            transition: "box-shadow 200ms ease",
            "&:hover, &:active, &:hover:active": { transform: "translateZ(0)" },
            "&:hover [data-media-photo] img": { transform: "none" },
            "& [data-media-ring]": { transition: "border-color 200ms ease, opacity 200ms ease" },
            "&:hover [data-media-ring], &:active [data-media-ring]": {
              borderColor: "var(--chakra-colors-border-strong)",
              opacity: 1,
            },
          },
        }}
        // Las transiciones parten del valor actual, así que se pueden interrumpir a mitad (hover → pulsar).
        transition={`transform 0.35s ${EASE}, box-shadow 0.35s ${EASE}`}
        {...rootProps}
      >
        {/* Fotografía: recorte heredado del contenedor para que las esquinas nunca se vean */}
        <ImageRevealSkeleton loaded={loaded} />
        <Box data-media-photo="" position="absolute" inset={0} zIndex={0} borderRadius="inherit" overflow="hidden" {...reveal}>
          <ResponsiveImage
            src={image}
            alt={imageAlt}
            w="full"
            h="full"
            objectFit="cover"
            loading={loading}
            isLCP={isLCP}
            // Grilla: 1 columna en móvil (ancho menos paddings), 2 desde md, 3 desde lg.
            sizes="(min-width: 992px) 33vw, (min-width: 768px) 50vw, calc(100vw - 32px)"
            onLoad={handleLoad}
            onError={handleError}
            // Foto que no carga: superficie de marca con icono neutro; el título sigue en la leyenda.
            fallback={
              <Box
                position="absolute"
                inset={0}
                display="flex"
                alignItems="center"
                justifyContent="center"
                bg="brand.ink"
                color="whiteAlpha.500"
                role="img"
                aria-label={`Foto no disponible: ${imageAlt}`}
              >
                <ImageOff size={32} aria-hidden="true" />
              </Box>
            }
            transition={`transform 0.55s ${EASE}`}
          />
        </Box>

        {/* Anillo de borde: define el contorno y oculta cualquier fleco en las esquinas */}
        <Box
          data-media-ring=""
          position="absolute"
          inset={0}
          zIndex={3}
          pointerEvents="none"
          borderRadius="inherit"
          border="1px solid"
          borderColor="border.default"
          opacity={0.35}
        />

        {/* Badge de vidrio superior */}
        {badge && (
          <Box
            position="absolute"
            top={{ base: "3", md: "4" }}
            left={{ base: "3", md: "4" }}
            maxW="calc(100% - 24px)"
            zIndex={2}
            px="3"
            py="1"
            borderRadius="full"
            color="text.heading"
            {...glassLightOnPhoto}
          >
            {badge}
          </Box>
        )}

        {/* Leyenda de vidrio flotante: texto blanco ≥ 5,7:1 incluso sobre una foto blanca */}
        <HStack
          position="absolute"
          bottom={{ base: "2", md: "3" }}
          left={{ base: "2", md: "3" }}
          right={{ base: "2", md: "3" }}
          zIndex={2}
          borderRadius="card"
          color="text.heading"
          {...glassLightOnPhoto}
          p={{ base: "3", md: "4" }}
          justify="space-between"
          align={description ? "flex-end" : "center"}
          minW={0}
        >
          <VStack align="flex-start" gap="1" minW={0} maxW={actionIcon ? "calc(100% - 56px)" : "full"}>
            <Heading
              as="h3"
              fontFamily="heading"
              fontSize={{ base: "xl", md: "2xl" }}
              color="text.heading"
              fontWeight="700"
              letterSpacing="-0.02em"
              lineHeight="tight"
              lineClamp={2}
            >
              {title}
            </Heading>
            {description && (
              <Text fontSize="sm" color="text.body" lineClamp={2} fontWeight="normal">
                {description}
              </Text>
            )}
          </VStack>

          {/* Acción: solo cambia el relleno en hover, sin giros */}
          {actionIcon && (
          <Box
            data-media-action=""
            w="11"
            h="11"
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="full"
            color="white"
            bg="gray.900"
            flexShrink={0}
            transition={`background-color 0.4s ${EASE}`}
          >
            <Box as={actionIcon} boxSize={5} style={{ flexShrink: 0 }} />
          </Box>
          )}
        </HStack>
      </Box>
    );
  },
);

MediaCard.displayName = "MediaCard";
export default MediaCard;
