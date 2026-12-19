"use client";
import React from "react";
import ProjectCardContent from "./ProjectCardContent";
import logger from "@shared/utils/logger";
import { getProjectHref } from "@/entities/project/api/projectMappers";

export interface ProjectCardProps {
  id: string | number;
  residencial: string;
  address: string;
  year: string | number;
  image: string;
  /** Nombre del cliente (campo `name` del proyecto); se muestra bajo el título si es distinto. */
  name?: string;
  /** Enlace al detalle (prerenderizado o `/proyectos/ver?id=`); si falta se calcula del id. */
  href?: string;
  isLCP?: boolean;
  loading?: "lazy" | "eager";
  fetchPriority?: "auto" | "high" | "low";
}

/** Destino de respaldo cuando el proyecto llega sin id válido. */
const FALLBACK_HREF = "/#proyectos";

/**
 * @component ProjectCard
 * @description Contenedor de la tarjeta de proyecto: resuelve el enlace al detalle.
 */
const ProjectCard: React.FC<ProjectCardProps> = React.memo((props) => {
  const {
    id, residencial, address, year, image, name, href, isLCP, loading, fetchPriority,
  } = props;

  const destination = React.useMemo(() => {
    if (!id || id === "undefined") {
      logger.warn({ id, residencial }, "ProjectCard: proyecto sin ID válido; se enlaza a la lista");
      return FALLBACK_HREF;
    }
    return href ?? getProjectHref(id);
  }, [id, href, residencial]);

  return (
    <ProjectCardContent
      image={image}
      residencial={residencial}
      address={address}
      year={year}
      client={name}
      href={destination}
      isLCP={isLCP}
      loading={loading}
      fetchPriority={fetchPriority}
    />
  );
});

ProjectCard.displayName = "ProjectCard";
export default ProjectCard;
