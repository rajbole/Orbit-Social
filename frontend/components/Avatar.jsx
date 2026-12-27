import React from "react";
import Icon from "./Icon.jsx";

export default function Avatar({ name }) {
  return (
    <span
      className="avatar"
      style={{
        "--tone": name ? [218, 163, 267, 12][name.charCodeAt(0) % 4] : 220,
      }}
    >
      {name ? name.slice(0, 2).toUpperCase() : <Icon name="user" />}
    </span>
  );
}
