import { useState, useEffect, useCallback } from "react";
import TopBar from "./components/TopBar";
import DocumentPanel from "./components/DocumentPanel";
import ChatPanel from "./components/ChatPanel";
import {
  uploadDocuments,
  getDocuments,
  deleteDocument,
  sendMessage,
} from "./api/client";

function extractErrorMessage(err) {
  if (err.response?.data?.detail) return err.response.data.detail;
  if (err.message) return err.message;
  return "An unexpected error occurred.";
}

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const fetchDocuments = useCallback(async () => {
    try {
      const data = await getDocuments();
      setDocuments(data.documents);
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleUpload = useCallback(
    async (files) => {
      setUploading(true);
      setUploadProgress(0);
      setUploadError("");
      try {
        await uploadDocuments(files, (progress) => {
          setUploadProgress(progress);
        });
        await fetchDocuments();
      } catch (err) {
        setUploadError(extractErrorMessage(err));
      } finally {
        setUploading(false);
        setUploadProgress(null);
      }
    },
    [fetchDocuments]
  );

  const handleDelete = useCallback(
    async (docId) => {
      try {
        await deleteDocument(docId);
        await fetchDocuments();
      } catch (err) {
        console.error("Failed to delete document:", err);
      }
    },
    [fetchDocuments]
  );

  const handleSend = useCallback(async (question) => {
    setChatError("");
    const userMessage = { role: "user", content: question, sources: [] };
    setMessages((prev) => [...prev, userMessage]);
    setChatLoading(true);

    try {
      const data = await sendMessage(question);
      const assistantMessage = {
        role: "assistant",
        content: data.answer,
        sources: data.sources,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setChatError(extractErrorMessage(err));
    } finally {
      setChatLoading(false);
    }
  }, []);

  return (
    <div className="flex flex-col h-screen">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <DocumentPanel
          documents={documents}
          onUpload={handleUpload}
          onDelete={handleDelete}
          uploading={uploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
        />
        <ChatPanel
          messages={messages}
          onSend={handleSend}
          loading={chatLoading}
          hasDocuments={documents.length > 0}
          chatError={chatError}
        />
      </div>
    </div>
  );
}
