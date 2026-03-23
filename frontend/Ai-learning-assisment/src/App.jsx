import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";   // ✅ FIX

import RegisterPage from "./pages/Auth/Registerpage";
import LoginPage from "./pages/Auth/loginpage";
import DashboardPage from "./pages/Dashboard/Dashboard";
import DocumentsListPage from "./pages/Document/DocumentsListPage";
import DocumentDetailPage from "./pages/Document/DocumentDetailPage";
import FlashcardListPage from "./pages/Flashcads/FlashcardListPage";
import FlashcardCreatePage from "./pages/Flashcads/FlashcardCreatePage";
import QuizTakePage from "./pages/Quizzes/QuizTakePage";
import QuizResultPage from "./pages/Quizzes/QuizResultPage";
import ProfilePage from "./pages/profile/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";

import ProtectRoute from "./components/Auth/protectRoute";

const App = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={
            isAuthenticated
              ? <Navigate to="/dashboard" replace />
              : <Navigate to="/login" replace />
          }
        />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectRoute />}>

          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/documents" element={<DocumentsListPage />} />
          <Route path="/documents/:id" element={<DocumentDetailPage />} />

          <Route path="/flashcards" element={<FlashcardListPage />} />
          <Route path="/flashcards/:id/flashcard" element={<FlashcardCreatePage />} />
          <Route path="/documents/:id/flashcards" element={<FlashcardListPage />} />

          <Route path="/quizzes/:quizId" element={<QuizTakePage />} />
          <Route path="/quizzes/:quizId/results" element={<QuizResultPage />} />

          <Route path="/profile" element={<ProfilePage />} />

        </Route>

        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </BrowserRouter>
  );
};

export default App;