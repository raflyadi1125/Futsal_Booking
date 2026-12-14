import { apiFetch } from "./auth";

const STATUS_LABEL = {
  PENDING: "Menunggu",
  CONFIRMED: "Dikonfirmasi",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

const STATUS_CODE = {
  Dikonfirmasi: "CONFIRMED",
  Selesai: "COMPLETED",
  Dibatalkan: "CANCELLED",
};

function getToken() {
  return JSON.parse(sessionStorage.getItem("futsal_admin") || "null")?.token;
}

// Jam disimpan API sebagai UTC, jadi ditampilkan sebagai UTC agar tidak bergeser
function formatDate(value) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(value) {
  return new Date(value).toISOString().slice(11, 16);
}

function toRow(booking) {
  return {
    id: booking.id,
    customer: booking.user?.name || booking.user?.email || "-",
    field: booking.field?.name || "-",
    date: formatDate(booking.bookingDate),
    time: `${formatTime(booking.startTime)} - ${formatTime(booking.endTime)}`,
    amount: booking.totalPrice,
    status: STATUS_LABEL[booking.status] || booking.status,
  };
}

export async function getBookings() {
  const data = await apiFetch("/bookings", { token: getToken() });
  return data.map(toRow);
}

export async function setBookingStatus(id, label) {
  await apiFetch(`/bookings/${id}/status`, {
    method: "PATCH",
    token: getToken(),
    body: { status: STATUS_CODE[label] },
  });
}