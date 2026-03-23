import React, { useState } from "react";
import {
  Sparkles, Loader2, ClipboardList, ChevronRight,
  ChevronLeft, CheckCircle, XCircle, Trophy, RotateCcw,
  Target, TrendingUp, Award
} from "lucide-react";
import aiService from "../../services/aiServices";

/* =============================================
   Score Ring
============================================= */
const ScoreRing = ({ score, total }) => {
  const pct = Math.round((score / total) * 100);
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = pct >= 80 ? "#16a34a" : pct >= 50 ? "#f57c28" : "#dc2626";
  const bg = pct >= 80 ? "#f0fdf4" : pct >= 50 ? "#fff7ed" : "#fef2f2";

  return (
    <div style={{ position: "relative", width: 140, height: 140 }}>
      <svg width="140" height="140" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#f1f0ff" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={r} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: bg, borderRadius: "50%", margin: 10,
      }}>
        <span style={{ fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}>{pct}%</span>
        <span style={{ fontSize: 11, color, marginTop: 2 }}>{score}/{total}</span>
      </div>
    </div>
  );
};

/* =============================================
   Practice History Bar
============================================= */
const HistoryBar = ({ history }) => {
  if (!history.length) return null;
  return (
    <div className="rounded-2xl p-4 mb-5"
      style={{ background: "#fff", border: "1px solid #ede9fe", boxShadow: "0 2px 12px rgba(99,82,220,0.06)" }}>
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp size={14} style={{ color: "#6352dc" }} />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#6352dc" }}>
          Practice History
        </span>
      </div>
      <div className="flex items-end gap-2" style={{ height: 52 }}>
        {history.slice(-10).map((h, i) => {
          const pct = Math.round((h.score / h.total) * 100);
          const barColor = pct >= 80 ? "#16a34a" : pct >= 50 ? "#f57c28" : "#dc2626";
          return (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <span style={{ fontSize: 9, color: barColor, fontWeight: 700 }}>{pct}%</span>
              <div style={{
                width: "100%",
                height: Math.max(6, (pct / 100) * 36),
                background: barColor,
                borderRadius: 3,
                opacity: 0.85,
              }} />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between mt-3">
        {[
          { label: "Best", value: `${Math.max(...history.map(h => Math.round((h.score / h.total) * 100)))}%`, color: "#16a34a" },
          { label: "Attempts", value: history.length, color: "#6352dc" },
          { label: "Average", value: `${Math.round(history.reduce((s, h) => s + (h.score / h.total) * 100, 0) / history.length)}%`, color: "#f57c28" },
        ].map(({ label, value, color }) => (
          <div key={label} className="text-center">
            <p style={{ fontSize: 13, fontWeight: 700, color }}>{value}</p>
            <p style={{ fontSize: 10, color, opacity: 0.7 }}>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =============================================
   Main QuizzesTab
============================================= */
const QuizzesTab = ({ documentId }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});   // { qIndex: optionIndex }
  const [submitted, setSubmitted] = useState({});       // { qIndex: true }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState("empty");          // empty | quiz | results
  const [practiceHistory, setPracticeHistory] = useState([]);
  const [attemptNum, setAttemptNum] = useState(0);

  /* ─────────────────────────────────────────
     SCORE CALCULATION
     For each question i:
       - get the user's selected option index
       - compare q.options[selectedIndex] to q.correctAnswer string
       - if they match → +1 correct
     Final score = total correct answers
     Percentage = (correct / total) * 100
  ───────────────────────────────────────── */
  const calcScore = (qs = questions, answers = userAnswers) => {
    let correct = 0;
    qs.forEach((q, i) => {
      const selectedIndex = answers[i];
      if (selectedIndex !== undefined) {
        if (q.options[selectedIndex] === q.correctAnswer) {
          correct++;
        }
      }
    });
    return correct;
  };

  const isCorrectAnswer = (qIndex, qs = questions, answers = userAnswers) => {
    const q = qs[qIndex];
    const selectedIndex = answers[qIndex];
    if (selectedIndex === undefined) return false;
    return q.options[selectedIndex] === q.correctAnswer;
  };

  /* ─────────────────────────────────────────
     Generate fresh questions from API
  ───────────────────────────────────────── */
  const handleGenerate = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await aiService.generateQuiz(documentId, { numQuestion: 10 });
      const qs = res?.data?.questions || res?.questions || [];
      if (!qs.length) throw new Error("No questions returned.");
      setQuestions(qs);
      setUserAnswers({});
      setSubmitted({});
      setCurrentIndex(0);
      setPhase("quiz");
      setAttemptNum(n => n + 1);
    } catch (err) {
      setError(err?.message || "Failed to generate quiz.");
    } finally {
      setLoading(false);
    }
  };

  /* ─────────────────────────────────────────
     Retake — SAME questions, reset answers
     This lets user practice same set again
  ───────────────────────────────────────── */
  const handleRetake = () => {
    setUserAnswers({});
    setSubmitted({});
    setCurrentIndex(0);
    setPhase("quiz");
    setAttemptNum(n => n + 1);
  };

  const handleSelect = (optionIndex) => {
    if (submitted[currentIndex]) return;
    setUserAnswers(prev => ({ ...prev, [currentIndex]: optionIndex }));
  };

  const handleSubmit = () => {
    if (userAnswers[currentIndex] === undefined) return;
    setSubmitted(prev => ({ ...prev, [currentIndex]: true }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      // save this attempt to history
      const score = calcScore();
      setPracticeHistory(prev => [
        ...prev,
        { score, total: questions.length, date: new Date().toLocaleTimeString() },
      ]);
      setPhase("results");
    }
  };

  const handlePrev = () => setCurrentIndex(i => Math.max(0, i - 1));

  /* =============================================
     PHASE: Empty / Landing
  ============================================= */
  if (phase === "empty") {
    return (
      <div className="h-full overflow-y-auto"
        style={{ background: "linear-gradient(160deg,#f8f7ff,#fff7ed)" }}>
        <div className="max-w-lg mx-auto px-6 py-8">
          <HistoryBar history={practiceHistory} />

          <div className="text-center">
            <div className="w-20 h-20 rounded-3xl mx-auto mb-5 flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", boxShadow: "0 8px 32px rgba(245,124,40,0.15)" }}>
              <ClipboardList size={32} style={{ color: "#f57c28" }} />
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "#431407", letterSpacing: "-0.02em" }}>
              {practiceHistory.length > 0 ? "Practice Again" : "Test Your Knowledge"}
            </h2>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "#a8734a" }}>
              {practiceHistory.length > 0
                ? `${practiceHistory.length} attempt${practiceHistory.length > 1 ? "s" : ""} completed. Generate a new set of AI questions to keep practising.`
                : "Generate 10 multiple-choice questions from your document. Submit each answer and see your score with a full review."}
            </p>

            {practiceHistory.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { icon: Award, label: "Best Score", value: `${Math.max(...practiceHistory.map(h => Math.round((h.score / h.total) * 100)))}%`, color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
                  { icon: RotateCcw, label: "Attempts", value: practiceHistory.length, color: "#6352dc", bg: "#f5f3ff", border: "#ede9fe" },
                  { icon: TrendingUp, label: "Avg Score", value: `${Math.round(practiceHistory.reduce((s, h) => s + (h.score / h.total) * 100, 0) / practiceHistory.length)}%`, color: "#f57c28", bg: "#fff7ed", border: "#ffedd5" },
                ].map(({ icon: Icon, label, value, color, bg, border }) => (
                  <div key={label} className="rounded-xl p-3 text-center"
                    style={{ background: bg, border: `1px solid ${border}` }}>
                    <Icon size={15} style={{ color, margin: "0 auto 4px" }} />
                    <p style={{ fontSize: 18, fontWeight: 700, color }}>{value}</p>
                    <p style={{ fontSize: 11, color, opacity: 0.7 }}>{label}</p>
                  </div>
                ))}
              </div>
            )}

            {!practiceHistory.length && (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[{ label: "10 Questions", sub: "per attempt" }, { label: "4 Options", sub: "per question" }, { label: "Score + Review", sub: "after quiz" }].map((f, i) => (
                  <div key={i} className="rounded-xl p-3" style={{ background: "#fff", border: "1px solid #ffedd5" }}>
                    <p className="text-sm font-semibold" style={{ color: "#f57c28" }}>{f.label}</p>
                    <p className="text-xs mt-0.5" style={{ color: "#fb923c" }}>{f.sub}</p>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="mb-4 text-xs px-3 py-2 rounded-lg text-left"
                style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>
                {error}
              </div>
            )}

            <button onClick={handleGenerate} disabled={loading}
              className="flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-semibold mx-auto disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#f57c28,#fb923c)", color: "#fff", boxShadow: "0 8px 24px rgba(245,124,40,0.35)" }}>
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Generating...</>
                : <><Sparkles size={16} /> {practiceHistory.length > 0 ? "Generate New Quiz" : "Generate Quiz"}</>
              }
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* =============================================
     PHASE: Results
  ============================================= */
  if (phase === "results") {
    const score = calcScore();
    const total = questions.length;
    const pct = Math.round((score / total) * 100);
    const skipped = total - Object.keys(submitted).length;
    const wrong = Object.keys(submitted).length - score;

    const grade = pct >= 80
      ? { label: "Excellent!", color: "#16a34a", bg: "#dcfce7", border: "#86efac" }
      : pct >= 60
        ? { label: "Good job!", color: "#f57c28", bg: "#fff7ed", border: "#fed7aa" }
        : pct >= 40
          ? { label: "Keep practising", color: "#ca8a04", bg: "#fef9c3", border: "#fde68a" }
          : { label: "Needs revision", color: "#dc2626", bg: "#fee2e2", border: "#fca5a5" };

    return (
      <div className="h-full overflow-y-auto"
        style={{ background: "linear-gradient(160deg,#f8f7ff,#fff7ed)" }}>
        <div className="max-w-xl mx-auto px-6 py-8">

          {/* Score card */}
          <div className="rounded-2xl p-6 mb-5 text-center"
            style={{ background: "#fff", border: "1px solid #ede9fe", boxShadow: "0 4px 24px rgba(99,82,220,0.08)" }}>
            <div style={{ height: 3, background: "linear-gradient(90deg,#6352dc,#f57c28)", borderRadius: 2, marginBottom: 20 }} />
            <div className="flex justify-center mb-4">
              <ScoreRing score={score} total={total} />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-3"
              style={{ background: grade.bg, border: `1px solid ${grade.border}` }}>
              <Trophy size={14} style={{ color: grade.color }} />
              <span className="text-sm font-semibold" style={{ color: grade.color }}>{grade.label}</span>
            </div>

            {/* Breakdown */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { label: "Correct", value: score, color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
                { label: "Wrong", value: wrong, color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
                { label: "Skipped", value: skipped, color: "#8b83c4", bg: "#f5f3ff", border: "#ede9fe" },
              ].map(({ label, value, color, bg, border }) => (
                <div key={label} className="rounded-xl py-3"
                  style={{ background: bg, border: `1px solid ${border}` }}>
                  <p style={{ fontSize: 24, fontWeight: 700, color }}>{value}</p>
                  <p style={{ fontSize: 12, fontWeight: 500, color, opacity: 0.8, marginTop: 2 }}>{label}</p>
                </div>
              ))}
            </div>

            <p className="text-xs mt-4" style={{ color: "#a78bfa" }}>
              Attempt #{attemptNum}
              {practiceHistory.length > 1 && ` · Previous best: ${Math.max(...practiceHistory.slice(0, -1).map(h => Math.round((h.score / h.total) * 100)))}%`}
            </p>
          </div>

          {/* Question review */}
          <p className="text-sm font-semibold mb-3" style={{ color: "#1e1b4b" }}>Question Review</p>
          <div className="space-y-3 mb-6">
            {questions.map((q, i) => {
              const correct = isCorrectAnswer(i);
              const wasSubmitted = submitted[i];
              return (
                <div key={i} className="rounded-xl p-4"
                  style={{
                    background: "#fff",
                    border: `1.5px solid ${correct && wasSubmitted ? "#bbf7d0" : wasSubmitted ? "#fecaca" : "#ede9fe"}`,
                  }}>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {correct && wasSubmitted
                        ? <CheckCircle size={16} style={{ color: "#16a34a" }} />
                        : wasSubmitted
                          ? <XCircle size={16} style={{ color: "#dc2626" }} />
                          : <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#e0e7ff", border: "2px solid #c7d2fe" }} />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium mb-1.5" style={{ color: "#1e1b4b" }}>
                        Q{i + 1}. {q.question}
                      </p>
                      {wasSubmitted && (
                        <div className="space-y-1">
                          {!correct && userAnswers[i] !== undefined && (
                            <p className="text-xs" style={{ color: "#dc2626" }}>
                              Your answer: {q.options[userAnswers[i]]}
                            </p>
                          )}
                          <p className="text-xs font-medium" style={{ color: "#16a34a" }}>
                            Correct: {q.correctAnswer}
                          </p>
                          {q.explanation && (
                            <p className="text-xs mt-1 leading-relaxed" style={{ color: "#8b83c4" }}>
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      )}
                      {!wasSubmitted && (
                        <p className="text-xs" style={{ color: "#a78bfa" }}>Not attempted</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button onClick={handleRetake}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium"
              style={{ background: "#f3f0ff", color: "#6352dc", border: "1.5px solid #ede9fe" }}>
              <RotateCcw size={15} /> Retake Same
            </button>
            <button onClick={() => setPhase("empty")}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold"
              style={{ background: "linear-gradient(135deg,#f57c28,#fb923c)", color: "#fff", boxShadow: "0 4px 14px rgba(245,124,40,0.3)" }}>
              <Sparkles size={15} /> New Questions
            </button>
          </div>

        </div>
      </div>
    );
  }

  /* =============================================
     PHASE: Quiz (question by question)
  ============================================= */
  const q = questions[currentIndex];
  const selectedOption = userAnswers[currentIndex];
  const isSubmitted = submitted[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const runningScore = calcScore();

  const diffColor = {
    easy: { bg: "#dcfce7", text: "#16a34a" },
    medium: { bg: "#fef9c3", text: "#ca8a04" },
    hard: { bg: "#fee2e2", text: "#dc2626" },
  }[q?.difficulty?.toLowerCase()] || { bg: "#f3f4f6", text: "#6b7280" };

  return (
    <div className="h-full flex flex-col overflow-hidden"
      style={{ background: "linear-gradient(160deg,#f8f7ff,#fff7ed)" }}>

      {/* Header */}
      <div className="px-6 py-4 flex-shrink-0"
        style={{ borderBottom: "1px solid #ffedd5", background: "#fff" }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Target size={14} style={{ color: "#f57c28" }} />
            <span className="text-sm font-semibold" style={{ color: "#431407" }}>
              Question {currentIndex + 1} / {questions.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}>
              <CheckCircle size={11} style={{ color: "#16a34a" }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: "#16a34a" }}>{runningScore} correct</span>
            </div>
            <span style={{ fontSize: 10, color: "#a78bfa" }}>#{attemptNum}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 5, background: "#ffedd5", borderRadius: 3, overflow: "hidden", marginBottom: 8 }}>
          <div style={{
            height: "100%",
            width: `${((currentIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100}%`,
            background: "linear-gradient(90deg,#f57c28,#fbbf24)",
            borderRadius: 3, transition: "width 0.4s ease",
          }} />
        </div>

        {/* Dot indicators — green=correct, red=wrong, orange=current, gray=unanswered */}
        <div className="flex gap-1 justify-center">
          {questions.map((_, i) => {
            const isDone = submitted[i];
            const isRight = isDone && isCorrectAnswer(i);
            const isWrong = isDone && !isCorrectAnswer(i);
            const isCurrent = i === currentIndex;
            return (
              <button key={i} onClick={() => setCurrentIndex(i)} style={{
                width: isCurrent ? 20 : 7, height: 7, borderRadius: 4,
                border: "none", cursor: "pointer", padding: 0,
                transition: "all 0.3s ease",
                background: isRight ? "#86efac" : isWrong ? "#fca5a5" : isCurrent ? "#f57c28" : "#ffedd5",
              }} />
            );
          })}
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="max-w-2xl mx-auto">

          {/* Question */}
          <div className="rounded-2xl p-5 mb-4"
            style={{ background: "#fff", border: "1.5px solid #ffedd5", boxShadow: "0 4px 20px rgba(245,124,40,0.07)" }}>
            <div style={{ height: 3, background: "linear-gradient(90deg,#f57c28,#fbbf24)", borderRadius: 2, marginBottom: 14 }} />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#fb923c" }}>
                Question {currentIndex + 1}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: diffColor.bg, color: diffColor.text }}>
                {q?.difficulty || "medium"}
              </span>
            </div>
            <p className="text-base font-medium leading-relaxed" style={{ color: "#1e1b4b" }}>
              {q?.question}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-2.5 mb-4">
            {q?.options?.map((option, oi) => {
              const isSelected = selectedOption === oi;
              const isCorrectOpt = isSubmitted && option === q.correctAnswer;
              const isWrongSelected = isSubmitted && isSelected && option !== q.correctAnswer;

              let borderColor = "#ffedd5", bg = "#fff", textColor = "#431407";
              if (isCorrectOpt) { borderColor = "#86efac"; bg = "#f0fdf4"; textColor = "#166534"; }
              else if (isWrongSelected) { borderColor = "#fca5a5"; bg = "#fef2f2"; textColor = "#991b1b"; }
              else if (isSelected && !isSubmitted) { borderColor = "#f57c28"; bg = "#fff7ed"; textColor = "#c2410c"; }

              return (
                <button key={oi} onClick={() => handleSelect(oi)} disabled={isSubmitted}
                  className="w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl transition-all"
                  style={{
                    background: bg, border: `1.5px solid ${borderColor}`,
                    cursor: isSubmitted ? "default" : "pointer",
                    transform: isSelected && !isSubmitted ? "scale(1.005)" : "scale(1)",
                  }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: isCorrectOpt ? "#bbf7d0" : isWrongSelected ? "#fecaca" : isSelected ? "#fed7aa" : "#fff7ed",
                    border: `1.5px solid ${isCorrectOpt ? "#4ade80" : isWrongSelected ? "#f87171" : isSelected ? "#f57c28" : "#ffedd5"}`,
                  }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: isCorrectOpt ? "#166534" : isWrongSelected ? "#991b1b" : isSelected ? "#c2410c" : "#fb923c" }}>
                      {["A", "B", "C", "D"][oi]}
                    </span>
                  </div>
                  <span className="text-sm flex-1" style={{ color: textColor }}>{option}</span>
                  {isCorrectOpt && <CheckCircle size={15} style={{ color: "#16a34a", flexShrink: 0 }} />}
                  {isWrongSelected && <XCircle size={15} style={{ color: "#dc2626", flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>

          {/* Explanation after submit */}
          {isSubmitted && q?.explanation && (
            <div className="rounded-xl px-4 py-3 mb-4"
              style={{
                background: isCorrectAnswer(currentIndex) ? "#f0fdf4" : "#fef2f2",
                border: `1px solid ${isCorrectAnswer(currentIndex) ? "#bbf7d0" : "#fecaca"}`,
              }}>
              <p className="text-xs font-semibold mb-1"
                style={{ color: isCorrectAnswer(currentIndex) ? "#16a34a" : "#dc2626" }}>
                {isCorrectAnswer(currentIndex) ? "Correct!" : "Incorrect — here's why:"}
              </p>
              <p className="text-sm leading-relaxed"
                style={{ color: isCorrectAnswer(currentIndex) ? "#166534" : "#991b1b" }}>
                {q.explanation}
              </p>
            </div>
          )}

          {/* Nav buttons */}
          <div className="flex items-center gap-3">
            <button onClick={handlePrev} disabled={currentIndex === 0}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-30"
              style={{ background: "#fff", color: "#f57c28", border: "1.5px solid #ffedd5" }}>
              <ChevronLeft size={16} /> Prev
            </button>

            {!isSubmitted ? (
              <button onClick={handleSubmit} disabled={selectedOption === undefined}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
                style={{
                  background: selectedOption !== undefined ? "linear-gradient(135deg,#f57c28,#fb923c)" : "#ffedd5",
                  color: selectedOption !== undefined ? "#fff" : "#fb923c",
                  boxShadow: selectedOption !== undefined ? "0 4px 14px rgba(245,124,40,0.3)" : "none",
                }}>
                Submit Answer
              </button>
            ) : (
              <button onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  background: isLast ? "linear-gradient(135deg,#6352dc,#7c6ef0)" : "linear-gradient(135deg,#f57c28,#fb923c)",
                  color: "#fff",
                  boxShadow: "0 4px 14px rgba(99,82,220,0.2)",
                }}>
                {isLast ? <><Trophy size={15} /> See Results</> : <>Next Question <ChevronRight size={15} /></>}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default QuizzesTab;