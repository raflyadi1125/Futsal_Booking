import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@futsalbook/database";
import { buatToken } from "./auth.js";

// Login Google (OAuth 2.0 authorization code flow), tanpa dependency tambahan.
//   GET /api/auth/google           -> redirect ke Google
//   GET /api/auth/google/callback  -> tukar code, cari/buat user,
//                                     redirect ke {FRONTEND_URL}/auth/callback?token=...
const router = Router();

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

const STATE_COOKIE = "g_oauth_state";
const COOKIE_PATH = "/api/auth";

const frontendUrl = () =>
  (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

// Selalu kembali ke frontend (sukses membawa token, gagal membawa pesan error).
const toFrontend = (params) =>
  `${frontendUrl()}/auth/callback?${new URLSearchParams(params).toString()}`;

function readCookie(req, name) {
  const found = (req.headers.cookie || "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${name}=`));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
}

function sameValue(a, b) {
  if (!a || !b) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function googleConfigured() {
  return (
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CALLBACK_URL
  );
}

// Langkah 1: kirim user ke halaman pilih akun Google
router.get("/google", (req, res) => {
  if (!googleConfigured()) {
    console.error("GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_CALLBACK_URL belum diisi");
    return res.redirect(toFrontend({ error: "Login Google belum dikonfigurasi." }));
  }

  // state mencegah CSRF: nilainya disimpan di cookie httpOnly dan dicek saat callback
  const state = crypto.randomBytes(16).toString("hex");
  res.cookie(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000,
    path: COOKIE_PATH,
  });

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_CALLBACK_URL,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  res.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
});

// Langkah 2: Google mengembalikan user ke sini membawa ?code=...&state=...
router.get("/google/callback", async (req, res) => {
  const { code, state, error } = req.query;
  const savedState = readCookie(req, STATE_COOKIE);
  res.clearCookie(STATE_COOKIE, { path: COOKIE_PATH });

  if (error) {
    return res.redirect(toFrontend({ error: "Login Google dibatalkan." }));
  }
  if (!code || !sameValue(String(state ?? ""), savedState)) {
    return res.redirect(toFrontend({ error: "Sesi login Google tidak valid. Silakan coba lagi." }));
  }
  if (!googleConfigured()) {
    return res.redirect(toFrontend({ error: "Login Google belum dikonfigurasi." }));
  }

  try {
    // Tukar code dengan access token Google
    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_CALLBACK_URL,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error("Google token error:", tokenData);
      return res.redirect(toFrontend({ error: "Login dengan Google gagal. Silakan coba lagi." }));
    }

    // Ambil profil
    const profileRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();

    if (!profileRes.ok || !profile.email || profile.email_verified !== true) {
      return res.redirect(toFrontend({ error: "Email Google belum terverifikasi." }));
    }

    const email = String(profile.email).toLowerCase();

    let user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });

    if (user && user.role === "ADMIN") {
      // Admin hanya boleh masuk lewat halaman login admin (email + password)
      return res.redirect(
        toFrontend({ error: "Akun admin tidak bisa login dengan Google. Gunakan login admin." })
      );
    }

    if (!user) {
      // Akun baru dari Google: role selalu USER. Kolom password wajib di skema,
      // jadi diisi hash acak yang tidak diketahui siapa pun.
      user = await prisma.user.create({
        data: {
          name: profile.name || email.split("@")[0],
          email,
          password: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10),
          role: "USER",
        },
      });
    }

    res.redirect(toFrontend({ token: buatToken(user) }));
  } catch (err) {
    console.error("Google login error:", err);
    res.redirect(toFrontend({ error: "Login dengan Google gagal. Silakan coba lagi." }));
  }
});

export default router;