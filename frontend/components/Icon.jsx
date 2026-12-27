import React from "react";

const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  home: "M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",
  plus: "M12 4v16M4 12h16",
  people:
    "M2 21v-2a6 5 0 0 1 12 0v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a4 4 0 0 1 0 7m1 3q5 1 5 7",
  heart: "M12 21 3 12C-3 5 7 -1 12 6 17 -1 27 5 21 12Z",
  chat: "M21 11.5a9 9 0 0 1-12.8 8.2L3 21l1.4-5.2A9 9 0 1 1 21 11.5Z",
  photo:
    "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l6-6 5 5 3-3 4 4M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
  send: "M3 3l18 9-18 9 3-9ZM6 12h15",
  refresh: "M20 10a8 8 0 1 0 0 5M20 4v6h-6",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18",
  user: "M5 21v-2a7 5 0 0 1 14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
};
export default function Icon({ name, fill = false }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
