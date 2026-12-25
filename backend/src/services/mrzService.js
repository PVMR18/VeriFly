// Passport/visa ke MRZ (neeche wali <<< lines) ke check digits verify karta hai.
// Ye ICAO 9303 ka 7-3-1 check digit hai - passport ke liye yahi sahi check hai.
// (Verhoeff checksum sirf Aadhaar ke 12-digit number ke liye hota hai, passport par nahi.)
//
// Frontend MRZ lines bhejta hai; server un par bharosa nahi karta, khud dobara
// check digit calculate karke milata hai.

const WEIGHTS = [7, 3, 1];

function charValue(c) {
  if (c >= '0' && c <= '9') return Number(c);
  if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 55; // A=10 ... Z=35
  return 0; // '<' filler = 0
}

function checkDigit(text) {
  let total = 0;
  for (let i = 0; i < text.length; i++) total += charValue(text[i]) * WEIGHTS[i % 3];
  return String(total % 10);
}

// OCR ki aam galtiyan number wale hisso me theek karo (O=0, I/L=1, Z=2, S=5, B=8)
const fixNum = (s) => String(s || '').replace(/O/g, '0').replace(/[IL]/g, '1')
  .replace(/Z/g, '2').replace(/S/g, '5').replace(/B/g, '8');

function cleanLine(line) {
  return String(line || '').toUpperCase().replace(/\s+/g, '').replace(/[^A-Z0-9<]/g, '');
}

function item(label, field, digit, numeric) {
  const f = numeric ? fixNum(field) : field;
  const d = fixNum(digit);
  const ok = d === '<' ? /^<*$/.test(f) : checkDigit(f) === d;
  return { label, ok };
}

// MRZ lines -> { format, documentNumber, checks: [{label, ok}], allOk } ya null (lines hi nahi hain)
function parseMrz(lines) {
  if (!Array.isArray(lines)) return null;
  const L = lines.map(cleanLine).filter(Boolean);
  if (!L.length) return null;

  // TD3 passport / MRV-A visa: 2 lines x 44
  if (L.length >= 2 && L[0].length >= 39 && L[1].length >= 39) {
    const a = L[0].padEnd(44, '<').slice(0, 44);
    const b = L[1].padEnd(44, '<').slice(0, 44);
    const num = b.slice(0, 9), dob = fixNum(b.slice(13, 19)), exp = fixNum(b.slice(21, 27));
    const checks = [
      item('Document number', num, b[9], false),
      item('Date of birth', dob, b[19], true),
      item('Date of expiry', exp, b[27], true)
    ];
    if (a[0] !== 'V') { // visa MRZ me personal number / overall check nahi hota
      checks.push(item('Personal number', b.slice(28, 42), b[42], false));
      checks.push(item('Overall line', b.slice(0, 10) + dob + fixNum(b[19]) + exp + fixNum(b[27]) + b.slice(28, 43), b[43], false));
    }
    return { format: a[0] === 'V' ? 'MRV-A' : 'TD3', documentNumber: num.replace(/</g, ''), checks, allOk: checks.every((c) => c.ok) };
  }

  // TD2 / MRV-B: 2 lines x 36
  if (L.length >= 2 && L[0].length >= 34 && L[1].length >= 34) {
    const a = L[0].padEnd(36, '<').slice(0, 36);
    const b = L[1].padEnd(36, '<').slice(0, 36);
    const num = b.slice(0, 9), dob = fixNum(b.slice(13, 19)), exp = fixNum(b.slice(21, 27));
    const checks = [
      item('Document number', num, b[9], false),
      item('Date of birth', dob, b[19], true),
      item('Date of expiry', exp, b[27], true)
    ];
    if (a[0] !== 'V')
      checks.push(item('Overall line', b.slice(0, 10) + dob + fixNum(b[19]) + exp + fixNum(b[27]) + b.slice(28, 35), b[35], false));
    return { format: a[0] === 'V' ? 'MRV-B' : 'TD2', documentNumber: num.replace(/</g, ''), checks, allOk: checks.every((c) => c.ok) };
  }

  // TD1 ID card: 3 lines x 30
  if (L.length >= 3 && L.every((l) => l.length >= 28)) {
    const a = L[0].padEnd(30, '<').slice(0, 30);
    const b = L[1].padEnd(30, '<').slice(0, 30);
    const num = a.slice(5, 14), dob = fixNum(b.slice(0, 6)), exp = fixNum(b.slice(8, 14));
    const checks = [
      item('Document number', num, a[14], false),
      item('Date of birth', dob, b[6], true),
      item('Date of expiry', exp, b[14], true),
      item('Overall line', a.slice(5, 30) + dob + fixNum(b[6]) + exp + fixNum(b[14]) + b.slice(18, 29), b[29], false)
    ];
    return { format: 'TD1', documentNumber: num.replace(/</g, ''), checks, allOk: checks.every((c) => c.ok) };
  }

  return null; // lines hain lekin kisi format me nahi padti
}

module.exports = { parseMrz, checkDigit };
