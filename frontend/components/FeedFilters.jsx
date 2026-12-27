import React from "react";
import Icon from "./Icon.jsx";

export default function FeedFilters({ filter, choose, loading, refresh }) {
  return (
    <div className="row tools">
      <div className="filters">
        {[
          "All Posts",
          "Following",
          "Most Liked",
          "Most Commented",
          "My Posts",
          "Liked",
        ].map((v) => (
          <button key={v} aria-pressed={filter === v} onClick={() => choose(v)}>
            {v}
          </button>
        ))}
      </div>
      <button
        className="refresh"
        disabled={loading}
        aria-label="Refresh"
        onClick={refresh}
      >
        <Icon name="refresh" />
      </button>
    </div>
  );
}
