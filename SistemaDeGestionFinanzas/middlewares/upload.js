import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    const dir = path.resolve(__dirname, '../uploads/comprobantes');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(req, file, cb) {
    const id = req.params?.id || 'na';
    const ext  = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^A-Za-z0-9_.-]/g, '_');
    cb(null, `${id}_${Date.now()}_${base}${ext}`);
  }
});

const fileFilter = (_req, file, cb) => {
  const ok = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'].includes(file.mimetype);
  if (!ok) return cb(new Error('Tipo de archivo no permitido (pdf, png, jpg, webp, gif)'));
  cb(null, true);
};

export const uploadComprobante = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 } // 8MB
});
