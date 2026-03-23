import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

const Layout = ({ children, pageTitle }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Page Area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top padding on mobile to account for fixed top bar */}
        <div className="md:hidden h-14" />

        {/* Header */}
        <Header title={pageTitle} />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;