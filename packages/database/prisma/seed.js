import pkg from "@prisma/client";
import bcrypt from "bcryptjs";

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

// Gabungkan tanggal + jam dalam zona waktu WIB (UTC+7)
const waktu = (tanggal, jam) => new Date(`${tanggal}T${jam}:00+07:00`);

// ---------- AKUN ----------
const demoAdmin = {
  email: "admin@futsal.test",
  password: "admin123",
  name: "Administrator",
};

const demoUsers = [
  { id: "USR-001", name: "Andi Pratama", email: "andi@futsal.test", password: "user123" },
  { id: "USR-002", name: "Budi Santoso", email: "budi@futsal.test", password: "user123" },
  { id: "USR-003", name: "Dimas Saputra", email: "dimas@futsal.test", password: "user123" },
  // Pemesan di data booking yang tidak ada di demoUsers
  { id: "USR-004", name: "Rizky Ramadhan", email: "rizky@futsal.test", password: "user123" },
  { id: "USR-005", name: "Fajar Maulana", email: "fajar@futsal.test", password: "user123" },
];

// ---------- LAPANGAN (dari beranda + tambahan) ----------
const venuesData = [
  {
    id: "venue-arena-23",
    name: "Futsal Arena 23",
    address: "Jl. Karya Jaya No.23",
    city: "Bandung",
    description: "Lapangan futsal populer dengan fasilitas lengkap.",
    imageUrl: "/images/court-1.jpg",
    field: {
      id: "field-arena-23",
      name: "Futsal Arena 23",
      surfaceType: "Rumput Sintetis",
      pricePerHour: 80000,
      capacity: 10,
      facilities: "Rumput Sintetis, AC, Parkir Luas",
      openingTime: "08:00",
      closingTime: "23:00",
      imageUrl: "/images/court-1.jpg",
      rating: 4.8,
      isActive: true,
    },
  },
  {
    id: "venue-sport-center-cibiru",
    name: "Sport Center Cibiru",
    address: "Jl. Cibiru Raya No.12",
    city: "Bandung",
    description: "Lapangan futsal nyaman di kawasan Cibiru.",
    imageUrl: "/images/court-2.jpg",
    field: {
      id: "field-sport-center-cibiru",
      name: "Sport Center Cibiru",
      surfaceType: "Rumput Sintetis",
      pricePerHour: 75000,
      capacity: 10,
      facilities: "Rumput Sintetis, AC, Mushola",
      openingTime: "08:00",
      closingTime: "23:00",
      imageUrl: "/images/court-2.jpg",
      rating: 4.6,
      isActive: true,
    },
  },
  {
    id: "venue-bumi-asri",
    name: "Futsal Bumi Asri",
    address: "Jl. Bumi Asri No.5",
    city: "Cimahi",
    description: "Lapangan futsal favorit di Cimahi.",
    imageUrl: "/images/court-3.jpg",
    field: {
      id: "field-bumi-asri",
      name: "Futsal Bumi Asri",
      surfaceType: "Rumput Sintetis",
      pricePerHour: 70000,
      capacity: 10,
      facilities: "Rumput Sintetis, AC, Parkir Luas",
      openingTime: "08:00",
      closingTime: "23:00",
      imageUrl: "/images/court-3.jpg",
      rating: 4.7,
      isActive: true,
    },
  },
  {
    id: "venue-victory-futsal",
    name: "Victory Futsal",
    address: "Jl. Margahayu No.88",
    city: "Bandung",
    description: "Lapangan futsal dengan suasana nyaman.",
    imageUrl: "/images/court-4.jpg",
    field: {
      id: "field-victory-futsal",
      name: "Victory Futsal",
      surfaceType: "Rumput Sintetis",
      pricePerHour: 85000,
      capacity: 10,
      facilities: "Rumput Sintetis, AC, Cafe",
      openingTime: "08:00",
      closingTime: "23:00",
      imageUrl: "/images/court-4.jpg",
      rating: 4.5,
      isActive: true,
    },
  },
  {
    id: "venue-galaxy-futsal",
    name: "Galaxy Futsal",
    address: "Jl. Soekarno Hatta No.210",
    city: "Bandung",
    description: "Lapangan luas dengan akses mudah dan parkir lega.",
    imageUrl: "/images/court-1.jpg",
    field: {
      id: "field-galaxy-futsal",
      name: "Galaxy Futsal",
      surfaceType: "Rumput Sintetis",
      pricePerHour: 90000,
      capacity: 12,
      facilities: "Rumput Sintetis, AC, Parkir Luas, Toilet",
      openingTime: "07:00",
      closingTime: "23:00",
      imageUrl: "/images/court-1.jpg",
      rating: 4.4,
      isActive: true,
    },
  },
  {
    id: "venue-metro-futsal-cimahi",
    name: "Metro Futsal Cimahi",
    address: "Jl. Raya Cibabat No.45",
    city: "Cimahi",
    description: "Pilihan futsal terjangkau di pusat Cimahi.",
    imageUrl: "/images/court-2.jpg",
    field: {
      id: "field-metro-futsal-cimahi",
      name: "Metro Futsal Cimahi",
      surfaceType: "Vinyl",
      pricePerHour: 65000,
      capacity: 10,
      facilities: "Vinyl, Mushola, Parkir Luas",
      openingTime: "08:00",
      closingTime: "22:00",
      imageUrl: "/images/court-2.jpg",
      rating: 4.3,
      isActive: true,
    },
  },
  {
    id: "venue-bintang-futsal",
    name: "Bintang Futsal",
    address: "Jl. Terusan Buah Batu No.18",
    city: "Bandung",
    description: "Lapangan premium dengan fasilitas paling lengkap.",
    imageUrl: "/images/court-3.jpg",
    field: {
      id: "field-bintang-futsal",
      name: "Bintang Futsal",
      surfaceType: "Rumput Sintetis",
      pricePerHour: 100000,
      capacity: 12,
      facilities: "Rumput Sintetis, AC, Cafe, Parkir Luas, Toilet",
      openingTime: "08:00",
      closingTime: "23:00",
      imageUrl: "/images/court-3.jpg",
      rating: 4.9,
      isActive: true,
    },
  },
  {
    id: "venue-zona-futsal-pasteur",
    name: "Zona Futsal Pasteur",
    address: "Jl. Dr. Djunjunan No.77",
    city: "Bandung",
    description: "Lapangan indoor nyaman di area Pasteur.",
    imageUrl: "/images/court-4.jpg",
    field: {
      id: "field-zona-futsal-pasteur",
      name: "Zona Futsal Pasteur",
      surfaceType: "Vinyl",
      pricePerHour: 95000,
      capacity: 10,
      facilities: "Vinyl, AC, Toilet, Parkir Luas",
      openingTime: "09:00",
      closingTime: "23:00",
      imageUrl: "/images/court-4.jpg",
      rating: 4.6,
      isActive: true,
    },
  },
];

