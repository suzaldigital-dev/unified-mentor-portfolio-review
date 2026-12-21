const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');
const { uploadsDir } = require('../config');
const { HttpError } = require('./errors');

const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = MIME_EXT[file.mimetype] || '.img';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (!MIME_EXT[file.mimetype]) {
    return cb(new HttpError(400, 'Cover image must be a JPG, PNG, WebP or GIF file.'));
  }
  return cb(null, true);
}

const uploadCover = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('cover');

function removeFileQuietly(filePath) {
  if (!filePath) return;
  try {
    fs.unlinkSync(filePath);
  } catch {
    /* file may already be gone */
  }
}

function isOwnedUpload(imageUrl) {
  return typeof imageUrl === 'string' && imageUrl.startsWith('/uploads/') && !imageUrl.startsWith('/uploads/seed/');
}

function removeUploadByUrl(imageUrl) {
  if (!isOwnedUpload(imageUrl)) return;
  const filename = path.basename(imageUrl);
  removeFileQuietly(path.join(uploadsDir, filename));
}

function hasValidSignature(filePath, mimetype) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytes = fs.readSync(fd, buf, 0, 12, 0);
    if (mimetype === 'image/jpeg') return bytes >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (mimetype === 'image/png') {
      return bytes >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    if (mimetype === 'image/gif') {
      const head = buf.subarray(0, 6).toString('ascii');
      return head === 'GIF87a' || head === 'GIF89a';
    }
    if (mimetype === 'image/webp') {
      return bytes >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    }
    return false;
  } catch {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

// Runs after multer. If the bytes do not match the declared image type, delete the file and reject.
function verifyUploadedImage(req, res, next) {
  if (!req.file) return next();
  if (!hasValidSignature(req.file.path, req.file.mimetype)) {
    removeFileQuietly(req.file.path);
    return next(new HttpError(400, 'The uploaded file does not look like a valid image.'));
  }
  return next();
}

module.exports = {
  uploadCover,
  verifyUploadedImage,
  removeFileQuietly,
  removeUploadByUrl,
  isOwnedUpload,
  hasValidSignature,
  MIME_EXT,
};
