/* eslint-disable react-refresh/only-export-components -- partes de un slot recipe, como los snippets de Chakra */
"use client";

import * as React from "react";
import { createSlotRecipeContext } from "@chakra-ui/react";

type Part = React.ComponentType<React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<never>; emphasis?: "plain" | "hielo"; tone?: "neutral" | "active" | "success" | "warning" | "danger" }>;
const { withProvider, withContext } = createSlotRecipeContext({ key: "timeline" });

/** Línea de tiempo: <TimelineRoot><TimelineItem tone="success">…</TimelineItem></TimelineRoot>. */
export const TimelineRoot = withProvider("ol", "root") as Part;
const ItemBase = withContext("li", "item") as React.ElementType;
export const TimelineDot = withContext("span", "dot") as Part;
export const TimelineConnector = withContext("span", "connector") as Part;
export const TimelineContent = withContext("div", "content") as Part;
export const TimelineTitle = withContext("span", "title") as Part;
export const TimelineMeta = withContext("span", "meta") as Part;
export const TimelineNote = withContext("span", "note") as Part;

export interface TimelineItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  tone?: "neutral" | "active" | "success" | "warning" | "danger";
}

/** Un paso de la línea de tiempo: punto, conector y contenido. */
export const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(function TimelineItem(
  { children, tone = "neutral", ...rest },
  ref,
) {
  return (
    <ItemBase ref={ref} {...rest}>
      <TimelineConnector aria-hidden />
      <TimelineDot aria-hidden data-tone={tone} />
      <TimelineContent>{children}</TimelineContent>
    </ItemBase>
  );
});
