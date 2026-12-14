import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import googleRoutes from "./routes/google.js";
import fieldRoutes from "./routes/fields.js";
import bookingRoutes from "./routes/bookings.js";
import paymentRoutes from "./routes/payments.js";
import { fileURLToPath } from "node:url";
import path from "node:path";

const app = express();

app.use(cors({ origin: "http://localhost:5173" })); // alamat frontend Vite
app.use(express.json());
app.use("/uploads", express.static(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads")));

app.get("/", (req, res) => {
  res.json({ message: "FutsalBook API berjalan" });
});

app.use("/api/auth", authRoutes);
app.use("/api/auth", googleRoutes);
app.use("/api/fields", fieldRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API berjalan di http://localhost:${PORT}`);
});
