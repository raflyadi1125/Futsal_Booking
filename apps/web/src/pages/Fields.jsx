import { useEffect, useState } from "react";
import { apiFetch } from "../utils/auth";
import { mapField } from "../utils/apiData";
import SearchForm from "../components/SearchForm";
import FieldCard from "../components/FieldCard";
import useInView from "../hooks/useInView";

function FieldItem({ field, index }) {
  const [ref, visible] = useInView({ threshold: 0.1 });

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${(index % 3) * 120}ms` : "0ms" }}
      className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
        visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-10 scale-95 opacity-0"
      }`}
    >
      <div className="h-full rounded-2xl transition duration-300 ease-out hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-900/10">
        <FieldCard field={field} />
      </div>
    </div>
  );
}

export default function Fields() {
  const [fields, setFields] = useState([]);
  useEffect(() => {
    apiFetch("/fields")
      .then((rows) => setFields(rows.map((row, i) => mapField(row, i))))
      .catch(console.error);
  }, []);
  const [headerRef, headerVisible] = useInView({ threshold: 0.2 });
  const [searchRef, searchVisible] = useInView({ threshold: 0.1 });

  const availableFields = fields.filter((field) => field.status === "Aktif");

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-slate-50 to-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-80 h-72 w-72 rounded-full bg-sky-100/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          ref={headerRef}
          className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            headerVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" />
            </span>
            Pilih Lapangan
          </span>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Temukan{" "}
            <span className="bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent">
              lapangan favoritmu
            </span>
          </h1>

          <div
            className={`mt-3 h-1 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all delay-300 duration-700 ease-out motion-reduce:transition-none ${
              headerVisible ? "w-20" : "w-0"
            }`}
          />

          <p className="mt-4 max-w-2xl text-slate-600">
            Lihat harga, jenis lapangan, dan fasilitas sebelum melakukan booking.
          </p>
        </div>

        <div
          ref={searchRef}
          className={`mt-8 transition-all delay-150 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
            searchVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          <SearchForm />
        </div>

        {availableFields.length > 0 && (
          <p className="mt-8 text-sm text-slate-500">
            Menampilkan{" "}
            <span className="font-semibold text-slate-800">
              {availableFields.length}
            </span>{" "}
            lapangan tersedia
          </p>
        )}

        {availableFields.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200/70">
            <div className="text-5xl">⚽</div>
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              Belum ada lapangan tersedia
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Silakan cek kembali nanti.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {availableFields.map((field, index) => (
              <FieldItem key={field.id} field={field} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
