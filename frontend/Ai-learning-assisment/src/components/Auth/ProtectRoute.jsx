import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AppLayout from "../layouts/AppLayout"; // cleaner path

const ProtectRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  // Wait for auth check
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Render protected layout + page
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
};

export default ProtectRoute;