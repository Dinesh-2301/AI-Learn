import axiosInstance from "../utils/axiosinstance.js";
import { API_PATHS } from "../utils/apiPaths.js";

// Get all flashcard sets
const getAllFlashcards = async () => {
  try {
    const response = await axiosInstance.get(
      API_PATHS.FLASHCARDS.GET_ALL_FLASHCARDS_SETS
    );

    return response.data?.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch flashcards" };
  }
};

const getFlashcardForDocument = async (documentId) => {
  try {
    const response = await axiosInstance.get(
      API_PATHS.FLASHCARDS.GET_FLASHCARDS_FOR_DOCUMENT(documentId)
        );
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "Failed to fetch flashcards for document" };
    }
};

const reviewFlashcard = async (cardId, cardIndex) => {
    try {
        const response = await axiosInstance.post(API_PATHS.FLASHCARDS.REVIEW_FLASHCARD(cardId, cardIndex));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "Failed to review flashcard" };
    }
};

const reviewFlascard = async (cardId, cardIndex) => {
    try {
        const response = await axiosInstance.post(API_PATHS.FLASHCARDS.REVIEW_FLASHCARD(cardId, cardIndex));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "Failed to review flashcard" };
    }
};

const toggleStar = async (cardId) => {
    try {
        const response = await axiosInstance.post(API_PATHS.FLASHCARDS.TOGGLE_STAR(cardId));
        return response.data;
    }
    catch (error) {
        throw error.response?.data || { message: "Failed to toggle star" };
    }
};

const deleteFlashcardSet = async (id) => {
    try {
        const response = await axiosInstance.delete(API_PATHS.FLASHCARDS.DELETE_FLASHCARD_SET(id));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "Failed to delete flashcard set" };
    }
};


const flashcardService = {
    getAllFlashcards,
    getFlashcardForDocument,
    reviewFlashcard,
    toggleStar,
    deleteFlashcardSet,
};

export default flashcardService;
