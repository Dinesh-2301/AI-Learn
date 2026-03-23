import React, { useState } from "react";
import { Sparkles, FileText, Lightbulb, X, Send, Loader2, ChevronRight, Zap } from "lucide-react";
import aiService from "../../services/aiServices";

/* =============================================
   Summary Modal
============================================= */
const SummaryModal = ({ summary, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ background: "rgba(15,15,35,0.55)", backdropFilter: "blur(6px)" }}>
    <div
      className="relative w-full max-w-2xl rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(145deg, #ffffff 0%, #f8f7ff 100%)",
        boxShadow: "0 32px 80px rgba(99,82,220,0.22), 0 2px 0 rgba(99,82,220,0.15) inset",
        border: "1px solid rgba(99,82,220,0.15)",
      }}
    >
      {/* Top accent bar */}
      <div style={{ height: 4, background: "linear-gradient(90deg, #6352dc, #a78bfa, #60a5fa)" }} />

      <div className="p-7">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#ede9fe,#dbeafe)" }}>
              <FileText size={18} style={{ color: "#6352dc" }} />
            </div>
            <div>
              <h2 className="text-base font-semibold" style={{ color: "#1e1b4b" }}>Document Summary</h2>
              <p className="text-xs mt-0.5" style={{ color: "#8b83c4" }}>AI-generated overview</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: "#f3f0ff", color: "#6352dc" }}>
            <X size={15} />
          </button>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "linear-gradient(90deg,#ede9fe,transparent)" }} className="mb-5" />

        {/* Summary content */}
        <div className="rounded-xl p-5 text-sm leading-relaxed"
          style={{ background: "#f9f8ff", color: "#3b3668", border: "1px solid #ede9fe", maxHeight: 360, overflowY: "auto" }}>
          {summary}
        </div>

        <button onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ background: "linear-gradient(135deg,#6352dc,#7c6ef0)", color: "#fff" }}>
          Close
        </button>
      </div>
    </div>
  </div>
);

/* =============================================
   Concept Result Modal
============================================= */
const ConceptModal = ({ concept, explanation, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ background: "rgba(15,15,35,0.55)", backdropFilter: "blur(6px)" }}>
    <div
      className="relative w-full max-w-2xl rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(145deg,#fff7ed,#fffbf5)",
        boxShadow: "0 32px 80px rgba(245,124,40,0.18), 0 2px 0 rgba(245,124,40,0.12) inset",
        border: "1px solid rgba(245,124,40,0.15)",
      }}
    >
      <div style={{ height: 4, background: "linear-gradient(90deg,#f57c28,#fbbf24,#fb923c)" }} />
      <div className="p-7">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)" }}>
              <Lightbulb size={18} style={{ color: "#f57c28" }} />
            </div>
            <div>
              <h2 className="text-base font-semibold" style={{ color: "#431407" }}>Concept Explained</h2>
              <p className="text-xs mt-0.5 font-medium px-2 py-0.5 rounded-full inline-block"
                style={{ background: "#fff7ed", color: "#c2410c" }}>"{concept}"</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "#fff7ed", color: "#f57c28" }}>
            <X size={15} />
          </button>
        </div>

        <div style={{ height: 1, background: "linear-gradient(90deg,#ffedd5,transparent)" }} className="mb-5" />

        <div className="rounded-xl p-5 text-sm leading-relaxed"
          style={{ background: "#fffbf5", color: "#431407", border: "1px solid #ffedd5", maxHeight: 360, overflowY: "auto" }}>
          {explanation}
        </div>

        <button onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ background: "linear-gradient(135deg,#f57c28,#fb923c)", color: "#fff" }}>
          Close
        </button>
      </div>
    </div>
  </div>
);

