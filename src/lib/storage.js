// src/lib/imgbb.js
const API_KEY = "1e73d4544d6f2d1d36ee21c39a07f723";

if (!API_KEY) {
  // You can throw here if you prefer hard failure
  // throw new Error("Missing VITE_IMGBB_API_KEY");
  // eslint-disable-next-line no-console
  console.warn("ImgBB: VITE_IMGBB_API_KEY is not set");
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ""));
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}

/**
 * Upload a File to ImgBB. Returns { url, thumbUrl, deleteUrl, id }.
 * Tip: store only `url` in your product.image.
 */
export async function uploadToImgBB(file, nameTag = "product") {
  if (!file) throw new Error("No file selected");
  if (!API_KEY) throw new Error("ImgBB API key is missing");

  // Convert to base64 and strip the "data:mime;base64," prefix
  const dataUrl = await fileToBase64(file);
  const base64 = dataUrl.split(",")[1] || dataUrl;

  const endpoint = `https://api.imgbb.com/1/upload?key=${encodeURIComponent(
    API_KEY
  )}`;
  const form = new FormData();
  form.append("image", base64);
  form.append("name", `${nameTag}-${Date.now()}`);

  const res = await fetch(endpoint, { method: "POST", body: form });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`ImgBB upload failed (${res.status}): ${text}`);
  }
  const json = await res.json();

  if (!json?.success) {
    throw new Error("ImgBB upload error");
  }

  const d = json.data || {};
  return {
    url: d.display_url || d.url,
    thumbUrl: d.thumb?.url || "",
    deleteUrl: d.delete_url || "",
    id: d.id || "",
  };
}
