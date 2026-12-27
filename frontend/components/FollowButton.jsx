import React from "react";
export default function FollowButton({ author, following }) {
  const active = following.names.includes(author);
  return (
    <button
      className="follow"
      disabled={following.busy || !!following.error}
      aria-pressed={active}
      aria-label={(active ? "Unfollow " : "Follow ") + author}
      title={active ? "Unfollow" : "Follow"}
      onClick={() => following.sync(author)}
    >
      {active ? "Following" : "+ Follow"}
    </button>
  );
}