/* =============================================
   Main AI Actions Tab
============================================= */
const AIActionsTab = ({ documentId }) => {
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const [concept, setConcept] = useState("");
  const [conceptLoading, setConceptLoading] = useState(false);
  const [conceptResult, setConceptResult] = useState(null);
  const [showConceptModal, setShowConceptModal] = useState(false);

  const [summaryError, setSummaryError] = useState("");
  const [conceptError, setConceptError] = useState("");

  /* ---------- Generate Summary ---------- */
  const handleGenerateSummary = async () => {
    setSummaryError("");
    setSummaryLoading(true);
    try {
      const res = await aiService.generateSummary(documentId);
      setSummaryData(res?.data?.summary || res?.summary || "No summary returned.");
      setShowSummaryModal(true);
    } catch (err) {
      setSummaryError(err?.message || "Failed to generate summary.");
    } finally {
      setSummaryLoading(false);
    }
  };

  /* ---------- Explain Concept ---------- */
  const handleExplainConcept = async (e) => {
    e.preventDefault();
    if (!concept.trim()) return;
    setConceptError("");
    setConceptLoading(true);
    try {
      const res = await aiService.explainConcept(documentId, concept);
      setConceptResult({ concept, explanation: res?.data?.explanation || res?.explanation || "No explanation returned." });
      setShowConceptModal(true);
    } catch (err) {
      setConceptError(err?.message || "Failed to explain concept.");
    } finally {
      setConceptLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto" style={{ background: "#f8f7ff" }}>

      {/* Modals */}
      {showSummaryModal && summaryData && (
        <SummaryModal summary={summaryData} onClose={() => setShowSummaryModal(false)} />
      )}
      {showConceptModal && conceptResult && (
        <ConceptModal
          concept={conceptResult.concept}
          explanation={conceptResult.explanation}
          onClose={() => { setShowConceptModal(false); setConcept(""); }}
        />
      )}

      <div className="max-w-2xl mx-auto px-6 py-8">

        {/* ── Header ── */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#6352dc,#7c6ef0)" }}>
              <Zap size={18} color="#fff" />
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: "#1e1b4b", letterSpacing: "-0.02em" }}>
                AI Assistant
              </h1>
              <p className="text-xs" style={{ color: "#8b83c4" }}>Powered by Gemini</p>
            </div>
          </div>
          <p className="text-sm mt-3 leading-relaxed" style={{ color: "#6b63a8" }}>
            Use AI to instantly understand your document — generate a full summary or get any concept explained in plain language.
          </p>
        </div>

        {/* ── Card 1: Generate Summary ── */}
        <div className="rounded-2xl overflow-hidden mb-5"
          style={{
            background: "#fff",
            border: "1px solid #ede9fe",
            boxShadow: "0 4px 24px rgba(99,82,220,0.08)",
          }}>

          {/* Card top stripe */}
          <div style={{ height: 3, background: "linear-gradient(90deg,#6352dc,#a78bfa)" }} />

          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#ede9fe,#dbeafe)" }}>
                <FileText size={20} style={{ color: "#6352dc" }} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-semibold mb-1" style={{ color: "#1e1b4b" }}>
                  Generate Summary
                </h2>
                <p className="text-sm leading-relaxed mb-5" style={{ color: "#8b83c4" }}>
                  Get a concise AI-generated overview of the entire document — key points, main topics, and important takeaways.
                </p>

                {summaryError && (
                  <div className="mb-4 text-xs px-3 py-2 rounded-lg" style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>
                    {summaryError}
                  </div>
                )}

                <button
                  onClick={handleGenerateSummary}
                  disabled={summaryLoading}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg,#6352dc,#7c6ef0)", color: "#fff", boxShadow: "0 4px 14px rgba(99,82,220,0.3)" }}
                >
                  {summaryLoading
                    ? <><Loader2 size={15} className="animate-spin" /> Generating...</>
                    : <><Sparkles size={15} /> Generate Summary <ChevronRight size={14} /></>
                  }
                </button>

                {/* Show again if already generated */}
                {summaryData && !summaryLoading && (
                  <button
                    onClick={() => setShowSummaryModal(true)}
                    className="ml-3 text-xs underline"
                    style={{ color: "#6352dc" }}>
                    View last summary
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Card 2: Explain Concept ── */}
        <div className="rounded-2xl overflow-hidden"
          style={{
            background: "#fff",
            border: "1px solid #ffedd5",
            boxShadow: "0 4px 24px rgba(245,124,40,0.08)",
          }}>

          <div style={{ height: 3, background: "linear-gradient(90deg,#f57c28,#fbbf24)" }} />

          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)" }}>
                <Lightbulb size={20} style={{ color: "#f57c28" }} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-semibold mb-1" style={{ color: "#431407" }}>
                  Explain a Concept
                </h2>
                <p className="text-sm leading-relaxed mb-5" style={{ color: "#a8734a" }}>
                  Type any concept, term, or topic from your document and get a clear, detailed explanation based on its content.
                </p>

                {conceptError && (
                  <div className="mb-4 text-xs px-3 py-2 rounded-lg" style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>
                    {conceptError}
                  </div>
                )}

                <form onSubmit={handleExplainConcept} className="flex gap-2">
                  <input
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="e.g. Machine Learning, Neural Network..."
                    disabled={conceptLoading}
                    className="flex-1 text-sm px-4 py-2.5 rounded-xl outline-none transition-all disabled:opacity-60"
                    style={{
                      background: "#fff7ed",
                      border: "1.5px solid #ffedd5",
                      color: "#431407",
                    }}
                    onFocus={e => e.target.style.borderColor = "#f57c28"}
                    onBlur={e => e.target.style.borderColor = "#ffedd5"}
                  />
                  <button
                    type="submit"
                    disabled={conceptLoading || !concept.trim()}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                    style={{ background: "linear-gradient(135deg,#f57c28,#fb923c)", color: "#fff", boxShadow: "0 4px 14px rgba(245,124,40,0.3)" }}
                  >
                    {conceptLoading
                      ? <Loader2 size={15} className="animate-spin" />
                      : <Send size={15} />
                    }
                    <span>{conceptLoading ? "Explaining..." : "Explain"}</span>
                  </button>
                </form>

                {/* Suggestion chips */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {["Machine Learning", "Neural Network", "Data Pipeline", "Algorithm"].map(s => (
                    <button key={s}
                      onClick={() => setConcept(s)}
                      className="text-xs px-3 py-1 rounded-full transition-colors"
                      style={{ background: "#fff7ed", color: "#c2410c", border: "1px solid #ffedd5" }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AIActionsTab;