import Document from "../models/Document.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import ChatHistory from "../models/ChatHistory.js";

import * as geminiService from "../utils/geminiserver.js";
import { findRelevantChunks } from "../utils/textChunker.js";

/* =========================================================
   Generate Flashcards
========================================================= */
export const generateFlashcards = async (req, res, next) => {
  try {
    const { documentId, count = 10 } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required",
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userid: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const cards = await geminiService.generateFlashcards(
      document.extractedText,
      parseInt(count)
    );

    // ✅ FIXED: upsert instead of create — no duplicate key error on regenerate
    const flashcardSet = await Flashcard.findOneAndUpdate(
      {
        userid: req.user._id,
        documentId: document._id,
      },
      {
        userid: req.user._id,
        documentId: document._id,
        cards: cards.map((card) => ({
          question: card.question,
          answer: card.answer,
          difficulty: card.difficulty,
          reviewCount: 0,
          isstarred: false,
        })),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: flashcardSet,
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   Generate Quiz
========================================================= */
export const generateQuiz = async (req, res, next) => {
  try {
    const { documentId, numQuestion = 5, title } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Document ID is required",
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userid: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const quizQuestions = await geminiService.generateQuiz(
      document.extractedText,
      parseInt(numQuestion)
    );

    // ✅ FIXED: upsert instead of create — no duplicate key error on regenerate
    const quiz = await Quiz.findOneAndUpdate(
      {
        userid: req.user._id,
        documentId: document._id,
      },
      {
        userid: req.user._id,
        documentId: document._id,
        title: title || `${document.title} Quiz`,
        questions: quizQuestions,
        totalQuestions: quizQuestions.length,
        userAnswers: [],
        score: 0,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: quiz,
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   Generate Summary
========================================================= */
export const generateSummary = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    const document = await Document.findOne({
      _id: documentId,
      userid: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const summary = await geminiService.generateSummary(document.extractedText);

    res.status(200).json({
      success: true,
      data: {
        documentId: document._id,
        title: document.title,
        summary,
      },
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   Chat With Document
========================================================= */
export const chat = async (req, res, next) => {
  try {
    const { documentId, message } = req.body;

    if (!documentId || !message) {
      return res.status(400).json({
        success: false,
        message: "Document ID and message are required",
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userid: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const relevantChunks = findRelevantChunks(document.chunks, message, 3);
    const chunkIndices = relevantChunks.map((c) => c.chunkIndex);

    let chatHistory = await ChatHistory.findOne({
      userid: req.user._id,
      documentId,
    });

    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        userid: req.user._id,
        documentId,
        messages: [],
      });
    }

    const answer = await geminiService.chatWithContext(message, relevantChunks);

    chatHistory.messages.push(
      {
        role: "user",
        content: message,
        timestamp: new Date(),
      },
      {
        role: "assistant",
        content: answer,
        timestamp: new Date(),
        relevantChunks: chunkIndices,
      }
    );

    await chatHistory.save();

    res.status(200).json({
      success: true,
      data: {
        question: message,
        answer,
      },
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   Explain Concept
========================================================= */
export const explainConcept = async (req, res, next) => {
  try {
    const { documentId, concept } = req.body;

    const document = await Document.findOne({
      _id: documentId,
      userid: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const relevantChunks = findRelevantChunks(document.chunks, concept, 3);

    // ✅ FIXED: was c.content — chunks use c.context
    const context = relevantChunks.map((c) => c.context).join("\n");

    const explanation = await geminiService.explainConcept(concept, context);

    res.status(200).json({
      success: true,
      data: {
        concept,
        explanation,
      },
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   Get Chat History
========================================================= */
export const getChatHistory = async (req, res, next) => {
  try {
    const { documentId } = req.params;

    const chatHistory = await ChatHistory.findOne({
      userid: req.user._id,
      documentId,
    });

    if (!chatHistory) {
      return res.status(200).json({
        success: true,
        data: { messages: [] },
      });
    }

    res.status(200).json({
      success: true,
      data: chatHistory,
    });

  } catch (error) {
    next(error);
  }
};