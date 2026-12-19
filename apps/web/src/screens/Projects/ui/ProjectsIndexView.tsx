import React from "react";
import { Box } from "@chakra-ui/react";
import type { Project } from "@/shared/api/firebase/types";
import ProjectsList from "@/entities/project/ui/ProjectsList";

export const ProjectsIndexView: React.FC<{ initialProjects?: Project[] }> = ({ initialProjects }) => (
  <Box as="section" py={{ base: "14", md: "24", lg: "36" }}>
    <ProjectsList initialData={initialProjects} headingAs="h1" motion="cine" />
  </Box>
);
