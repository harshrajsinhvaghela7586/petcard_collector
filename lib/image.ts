/*
 * Gets a phone photo ready for upload: reads the date it was taken (before the metadata is dropped), converts iPhone
 * HEIC to JPEG, fixes the rotation and shrinks it to 1600 px. Typical result: 200-500 KB instead of 5 MB.
 * The server strips location data again anyway.
 */
export async function preparePhoto(file: File, maxSide = 1600): Promise<{ blob: Blob; takenAt?: string }> {
  const isHeic = /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
  if (!file.type.startsWith("image/") && !isHeic) throw new Error("Please choose a photo (JPEG or PNG).");

  let takenAt: string | undefined;
  try {
    const exifr = (await import("exifr")).default;
    const meta = await exifr.parse(file, ["DateTimeOriginal", "CreateDate"]);
    const d = meta?.DateTimeOriginal ?? meta?.CreateDate;
    if (d instanceof Date && !Number.isNaN(d.getTime())) takenAt = d.toISOString();
  } catch {
    /* no EXIF: fine */
  }

  let source: Blob = file;
  if (isHeic) {
    try {
      const heic2any = (await import("heic2any")).default;
      const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
      source = Array.isArray(out) ? out[0] : out;
    } catch {
      throw new Error("This photo format is not supported. Please choose a JPEG or PNG photo.");
    }
  }

  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await createImageBitmap(source, { imageOrientation: "from-image" });
  } catch {
    bitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
      const url = URL.createObjectURL(source);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("This photo could not be read. Please try another one.")); };
      img.src = url;
    });
  }
  const w = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const h = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process this photo.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if ("close" in bitmap) bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("This photo could not be processed. Please try another one.");
  return { blob, takenAt };
}
