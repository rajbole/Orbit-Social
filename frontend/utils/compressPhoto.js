// Downsize before sending so a phone photo fits the API payload limit.
export async function compressPhoto(file) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
    file.size > 12582912
  )
    throw Error("Choose a JPG, PNG or WebP up to 12 MB.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bitmap.width * scale));
  c.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = c.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  for (const quality of [0.84, 0.65, 0.42]) {
    const value = c.toDataURL("image/jpeg", quality);
    if (value.length < 1398000) return value;
  }
  throw Error("Choose a smaller image.");
}
