import useScrolled from "../../../hooks/useScrolled";
import GuestNavbar from "./GuestNavbar";
import UserNavbar from "./UserNavbar";

// Navbar pill melayang dengan efek kaca (glass).
// - <header> tingginya 0 dan sticky, jadi tidak memakai ruang di halaman;
//   pill-nya menimpa konten (mis. foto hero). Halaman selain beranda diberi
//   jarak atas oleh PublicLayout.
// - Saat di-scroll: pill menyempit, lebih ramping, dan kacanya lebih pekat.
export default function Navbar({ user, onLogout }) {
  const scrolled = useScrolled(16);

  return (
    <header className="sticky top-0 z-30 h-0">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 px-3 transition-[padding] duration-300 ease-out motion-reduce:transition-none sm:px-4 ${
          scrolled ? "pt-2" : "pt-3 sm:pt-4"
        }`}
      >
        <div
          className={`pointer-events-auto mx-auto w-full animate-[navIn_0.55s_ease-out] rounded-[1.75rem] border border-white/50 ring-1 ring-slate-900/5 backdrop-blur-xl backdrop-saturate-150 transition-[max-width,padding,background-color,box-shadow] duration-300 ease-out motion-reduce:animate-none motion-reduce:transition-none ${
            scrolled
              ? "max-w-4xl bg-white/85 py-1.5 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.35)]"
              : "max-w-6xl bg-white/70 py-2.5 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.25)]"
          }`}
        >
          {user ? (
            <UserNavbar user={user} onLogout={onLogout} />
          ) : (
            <GuestNavbar />
          )}
        </div>
      </div>

      <style>{`
        @keyframes navIn {
          from { transform: translateY(-140%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </header>
  );
}