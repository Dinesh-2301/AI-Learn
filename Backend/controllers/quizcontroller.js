import Quiz from "../models/Quiz.js";

/* =========================================
   Get all quizzes for a document
========================================= */
export const getQuizzes = async (req, res, next) => {
  try {

    const quizzes = await Quiz.find({
      userid: req.user._id,
      documentId: req.params.documentId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });

  } catch (error) {
    next(error);
  }
};


/* =========================================
   Get quiz by ID
========================================= */
export const getQuizById = async (req, res, next) => {
  try {

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userid: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    res.status(200).json({
      success: true,
      data: quiz
    });

  } catch (error) {
    next(error);
  }
};


/* =========================================
   Submit quiz answers
========================================= */
export const submitQuiz = async (req, res, next) => {
  try {

    const { answers } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be an array"
      });
    }

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userid: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    if (quiz.completedAt) {
      return res.status(400).json({
        success: false,
        message: "Quiz already submitted"
      });
    }

    let correctCount = 0;
    const userAnswers = [];

    answers.forEach(answer => {

      const { questionIndex, selectedAnswer } = answer;

      if (questionIndex < quiz.questions.length) {

        const question = quiz.questions[questionIndex];

        const isCorrect = question.correctAnswer === selectedAnswer;

        if (isCorrect) correctCount++;

        userAnswers.push({
          questionIndex,
          selectedAnswer,
          isCorrect
        });

      }

    });

    const score = (correctCount / quiz.totalQuestions) * 100;

    quiz.userAnswers = userAnswers;
    quiz.score = score;
    quiz.completedAt = new Date();

    await quiz.save();

    res.status(200).json({
      success: true,
      data: {
        quizId: quiz._id,
        score,
        correctCount,
        totalQuestions: quiz.totalQuestions,
        percentage: score,
        userAnswers
      }
    });

  } catch (error) {
    next(error);
  }
};


/* =========================================
   Get quiz results
========================================= */
export const getQuizResults = async (req, res, next) => {
  try {

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userid: req.user._id
    }).populate("documentId", "title");

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    const detailedResults = quiz.questions.map((question, index) => {

      const userAnswer = quiz.userAnswers.find(
        ans => ans.questionIndex === index
      );

      return {
        questionIndex: index,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        selectedAnswer: userAnswer ? userAnswer.selectedAnswer : null,
        isCorrect: userAnswer ? userAnswer.isCorrect : false,
        explanation: question.explanation
      };

    });

    res.status(200).json({
      success: true,
      data: {
        quiz: {
          id: quiz._id,
          title: quiz.title,
          document: quiz.documentId,
          score: quiz.score,
          totalQuestions: quiz.totalQuestions,
          completedAt: quiz.completedAt
        },
        results: detailedResults
      }
    });

  } catch (error) {
    next(error);
  }
};


/* =========================================
   Delete quiz
========================================= */
export const deleteQuiz = async (req, res, next) => {
  try {

    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userid: req.user._id
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    await quiz.deleteOne();

    res.status(200).json({
      success: true,
      message: "Quiz deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};