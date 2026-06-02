import SourcePill from "./SourcePill";

function formatContent(text) {
  if (!text) return null;
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, index) => {
    const match = part.match(/^\[(\d+)\]$/);
    if (match) {
      const num = match[1];
      return (
        <span
          key={`cite-${index}`}
          className="inline-flex items-center justify-center text-[9px] font-bold text-accent bg-accent/10 border border-accent/20 rounded-full w-3.5 h-3.5 mx-0.5 align-super select-none cursor-default"
          title={`Source ${num}`}
        >
          {num}
        </span>
      );
    }
    
    const boldParts = part.split(/(\*\*.*?\*\*)/g);
    return boldParts.map((bp, bIndex) => {
      if (bp.startsWith("**") && bp.endsWith("**")) {
        return <strong key={`bold-${index}-${bIndex}`} className="font-semibold">{bp.slice(2, -2)}</strong>;
      }
      return bp;
    });
  });
}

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
        <p className="text-base px-4 py-3 whitespace-pre-wrap break-words leading-relaxed">
          {isUser ? content : formatContent(content)}
        </p>

        {!isUser && sources && sources.length > 0 && (
          <div className="px-4 pb-3 pt-2 border-t border-border bg-row-hover/50">
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              {sources.map((source, i) => (
                <SourcePill
                  key={i}
                  index={i + 1}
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
