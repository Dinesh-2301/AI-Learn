import Document from "../models/Document.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";

// @desc    Get user learning statistics
// @route   GET /api/progress/dashboard
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {

    const userId = req.user._id;

    // Basic counts
    const totalDocuments = await Document.countDocuments({ userid: userId });
    const totalFlashcardSets = await Flashcard.countDocuments({ userid: userId });
    const totalQuizzes = await Quiz.countDocuments({ userid: userId });
    const completedQuizzes = await Quiz.countDocuments({
      userid: userId,
      completedAt: { $ne: null }
    });

    // Flashcard statistics
    const flashcardStats = await Flashcard.find({ userid: userId });

    let totalFlashcards = 0;
    let reviewedFlashcards = 0;
    let starredFlashcards = 0;

    flashcardStats.forEach((set) => {
      totalFlashcards += set.cards.length;

      reviewedFlashcards += set.cards.filter(
        (card) => card.reviewCount > 0
      ).length;

      starredFlashcards += set.cards.filter(
        (card) => card.isstarred
      ).length;
    });

    // Quiz statistics
    const quizzes = await Quiz.find({
      userid: userId,
      completedAt: { $ne: null }
    });

    const averageScore =
      quizzes.length > 0
        ? Math.round(
            quizzes.reduce((sum, quiz) => sum + quiz.score, 0) /
              quizzes.length
          )
        : 0;

    // Recent activity
    const recentDocuments = await Document.find({ userid: userId })
      .sort({ uploadDate: -1 })
      .limit(5)
      .select("title uploadDate status");

    const recentQuizzes = await Quiz.find({ userid: userId })
      .sort({ completedAt: -1 })
      .limit(5)
      .populate("documentId", "title")
      .select("title score completedAt");

    // Study streak (simple placeholder)
    const studyStreak = Math.floor(Math.random() * 7) + 1;

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalDocuments,
          totalFlashcardSets,
          totalFlashcards,
          reviewedFlashcards,
          starredFlashcards,
          totalQuizzes,
          completedQuizzes,
          averageScore,
          studyStreak
        },
        recentActivity: {
          documents: recentDocuments,
          quizzes: recentQuizzes
        }
      }
    });

  } catch (error) {
    next(error);
  }
};