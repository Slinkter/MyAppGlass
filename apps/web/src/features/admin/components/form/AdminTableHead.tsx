"use client";

import React from "react";
import { Box } from "@chakra-ui/react";

export interface AdminTableColumn {
  label: string;
  align?: "left" | "right";
}

/** Cabecera de tabla del admin con el estilo compartido de columnas. */
export const AdminTableHead: React.FC<{ columns: AdminTableColumn[] }> = ({ columns }) => (
  <Box as="thead" bg="bg.subtle" borderBottom="1px solid" borderColor="border.default">
    <Box as="tr">
      {columns.map((column) => (
        <Box
          key={column.label}
          as="th"
          p="4"
          textAlign={column.align ?? "left"}
          fontSize="xs"
          fontWeight="bold"
          color="text.muted"
          textTransform="uppercase"
          letterSpacing="wider"
        >
          {column.label}
        </Box>
      ))}
    </Box>
  </Box>
);