// ---------- BOOKING + PEMBAYARAN ----------
const bookingsData = [
  {
    id: "FB-001", email: "andi@futsal.test", field: "Futsal Arena 23",
    date: "2026-10-12", start: "19:00", amount: 80000, status: "PENDING",
    paymentId: "PAY-001", method: "QRIS", paymentStatus: "WAITING_VERIFICATION",
  },
  {
    id: "FB-002", email: "budi@futsal.test", field: "Sport Center Cibiru",
    date: "2026-10-12", start: "20:00", amount: 75000, status: "CONFIRMED",
    paymentId: "PAY-002", method: "Transfer Bank", paymentStatus: "PAID",
  },
  {
    id: "FB-003", email: "dimas@futsal.test", field: "Futsal Bumi Asri",
    date: "2026-10-13", start: "18:00", amount: 70000, status: "PENDING",
    paymentId: "PAY-003", method: "E-Wallet", paymentStatus: "WAITING_VERIFICATION",
  },
  {
    id: "FB-004", email: "rizky@futsal.test", field: "Futsal Arena 23",
    date: "2026-10-13", start: "20:00", amount: 80000, status: "COMPLETED",
    paymentId: "PAY-004", method: "QRIS", paymentStatus: "PAID",
  },
  {
    id: "FB-005", email: "fajar@futsal.test", field: "Victory Futsal",
    date: "2026-10-14", start: "19:00", amount: 85000, status: "CANCELLED",
    paymentId: "PAY-005", method: "Transfer Bank", paymentStatus: "REJECTED",
  },
];

