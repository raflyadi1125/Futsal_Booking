// Helper API untuk login. Sesi (user/admin) tetap disimpan oleh App.jsx
// lewat handleLogin -> sessionStorage ("futsal_user" / "futsal_admin").

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

// Tujuan ?next= disimpan sementara saat user pergi ke Google lalu kembali.
export const NEXT_KEY = "auth_next";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || "Terjadi kesalahan pada server.", res.status);
  }
  return data;
}

export async function apiUpload(path, { file, fields = {}, token } = {}) {
  const form = new FormData();
  form.append("proof", file);
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  const res = await fetch(`${API_URL}${path}`, {
    method: "PATCH",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || "Unggah bukti pembayaran gagal.", res.status);
  return data;
}
