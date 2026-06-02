import SourcePill from "./SourcePill";

export default function MessageBubble({ role, content, sources }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[80%] md:max-w-[70%] min-w-0 overflow-hidden ${
          isUser
            ? "bg-accent text-white rounded-[16px_16px_4px_16px]"
            : "bg-white text-primary border border-border rounded-[16px_16px_16px_4px] shadow-card"
        }`}
      >
        <p className="text-base px-4 py-3 whitespace-pre-wrap break-words leading-relaxed">{content}</p>

        {!isUser && sources && sources.length > 0 && (
          <div className="px-4 pb-3 pt-2 border-t border-border bg-row-hover/50">
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              {sources.map((source, i) => (
                <SourcePill
                  key={i}
                  filename={source.filename}
                  pageNumber={source.page_number}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
