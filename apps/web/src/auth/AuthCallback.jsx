import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ApiError, NEXT_KEY, apiFetch } from "../utils/auth";

// Tujuan redirect dari backend setelah Google OAuth:
//   /auth/callback?token=<JWT>      (sukses)
//   /auth/callback?error=<pesan>    (gagal)
// Token dipakai untuk mengambil profil (GET /auth/me), lalu diserahkan ke
// onLogin (handleLogin di App.jsx) seperti login biasa.
export default function AuthCallback({ onLogin }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const started = useRef(false); // cegah dobel jalan di React StrictMode

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = params.get("token");
    const err = params.get("error");

    if (err || !token) {
      setError(err || "Login dengan Google gagal. Silakan coba lagi.");
      return;
    }

    (async () => {
      try {
        const data = await apiFetch("/auth/me", { token });
        onLogin({ ...(data.user ?? data), token });

        const next = sessionStorage.getItem(NEXT_KEY);
        sessionStorage.removeItem(NEXT_KEY);

        // /login meneruskan sesuai peran: admin -> /admin, user -> ?next= atau "/".
        const to = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
        navigate(to, { replace: true });
      } catch (e) {
        setError(
          e instanceof ApiError ? e.message : "Login dengan Google gagal. Silakan coba lagi."
        );
      }
    })();
  }, [params, navigate, onLogin]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-950 px-6 text-white">
      {error ? (
        <div className="text-center">
          <p role="alert" className="text-red-300">{error}</p>
          <a href="/login" className="mt-4 inline-block text-brand-light hover:underline">
            Kembali ke login
          </a>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          Memproses login Google...
        </div>
      )}
    </main>
  );
}