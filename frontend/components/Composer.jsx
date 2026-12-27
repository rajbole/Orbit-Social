import React, { useState, useRef } from "react";
import Icon from "./Icon.jsx";
import { request } from "../services/api.js";
import { compressPhoto } from "../utils/compressPhoto.js";
export default function Composer({ name, open, add }) {
  const [text, setText] = useState(""),
    [image, setImage] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const file = useRef(null);
  async function selectPhoto(e) {
    const item = e.target.files[0];
    if (!item) return;
    e.target.value = "";
    setBusy(true);
    setError("");
    try {
      setImage(await compressPhoto(item));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    if (!name) return open();
    setBusy(true);
    setError("");
    try {
      add(await request("/posts", "POST", { text, image }));
      setText("");
      setImage("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card composer" id="compose">
      <div className="row composeHead">
        <h2>Create Post</h2>
        <span className="push">
          <Icon name="globe" /> Public
        </span>
      </div>
      <div className="row">
        <textarea
          rows="2"
          aria-label="Post text"
          maxLength={2000}
          value={text}
          disabled={busy}
          onChange={(e) => setText(e.target.value)}
          placeholder="What’s on your mind?"
        />
      </div>
      {image && (
        <div className="preview">
          <img src={image} alt="Selected photo" />
          <button
            disabled={busy}
            className="close"
            onClick={() => setImage("")}
            aria-label="Remove photo"
          >
            ×
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="row footer">
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          ref={file}
          onChange={selectPhoto}
        />
        <button disabled={busy} onClick={() => file.current.click()}>
          <Icon name="photo" />
          {image ? "Change photo" : "Photo"}
        </button>
        <span className="push">{text.length > 0 && text.length + "/2000"}</span>
        <button
          className="primary"
          disabled={busy || (!image && !text.trim())}
          onClick={publish}
        >
          {busy ? "Working…" : "Post"}
          <Icon name="send" />
        </button>
      </div>
    </section>
  );
}
