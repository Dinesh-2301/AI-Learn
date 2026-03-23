import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, BookOpen, MessageSquare, Zap, ClipboardList, Loader2, ExternalLink } from "lucide-react";
import documentService from "../../services/documentService";
import ChatInterface from "../../pages/Chat/ChatInterface";
import AIActionsTab from "../../pages/AIActions/AIActionsTab";
import FlashcardsTab from "../../pages/FlashcardsTab/FlashcardsTab";
import QuizzesTab from "../../pages/Quizzes/Quizzestab";

const TABS = [
  { key: "content", label: "Content", icon: FileText },
  { key: "chat", label: "Chat", icon: MessageSquare },
  { key: "ai-actions", label: "AI Actions", icon: Zap },
  { key: "flashcards", label: "Flashcards", icon: BookOpen },
  { key: "quizzes", label: "Quizzes", icon: ClipboardList },
];

const DocumentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("content");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await documentService.getDocumentById(id);
        setDoc(res?.data || res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="animate-spin text-indigo-600" />
          <p className="text-sm text-gray-500">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <FileText size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">Document not found</p>
          <button onClick={() => navigate("/documents")} className="mt-4 text-sm text-indigo-600 hover:underline">
            Back to Documents
          </button>
        </div>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case "content": return <ContentTab doc={doc} />;
      case "chat": return <ChatInterface documentId={id} />;  
     case "ai-actions": return <AIActionsTab documentId={id} />;
case "flashcards": return <FlashcardsTab documentId={id} />;
      case "quizzes": return <QuizzesTab documentId={id} />;
      default: return null;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex-shrink-0">
        <button
          onClick={() => navigate("/documents")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 transition-colors mb-4 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Documents
        </button>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileText size={22} className="text-indigo-600" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold text-gray-900 truncate">{doc.title}</h1>
            <p className="text-sm text-gray-400 mt-0.5">Concept Guide · {doc.filename}</p>
          </div>
        </div>
        <div className="flex gap-1 mt-5 -mb-4 overflow-x-auto">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={"flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap " + (activeTab === key ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700")}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {renderTab()}
      </div>
    </div>
  );
};

const ContentTab = ({ doc }) => {
  const [pdfError, setPdfError] = useState(false);
  const pdfUrl = doc?.filepath;

  if (!pdfUrl) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <FileText size={36} className="text-gray-300" />
        <p className="text-sm text-gray-500 font-medium">No PDF file found</p>
      </div>
    );
  }

  if (pdfError) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center">
          <FileText size={24} className="text-red-400" />
        </div>
        <p className="text-sm text-red-500 font-medium">Failed to load PDF</p>
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-indigo-600 hover:underline">
          <ExternalLink size={14} />
          Open PDF in new tab
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-100 px-6 py-2.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2 text-sm text-gray-500 min-w-0">
          <FileText size={14} className="text-indigo-500 flex-shrink-0" />
          <span className="truncate">{doc.filename}</span>
        </div>
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-indigo-600 hover:underline flex-shrink-0 ml-4">
          <ExternalLink size={12} />
          Open in new tab
        </a>
      </div>
      <div className="flex-1 bg-gray-200">
        <iframe
          src={pdfUrl + "#toolbar=1&navpanes=1&scrollbar=1&view=FitH"}
          title={doc.title}
          className="w-full h-full border-0"
          onError={() => setPdfError(true)}
        />
      </div>
    </div>
  );
};

const PlaceholderTab = ({ label, icon: Icon, description }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center">
        <Icon size={24} className="text-indigo-400" />
      </div>
      <h3 className="text-base font-semibold text-gray-700">{label}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  );
};

export default DocumentDetailPage;