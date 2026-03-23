import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText, Brain, BookOpen, BarChart3,
  Upload, Sparkles, ArrowRight, Loader2,
  TrendingUp, Clock,
} from "lucide-react";
import axiosInstance from "../../utils/axiosinstance";
import { API_PATHS } from "../../utils/apiPaths";
import Layout from "../../components/layouts/Layout";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentDocs, setRecentDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [docsRes, flashRes] = await Promise.allSettled([
          axiosInstance.get(API_PATHS.DOCUMENTS.GET_DOCUMENTS),
          axiosInstance.get(API_PATHS.FLASHCARDS.GET_ALL_FLASHCARDS_SETS),
        ]);

        const docs = docsRes.status === "fulfilled"
          ? docsRes.value.data?.data || [] : [];
        const flashSets = flashRes.status === "fulfilled"
          ? flashRes.value.data?.data || [] : [];

        const totalCards = flashSets.reduce((acc, s) => acc + (s.cardCount || 0), 0);
        const totalQuizzes = docs.reduce((acc, d) => acc + (d.quizCount || 0), 0);

        setStats({
          documents: docs.length,
          flashcards: totalCards,
          flashSets: flashSets.length,
          quizzes: totalQuizzes,
        });
        setRecentDocs(docs.slice(0, 3));
      } catch (err) {
        console.error("Dashboard fetch failed", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const statCards = [
    { icon: FileText,  label: "Documents",     value: stats?.documents ?? 0, color: "bg-indigo-50 text-indigo-600", to: "/documents" },
    { icon: Brain,     label: "Flashcard Sets", value: stats?.flashSets ?? 0, color: "bg-purple-50 text-purple-600", to: "/flashcards" },
    { icon: BookOpen,  label: "Total Cards",    value: stats?.flashcards ?? 0, color: "bg-teal-50 text-teal-600",   to: "/flashcards" },
    { icon: BarChart3, label: "Quizzes",        value: stats?.quizzes ?? 0,   color: "bg-amber-50 text-amber-600",  to: "/documents" },
  ];

  const quickActions = [
    { icon: Upload,    title: "Upload Document",   description: "Upload a PDF to generate flashcards and quizzes.", color: "bg-indigo-50 text-indigo-600", to: "/documents" },
    { icon: Sparkles,  title: "Study Flashcards",  description: "Review your AI-generated flashcard sets.",         color: "bg-purple-50 text-purple-600", to: "/flashcards" },
    { icon: BarChart3, title: "Take a Quiz",       description: "Test your knowledge with AI-generated quizzes.",   color: "bg-amber-50 text-amber-600",   to: "/documents" },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={28} className="animate-spin text-indigo-600" />
            <p className="text-sm text-gray-500">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back — here's your learning overview
            </p>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statCards.map(({ icon: Icon, label, value, color, to }) => (
              <div
                key={label}
                onClick={() => navigate(to)}
                className="bg-white rounded-2xl border border-gray-100 p-5 cursor-pointer hover:border-indigo-200 hover:shadow-sm transition-all group"
              >
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon size={18} />
                </div>
                <p className="text-2xl font-semibold text-gray-900">{value}</p>
                <p className="text-xs text-gray-400 mt-1 group-hover:text-indigo-500 transition-colors">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

            {/* Recent Documents */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-indigo-500" />
                  <h2 className="text-sm font-semibold text-gray-800">Recent Documents</h2>
                </div>
                <button
                  onClick={() => navigate("/documents")}
                  className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  View all <ArrowRight size={12} />
                </button>
              </div>

              {recentDocs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center">
                    <FileText size={20} className="text-gray-300" />
                  </div>
                  <p className="text-sm text-gray-400">No documents yet</p>
                  <button
                    onClick={() => navigate("/documents")}
                    className="text-xs text-indigo-600 hover:underline"
                  >
                    Upload your first document
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentDocs.map((doc) => (
                    <div
                      key={doc._id}
                      onClick={() => navigate(`/documents/${doc._id}`)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors group"
                    >
                      <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileText size={15} className="text-indigo-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {doc.title}
                        </p>
                        <p className="text-xs text-gray-400 truncate">{doc.filename}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-xs text-gray-400">
                          {doc.flashcardCount || 0} cards
                        </span>
                        <ArrowRight size={14} className="text-gray-300 group-hover:text-indigo-400 transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Overview */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp size={16} className="text-indigo-500" />
                <h2 className="text-sm font-semibold text-gray-800">Overview</h2>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Documents",     value: stats?.documents || 0, max: Math.max(stats?.documents || 1, 10), color: "bg-indigo-400" },
                  { label: "Flashcard sets",value: stats?.flashSets || 0, max: Math.max(stats?.flashSets || 1, 10), color: "bg-purple-400" },
                  { label: "Quizzes",       value: stats?.quizzes || 0,   max: Math.max(stats?.quizzes || 1, 10),   color: "bg-amber-400" },
                ].map(({ label, value, max, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-500">{label}</span>
                      <span className="font-medium text-gray-700">{value}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 ${color} rounded-full transition-all duration-500`}
                        style={{ width: `${Math.round((value / max) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 bg-indigo-50 rounded-xl p-4">
                <p className="text-xs font-medium text-indigo-700 mb-1">Getting started</p>
                <p className="text-xs text-indigo-500 leading-relaxed">
                  Upload a document → generate flashcards → take a quiz to test yourself.
                </p>
              </div>
            </div>

          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              Quick actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {quickActions.map(({ icon: Icon, title, description, color, to }) => (
                <div
                  key={title}
                  onClick={() => navigate(to)}
                  className="bg-white border border-gray-100 rounded-2xl p-5 cursor-pointer hover:border-indigo-200 hover:shadow-sm transition-all group"
                >
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center mb-3`}>
                    <Icon size={18} />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-1 group-hover:text-indigo-600 transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{description}</p>
                  <div className="flex items-center gap-1 mt-3 text-xs text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    Go <ArrowRight size={11} />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;