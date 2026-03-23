import React, { useState, useEffect, useRef } from "react";
import { FileText, Upload, X, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import documentService from "../../services/documentService";
import DocumentCard from "../../components/documents/DocumentCard";
import Spinner from "../../components/common/Spinner";

const DocumentsListPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  // ── Fetch documents ──────────────────────────────────────
  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await documentService.getDocuments();
      // backend: { success, count, data: [...] }
      setDocuments(res.data || []);
    } catch (error) {
      toast.error(error.message || "Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // ── File select ──────────────────────────────────────────
  const handleFileSelect = (file) => {
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error("File size must be under 50MB");
      return;
    }

    setUploadFile(file);
    // Auto-fill title from filename
    setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
  };

  const handleFileInputChange = (e) => {
    handleFileSelect(e.target.files[0]);
  };

  // ── Drag & Drop ──────────────────────────────────────────
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFileSelect(e.dataTransfer.files[0]);
  };

  // ── Upload ───────────────────────────────────────────────
  const handleUpload = async () => {
    if (!uploadFile) {
      toast.error("Please select a PDF file");
      return;
    }

    if (!uploadTitle.trim()) {
      toast.error("Please enter a document title");
      return;
    }

    // FormData keys must match backend:
    // upload.single("file")  →  formData.append("file", ...)
    // req.body.title         →  formData.append("title", ...)
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("title", uploadTitle.trim());

    try {
      setUploading(true);
      const res = await documentService.uploadDocument(formData);
      // backend returns { success, data: newDocument, message }
      const newDoc = res.data;

      // Prepend new doc to list — card appears instantly
      setDocuments((prev) => [newDoc, ...prev]);

      toast.success("Document uploaded successfully");
      closeModal();
    } catch (error) {
      toast.error(error.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // ── Delete ───────────────────────────────────────────────
  const handleDelete = async (doc) => {
    try {
      await documentService.deleteDocument(doc._id);
      setDocuments((prev) => prev.filter((d) => d._id !== doc._id));
      toast.success("Document deleted");
    } catch (error) {
      toast.error(error.message || "Delete failed");
    }
  };

  // ── Modal helpers ────────────────────────────────────────
  const closeModal = () => {
    setShowModal(false);
    setUploadFile(null);
    setUploadTitle("");
    setDragging(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (loading) return <Spinner />;

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My Documents</h1>
          <p className="text-sm text-gray-500 mt-1">
            {documents.length} document{documents.length !== 1 ? "s" : ""} uploaded
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Upload size={16} />
          Upload Document
        </button>
      </div>

      {/* Empty State */}
      {documents.length === 0 && (
        <div className="text-center py-24">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText size={28} className="text-gray-400" />
          </div>
          <h3 className="text-base font-medium text-gray-700 mb-1">
            No documents yet
          </h3>
          <p className="text-sm text-gray-400 mb-6">
            Upload a PDF to get started
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            <Upload size={15} />
            Upload your first document
          </button>
        </div>
      )}

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {documents.map((doc) => (
          <DocumentCard
            key={doc._id}
            document={doc}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Upload Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <Upload size={15} className="text-indigo-600" />
                </div>
                <h2 className="text-base font-semibold text-gray-900">
                  Upload Document
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-4">

              {/* Title Input */}
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                  Document Title
                </label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="Enter document title..."
                  className="w-full h-10 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                />
              </div>

              {/* Drag & Drop Zone */}
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                  PDF File
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`
                    border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                    ${dragging
                      ? "border-indigo-400 bg-indigo-50"
                      : uploadFile
                      ? "border-emerald-400 bg-emerald-50"
                      : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                    }
                  `}
                >
                  {uploadFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <CheckCircle size={22} className="text-emerald-600" />
                      </div>
                      <p className="text-sm font-medium text-emerald-700">
                        {uploadFile.name}
                      </p>
                      <p className="text-xs text-emerald-500">
                        {(uploadFile.size / 1024 / 1024).toFixed(2)} MB · Click to change
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${dragging ? "bg-indigo-100" : "bg-gray-100"}`}>
                        <Upload size={20} className={dragging ? "text-indigo-500" : "text-gray-400"} />
                      </div>
                      <p className="text-sm font-medium text-gray-700">
                        {dragging ? "Drop your PDF here" : "Drag & drop your PDF here"}
                      </p>
                      <p className="text-xs text-gray-400">or click to browse files</p>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <p className="text-xs text-gray-400 mt-2">
                  PDF only · Max 50MB
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button
                onClick={closeModal}
                className="h-9 px-4 text-sm font-medium text-gray-600 hover:text-gray-800 border border-gray-200 hover:border-gray-300 rounded-lg bg-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading || !uploadFile}
                className="h-9 px-4 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
              >
                {uploading ? (
                  <>
                    <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    Upload
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsListPage;