import React, { useState, useEffect } from "react";
import { Sparkles, Loader2, ChevronLeft, ChevronRight, RotateCcw, BookOpen, Star, CheckCircle } from "lucide-react";
import aiService from "../../services/aiServices";

/* =============================================
   Flip Card Component
============================================= */
const FlipCard = ({ card, index, total }) => {
  const [flipped, setFlipped] = useState(false);

  // Reset flip when card changes
  useEffect(() => {
    setFlipped(false);
  }, [index]);

  const difficultyColor = {
    easy: { bg: "#dcfce7", text: "#16a34a", border: "#bbf7d0" },
    medium: { bg: "#fef9c3", text: "#ca8a04", border: "#fde68a" },
    hard: { bg: "#fee2e2", text: "#dc2626", border: "#fecaca" },
  }[card.difficulty?.toLowerCase()] || { bg: "#f3f4f6", text: "#6b7280", border: "#e5e7eb" };

  return (
    <div className="flex flex-col items-center w-full">

      {/* Card counter */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-sm font-medium" style={{ color: "#6352dc" }}>
          {index + 1}
        </span>
        <div className="flex gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={{
                width: i === index ? 20 : 6,
                height: 6,
                borderRadius: 3,
                background: i === index ? "#6352dc" : "#e0e7ff",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>
        <span className="text-sm font-medium" style={{ color: "#6352dc" }}>
          {total}
        </span>
      </div>

      {/* Flip card */}
      <div
        onClick={() => setFlipped(f => !f)}
        style={{
          width: "100%",
          maxWidth: 520,
          height: 300,
          perspective: 1200,
          cursor: "pointer",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
            transformStyle: "preserve-3d",
            transition: "transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* FRONT — Question */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              borderRadius: 20,
              background: "linear-gradient(145deg, #ffffff, #f5f3ff)",
              border: "1.5px solid #ede9fe",
              boxShadow: "0 20px 60px rgba(99,82,220,0.12), 0 4px 16px rgba(99,82,220,0.08)",
              display: "flex",
              flexDirection: "column",
              padding: "32px 36px",
            }}
          >
            {/* Top row */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#a78bfa", letterSpacing: "0.12em" }}>
                Question
              </span>
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: difficultyColor.bg, color: difficultyColor.text, border: `1px solid ${difficultyColor.border}` }}
              >
                {card.difficulty || "medium"}
              </span>
            </div>

            {/* Question text */}
            <div className="flex-1 flex items-center">
              <p className="text-lg leading-relaxed font-medium" style={{ color: "#1e1b4b" }}>
                {card.question}
              </p>
            </div>

            {/* Hint */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: "#ede9fe",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <RotateCcw size={13} style={{ color: "#6352dc" }} />
              </div>
              <span className="text-xs" style={{ color: "#a78bfa" }}>Click to reveal answer</span>
            </div>
          </div>

          {/* BACK — Answer */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              borderRadius: 20,
              background: "linear-gradient(145deg, #6352dc, #7c6ef0)",
              boxShadow: "0 20px 60px rgba(99,82,220,0.3), 0 4px 16px rgba(99,82,220,0.2)",
              display: "flex",
              flexDirection: "column",
              padding: "32px 36px",
            }}
          >
            {/* Top row */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "#c4b5fd", letterSpacing: "0.12em" }}>
                Answer
              </span>
              <CheckCircle size={16} style={{ color: "#a78bfa" }} />
            </div>

            {/* Answer text */}
            <div className="flex-1 flex items-center">
              <p className="text-base leading-relaxed" style={{ color: "#ffffff" }}>
                {card.answer}
              </p>
            </div>

            {/* Hint */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: "rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <RotateCcw size={13} style={{ color: "#e0d9ff" }} />
              </div>
              <span className="text-xs" style={{ color: "#c4b5fd" }}>Click to see question</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =============================================
   Main Flashcards Tab
============================================= */
const FlashcardsTab = ({ documentId }) => {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generated, setGenerated] = useState(false);

  const handleGenerate = async () => {
    setError("");
    setLoading(true);
    setGenerated(false);
    setCards([]);
    setCurrentIndex(0);

    try {
      const res = await aiService.generateFlashcards(documentId, { count: 10 });
      const data = res?.data?.cards || res?.cards || [];

      if (!data.length) throw new Error("No flashcards returned.");

      setCards(data);
      setGenerated(true);
    } catch (err) {
      setError(err?.message || "Failed to generate flashcards.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrev = () => {
    setCurrentIndex(i => Math.max(0, i - 1));
  };

  const handleNext = () => {
    setCurrentIndex(i => Math.min(cards.length - 1, i + 1));
  };

  const handleRestart = () => {
    setCurrentIndex(0);
  };

  /* ── Empty / Generate State ── */
  if (!generated) {
    return (
      <div className="h-full flex flex-col items-center justify-center"
        style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f9ff 100%)" }}>

        <div className="text-center max-w-sm px-6">
          {/* Icon */}
          <div className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #ede9fe, #dbeafe)",
              boxShadow: "0 8px 32px rgba(99,82,220,0.15)"
            }}>
            <BookOpen size={32} style={{ color: "#6352dc" }} />
          </div>

          <h2 className="text-xl font-bold mb-2" style={{ color: "#1e1b4b", letterSpacing: "-0.02em" }}>
            Study with Flashcards
          </h2>
          <p className="text-sm leading-relaxed mb-8" style={{ color: "#8b83c4" }}>
            Generate 10 AI-powered flashcards from your document. Click each card to flip and reveal the answer.
          </p>

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { label: "10 Cards", sub: "auto-generated" },
              { label: "Flip to", sub: "see answers" },
              { label: "3 levels", sub: "easy → hard" },
            ].map((f, i) => (
              <div key={i} className="rounded-xl p-3"
                style={{ background: "#fff", border: "1px solid #ede9fe" }}>
                <p className="text-sm font-semibold" style={{ color: "#6352dc" }}>{f.label}</p>
                <p className="text-xs mt-0.5" style={{ color: "#a78bfa" }}>{f.sub}</p>
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-4 text-xs px-3 py-2 rounded-lg text-left"
              style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-semibold mx-auto transition-all disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #6352dc, #7c6ef0)",
              color: "#fff",
              boxShadow: "0 8px 24px rgba(99,82,220,0.35)",
            }}
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Generating...</>
              : <><Sparkles size={16} /> Generate Flashcards</>
            }
          </button>
        </div>
      </div>
    );
  }

  /* ── Flashcard Study Mode ── */
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === cards.length - 1;

  return (
    <div className="h-full flex flex-col overflow-hidden"
      style={{ background: "linear-gradient(160deg, #f8f7ff 0%, #f0f9ff 100%)" }}>

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 flex-shrink-0"
        style={{ borderBottom: "1px solid #ede9fe", background: "#fff" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#ede9fe,#dbeafe)" }}>
            <BookOpen size={15} style={{ color: "#6352dc" }} />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "#1e1b4b" }}>Flashcards</p>
            <p className="text-xs" style={{ color: "#a78bfa" }}>{cards.length} cards generated</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRestart}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ background: "#f3f0ff", color: "#6352dc" }}>
            <RotateCcw size={12} /> Restart
          </button>
          <button
            onClick={() => { setGenerated(false); setCards([]); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ background: "#f3f0ff", color: "#6352dc" }}>
            <Sparkles size={12} /> Regenerate
          </button>
        </div>
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <FlipCard
          card={cards[currentIndex]}
          index={currentIndex}
          total={cards.length}
        />

        {/* Navigation */}
        <div className="flex items-center gap-4 mt-8">
          <button
            onClick={handlePrev}
            disabled={isFirst}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-30"
            style={{
              background: isFirst ? "#f3f0ff" : "#fff",
              color: "#6352dc",
              border: "1.5px solid #ede9fe",
              boxShadow: isFirst ? "none" : "0 2px 8px rgba(99,82,220,0.1)",
            }}
          >
            <ChevronLeft size={16} /> Previous
          </button>

          {/* Dots */}
          <div className="flex gap-1.5">
            {cards.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                style={{
                  width: i === currentIndex ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  background: i === currentIndex ? "#6352dc" : "#ddd6fe",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  padding: 0,
                }}
              />
            ))}
          </div>

          {isLast ? (
            <button
              onClick={handleRestart}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: "linear-gradient(135deg,#6352dc,#7c6ef0)",
                color: "#fff",
                boxShadow: "0 4px 14px rgba(99,82,220,0.3)",
              }}
            >
              <RotateCcw size={16} /> Start Over
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={isLast}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: "linear-gradient(135deg,#6352dc,#7c6ef0)",
                color: "#fff",
                boxShadow: "0 4px 14px rgba(99,82,220,0.3)",
              }}
            >
              Next <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Completion message */}
        {isLast && (
          <div className="mt-6 flex items-center gap-2 px-4 py-2.5 rounded-xl"
            style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
            <CheckCircle size={15} style={{ color: "#16a34a" }} />
            <span className="text-sm font-medium" style={{ color: "#16a34a" }}>
              You've reviewed all {cards.length} cards!
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default FlashcardsTab;