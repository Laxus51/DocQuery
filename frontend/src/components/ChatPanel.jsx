import { useRef, useEffect } from "react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import LoadingDots from "./LoadingDots";

export default function ChatPanel({
  messages,
  onSend,
  loading,
  hasDocuments,
  chatError,
}) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const showEmptyState = messages.length === 0 && !loading;

  return (
    <main className="flex-1 flex flex-col h-full bg-surface min-w-0">
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {showEmptyState ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-base text-muted">
              {hasDocuments
                ? "Ask a question about your documents"
                : "Upload a document to get started"}
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {messages.map((msg, i) => (
              <MessageBubble
                key={i}
                role={msg.role}
                content={msg.content}
                sources={msg.sources}
              />
            ))}

            {loading && (
              <div className="flex justify-start mb-4">
                <div className="bg-white border border-border rounded-[12px_12px_12px_2px]">
                  <LoadingDots />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {chatError && (
        <div className="w-full flex-shrink-0">
          <div className="max-w-3xl mx-auto px-6">
            <p className="text-xs text-error mb-2">{chatError}</p>
          </div>
        </div>
      )}

      <ChatInput onSend={onSend} disabled={loading || !hasDocuments} />
    </main>
  );
}
