import SourcePill from "./SourcePill";

export default function MessageBubble({ role, content, sources }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`max-w-[70%] ${
          isUser
            ? "bg-accent text-white rounded-[12px_12px_2px_12px]"
            : "bg-white text-primary border border-border rounded-[12px_12px_12px_2px]"
        }`}
      >
        <p className="text-base px-4 py-3 whitespace-pre-wrap">{content}</p>

        {!isUser && sources && sources.length > 0 && (
          <div className="px-4 pb-3 pt-1 border-t border-border">
            <div className="flex flex-wrap mt-1.5">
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
