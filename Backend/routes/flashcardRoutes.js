import express from "express";
import {
  getFlashcards,
  getAllFlashcards,
  reviewFlashcards,
  toggleStarFlashcard,
  deleteFlashcard,
} from "../controllers/flashcardController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

// GET all flashcards
router.get("/", getAllFlashcards);

// GET flashcards for a document
router.get("/:documentId", getFlashcards);

// REVIEW flashcard
router.post("/:cardId/review", reviewFlashcards);

// STAR / UNSTAR flashcard
router.post("/:cardId/star", toggleStarFlashcard);

// DELETE flashcard
router.delete("/:cardId", deleteFlashcard);

export default router;