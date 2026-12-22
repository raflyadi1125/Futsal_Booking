export const bookingStatus = { PENDING: "Menunggu", CONFIRMED: "Dikonfirmasi", CANCELLED: "Dibatalkan", COMPLETED: "Selesai" };
export const paymentStatus = { UNPAID: "Belum dibayar", WAITING_VERIFICATION: "Menunggu Verifikasi", PAID: "Terverifikasi", REJECTED: "Ditolak" };

const FACILITY_ICONS = {
  "Rumput Sintetis": "grass",
  "AC": "snow",
  "Parkir Luas": "car",
  "Parkir": "car",
  "Mushola": "mosque",
  "Café": "coffee",
  "Cafe": "coffee",
  "Toilet": "info",
};

const FALLBACKS = [
  "linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)",
  "linear-gradient(135deg, #166534 0%, #0f172a 100%)",
];

function parseFacilities(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || !value.trim()) return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean).map((label) => ({
    icon: FACILITY_ICONS[label] || "info",
    label,
  }));
}

export function mapField(f, index = 0) {
  const address = f.venue?.address
    ? `${f.venue.address}${f.venue.city ? `, ${f.venue.city}` : ""}`
    : (f.address || "");
  const image = f.imageUrl || f.image || "";
  return {
    ...f,
    type: f.surfaceType,
    price: f.pricePerHour,
    status: f.isActive ? "Aktif" : "Nonaktif",
    openTime: f.openingTime,
    closeTime: f.closingTime,
    city: f.venue?.city,
    address,
    rating: f.rating ?? 0,
    image,
    fallback: f.fallback || FALLBACKS[index % FALLBACKS.length],
    facilities: parseFacilities(f.facilities),
  };
}

export function mapBooking(b) { return { ...b, customer: b.user?.name, field: b.field?.name, date: new Date(b.bookingDate).toLocaleDateString("id-ID"), time: `${new Date(b.startTime).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false })}-${new Date(b.endTime).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false })}`, amount: b.totalPrice, status: bookingStatus[b.status] || b.status }; }
export function mapPayment(p) { const b = p.booking; return { ...p, customer: b?.user?.name, field: b?.field?.name, date: b ? new Date(b.bookingDate).toLocaleDateString("id-ID") : "", status: paymentStatus[p.status] || p.status }; }

