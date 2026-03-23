import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, FileText, Layers, User, BookOpen, Menu, X, LogOut,
} from "lucide-react";

const navLinks = [
  { label: "Dashboard",  to: "/dashboard",  icon: LayoutDashboard },
  { label: "Documents",  to: "/documents",  icon: FileText },
 
  { label: "Profile",    to: "/profile",    icon: User },
];

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-indigo-700 text-white px-4 py-3 fixed top-0 left-0 right-0 z-50 shadow-md">
        <div className="flex items-center gap-2 text-xl font-bold">
          <BookOpen size={22} />
          AI Learn
        </div>
        <button onClick={() => setIsOpen(p => !p)} className="p-1 rounded hover:bg-indigo-600 transition">
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-30 md:hidden" onClick={() => setIsOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-indigo-700 text-white flex flex-col z-40
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0 md:static md:flex
      `}>
        {/* Logo */}
        <div className="p-6 text-2xl font-bold border-b border-indigo-500 flex items-center gap-2">
          <BookOpen size={24} />
          AI Learn
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1 p-4 text-sm flex-1">
          {navLinks.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 font-medium " +
                (isActive
                  ? "bg-white text-indigo-700 shadow"
                  : "hover:bg-indigo-600 text-indigo-100")
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-indigo-500">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-sm font-medium text-indigo-200 hover:bg-indigo-600 hover:text-white transition-all"
          >
            <LogOut size={18} />
            Logout
          </button>
          <p className="text-xs text-indigo-400 mt-3 px-1">© 2025 AI Learn</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;