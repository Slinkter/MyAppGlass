/**
 * @file Gallery.tsx
 * @description Advanced image gallery with compound component pattern for flexible UI composition.
 * @module shared/components/common
 */

"use client";

import { prefetchImageUrl } from "@/shared/utils/localImages";
import { Box, Dialog as ChakraDialog } from "@chakra-ui/react";
import {
    DialogBody,
    DialogContent,
    DialogRoot,
    DialogTitle,
} from "@/shared/ui/dialog";
import { CloseButton } from "@/shared/ui/closeButton";
import React, { createContext, useContext, useEffect, useMemo } from "react";

import { useGallery, UseGalleryReturn } from "@shared/hooks/ui/useGallery";
import dynamic from "next/dynamic";
import { Skeleton } from "@/shared/ui/skeleton";

const InternalViewer = dynamic(() => import("./gallery/GalleryViewer"), {
    ssr: false, // Opcional, pero recomendado para galerías pesadas
    loading: () => <Skeleton flex="1" w="full" h="full" minH="0" borderRadius="modal" />,
});

const InternalThumbnails = dynamic(
    () => import("./gallery/GalleryThumbnails"),
    {
        ssr: false,
        loading: () => <Skeleton h={{ base: "96px", md: "full" }} w={{ base: "full", md: "120px" }} borderRadius="card" />,
    },
);
import { X } from "lucide-react";
import FadingImage from "@shared/components/common/FadingImage";
import { GalleryItem } from "@/shared/types/gallery";

/**
 * Shared state for the Gallery compound components.
 * @description Extends UseGalleryReturn with the provided image set.
 */
interface GalleryContextValue extends UseGalleryReturn {
    /** The full array of gallery items being displayed */
    images: GalleryItem[];
}

const GalleryContext = createContext<GalleryContextValue | null>(null);

/**
 * Internal hook to consume the gallery context.
 * @throws Error if used outside of Gallery.Root
 * @returns The shared gallery state and handlers
 */
const useGalleryContext = () => {
    const context = useContext(GalleryContext);
    if (!context) {
        throw new Error(
            "Gallery compound components must be used within Gallery.Root",
        );
    }
    return context;
};

// 2. Compound Components

/**
 * Root component of the Gallery that provides state and context.
 * @description Initializes the gallery logic and sets up background pre-loading.
 * @param props.images - Array of items to be displayed in the gallery
 * @param props.children - Child components (usually Gallery.Viewer and Gallery.Thumbnails)
 * @remarks
 * - Implements background pre-loading of the current and adjacent images for zero-latency transitions.
 * - Keyboard navigation (ArrowLeft/ArrowRight) lives in the viewer and in the zoom modal (no global listener).
 * - Uses `GalleryContext.Provider` to share state with sub-components without prop drilling.
 */
