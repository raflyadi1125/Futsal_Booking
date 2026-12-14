import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const uploadDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
const limit = 5 * 1024 * 1024;
const types = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

export async function receiveImage(req, res, next) {
  try {
    const boundary = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(req.headers["content-type"] || "");
    if (!boundary) return res.status(400).json({ message: "Format unggahan harus multipart/form-data." });
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > limit + 64 * 1024) return res.status(413).json({ message: "Ukuran bukti maksimal 5 MB." });
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    const marker = Buffer.from(`--${boundary[1] || boundary[2]}`);
    req.body = {};
    let cursor = buffer.indexOf(marker);
    while (cursor >= 0) {
      const start = buffer.indexOf(Buffer.from("\r\n\r\n"), cursor);
      if (start < 0) break;
      const headers = buffer.subarray(cursor, start).toString("utf8");
      const end = buffer.indexOf(marker, start + 4);
      if (end < 0) break;
      const dataEnd = end - 2;
      if (/name="proof"/.test(headers) && /filename="([^"]+)"/.test(headers)) {
        const mime = /Content-Type:\s*([^\r\n]+)/i.exec(headers)?.[1]?.trim().toLowerCase();
        const file = buffer.subarray(start + 4, dataEnd);
        if (!types[mime]) return res.status(400).json({ message: "Bukti harus berupa JPG, PNG, atau WebP." });
        if (file.length > limit) return res.status(413).json({ message: "Ukuran bukti maksimal 5 MB." });
        const filename = `${randomUUID()}${types[mime]}`;
        await mkdir(uploadDir, { recursive: true });
        await writeFile(path.join(uploadDir, filename), file, { flag: "wx" });
        req.uploadedProofUrl = `/uploads/${filename}`;
      } else if (/name="([^"]+)"/.test(headers)) {
        const fieldName = /name="([^"]+)"/.exec(headers)[1];
        req.body[fieldName] = buffer.subarray(start + 4, dataEnd).toString("utf8");
      }
      cursor = end;
    }
    if (req.uploadedProofUrl) return next();
    return res.status(400).json({ message: "Berkas bukti pembayaran wajib dipilih." });
  } catch (error) { next(error); }
}
