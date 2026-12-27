import React from "react";
import Icon from "./Icon.jsx";
import Avatar from "./Avatar.jsx";
import { jump } from "../utils/navigation.js";

export default function SearchBar({ query, search, name }) {
  return (
    <form
      className="row search"
      onSubmit={(e) => {
        e.preventDefault();
        jump("feed");
      }}
    >
      <input
        type="search"
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder="Search users or posts…"
        aria-label="Search users or posts"
      />
      <button className="primary" aria-label="Search">
        <Icon name="search" />
      </button>
      <span title={name || "Guest"}>
        <Avatar name={name} />
      </span>
    </form>
  );
}
