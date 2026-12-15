"use client";

import React from "react";
import { TimelineItem, TimelineMeta, TimelineNote, TimelineRoot, TimelineTitle } from "@/shared/ui/timeline";
import { buildBudgetTimeline } from "../lib/budgetTimeline";
import type { Presupuesto } from "../model";

/** Historial de estados del presupuesto (receta `timeline`). */
export const BudgetTimeline: React.FC<{ budget: Presupuesto }> = ({ budget }) => (
  <TimelineRoot aria-label="Historial del presupuesto">
    {buildBudgetTimeline(budget).map((e) => (
      <TimelineItem key={e.id} tone={e.tone}>
        <TimelineTitle>{e.title}</TimelineTitle>
        <TimelineMeta>{e.date}</TimelineMeta>
        {e.note && <TimelineNote>{e.note}</TimelineNote>}
      </TimelineItem>
    ))}
  </TimelineRoot>
);
