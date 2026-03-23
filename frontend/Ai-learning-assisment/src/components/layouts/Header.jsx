import React from "react";
import { Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Header = ({ title = "Dashboard" }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || { name: "User" };

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">

      {/* Left: Page Title */}
      <h1 className="text-xl font-bold text-gray-800 md:text-2xl">{title}</h1>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">

        {/* Notification Bell */}
        <button className="relative p-2 rounded-full hover:bg-gray-100 transition text-gray-500">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Avatar + Name */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold shadow">
            {initials}
          </div>
          <span className="hidden md:block text-sm font-medium text-gray-700">
            {user.name}
          </span>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all"
        >
          <LogOut size={16} />
          <span className="hidden md:block">Logout</span>
        </button>

      </div>
    </header>
  );
};

export default Header;