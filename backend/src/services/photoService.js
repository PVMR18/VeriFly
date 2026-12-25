// Database photo ko browser ke padhne layak data URL me badalta hai.
// Photo teen jagah se aa sakti hai:
//   1) local demo photo  -> /sample-photos/aarav-sharma.jpg  (backend/public folder)
//   2) Cloudinary / koi https link
//   3) data: URL ya base64 text
const fs = require('fs');
const path = require('path');

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const PUBLIC_DIR = path.join(__dirname, '..', '..', 'public');

const sniffMime = (b) =>
  b[0] === 0xFF && b[1] === 0xD8 ? 'image/jpeg'
  : b[0] === 0x89 && b[1] === 0x50 ? 'image/png'
  : (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : '');

async function loadPhoto(value) {
  if (!value || typeof value !== 'string') return '';
  const v = value.trim();
  try {
    let buf;
    if (v.startsWith('/')) {
      // local file, public folder ke andar hi honi chahiye (bahar ki file nahi padhega)
      const file = path.normalize(path.join(PUBLIC_DIR, v));
      if (!file.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(file)) return '';
      buf = fs.readFileSync(file);
    } else if (/^https?:\/\//i.test(v)) {
      const res = await fetch(v, { redirect: 'error', signal: AbortSignal.timeout(8000) });
      if (!res.ok) return '';
      buf = Buffer.from(await res.arrayBuffer());
    } else {
      buf = Buffer.from(v.replace(/^data:[^,]*,/, '').replace(/\s+/g, ''), 'base64');
    }
    if (!buf.length || buf.length > MAX_PHOTO_BYTES) return '';
    const mime = sniffMime(buf); // file ke asli bytes se type, naam par bharosa nahi
    return mime ? 'data:' + mime + ';base64,' + buf.toString('base64') : '';
  } catch (e) {
    return '';
  }
}

module.exports = { loadPhoto };
