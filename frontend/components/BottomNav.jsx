import React from "react";
import Icon from "./Icon.jsx";
import { jump } from "../utils/navigation.js";

export default function BottomNav({ filter, go, onHome }) {
  return (
    <>
      <button
        aria-label="Create a post"
        className="primary fab"
        onClick={() => jump("compose")}
      >
        <Icon name="plus" />
      </button>
      <nav aria-label="Social navigation">
        <button onClick={onHome}>
          <Icon name="home" />
          Home
        </button>
        <button
          className={filter === "Following" ? "active" : ""}
          onClick={() => go("Following")}
        >
          <Icon name="people" />
          Following
        </button>
        <button
          className={
            ["My Posts", "Liked", "Following"].includes(filter) ? "" : "active"
          }
          onClick={() => go("All Posts")}
        >
          <Icon name="globe" />
          Social
        </button>
        <button
          className={filter === "Liked" ? "active" : ""}
          onClick={() => go("Liked")}
        >
          <Icon name="heart" />
          Likes
        </button>
        <button
          className={filter === "My Posts" ? "active" : ""}
          onClick={() => go("My Posts")}
        >
          <Icon name="user" />
          My posts
        </button>
      </nav>
    </>
  );
}
