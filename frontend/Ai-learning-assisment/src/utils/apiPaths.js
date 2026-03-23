export const API_PATHS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    GET_PROFILE: "/auth/profile",
    UPDATE_PROFILE: "/auth/profile",
    CHANGE_PASSWORD: "/auth/change-password",
  },

  DOCUMENTS: {
    GET_DOCUMENTS: "/documents",
    UPLOAD: "/documents",
    GET_DOCUMENT_BY_ID: (id) => `/documents/${id}`,
    UPDATE_DOCUMENT: (id) => `/documents/${id}`,
    DELETE_DOCUMENT: (id) => `/documents/${id}`,
  },

  AI: {
    GENERATE_FLASHCARDS: "/ai/generate-flashcards",
    GENERATE_QUIZ: "/ai/generate-quiz",
    GENERATE_SUMMARY: "/ai/generate-summary",
    CHAT: "/ai/chat",
    EXPLAIN_CONCEPT: "/ai/explain",            // ✅ ADD THIS
    GET_CHAT_HISTORY: (documentId) => `/ai/chat-history/${documentId}`,
  },

  FLASHCARDS: {
    GET_ALL_FLASHCARDS_SETS: "/flashcards",            // ✅ removed /api/
    GET_FLASCARDS_FOR_DOC: (documentId) => `/flashcards/doc/${documentId}`,
    REVIEW_FLASHCARD: (cardId) => `/flashcards/${cardId}/review`,
    TOGGLE_STAR: (cardId) => `/flashcards/${cardId}/star`,
    DELETE_FLASHCARD: (id) => `/flashcards/${id}`,
  },

  QUIZZES: {
    GET_QUIZZES_FOR_DOC: (documentId) => `/quizzes/doc/${documentId}`,  // ✅ removed /api/
    GET_QUIZ_BY_ID: (id) => `/quizzes/quiz/${id}`,
    SUBMIT_QUIZ: (id) => `/quizzes/${id}/submit`,
    GET_QUIZ_RESULT: (id) => `/quizzes/${id}/result`,
    DELETE_QUIZ: (id) => `/quizzes/${id}`,
  },

  PROGRESS: {
    GET_DASHBOARD: "/progress/dashboard",              // ✅ removed /api/
  },
};