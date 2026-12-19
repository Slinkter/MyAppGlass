import React from "react";
import { Box } from "@chakra-ui/react";
import type { Service } from "@/shared/api/firebase/types";
import ServiceList from "@/entities/service/ui/ServiceList";

export const ServicesIndexView: React.FC<{ initialServices?: Service[] }> = ({ initialServices }) => (
  <Box as="section" py={{ base: "14", md: "24", lg: "36" }}>
    <ServiceList initialData={initialServices} headingAs="h1" motion="default" pageSize={13} />
  </Box>
);
