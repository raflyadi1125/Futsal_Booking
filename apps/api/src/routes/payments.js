import { Router } from "express";
import { prisma } from "@futsalbook/database";
import { authRequired, adminOnly } from "../middleware/auth.js";
import { receiveImage } from "../middleware/upload.js";

const router = Router();

router.get("/", authRequired, async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({ where: req.user.role === "ADMIN" ? {} : { booking: { userId: req.user.id } }, include: { booking: { include: { field: true, user: { select: { id: true, name: true, email: true } } } } }, orderBy: { createdAt: "desc" } });
    res.json(payments);
  } catch (error) { console.error(error); res.status(500).json({ message: "Gagal mengambil data pembayaran." }); }
});

router.patch("/:id/proof", authRequired, receiveImage, async (req, res) => {
  const { method } = req.body;
  try {
    const payment = await prisma.payment.findUnique({ where: { id: req.params.id }, include: { booking: true } });
    if (!payment) return res.status(404).json({ message: "Pembayaran tidak ditemukan." });
    if (payment.booking.userId !== req.user.id) return res.status(403).json({ message: "Tidak memiliki akses ke pembayaran ini." });
    if (method !== undefined && !["QRIS", "Transfer Bank", "E-Wallet"].includes(method)) return res.status(400).json({ message: "Metode pembayaran tidak valid." });
    const updated = await prisma.payment.update({ where: { id: payment.id }, data: { proofUrl: req.uploadedProofUrl, ...(method ? { method } : {}), uploadedAt: new Date(), status: "WAITING_VERIFICATION" } });
    res.json(updated);
  } catch (error) { console.error(error); res.status(500).json({ message: "Gagal mengirim bukti pembayaran." }); }
});

router.patch("/:id/verification", authRequired, adminOnly, async (req, res) => {
  const { status, note } = req.body;
  if (!["PAID", "REJECTED"].includes(status)) return res.status(400).json({ message: "Status verifikasi tidak valid." });
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.update({ where: { id: req.params.id }, data: { status, note: note || null, verifiedById: req.user.id, verifiedAt: new Date() }, include: { booking: true } });
      if (status === "PAID") await tx.booking.update({ where: { id: payment.bookingId }, data: { status: "CONFIRMED" } });
      return payment;
    });
    res.json(updated);
  } catch (error) { if (error.code === "P2025") return res.status(404).json({ message: "Pembayaran tidak ditemukan." }); console.error(error); res.status(500).json({ message: "Gagal memverifikasi pembayaran." }); }
});

export default router;
