import { useCallback, useState } from "react";

export default function UploadZone({ onUpload, uploading }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");

  const validateFiles = (fileList) => {
    const files = Array.from(fileList);
    const invalid = files.filter(
      (f) => !f.name.toLowerCase().endsWith(".pdf")
    );
    if (invalid.length > 0) {
      setError(
        `Only PDF files are accepted. Rejected: ${invalid.map((f) => f.name).join(", ")}`
      );
      return null;
    }
    setError("");
    return files;
  };

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      if (uploading) return;
      const files = validateFiles(e.dataTransfer.files);
      if (files) onUpload(files);
    },
    [onUpload, uploading]
  );

  const handleDragOver = useCallback(
    (e) => {
      e.preventDefault();
      if (!uploading) setDragOver(true);
    },
    [uploading]
  );

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleClick = () => {
    if (uploading) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf";
    input.multiple = true;
    input.onchange = (e) => {
      const files = validateFiles(e.target.files);
      if (files) onUpload(files);
    };
    input.click();
  };

  return (
    <div>
      <div
        id="upload-zone"
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onKeyDown={(e) => e.key === "Enter" && handleClick()}
        className={`upload-zone flex items-center justify-center rounded-card p-6 cursor-pointer select-none ${
          dragOver ? "drag-over" : ""
        } ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <p className="text-sm text-secondary text-center">
          {uploading ? "Uploading..." : "Drop PDFs here or click to upload"}
        </p>
      </div>

      {error && (
        <p className="text-xs text-error mt-2">{error}</p>
      )}
    </div>
  );
}
