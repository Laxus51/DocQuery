import { useState } from "react";

export default function DocumentRow({ document, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    setConfirming(false);
    onDelete(document.doc_id);
  };

  return (
    <div className="group flex items-center justify-between px-3 py-2.5 rounded-input transition-colors duration-150 hover:bg-row-hover">
      <div className="flex-1 min-w-0 mr-3">
        <p className="text-base text-primary truncate" title={document.filename}>
          {document.filename}
        </p>
        <p className="text-xs text-secondary">
          {document.page_count} {document.page_count === 1 ? "page" : "pages"}
        </p>
      </div>

      <div className="flex-shrink-0">
        {confirming ? (
          <span className="text-xs text-secondary whitespace-nowrap">
            Are you sure?{" "}
            <button
              onClick={handleDelete}
              className="text-error hover:underline transition-colors duration-150"
            >
              Yes
            </button>
            {" / "}
            <button
              onClick={() => setConfirming(false)}
              className="text-secondary hover:text-primary transition-colors duration-150"
            >
              Cancel
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="text-secondary hover:text-error opacity-0 group-hover:opacity-100 transition-all duration-150 text-base leading-none px-1"
            title="Delete document"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
