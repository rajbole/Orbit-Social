import React, { useState } from "react";

export default function ThemeButton() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  function changeTheme() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem("orbit-theme", theme);
    } catch {
      /* Theme still works when browser storage is restricted. */
    }
  }
  return (
    <button
      type="button"
      className="theme"
      onClick={changeTheme}
      aria-label={label}
      title={label}
    >
      <svg
        aria-hidden="true"
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        {dark ? (
          <path d="M21 14A9.4 9.4 0 0 1 10 3 9.25 9.25 0 1 0 21 14Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="5" />
            <path
              d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3m11.4 11.4L20 20M4 20l2.3-2.3M17.7 6.3 20 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </button>
  );
}
