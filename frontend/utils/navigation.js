export function jump(id) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
  if (id === "compose")
    document.querySelector("#compose textarea")?.focus({ preventScroll: true });
}
