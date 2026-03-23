import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

if (!process.env.GOOGLE_GENAI_API_KEY) {
  console.warn("Warning: GOOGLE_GENAI_API_KEY is not set.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY });

/* =========================================================
   Generate Flashcards
========================================================= */
export const generateFlashcards = async (text, count = 10) => {
  const prompt = `Generate exactly ${count} educational flashcards from the following text.
Format each flashcard as:
Q:[clear, specific question]
A:[concise, accurate answer]
D:[easy, medium, or hard]

Separate each flashcard with "---"

Text:
${text.substring(0, 8000)}`; // ✅ 8000 chars for better coverage

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });

    const flashcards = [];
    const cards = response.text.split("---").filter(c => c.trim());

    for (const card of cards) {
      let question = "", answer = "", difficulty = "medium";
      for (const line of card.split("\n")) {
        const t = line.trim();
        if (t.startsWith("Q:")) question = t.substring(2).trim();
        else if (t.startsWith("A:")) answer = t.substring(2).trim();
        else if (t.startsWith("D:")) {
          const d = t.substring(2).trim().toLowerCase();
          if (["easy", "medium", "hard"].includes(d)) difficulty = d;
        }
      }
      if (question && answer) flashcards.push({ question, answer, difficulty });
    }

    return flashcards.slice(0, count);
  } catch (error) {
    console.error("Error generating flashcards:", error);
    throw new Error("Failed to generate flashcards");
  }
};

/* =========================================================
   Generate Quiz — 10 questions
========================================================= */
export const generateQuiz = async (text, numquestion = 10) => {
  const prompt = `Generate exactly ${numquestion} multiple-choice quiz questions from the following text.
Each question must have exactly 4 options.
Format each question strictly as:
Q:[Question text]
Q1:[option 1]
Q2:[option 2]
Q3:[option 3]
Q4:[option 4]
C:[correct option text - must exactly match one of Q1-Q4]
E:[Brief one-sentence explanation]
D:[difficulty - easy, medium, or hard]

Separate each question with "---"
Do not add any extra text or numbering outside this format.

Text:
${text.substring(0, 8000)}`; // ✅ 8000 chars gives enough content for 10 questions

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });

    const questions = [];
    const blocks = response.text.split("---").filter(q => q.trim());

    for (const block of blocks) {
      let question = "",
        options = [],
        correctAnswer = "",
        difficulty = "medium",
        explanation = "";

      for (const line of block.split("\n")) {
        const t = line.trim();
        if (t.startsWith("Q:") && !t.match(/^Q\d:/)) {
          question = t.substring(2).trim();
        } else if (t.match(/^Q\d:/)) {
          options.push(t.substring(3).trim());
        } else if (t.startsWith("C:")) {
          correctAnswer = t.substring(2).trim();
        } else if (t.startsWith("E:")) {
          explanation = t.substring(2).trim();
        } else if (t.startsWith("D:")) {
          const d = t.substring(2).trim().toLowerCase();
          if (["easy", "medium", "hard"].includes(d)) difficulty = d;
        }
      }

      if (question && options.length === 4 && correctAnswer) {
        questions.push({ question, options, correctAnswer, difficulty, explanation });
      }
    }

    console.log(`✅ Generated ${questions.length}/${numquestion} quiz questions`);
    return questions.slice(0, numquestion);
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz questions");
  }
};

/* =========================================================
   Generate Summary
========================================================= */
export const generateSummary = async (text) => {
  const prompt = `Summarize the following text in a concise and informative manner. Use bullet points for key topics.

Text:
${text.substring(0, 20000)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating summary:", error);
    throw new Error("Failed to generate summary");
  }
};

/* =========================================================
   Chat With Context
========================================================= */
export const chatWithContext = async (question, chunks) => {
  const contextText = chunks
    .map((c, i) => `Chunk ${i + 1}:\n${c.context || c.text || ""}`)
    .join("\n\n");

  const prompt = `You are an AI assistant that helps answer questions based on the provided document context. Use the following chunks of text to answer the question as accurately as possible. If the information is not available in the context, say you don't know.

Context:
${contextText}

Question:
${question}

Answer:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to generate response");
  }
};

/* =========================================================
   Explain Concept
========================================================= */
export const explainConcept = async (concept, context) => {
  const prompt = `You are an AI assistant that explains concepts based on document context. Explain the concept "${concept}" clearly and concisely using the context below. If not available in the context, use your general knowledge.

Context:
${context.substring(0, 10000)}

Concept to explain: ${concept}

Explanation:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error explaining concept:", error);
    throw new Error("Failed to explain concept");
  }
};