async function main() {
  // Seed demo bersifat aditif; data di luar fixture ini tidak dihapus.

  // Admin
  const admin = await prisma.user.upsert({
    where: { email: demoAdmin.email },
    update: { name: demoAdmin.name, role: "ADMIN", password: await bcrypt.hash(demoAdmin.password, 10) },
    create: {
      name: demoAdmin.name,
      email: demoAdmin.email,
      password: await bcrypt.hash(demoAdmin.password, 10),
      role: "ADMIN",
    },
  });

  // Pengguna
  const users = {};
  for (const u of demoUsers) {
    users[u.email] = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: "USER", password: await bcrypt.hash(u.password, 10) },
      create: {
        id: u.id,
        name: u.name,
        email: u.email,
        password: await bcrypt.hash(u.password, 10),
        role: "USER",
      },
    });
  }

  // Venue + lapangan dari data beranda
  const fieldByName = {};
  for (const v of venuesData) {
    const venue = await prisma.venue.upsert({
      where: { id: v.id },
      update: { name: v.name, address: v.address, city: v.city, description: v.description, imageUrl: v.imageUrl },
      create: {
        id: v.id,
        name: v.name,
        address: v.address,
        city: v.city,
        description: v.description,
        imageUrl: v.imageUrl,
        operatingHours: {
          create: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
            dayOfWeek: day,
            openTime: v.field.openingTime,
            closeTime: v.field.closingTime,
          })),
        },
      },
    });

    fieldByName[v.field.name] = await prisma.field.upsert({
      where: { id: v.field.id },
      update: {
        name: v.field.name,
        venueId: venue.id,
        surfaceType: v.field.surfaceType,
        pricePerHour: v.field.pricePerHour,
        capacity: v.field.capacity,
        facilities: v.field.facilities,
        openingTime: v.field.openingTime,
        closingTime: v.field.closingTime,
        imageUrl: v.field.imageUrl,
        rating: v.field.rating,
        isActive: v.field.isActive,
      },
      create: { ...v.field, venueId: venue.id },
    });
  }

  // Booking + pembayaran
  for (const b of bookingsData) {
    const startTime = waktu(b.date, b.start);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // durasi 1 jam
    const dibatalkan = b.status === "CANCELLED";
    const sudahDiperiksa = ["PAID", "REJECTED"].includes(b.paymentStatus);

    await prisma.booking.upsert({
      where: { id: b.id },
      update: {},
      create: {
        id: b.id,
        userId: users[b.email].id,
        fieldId: fieldByName[b.field].id,
        bookingDate: new Date(`${b.date}T00:00:00Z`),
        startTime,
        endTime,
        durationHours: 1,
        totalPrice: b.amount,
        status: b.status,
        cancelledAt: dibatalkan ? new Date() : null,
        cancelReason: dibatalkan ? "Dibatalkan oleh pengguna" : null,
        payment: {
          create: {
            id: b.paymentId,
            amount: b.amount,
            method: b.method,
            proofUrl: `https://example.com/demo-proof/${b.paymentId}.jpg`,
            status: b.paymentStatus,
            uploadedAt: new Date(),
            verifiedById: sudahDiperiksa ? admin.id : null,
            verifiedAt: sudahDiperiksa ? new Date() : null,
            note: b.paymentStatus === "REJECTED" ? "Bukti pembayaran ditolak" : null,
          },
        },
      },
    });
  }

  console.log("Seed selesai");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

