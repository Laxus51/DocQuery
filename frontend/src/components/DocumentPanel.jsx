import { useState } from "react";
import UploadZone from "./UploadZone";
import DocumentRow from "./DocumentRow";

export default function DocumentPanel({
  documents,
  onUpload,
  onDelete,
  uploading,
  uploadProgress,
  uploadError,
}) {
  return (
    <aside className="w-sidebar flex-shrink-0 border-r border-border bg-white flex flex-col h-full">
      <div className="p-4 flex flex-col h-full">
        <div className="mb-4">
          <UploadZone onUpload={onUpload} uploading={uploading} />

          {uploading && uploadProgress !== null && (
            <div className="mt-2">
              <div className="w-full h-1 bg-pill rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-secondary mt-1">
                Uploading... {uploadProgress}%
              </p>
            </div>
          )}

          {uploadError && (
            <p className="text-xs text-error mt-2">{uploadError}</p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          {documents.length === 0 ? (
            <p className="text-xs text-muted text-center mt-8">
              No documents uploaded
            </p>
          ) : (
            <div className="space-y-0.5">
              {documents.map((doc) => (
                <DocumentRow
                  key={doc.doc_id}
                  document={doc}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
