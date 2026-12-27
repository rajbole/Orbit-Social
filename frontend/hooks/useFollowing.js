import { useEffect, useState, useRef } from "react";
import { request } from "../services/api.js";
export default function useFollowing(name, open) {
  const [names, setNames] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const version = useRef(0);
  async function sync(author) {
    if (!name) return open();
    const id = ++version.current;
    setError("");
    setBusy(true);
    try {
      const data = author
        ? await request("/following", "PUT", {
            username: author,
            following: !names.includes(author),
          })
        : await request("/following");
      if (id === version.current) setNames(data.following);
    } catch (e) {
      if (id === version.current) setError(e.message);
    } finally {
      if (id === version.current) setBusy(false);
    }
  }
  useEffect(() => {
    setNames([]);
    setError("");
    setBusy(false);
    if (name) sync();
    return () => {
      version.current++;
    };
  }, [name]);
  return { names, busy, error, sync };
}
