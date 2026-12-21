"use client";

import React from "react";
import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  VStack,
} from "@chakra-ui/react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import { prefetchImageUrl } from "@/shared/utils/localImages";
import type { ServicePageData } from "@/entities/service/model";
import ServiceHeader, { SystemSelector } from "./ServiceHeader";
import { ServiceHeroStage } from "./ServiceHeroStage";
import { ServiceSpecsSection } from "./ServiceSpecsSection";
import { ServiceFaqSection } from "./ServiceFaqSection";

export interface ServicePageLayoutProps {
  pageData: ServicePageData & { about?: { description: string; shortDescription?: string } };
  /** Slug del servicio; decide si el CTA va al cotizador o a WhatsApp. */
  serviceSlug?: string;
}

const ServicePageLayout: React.FC<ServicePageLayoutProps> = ({
  pageData,
  serviceSlug,
}) => {
  const {
    seo,
    about,
    systems,
    imageLists,
    faqs,
    specs,
    systemSheets,
    coverImage,
  } = pageData;

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [, startTransition] = React.useTransition();

  const activeImageList = React.useMemo(
    () => imageLists[activeIndex] || [],
    [imageLists, activeIndex],
  );
  const activeSystem = React.useMemo(
    () => systems[activeIndex],
    [systems, activeIndex],
  );
  const activeSystemSheet = React.useMemo(() => {
    if (!activeSystem?.label || !systemSheets?.length) return undefined;
    const target = activeSystem.label.trim().toLowerCase();
    return systemSheets.find(
      (sheet) => sheet.nombre.trim().toLowerCase() === target,
    );
  }, [activeSystem, systemSheets]);

  const handleSelect = React.useCallback((index: number) => {
    startTransition(() => {
      setActiveIndex(index);
    });
  }, []);

  // Deja en caché la primera foto de los sistemas vecinos para que el cambio no muestre un hueco.
  React.useEffect(() => {
    const total = imageLists.length;
    if (total < 2) return;
    [1, total - 1].forEach((step) => {
      const src = imageLists[(activeIndex + step) % total]?.[0]?.src;
      if (src) new window.Image().src = prefetchImageUrl(src);
    });
  }, [activeIndex, imageLists]);

  const hasAnyThumbnails = React.useMemo(
    () => imageLists.some((list) => list.length > 1),
    [imageLists],
  );

  const pageTitle = about.title || seo.title;
  const activeSystemLabel = activeSystem?.label || pageTitle;
  // "Ventana Nova"; si el sistema ya nombra el servicio, no se repite.
  const headingTitle = activeSystemLabel.toLowerCase().includes(pageTitle.toLowerCase())
    ? activeSystemLabel
    : `${pageTitle} ${activeSystemLabel}`;
  const ctaWhatsappUrl = `https://wa.me/${companyData.whatsappNumber}?text=${encodeURIComponent(
    `Hola, quisiera asesoría y presupuesto para ${pageTitle} (${activeSystemLabel}).`,
  )}`;

  return (
    <Box bg="bg.page">
      <Container
        maxW="pageWide"
        px="0"
        pt={{ base: "6", md: "3" }}
        pb={{ base: "16", lg: "24" }}
      >
        <VStack gap={{ base: "12", md: "16" }} align="stretch">
          <VStack gap={{ base: "4", md: "5" }} align="stretch">
          <ServiceHeader title={headingTitle} />

          <SystemSelector
            systems={systems}
            activeIndex={activeIndex}
            onSelect={handleSelect}
          />

          {/* La foto va a todo el ancho en móvil: anula el margen lateral de RootShell. */}
          <Box mx={{ base: "-6", md: "0" }}>
          <ServiceHeroStage
            key={activeSystemLabel}
            serviceSlug={serviceSlug}
            serviceTitle={pageTitle}
            systemLabel={activeSystemLabel}
            systemDescription={activeSystem?.description}
            shortDescription={about.shortDescription}
            fullDescription={about.description}
            images={activeImageList}
            coverImage={coverImage}
            activeSystemSheet={activeSystemSheet}
            quoteHref={null}
            ctaHref={ctaWhatsappUrl}
            totalSystems={systems.length}
            reserveThumbColumn={hasAnyThumbnails}
            onPrevSystem={() =>
              handleSelect((activeIndex - 1 + systems.length) % systems.length)
            }
            onNextSystem={() => handleSelect((activeIndex + 1) % systems.length)}
          />
          </Box>


          </VStack>

          <Box key={activeSystemLabel} className="service-swap">
            <ServiceSpecsSection
              specs={specs}
              serviceTitle={pageTitle}
              serviceSlug={serviceSlug}
              activeSystemName={activeSystemLabel}
              systemSheet={activeSystemSheet}
            />
          </Box>

          <ServiceFaqSection faqs={faqs} serviceTitle={pageTitle} />

          {/* Banda de cierre directo por WhatsApp */}
          <Flex
            direction={{ base: "column", md: "row" }}
            justify="space-between"
            align={{ base: "flex-start", md: "center" }}
            gap="4"
            p={{ base: "4", md: "6" }}
            borderRadius="card"
            bg="brand.ink"
            color="white"
            _dark={{ bg: "titanio.800", borderWidth: "1px", borderColor: "titanio.borderStrong" }}
          >
            <VStack align="flex-start" gap="1">
              <Heading
                as="h2"
                fontFamily="heading"
                fontWeight="700"
                fontSize={{ base: "2xl", md: "3xl" }}
                lineHeight="headline"
                letterSpacing="headline"
                color="white"
              >
                ¿Necesita asesoría técnica para su proyecto?
              </Heading>
              <Text fontSize="sm" color="whiteAlpha.900" _dark={{ color: "titanio.textMuted" }}>
                Solo La Molina
              </Text>
            </VStack>
            <Button
              asChild
              variant="whatsapp"
              size="md"
              minH="11"
              px="6"
              borderRadius="full"
              flexShrink={0}
            >
              <a href={ctaWhatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} aria-hidden="true" />
                Consultar por WhatsApp
              </a>
            </Button>
          </Flex>
        </VStack>
      </Container>
    </Box>
  );
};

export default ServicePageLayout;
