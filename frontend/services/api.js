export const base = (
  import.meta.env.VITE_API_URL || "http://localhost:4000"
).replace(/\/$/, "");
export async function request(path, method = "GET", data) {
  const token = JSON.parse(sessionStorage.getItem("orbit") || "null")?.token;
  let res;
  try {
    res = await fetch(base + path, {
      method,
      headers: {
        ...(data ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(data),
    });
  } catch {
    throw Error("Cannot reach the server. Check your connection and retry.");
  }
  const result = await res
    .json()
    .catch(() => ({ error: "Server unavailable." }));
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event("expired"));
    throw Error(result.error);
  }
  return result;
}
