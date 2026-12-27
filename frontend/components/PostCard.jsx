import React, { useState } from "react";
import FollowButton from "./FollowButton.jsx";
import Avatar from "./Avatar.jsx";
import Icon from "./Icon.jsx";
import { request, base } from "../services/api.js";

export default function PostCard({ post: p, name, open, update, following }) {
  const [show, setShow] = useState(false),
    [people, setPeople] = useState(false),
    [text, setText] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const liked = p.likes.includes(name);
  async function interact(comment) {
    if (!name) return open();
    setBusy(true);
    setError("");
    try {
      const path = "/posts/" + p._id;
      const updated = comment
        ? await request(path + "/comments", "POST", { text })
        : await request(path + "/like", "PUT", { liked: !liked });
      update(updated);
      if (comment) setText("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="card">
      <div className="row">
        <Avatar name={p.author} />
        <div>
          <strong>{p.author}</strong>
          <small>
            {new Date(p.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </small>
        </div>
        {name !== p.author && (
          <FollowButton author={p.author} following={following} />
        )}
        <span className="push" title="Public">
          <Icon name="globe" />
        </span>
      </div>
      {p.text && <p className="copy">{p.text}</p>}
      {p.hasImage && (
        <img
          loading="lazy"
          className="media"
          alt={"Photo by " + p.author}
          src={base + "/posts/" + p._id + "/image"}
        />
      )}
      <div className="row actions">
        <button
          disabled={busy}
          aria-pressed={liked}
          className={liked ? "liked" : ""}
          onClick={() => interact(false)}
        >
          <Icon name="heart" fill={liked} />
          {liked ? "Liked" : "Like"} · {p.likes.length}
        </button>
        <button aria-expanded={show} onClick={() => setShow(!show)}>
          <Icon name="chat" />
          Comments · {p.comments.length}
        </button>
        {p.likes.length > 0 && (
          <button
            className="who"
            aria-expanded={people}
            onClick={() => setPeople(!people)}
          >
            View likes
          </button>
        )}
      </div>
      {people && <p>Liked by {p.likes.join(", ")}</p>}
      {show && (
        <div className="thread">
          {p.comments.map((c) => (
            <p key={c._id}>
              <b>{c.author}</b> {c.text}
            </p>
          ))}
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              interact(true);
            }}
          >
            <input
              aria-label="Comment"
              placeholder="Write a comment…"
              maxLength={500}
              value={text}
              disabled={busy}
              onChange={(e) => setText(e.target.value)}
            />
            <button
              className="primary"
              aria-label="Send comment"
              disabled={busy || !text.trim()}
            >
              <Icon name="send" />
            </button>
          </form>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}
