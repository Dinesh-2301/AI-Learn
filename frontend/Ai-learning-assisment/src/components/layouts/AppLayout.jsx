import React from "react";

const AppLayout = ({ children }) => {
  return (
    <div>
      <header style={{ padding: "10px", background: "#eee" }}>
        <h2>AI Learning Assessment</h2>
      </header>

      <main style={{ padding: "20px" }}>
        {children}
      </main>
    </div>
  );
};

export default AppLayout;