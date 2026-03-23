import React from "react";
import moment from "moment";
import {
  FileText,
  Trash2,
  BookOpen,
  ClipboardList,
  HardDrive,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const formatFileSize = (bytes) => {
  if (!bytes) return "N/A";
  const sizes = ["Bytes", "KB", "MB", "GB"];
  let i = 0;
  while (bytes >= 1024 && i < sizes.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${bytes.toFixed(1)} ${sizes[i]}`;
};

const DocumentCard = ({ document, onDelete }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/documents/${document._id}`)}
      className="group bg-white border border-gray-100 rounded-2xl p-5 cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all duration-200"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileText size={18} className="text-indigo-600" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate">
              {document.title}
            </h3>
            <p className="text-xs text-gray-400 truncate mt-0.5">
              {document.filename}
            </p>
          </div>
        </div>

        {/* Delete button only — no status badge */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(document);
          }}
          className="w-8 h-8 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-300 hover:text-red-500 transition-all flex-shrink-0 ml-2"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-100 mb-4" />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">

        {/* File Size */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center flex-shrink-0">
            <HardDrive size={12} className="text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Size</p>
            <p className="text-xs font-semibold text-gray-700">
              {formatFileSize(document.filesize)}
            </p>
          </div>
        </div>

        {/* Flashcards */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-violet-50 rounded-md flex items-center justify-center flex-shrink-0">
            <BookOpen size={12} className="text-violet-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Flashcards</p>
            <p className="text-xs font-semibold text-gray-700">
              {document.flashcardCount ?? 0}
            </p>
          </div>
        </div>

        {/* Quizzes */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-amber-50 rounded-md flex items-center justify-center flex-shrink-0">
            <ClipboardList size={12} className="text-amber-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Quizzes</p>
            <p className="text-xs font-semibold text-gray-700">
              {document.quizCount ?? 0}
            </p>
          </div>
        </div>

        {/* Upload Time */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-emerald-50 rounded-md flex items-center justify-center flex-shrink-0">
            <Clock size={12} className="text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Uploaded</p>
            <p className="text-xs font-semibold text-gray-700">
              {moment(document.uploadDate || document.createdAt).fromNow()}
            </p>
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="h-px bg-gray-100 mb-3" />
      <div className="flex items-center gap-1.5 text-xs text-gray-400">
        <Clock size={11} />
        <span>
          Uploaded {moment(document.uploadDate || document.createdAt).fromNow()}
        </span>
      </div>
    </div>
  );
};

export default DocumentCard;