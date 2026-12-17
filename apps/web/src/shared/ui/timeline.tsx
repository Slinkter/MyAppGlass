/* eslint-disable react-refresh/only-export-components -- partes de un slot recipe, como los snippets de Chakra */
"use client";

import * as React from "react";
import { createSlotRecipeContext } from "@chakra-ui/react";

type Tone = "neutral" | "active" | "success" | "warning" | "danger";
type BaseProps = React.HTMLAttributes<HTMLElement> & {
  ref?: React.Ref<HTMLElement>;
  emphasis?: "plain" | "hielo";
  tone?: Tone;
};
type PartProps = React.HTMLAttributes<HTMLElement> & {
  emphasis?: "plain" | "hielo";
  tone?: Tone;
};
type PartBase = React.ComponentType<BaseProps>;

const { withProvider, withContext } = createSlotRecipeContext({ key: "timeline" });

const RootBase = withProvider("ol", "root") as PartBase;
const ItemBase = withContext("li", "item") as React.ElementType;
const DotBase = withContext("span", "dot") as React.ElementType;
const ConnectorBase = withContext("span", "connector") as React.ElementType;
const ContentBase = withContext("div", "content") as React.ElementType;
const TitleBase = withContext("span", "title") as PartBase;
const MetaBase = withContext("span", "meta") as PartBase;
const NoteBase = withContext("span", "note") as PartBase;

/** Línea de tiempo: <TimelineRoot><TimelineItem tone="success">…</TimelineItem></TimelineRoot>. */
export const TimelineRoot = React.forwardRef<HTMLElement, PartProps>(function TimelineRoot(props, ref) {
  return <RootBase ref={ref} {...props} />;
});

const TimelineDot = (props: React.HTMLAttributes<HTMLElement>) => <DotBase {...props} />;
const TimelineConnector = (props: React.HTMLAttributes<HTMLElement>) => <ConnectorBase {...props} />;
const TimelineContent = ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <ContentBase {...props}>{children}</ContentBase>
);

export const TimelineTitle = React.forwardRef<HTMLElement, PartProps>(function TimelineTitle(props, ref) {
  return <TitleBase ref={ref} {...props} />;
});

export const TimelineMeta = React.forwardRef<HTMLElement, PartProps>(function TimelineMeta(props, ref) {
  return <MetaBase ref={ref} {...props} />;
});

export const TimelineNote = React.forwardRef<HTMLElement, PartProps>(function TimelineNote(props, ref) {
  return <NoteBase ref={ref} {...props} />;
});

export interface TimelineItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  tone?: Tone;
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
