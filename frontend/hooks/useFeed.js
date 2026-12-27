import { useState, useEffect, useRef } from "react";
import { request } from "../services/api.js";
export default function useFeed(followingUser) {
  const version = useRef(0);
  const [posts, setPosts] = useState([]),
    [cursor, setCursor] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  async function load(before) {
    const id = ++version.current;
    setLoading(true);
    setError("");
    try {
      const data = await request(
        (followingUser ? "/following/posts" : "/posts") +
          (before ? "?before=" + before : ""),
      );
      if (id !== version.current) return;
      setPosts((old) => (before ? [...old, ...data.items] : data.items));
      setCursor(data.next);
    } catch (e) {
      if (id === version.current) setError(e.message);
    } finally {
      if (id === version.current) setLoading(false);
    }
  }

  useEffect(() => {
    setPosts([]);
    setCursor(null);
    load();
    return () => {
      version.current++;
    };
  }, [followingUser]);
  function prepend(post) {
    setPosts((old) => [post, ...old]);
  }
  function replace(post) {
    setPosts((old) => old.map((item) => (item._id === post._id ? post : item)));
  }
  return { posts, cursor, loading, error, load, prepend, replace };
}
