import { useState, useEffect } from "react";
export default function useAuth() {
  const [user, setUser] = useState(() =>
      JSON.parse(sessionStorage.getItem("orbit") || "null"),
    ),
    [modal, setModal] = useState(false);
  const open = () => setModal(true);
  function login(data) {
    if (data) sessionStorage.setItem("orbit", JSON.stringify(data));
    else sessionStorage.removeItem("orbit");
    setUser(data);
    setModal(false);
  }
  useEffect(() => {
    const expire = () => {
      login(null);
      open();
    };
    window.addEventListener("expired", expire);
    return () => window.removeEventListener("expired", expire);
  }, []);
  return { user, modal, login, open, close: () => setModal(false) };
}
