import React, { useState, useRef, useEffect } from "react";
import { request } from "../services/api.js";

export default function AuthDialog({ close, login }) {
  const dialog = useRef(null);
  const [visible, setVisible] = useState(false);
  const [signup, setSignup] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget,
      data = Object.fromEntries(new FormData(form));
    if (signup && data.password !== data.confirmPassword) {
      setMessage("Passwords do not match. Please check both fields.");
      return;
    }
    delete data.confirmPassword;
    setBusy(true);
    setMessage("");
    try {
      if (signup) {
        await request("/auth/signup", "POST", data);
        setVisible(false);
        setSignup(false);
        form.elements.password.value = "";
        setMessage("Account created. Sign in to continue.");
      } else login(await request("/auth/login", "POST", data));
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog ref={dialog} onCancel={close} aria-label="Account">
      <button className="close" onClick={close} aria-label="Close">
        ×
      </button>
      <h2>{signup ? "Join Orbit" : "Welcome back"}</h2>
      <form onSubmit={submit}>
        {signup && (
          <label>
            Username
            <input
              name="username"
              required
              pattern="[a-zA-Z0-9_]{3,24}"
              placeholder="3–24 letters, digits or _"
            />
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            type={visible ? "text" : "password"}
            name="password"
            minLength={8}
            required
            placeholder="At least 8 characters"
            autoComplete={signup ? "new-password" : "current-password"}
          />
        </label>
        {signup && (
          <label>
            Confirm password
            <input
              name="confirmPassword"
              type={visible ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </label>
        )}
        <button
          type="button"
          style={{ width: "auto", marginLeft: "auto" }}
          disabled={busy}
          onClick={() => setVisible(!visible)}
        >
          {visible ? "Hide password" : "Show password"}
        </button>
        <p role="status">{message}</p>
        <button disabled={busy} className="primary">
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="switch"
        disabled={busy}
        onClick={() => {
          setVisible(false);
          dialog.current.querySelector("form").reset();
          setSignup(!signup);
          setMessage("");
        }}
      >
        {signup ? "Already registered? Sign in" : "New here? Create account"}
      </button>
    </dialog>
  );
}
