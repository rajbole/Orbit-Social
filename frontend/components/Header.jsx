import React from "react";

import ThemeButton from "./ThemeButton.jsx";

export default function Header({ user, onAccount }) {
  return (
    <header>
      <div className="row">
        <h1>Social</h1>
        <ThemeButton />
        <button className="soft" onClick={onAccount}>
          {user ? "Sign out" : "Sign in"}
        </button>
      </div>
    </header>
  );
}
