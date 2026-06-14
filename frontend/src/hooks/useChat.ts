import { useState, useCallback, useRef } from "react";
import type { ChatMessage, ChatResponse } from "../types";
import { sendChatQuery } from "../services/api";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const sessionIdRef = useRef(
    `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  const sendMessage = useCallback(async (content: string) => {
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    const placeholderId = `ai_${Date.now()}`;
    setMessages((prev) => [...prev, {
      id: placeholderId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isStreaming: true,
    }]);

    try {
      const response: ChatResponse = await sendChatQuery(
        content,
        sessionIdRef.current
      );
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === placeholderId
            ? {
                ...msg,
                content: response.answer,
                sources: response.sources,
                crossReferences: response.cross_references,
                contextCount: response.context_count,
                queryType: response.query_type,
                isStreaming: false,
              }
            : msg
        )
      );
    } catch (error) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === placeholderId
            ? {
                ...msg,
                content: `**Connection Error:** ${error instanceof Error ? error.message : "Unknown error"}. Please check that the backend is running and try again.`,
                isStreaming: false,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    sessionIdRef.current = `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }, []);

  return { messages, isLoading, sendMessage, clearMessages };
}