const GalleryRoot: React.FC<{
    images: GalleryItem[];
    children: React.ReactNode;
    onActiveImageChange?: (image: GalleryItem, index: number) => void;
}> = ({ images, children, onActiveImageChange }) => {
    const gallery = useGallery(images);

    const notifyActiveImageChange = (index: number) => {
        const safeIndex = images?.length ? (index >= images.length ? 0 : index) : 0;
        const image = images?.[safeIndex];
        if (image) onActiveImageChange?.(image, safeIndex);
    };

    const value = useMemo(
        () => ({
            ...gallery,
            images,
            setSelectedIndex: (index: number) => {
                gallery.setSelectedIndex(index);
                notifyActiveImageChange(index);
            },
            handlePrevious: (e?: React.MouseEvent | React.KeyboardEvent | React.TouchEvent) => {
                gallery.handlePrevious(e);
                const count = images?.length ?? 0;
                if (count > 0) {
                    notifyActiveImageChange(gallery.selectedIndex === 0 ? count - 1 : gallery.selectedIndex - 1);
                }
            },
            handleNext: (e?: React.MouseEvent | React.KeyboardEvent | React.TouchEvent) => {
                gallery.handleNext(e);
                const count = images?.length ?? 0;
                if (count > 0) {
                    notifyActiveImageChange(gallery.selectedIndex === count - 1 ? 0 : gallery.selectedIndex + 1);
                }
            },
        }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [gallery, images, onActiveImageChange],
    );

    // Preload adjacent images when the active slide changes
    useEffect(() => {
        if (!images || gallery.imageCount === 0) return;

        const preloadImage = (src: string) => {
            if (!src) return;
            const img = new window.Image();
            img.src = prefetchImageUrl(src);
        };

        const indicesToPreload = [
            gallery.selectedIndex,
            (gallery.selectedIndex - 1 + gallery.imageCount) %
                gallery.imageCount,
            (gallery.selectedIndex + 1) % gallery.imageCount,
        ];

        indicesToPreload.forEach((idx) => {
            if (images[idx]?.src) {
                preloadImage(images[idx].src);
            }
        });
    }, [gallery.selectedIndex, gallery.currentImage, gallery.imageCount, images]);

    if (!images || gallery.imageCount === 0 || !gallery.currentImage)
        return null;

    return (
        <GalleryContext.Provider value={value}>
            <Box h="100%" w="100%" minW={0} overflow="hidden">
                {children}
            </Box>
        </GalleryContext.Provider>
    );
};

/**
 * Main viewer component that displays the currently selected image.
 * @description Automatically connects to the shared Gallery state via context.
 */
const GalleryViewer: React.FC = () => {
    const {
        currentImage,
        imageCount,
        selectedIndex,
        setSelectedIndex,
        handlePrevious,
        handleNext,
        isModalOpen,
        onOpenModal,
        onCloseModal,
    } = useGalleryContext();

    return (
        <Box
            flex="1"
            minH="0"
            w="100%"
            position="relative"
            borderRadius="modal"
            overflow="hidden"
        >
            <InternalViewer
                currentImage={currentImage!}
                imageCount={imageCount}
                selectedIndex={selectedIndex}
                setSelectedIndex={setSelectedIndex}
                handlePrevious={handlePrevious}
                handleNext={handleNext}
                isPriority={selectedIndex === 0}
                onOpenModal={onOpenModal}
            />

            {/* Modal de Imagen Completa (Desktop & Mobile): Dialog accesible de Chakra v3
                (role=dialog, focus trap, Escape, bloqueo de scroll y Portal). */}
            {currentImage && (
                <DialogRoot
                    open={isModalOpen}
                    onOpenChange={(e) => {
                        if (!e.open) onCloseModal();
                    }}
                    size="full"
                    motionPreset="scale"
                    lazyMount
                    unmountOnExit
                >
                    <DialogContent
                        backdrop={false}
                        bg="blackAlpha.900"
                        color="white"
                        backdropFilter="blur(16px)"
                        borderRadius="0"
                        boxShadow="none"
                        minH="100dvh"
                        onClick={onCloseModal}
                        onKeyDown={(e) => {
                            // Navegación con flechas mientras el modal está abierto
                            // (el foco queda atrapado dentro del Dialog).
                            if (e.key === "ArrowLeft") handlePrevious();
                            else if (e.key === "ArrowRight") handleNext();
                        }}
                    >
                        <DialogTitle srOnly>
                            {currentImage.title || "Vista ampliada"}
                        </DialogTitle>

                        {/* Botón Cerrar (44px) */}
                        <ChakraDialog.CloseTrigger asChild>
                            <CloseButton
                                aria-label="Cerrar modal"
                                position="absolute"
                                top={{ base: "4", md: "6" }}
                                right={{ base: "4", md: "6" }}
                                zIndex={1}
                                color="white"
                                bg="whiteAlpha.200"
                                w="44px"
                                h="44px"
                                minW="44px"
                                borderRadius="full"
                                border="1px solid"
                                borderColor="whiteAlpha.300"
                                _hover={{
                                    bg: "whiteAlpha.400",
                                    transform: "scale(1.08)",
                                }}
                                transition="background-color 0.2s ease, transform 0.2s ease"
                            >
                                <X size={22} style={{ flexShrink: 0 }} />
                            </CloseButton>
                        </ChakraDialog.CloseTrigger>

                        <DialogBody
                            p="0"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            {/* Contenedor de Imagen de Alta Calidad */}
                            <Box
                                w={{ base: "94vw", md: "80vw" }}
                                h={{ base: "75dvh", md: "80dvh" }}
                                position="relative"
                                borderRadius="card"
                                overflow="hidden"
                                boxShadow="0 25px 60px var(--chakra-colors-overlay-scrim)"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <FadingImage
                                    src={currentImage.src}
                                    alt={currentImage.title || "Vista ampliada"}
                                    w="100%"
                                    h="100%"
                                    objectFit="contain"
                                    loading="eager"
                                    fetchPriority="high"
                                    borderRadius="card"
                                />
                            </Box>
                        </DialogBody>
                    </DialogContent>
                </DialogRoot>
            )}
        </Box>
    );
};

/**
 * Thumbnail list component for selecting images within the gallery.
 * @description Automatically connects to the shared Gallery state via context.
 */
const GalleryThumbnails: React.FC = () => {
    const { images, selectedIndex, setSelectedIndex } = useGalleryContext();

    return (
        <Box
            w={{ base: "100%", md: "120px", lg: "135px" }}
            h={{ base: "74px", sm: "80px", md: "100%" }}
            order={{ base: 2, md: 1 }}
            flexShrink={0}
            minW={0}
            minH="0"
            overflow="hidden"
        >
            <InternalThumbnails
                images={images}
                selectedIndex={selectedIndex}
                setSelectedIndex={setSelectedIndex}
            />
        </Box>
    );
};

/**
 * Gallery Component using the Compound Component pattern.
 * @description Provides a modular way to compose galleries with synchronized state.
 * @remarks
 * Use `Gallery.Root` to initialize the context, and `Gallery.Viewer`/`Gallery.Thumbnails` to build the UI.
 * This pattern avoids prop drilling and allows for flexible reordering of UI elements.
 * @example
 * ```tsx
 * <Gallery.Root images={myImages}>
 *   <Gallery.Thumbnails />
 *   <Gallery.Viewer />
 * </Gallery.Root>
 * ```
 */
export function Gallery(props: React.ComponentProps<typeof GalleryRoot>) {
    return <GalleryRoot {...props} />;
}
Gallery.Root = GalleryRoot;
Gallery.Viewer = GalleryViewer;
Gallery.Thumbnails = GalleryThumbnails;

export default Gallery;
