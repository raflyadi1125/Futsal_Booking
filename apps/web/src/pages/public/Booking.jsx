import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { formatRupiah } from "../../data/mockData";
import { apiFetch } from "../../utils/auth";
import { mapBooking } from "../../utils/apiData";
import useInView from "../../hooks/useInView";

function ClockIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ArrowIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200";

export default function Booking({ user, fields = [], bookings, setBookings }) {
  const [searchParams] = useSearchParams();
  const [headerRef, headerVisible] = useInView({ threshold: 0.2 });
  const [cardRef, cardVisible] = useInView({ threshold: 0.05 });

  const activeFields = fields.filter(
    (field) => field.status === "Aktif");

  const requestedId = searchParams.get("fieldId");
  const selectedField =
    activeFields.find((field) => String(field.id) === requestedId) ||
    activeFields[0];

  const [fieldId, setFieldId] = useState(
    selectedField ? String(selectedField.id) : "",
  );
  // Tanggal default hari ini supaya form tidak tertahan validasi "required"
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [startTime, setStartTime] = useState("19:00");
  const [duration, setDuration] = useState("1");
  const [message, setMessage] = useState("");
  const [createdBookingId, setCreatedBookingId] = useState("");

  const field = activeFields.find((item) => String(item.id) === fieldId);

  const price = field ? field.price * Number(duration) : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setCreatedBookingId("");

    if (!field) {
      setMessage("Silakan pilih lapangan yang tersedia.");
      return;
    }

    if (!date || date < new Date().toLocaleDateString("en-CA")) {
      setMessage("Tanggal booking tidak boleh sebelum hari ini.");
      return;
    }

    const [hours, minutes] = startTime.split(":").map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + Number(duration) * 60;

    // Jam tutup: pakai 23:59 bila tidak ada, dan "00:00" dianggap tengah malam
    const closingParts = (field.closeTime || "23:59").split(":").map(Number);
    let closingMinutes = closingParts[0] * 60 + closingParts[1];
    if (closingMinutes === 0) closingMinutes = 24 * 60;

    if (
      startMinutes < 0 ||
      startMinutes >= 24 * 60 ||
      endMinutes > closingMinutes ||
      endMinutes > 24 * 60
    ) {
      setMessage("Jadwal bermain melewati jam operasional lapangan.");
      return;
    }

    try {
      const created = await apiFetch("/bookings", { method: "POST", token: user.token, body: { fieldId, date, startTime, durationHours: Number(duration) } });
      const mapped = mapBooking(created);
      setBookings([mapped, ...bookings]);
      setCreatedBookingId(mapped.id);
      setMessage("Pengajuan booking berhasil dibuat.");
    } catch (error) { setMessage(error.message || "Booking gagal dibuat."); }
  }

  const isSuccess = message.startsWith("Pengajuan");

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-slate-50 to-white">
      {/* Dekorasi background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-80 h-72 w-72 rounded-full bg-sky-100/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {/* Header */}
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            headerVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-6 opacity-0"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" />
            </span>
            Form Pemesanan
          </span>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Booking{" "}
            <span className="bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent">
              Lapangan
            </span>
          </h1>

          <div
            className={`mt-3 h-1 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all delay-300 duration-700 ease-out motion-reduce:transition-none ${
              headerVisible ? "w-20" : "w-0"
            }`}
          />

          <p className="mt-4 max-w-2xl text-slate-600">
            Login sebagai{" "}
            <span className="font-semibold text-slate-800">{user.name}</span>.
            Periksa jadwal dan harga sebelum mengirim pengajuan.
          </p>
        </div>

        {/* Kartu form */}
        <div
          ref={cardRef}
          className={`mt-8 transition-all delay-150 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            cardVisible
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-10 scale-95 opacity-0"
          }`}
        >
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
            {activeFields.length === 0 ? (
              <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                Belum ada lapangan aktif yang dapat dipesan.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="fieldId"
                    className="mb-2 block text-sm font-semibold text-slate-800"
                  >
                    Lapangan
                  </label>
                  <select
                    id="fieldId"
                    value={fieldId}
                    onChange={(event) => setFieldId(event.target.value)}
                    required
                    className={inputClass}
                  >
                    {activeFields.map((item) => (
                      <option key={item.id} value={String(item.id)}>
                        {item.name} — {formatRupiah(item.price)}/jam
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="date"
                    className="mb-2 block text-sm font-semibold text-slate-800"
                  >
                    Tanggal bermain
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={date}
                    min={new Date().toLocaleDateString("en-CA")}
                    onChange={(event) => setDate(event.target.value)}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="startTime"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Jam mulai
                    </label>
                    <input
                      id="startTime"
                      type="time"
                      value={startTime}
                      onChange={(event) => setStartTime(event.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="duration"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Durasi
                    </label>
                    <select
                      id="duration"
                      value={duration}
                      onChange={(event) => setDuration(event.target.value)}
                      className={inputClass}
                    >
                      <option value="1">1 jam</option>
                      <option value="2">2 jam</option>
                      <option value="3">3 jam</option>
                    </select>
                  </div>
                </div>

                {field && (
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 p-5 text-white">
                    <div
                      aria-hidden="true"
                      className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-white/10"
                    />
                    <p className="relative text-sm text-blue-50">
                      Estimasi pembayaran
                    </p>
                    <p className="relative mt-1 text-3xl font-extrabold">
                      {formatRupiah(price)}
                    </p>
                    <p className="relative mt-2 flex items-center gap-2 text-sm text-blue-50">
                      <ClockIcon className="h-4 w-4" />
                      {field.name} · {duration} jam
                    </p>
                  </div>
                )}

                {message && (
                  <p
                    role="status"
                    className={`rounded-xl p-3 text-sm ${
                      isSuccess
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100"
                        : "bg-red-50 text-red-700 ring-1 ring-red-100"
                    }`}
                  >
                    {message}
                  </p>
                )}

                {isSuccess ? (
                  <div className="space-y-3">
                    {createdBookingId && (
                      <Link
                        to={`/payment/${encodeURIComponent(createdBookingId)}`}
                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold text-white shadow-sm transition duration-200 hover:bg-blue-700 hover:shadow-md"
                      >
                        Bayar Sekarang
                        <ArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    )}

                    <Link
                      to="/bookings"
                      className="block rounded-xl border border-slate-300 px-4 py-3 text-center font-semibold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                      Lihat Booking Saya
                    </Link>

                    <Link
                      to="/fields"
                      className="block text-center text-sm text-slate-500 transition hover:text-blue-600"
                    >
                      Kembali ke daftar lapangan
                    </Link>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm transition duration-200 hover:bg-blue-700 hover:shadow-md"
                  >
                    Ajukan Booking
                    <ArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}