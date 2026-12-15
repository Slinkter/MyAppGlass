"use client";

import React, { useState } from "react";
import { Box, HStack, Heading, Text, Textarea, VStack } from "@chakra-ui/react";
import { MessageSquareText } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { parseOrder, type ParsedOrder } from "./parseOrder";

interface OrderTextCardProps {
  /** Aplica lo leído al formulario; devuelve avisos propios del formulario (p. ej. cliente no encontrado). */
  onApply: (order: ParsedOrder) => string[];
}

/** Pedido en texto libre: el vendedor lo escribe como lo diría y el lector local llena el formulario. */
export const OrderTextCard: React.FC<OrderTextCardProps> = ({ onApply }) => {
  const [text, setText] = useState("");
  const [avisos, setAvisos] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const handleRead = () => {
    const parsed = parseOrder(text);
    const extra = onApply(parsed);
    setAvisos([...extra, ...parsed.avisos]);
    setDone(true);
  };

  return (
    <Box p={{ base: "4", md: "6" }} borderRadius="2xl" bg="surface.card" border="1px solid" borderColor="border.default">
      <HStack gap="2.5" mb="3">
        <Box p="2" borderRadius="lg" bg="bg.subtle" color="text.heading">
          <MessageSquareText size={18} style={{ flexShrink: 0 }} />
        </Box>
        <Heading as="h2" size="md" color="text.heading">
          Escriba el pedido como lo diría
        </Heading>
      </HStack>
      <Textarea
        aria-label="Pedido del cliente en texto libre"
        value={text}
        rows={4}
        placeholder="ej. Cliente Ana Ruiz, Av. Ejemplo 123, La Molina. Ventana Nova corrediza de 1.20 x 1.45 para la cocina, aluminio negro, vidrio incoloro 6 mm, 180 soles. Instalación en 5 días."
        onChange={(e) => setText(e.target.value)}
        borderRadius="xl"
      />
      <HStack mt="3" gap="3" wrap="wrap">
        <Button variant="primary" minH="11" disabled={text.trim() === ""} onClick={handleRead}>
          Interpretar pedido
        </Button>
        <Text fontSize="sm" color="text.muted">
          Lee el texto en su equipo, sin enviarlo a ningún servicio. Los precios y las medidas los revisa usted.
        </Text>
      </HStack>
      {done && (
        <VStack align="stretch" gap="1" mt="3" role="status">
          <Text fontSize="sm" color="text.heading" fontWeight="600">
            Listo. Revise las líneas de abajo.
          </Text>
          {avisos.map((a, i) => (
            <Text key={i} fontSize="sm" color="status.warningText">
              · {a}
            </Text>
          ))}
        </VStack>
      )}
    </Box>
  );
};
