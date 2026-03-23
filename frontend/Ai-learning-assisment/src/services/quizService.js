import axiosInstance from "../utils/axiosinstance.js";
import { API_PATHS } from "../utils/apiPaths.js";

const getQuizForDocument = async (documentId) => {
  try {
    const response = await axiosInstance.get(
      API_PATHS.QUIZ.GET_QUIZZES_FOR_DOCUMENT(documentId)
    );
    return response.data?.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch quiz for document" };
  }
};

// Get quiz by ID
const getQuizById = async (quizId) => {
  try {
    const response = await axiosInstance.get(
      API_PATHS.QUIZ.GET_QUIZ_BY_ID(quizId)
    );

    return response.data?.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch quiz details" };
  }
};

const submitQuiz = async (quizId, answers) => {
  try {
    const response = await axiosInstance.post(
      API_PATHS.QUIZ.SUBMIT_QUIZ(quizId),
      { answers }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to submit quiz" };
  }
};

const getQuizResults = async (quizId) => {
  try {
    const response = await axiosInstance.get(
      API_PATHS.QUIZ.GET_QUIZ_RESULTS(quizId)
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch quiz results" };
  }
};

const deleteQuiz = async (quizId) => {
    try {
        const response = await axiosInstance.delete(API_PATHS.QUIZ.DELETE_QUIZ(quizId));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "Failed to delete quiz" };
    }
};

const quizService = {
    getQuizForDocument,
    getQuizById,
    submitQuiz,
    getQuizResults,
    deleteQuiz,
};

export default quizService;
