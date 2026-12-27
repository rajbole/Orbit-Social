export function check(valid, message, status = 400) {
  if (!valid)
    throw Object.assign(new Error(message), { status, publicMessage: message });
}
export function credentials(body, signup) {
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body?.password;
  check(
    email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    "Enter a valid email.",
  );
  check(
    typeof password === "string" &&
      password.length >= 8 &&
      Buffer.byteLength(password) <= 72,
    "Use at least 8 characters and at most 72 bytes for your password.",
  );
  const username =
    typeof body.username === "string" ? body.username.trim() : "";
  if (signup)
    check(
      /^[a-zA-Z0-9_]{3,24}$/.test(username),
      "Use 3–24 letters, digits or underscores for your username.",
    );
  return { email, password, username };
}
export function content(body) {
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const image = body?.image ?? "";
  check(typeof image === "string" && (text || image), "Add text or a photo.");
  check(text.length <= 2000, "Maximum 2,000 characters.");
  if (image) {
    check(
      image.length <= 1400000 &&
        /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(image),
      "Choose a smaller JPEG photo.",
    );
    const bytes = Buffer.from(image.split(",")[1], "base64");
    check(
      bytes.length <= 1048576 &&
        bytes[0] === 255 &&
        bytes[1] === 216 &&
        bytes[2] === 255 &&
        bytes.at(-2) === 255 &&
        bytes.at(-1) === 217,
      "Invalid JPEG.",
    );
  }
  return { text, image };
}
