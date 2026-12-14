import { Router } from "express";
import { prisma } from "@futsalbook/database";
import { authRequired, adminOnly } from "../middleware/auth.js";

const router = Router();

// Daftar booking milik pengguna yang sedang masuk; admin dapat melihat semuanya.
router.get("/", authRequired, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: req.user.role === "ADMIN" ? {} : { userId: req.user.id },
      include: { field: { include: { venue: true } }, payment: true, user: { select: { id: true, name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil data booking." });
  }
});

router.get("/availability", async (req, res) => {
  try {
    const { fieldId, date } = req.query;
    if (!fieldId || !/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return res.status(400).json({ message: "fieldId dan date (YYYY-MM-DD) wajib diisi." });
    const day = new Date(`${date}T00:00:00.000Z`);
    const nextDay = new Date(day.getTime() + 86400000);
    const bookings = await prisma.booking.findMany({ where: { fieldId, bookingDate: { gte: day, lt: nextDay }, status: { in: ["PENDING", "CONFIRMED"] } }, select: { startTime: true, endTime: true, status: true } });
    const blocks = await prisma.scheduleBlock.findMany({ where: { fieldId, startTime: { lt: nextDay }, endTime: { gt: day } }, select: { startTime: true, endTime: true, reason: true } });
    res.json({ bookings, blocks });
  } catch (error) { console.error(error); res.status(500).json({ message: "Gagal memeriksa ketersediaan." }); }
});

router.post("/", authRequired, async (req, res) => {
  try {
    const { fieldId, date, startTime, durationHours } = req.body;
    const duration = Number(durationHours);
    if (!fieldId || !/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime || "") || !Number.isInteger(duration) || duration < 1 || duration > 12) return res.status(400).json({ message: "Lapangan, tanggal, jam mulai, dan durasi booking wajib valid." });
    const field = await prisma.field.findUnique({ where: { id: fieldId }, include: { venue: true } });
    if (!field || !field.isActive) return res.status(404).json({ message: "Lapangan tidak ditemukan atau tidak aktif." });
    const start = new Date(`${date}T${startTime}:00.000Z`);
    if (Number.isNaN(start.getTime()) || start <= new Date()) return res.status(400).json({ message: "Jadwal booking harus berada di masa depan." });
    const end = new Date(start.getTime() + duration * 3600000);
    const [oh, om] = field.closingTime.split(":").map(Number);
    if (end.getUTCDate() !== start.getUTCDate() || end.getUTCHours() * 60 + end.getUTCMinutes() > oh * 60 + om) return res.status(400).json({ message: "Jadwal melewati jam operasional lapangan." });
    const day = new Date(`${date}T00:00:00.000Z`);
    const conflict = await prisma.booking.findFirst({ where: { fieldId, status: { in: ["PENDING", "CONFIRMED"] }, startTime: { lt: end }, endTime: { gt: start } } });
    const blocked = await prisma.scheduleBlock.findFirst({ where: { fieldId, startTime: { lt: end }, endTime: { gt: start } } });
    if (conflict || blocked) return res.status(409).json({ message: "Jadwal tersebut sudah tidak tersedia." });
    const booking = await prisma.booking.create({ data: { userId: req.user.id, fieldId, bookingDate: day, startTime: start, endTime: end, durationHours: duration, totalPrice: field.pricePerHour * duration, payment: { create: { amount: field.pricePerHour * duration } } }, include: { field: { include: { venue: true } }, payment: true } });
    res.status(201).json(booking);
  } catch (error) { console.error(error); res.status(500).json({ message: "Gagal membuat booking." }); }
});

router.patch("/:id/status", authRequired, adminOnly, async (req, res) => {
  const allowed = ["CONFIRMED", "CANCELLED", "COMPLETED"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Status booking tidak valid." });
  try {
    const booking = await prisma.booking.update({ where: { id: req.params.id }, data: { status: req.body.status, ...(req.body.status === "CANCELLED" ? { cancelledAt: new Date(), cancelReason: req.body.reason || null } : {}) }, include: { field: true, payment: true } });
    res.json(booking);
  } catch (error) { if (error.code === "P2025") return res.status(404).json({ message: "Booking tidak ditemukan." }); console.error(error); res.status(500).json({ message: "Gagal memperbarui booking." }); }
});

export default router;
