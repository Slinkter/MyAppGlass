"use client";

import React from "react";
import { Box, Heading, Text, VStack, HStack } from "@chakra-ui/react";
import { Button } from "@/shared/ui/button";
import { Bot, Send } from "lucide-react";

export interface ChatMessage {
  id?: string;
  sender: "ai" | "user";
  text: string;
}

const messageKeyMap = new WeakMap<ChatMessage, string>();
let keyCounter = 0;
function getMessageKey(msg: ChatMessage): string {
  if (msg.id) return msg.id;
  let key = messageKeyMap.get(msg);
  if (!key) {
    keyCounter += 1;
    key = `${msg.sender}_${keyCounter}`;
    messageKeyMap.set(msg, key);
  }
  return key;
}

interface ChatAssistantProps {
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (value: string) => void;
  handleSendChat: (e: React.FormEvent) => void;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ chatMessages, chatInput, setChatInput, handleSendChat }) => {
  return (
    <Box
      bg="surface.card"
      p={{ base: "4", md: "6" }}
      borderRadius="card"
      border="1px solid"
      borderColor="border.default"
      backdropFilter="blur(16px)"
      h="full"
      display="flex"
      flexDirection="column"
    >
      <HStack gap="3" mb="4" pb="4" borderBottom="1px solid" borderColor="whiteAlpha.100">
        <Box p="2.5" bg="surface.icon" color="text.accent" borderRadius="card">
          <Bot size={24} style={{ flexShrink: 0 }} />
        </Box>
        <Box>
          <Heading size="sm">Asistente de Diseño & Vidriería IA</Heading>
          <Text fontSize="xs" color="green.400">● En línea para responder dudas técnicas</Text>
        </Box>
      </HStack>

      {/* MENSAJES */}
      <VStack flex="1" gap="3" align="stretch" overflowY="auto" maxH="27.5rem" pr="1" mb="4">
        {chatMessages.map((msg) => (
          <Box
            key={getMessageKey(msg)}
            alignSelf={msg.sender === "user" ? "flex-end" : "flex-start"}
            bg={msg.sender === "user" ? "brand.marino" : "whiteAlpha.100"}
            color="white"
            p="3.5"
            borderRadius="card"
            borderTopRightRadius={msg.sender === "user" ? "none" : "card"}
            borderTopLeftRadius={msg.sender === "ai" ? "none" : "card"}
            maxW="85%"
            fontSize="sm"
            lineHeight="relaxed"
          >
            {msg.text}
          </Box>
        ))}
      </VStack>

      {/* INPUT DE CHAT */}
      <form onSubmit={handleSendChat}>
        <HStack gap="2">
          <input
            type="text"
            aria-label="Escribe tu mensaje"
            placeholder="Pregúntale a la IA sobre cristales, colores o precios..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            style={{
              flex: 1,
              background: "var(--chakra-colors-overlay-faint)",
              border: "1px solid var(--chakra-colors-border-strong)",
              borderRadius: "12px",
              padding: "10px 14px",
              color: "white",
              fontSize: "0.8125rem",
              outline: "none",
              minHeight: 44,
            }}
          />
          <Button type="submit" variant="primary" size="md" minW="11" minH="11" aria-label="Enviar mensaje">
            <Send size={16} style={{ flexShrink: 0 }} />
          </Button>
        </HStack>
      </form>
    </Box>
  );
};
