import { ApiError } from "../utils/auth";

// MODE DEMO (hanya saat pengembangan).
// Dipakai saat backend/database belum siap, supaya login tetap jalan dengan
// akun contoh. Isinya sama dengan seed (packages/database/prisma/seed.js).
// Tidak pernah aktif di build produksi (lihat canUseMockAuth).

const demoAccounts = [
  { id: "ADM-001", name: "Administrator", email: "admin@futsal.test", password: "admin123", role: "ADMIN" },
  { id: "USR-001", name: "Andi Pratama", email: "andi@futsal.test", password: "user123", role: "USER" },
  { id: "USR-002", name: "Budi Santoso", email: "budi@futsal.test", password: "user123", role: "USER" },
  { id: "USR-003", name: "Dimas Saputra", email: "dimas@futsal.test", password: "user123", role: "USER" },
  { id: "USR-004", name: "Rizky Ramadhan", email: "rizky@futsal.test", password: "user123", role: "USER" },
  { id: "USR-005", name: "Fajar Maulana", email: "fajar@futsal.test", password: "user123", role: "USER" },
];

// Paksa mode demo tanpa mencoba server: VITE_USE_MOCK_AUTH=true di apps/web/.env
const forceMock = import.meta.env.VITE_USE_MOCK_AUTH === "true";

export function isMockForced() {
  return import.meta.env.DEV && forceMock;
}

// Fallback hanya saat dev DAN server tidak terjangkau (network error)
// atau error server (5xx, mis. database belum dikonfigurasi).
export function canUseMockAuth(err) {
  if (!import.meta.env.DEV) return false;
  if (forceMock) return true;
  return err instanceof TypeError || (err instanceof ApiError && err.status >= 500);
}

// Meniru respons backend: { user, token }
export function mockLogin(email, password) {
  const account = demoAccounts.find(
    (a) => a.email === String(email).trim().toLowerCase() && a.password === password
  );
  if (!account) {
    throw new ApiError("Email atau password salah.", 401);
  }
  const { password: _omit, ...user } = account;
  return { user: { ...user, phone: null }, token: `demo-token-${user.id}` };
}