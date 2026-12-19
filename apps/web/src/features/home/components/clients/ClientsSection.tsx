"use client";

/**
 * @file ClientsSection.tsx
 * @description Orchestrator component for the "Our Clients" section.
 * @module home/components
 */

import { SITE_URL } from "@/shared/config/companyData";
import React from "react";
import ItemGridLayout from "@/shared/components/Layout/ItemGridLayout";
import { getClients } from "@features/home/services/clientService";
import { ClientTestimonialCard } from "./ClientTestimonialCard";

/**
 * @component ClientsSection
 * @description Sección de "Clientes" en la página principal.
 *
 * @returns {JSX.Element} Sección completa de clientes.
 */
const ClientsSection: React.FC = React.memo(() => {
    const clients = getClients();

    return (
        <ItemGridLayout
            motion="cine"
            title="NUESTROS CLIENTES"
            subtitle="Confianza sólida en cada estructura"
            seoTitle="Nuestros Clientes - Glass & Aluminum Company S.A.C."
            seoDescription="Conozca por qué somos los líderes en vidriería y aluminio."
            seoCanonicalUrl={`${SITE_URL}/clientes`}
            containerProps={{ mt: 0, pt: 0 }}
        >
            {clients.map((client) => (
                // Sin `delay` escalonado: cada ClientTestimonialCard se revela sola al cargar su
                // imagen (ver ClientTestimonialCard); un retardo fijo la mostraría vacía.
                <ItemGridLayout.Item key={client.id}>
                    <ClientTestimonialCard
                        image={client.imgClient}
                        nameClient={client.nameClient}
                        descClient={client.descClient}
                    />
                </ItemGridLayout.Item>
            ))}
        </ItemGridLayout>
    );
});

ClientsSection.displayName = "ClientsSection";

export default ClientsSection;
