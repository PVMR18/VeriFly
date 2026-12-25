// Document ko mock government database (MongoDB) se check karta hai.
// Har result ke saath saaf, padhne layak message jata hai:
//   { success, verified, message, checks: [{state, title, detail}], faces }
// Frontend yahi checks screen par dikhata hai.
const GovernmentRecord = require('../models/GovernmentRecord');
const BlacklistEntry = require('../models/BlacklistEntry');
const Screening = require('../models/Screening');
const { isDBConnected } = require('../config/db');
const { loadPhoto } = require('./photoService');
const { parseMrz } = require('./mrzService');

const REQUIRE_PHOTO = String(process.env.REQUIRE_PHOTO || 'false').toLowerCase() === 'true';

// Frontend document ka naam -> database documentType + screen par dikhne wala naam
const TYPES = {
  'Passport':        { type: 'passport',        label: 'Passport' },
  'Visa':            { type: 'visa',            label: 'Visa' },
  'ID card':         { type: 'national_id',     label: 'National ID' },
  'Permit':          { type: 'resident_card',   label: 'Residence permit' },
  'Driving license': { type: 'driving_license', label: 'Driving license' }
};

const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const alnum = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// '14 MAY 1990', '1990-05-14' ya '14/05/1990' -> '1990-05-14'
function isoDate(s) {
  s = String(s || '').trim();
  let m;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) return m[1] + '-' + m[2] + '-' + m[3];
  if ((m = /^(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\s+(\d{4})$/.exec(s)) && MONTHS[m[2].toUpperCase()])
    return m[3] + '-' + String(MONTHS[m[2].toUpperCase()]).padStart(2, '0') + '-' + m[1].padStart(2, '0');
  if ((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(s)))
    return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  return '';
}
const showDate = (iso) => { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso; };

// Naam match: same words kisi bhi order me = exact, ek letter OCR galti = near
const lev = (a, b) => {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i];
    for (let j = 1; j <= n; j++)
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[n];
};
function nameLevel(a, b) {
  const tk = (t) => String(t || '').toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
  let A = tk(a), B = tk(b);
  if (!A.length || !B.length) return 'diff';
  if (A.slice().sort().join(' ') === B.slice().sort().join(' ')) return 'exact';
  if (A.length > B.length) { const t = A; A = B; B = t; }
  const tol = (t) => t.length >= 6 ? 2 : (t.length >= 4 ? 1 : 0);
  const used = new Set();
  const ok = A.every((t) => {
    const j = B.findIndex((l, i) => !used.has(i) && (t === l || (t.length === 1 && l[0] === t) || lev(t, l) <= tol(t)));
    if (j < 0) return false;
    used.add(j);
    return true;
  });
  return ok && (A.length >= 2 || A.length === B.length) ? 'near' : 'diff';
}

const normGender = (g) => {
  const x = String(g || '').trim().toLowerCase();
  if (x === 'm' || x === 'male') return 'male';
  if (x === 'f' || x === 'female') return 'female';
  return x;
};

const todayIso = () => new Date().toISOString().slice(0, 10);
// Passport number format: 6-12 akshar/ank, kam se kam ek ank (Indian passport: 1 letter + 7 digit)
const passportFormatOk = (num) => /^[A-Z0-9]{6,12}$/.test(num) && /\d/.test(num);
// Nationality ko ek roop me rakho: India/Indian/IND -> IND
const normNationality = (v) => {
  const x = alnum(v);
  if (!x) return '';
  if (x === 'IND' || x === 'INDIA' || x === 'INDIAN') return 'IND';
  return String(v || '').trim();
};
// Nationality match: 'Indian' / 'India' / 'IND' teeno ek hi hain
const natOk = (a, b) => {
  const x = alnum(normNationality(a)), y = alnum(normNationality(b));
  return !x || !y || x === y || lev(x, y) <= 2 || x.slice(0, 4) === y.slice(0, 4);
};
const titleCase = (v) => String(v || '').trim().toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

const STATUS_MESSAGE = {
  EXPIRED: 'this document has EXPIRED',
  BLACKLISTED: 'this document is BLACKLISTED',
  REVOKED: 'this document has been REVOKED (cancelled by the authority)',
  LOST_STOLEN: 'this document is reported LOST / STOLEN'
};

async function verifyDocuments(body) {
  const fail = (title, detail, message) => ({
    status: 503,
    body: { success: false, verified: false, error: true, message, checks: [{ state: 'fail', title, detail }] }
  });

  if (!isDBConnected()) {
    return fail(
      'Database not connected',
      'The server could not connect to MongoDB, so the document cannot be checked. ' +
      'Check that the backend is running (npm run dev), backend/.env me MONGO_URI sahi hai, ' +
      'aur phir "Try again" dabao.',
      'Database connect nahi hai. Backend terminal aur .env ka MONGO_URI check karke phir try karo.'
    );
  }

  const docs = Array.isArray(body && body.documents)
    ? body.documents.slice(0, 8).filter((d) => d && TYPES[d.kind])
    : [];
  const checks = [];
  const add = (state, title, detail) => checks.push({ state, title, detail });

  if (!docs.find((d) => d.kind === 'Passport')) {
    add('fail', 'Passport', 'Passport zaroori hai. Pehle passport scan/upload karo, phir check hoga.');
    return { status: 200, body: { success: false, verified: false, message: 'Passport nahi mila. Pehle passport scan karo.', checks, faces: {} } };
  }

  // Har document ko number se database me dhundho (sab ek saath).
  let results;
  try {
    results = await Promise.all(docs.map(async (d) => {
      const num = alnum(d.fields && d.fields.idNumber);
      if (!num) return { d, num, record: undefined, barred: null };
      const [record, barred] = await Promise.all([
        GovernmentRecord.findOne({ documentType: TYPES[d.kind].type, documentNumber: num }).lean(),
        BlacklistEntry.findOne({ documentNumber: num, active: true }).lean()
      ]);
      return { d, num, record, barred };
    }));
  } catch (err) {
    console.error('Database lookup error:', err.message);
    return fail(
      'Database error',
      'Database se jawab nahi aaya (' + err.message + '). Thodi der baad phir try karo.',
      'Database se jawab nahi aaya. Thodi der baad phir try karo.'
    );
  }

  const found = {};
  let enrolledNow = false;   // is scan par nayi entry bani?
  let acceptedEntry = null;  // accept hue passport ki database entry (screen par dikhane ke liye)
  const persons = new Set();
  const faces = {};
  const failReasons = [];

  for (const { d, num, record, barred } of results) {
    const T = TYPES[d.kind];
    const f = d.fields || {};

    if (!num) {
      add('fail', T.label, 'Document number khali hai. Number sahi karke phir check karo (OCR galat padha ho to haath se theek kar do).');
      failReasons.push(T.label + ' number khali hai');
      continue;
    }
    if (barred) {
      add('fail', T.label + ' blacklist', 'Ye document BLACKLIST me hai: ' + barred.reason + '. Isliye accept nahi hoga aur database me entry bhi nahi hogi.');
      failReasons.push(T.label + ' blacklist me hai');
      continue;
    }

    // MRZ check digit (ICAO 7-3-1) - passport ka sahi check yahi hai.
    // (Verhoeff sirf Aadhaar ke liye hai, passport number par kabhi nahi lagta.)
    const mrz = parseMrz(d.mrz && d.mrz.lines);
    if (mrz && !mrz.allOk) {
      const bad = mrz.checks.filter((c) => !c.ok).map((c) => c.label).join(', ');
      add('fail', T.label + ' MRZ check digit',
        'MRZ (neeche wali <<< lines) ka check digit match nahi hua: ' + bad + '. ' +
        'Ya to scan galat padha gaya hai ya document badla gaya hai. Saaf scan karke phir try karo. ' +
        'Isliye accept nahi hoga aur database me entry bhi nahi hogi.');
      failReasons.push(T.label + ' ka MRZ check digit galat hai');
      continue;
    }
    if (mrz && mrz.documentNumber && alnum(mrz.documentNumber) !== num) {
      add('fail', T.label + ' MRZ check digit',
        'MRZ me number ' + mrz.documentNumber + ' hai lekin upar number ' + num + ' padha gaya. Dono ek hone chahiye. Saaf scan karke phir try karo.');
      failReasons.push(T.label + ' ka number MRZ se match nahi karta');
      continue;
    }
    if (mrz) add('pass', T.label + ' MRZ check digit', 'MRZ ke saare check digits sahi hain (' + mrz.format + ' format, ICAO 7-3-1).');

    // Expiry scan se hi pata chal jati hai: expired document kabhi accept nahi hoga.
    const expiryIso = isoDate(f.expiry);
    if (expiryIso && expiryIso < todayIso()) {
      add('fail', T.label + ' expiry',
        'Ye document ' + showDate(expiryIso) + ' ko EXPIRE ho chuka hai. Isliye accept nahi hoga aur database me entry bhi nahi hogi.');
      failReasons.push(T.label + ' expire ho chuka hai');
      continue;
    }

    if (!record) {
      // Database me record nahi hai. Passport hai aur saare checks pass hain to
      // seedha ACCEPT karo aur insaan ki entry database me bana do.
      if (d.kind !== 'Passport') {
        add('fail', T.label + ' found in the database',
          'Number ' + num + ' ka koi record database me nahi mila. Number sahi hai ya nahi check karo ' +
          '(OCR me 0/O ya 1/I ki galti aam hai - haath se theek karke phir try karo).');
        failReasons.push(T.label + ' ka record database me nahi mila');
        continue;
      }
      const problems = [];
      if (!passportFormatOk(num)) problems.push('passport number ka format sahi nahi hai (' + num + ')');
      if (!String(f.name || '').trim()) problems.push('naam nahi padha gaya');
      const dobIso = isoDate(f.dob);
      if (!dobIso || dobIso >= todayIso()) problems.push('date of birth sahi nahi padhi gayi');
      if (!expiryIso) problems.push('expiry date nahi padhi gayi');
      if (!mrz) problems.push('MRZ lines (neeche wali <<< lines) nahi padhi gayin, isliye check digit verify nahi ho paya');
      if (problems.length) {
        add('fail', 'Passport accept check',
          'Passport accept nahi ho paya: ' + problems.join('; ') + '. Saaf scan karke phir try karo. Database me entry nahi bani.');
        failReasons.push('passport accept check fail: ' + problems[0]);
        continue;
      }
      // Entry banao (upsert: dobara scan par duplicate nahi banegi).
      const entry = {
        personId: 'SCAN-' + num,
        documentType: 'passport',
        documentNumber: num,
        fullName: titleCase(f.name),
        dateOfBirth: dobIso,
        gender: titleCase(f.gender),
        nationality: normNationality(f.nationality),
        dateOfExpiry: expiryIso,
        status: 'ACTIVE',
        photoUrl: String(f.photoUrl || '').trim(),
        source: 'scan-enrolled'
      };
      try {
        const up = await GovernmentRecord.updateOne(
          { documentType: 'passport', documentNumber: num },
          { $setOnInsert: entry },
          { upsert: true }
        );
        enrolledNow = up.upsertedCount === 1; // 1 = nayi entry bani, 0 = pehle se thi
        const saved = await GovernmentRecord.findOne(
          { documentType: 'passport', documentNumber: num }
        ).lean();
        acceptedEntry = saved;
        found[d.kind] = saved;
        persons.add(saved.personId);
        add('pass', 'Passport accepted',
          'Passport accepted. Database me entry ho gayi hai: ' + saved.fullName +
          ', passport ' + saved.documentNumber + ', janm ' + showDate(saved.dateOfBirth) +
          ', nationality ' + (saved.nationality || '-') + ', expiry ' + showDate(saved.dateOfExpiry) +
          '.');
      } catch (err) {
        add('fail', 'Database entry', 'Database me entry save nahi ho payi: ' + err.message);
        failReasons.push('database entry save nahi ho payi');
      }
      continue;
    }
    found[d.kind] = record;

    const bad = [];
    const review = [];
    const status = String(record.status || '').toUpperCase();
    if (!record.personId) bad.push('record kisi person se linked nahi hai');
    if (status !== 'ACTIVE')
      bad.push((STATUS_MESSAGE[status] || ('record status is ' + (status || 'MISSING'))) +
               (record.dateOfExpiry ? ' (expiry ' + showDate(record.dateOfExpiry) + ')' : ''));

    const nl = nameLevel(record.fullName, f.name);
    if (nl === 'diff') bad.push('naam database record se match nahi karta (record me naam: ' + record.fullName + ')');
    else if (nl === 'near') review.push('naam record se lagbhag milta hai (OCR ki chhoti galti ho sakti hai)');

    if ((d.kind !== 'Visa' || f.dob) && isoDate(f.dob) !== isoDate(record.dateOfBirth))
      bad.push('date of birth match nahi karti (record me: ' + showDate(record.dateOfBirth) + ')');
    if (f.gender && record.gender && normGender(f.gender) !== normGender(record.gender))
      bad.push('gender match nahi karta (record me: ' + record.gender + ')');
    if (f.expiry && record.dateOfExpiry && isoDate(f.expiry) !== isoDate(record.dateOfExpiry))
      bad.push('expiry date match nahi karti (record me: ' + showDate(record.dateOfExpiry) + ')');
    if (d.kind === 'Passport' && f.nationality && !natOk(f.nationality, record.nationality))
      bad.push('nationality match nahi karti (record me: ' + record.nationality + ')');

    if (bad.length) {
      add('fail', T.label + ' against the database', 'Record mila, lekin ' + bad.join('; ') + '. Isliye ye document accept nahi hoga aur database entry nahi badlegi.');
      failReasons.push(T.label + ': ' + bad[0]);
    } else if (review.length) {
      add('warn', T.label + ' against the database', 'Record mila aur match karta hai; ' + review.join('; ') + '.');
    } else {
      add('pass', T.label + ' against the database', 'Record mila aur saari details (naam, date of birth, expiry, status ACTIVE) match karti hain.');
    }

    if (status === 'ACTIVE' && record.personId) persons.add(record.personId);

    if (d.kind === 'Passport' && !bad.length && status === 'ACTIVE') acceptedEntry = record;

    // Database photo: browser document wali photo se face match karega.
    const photo = await loadPhoto(record.photoUrl);
    if (photo) faces[d.kind] = photo;
    else if (REQUIRE_PHOTO && d.kind === 'Passport') {
      add('fail', T.label + ' photo in the database',
        record.photoUrl
          ? 'Database photo padhi nahi ja saki. Photo file/link check karo.'
          : 'Database record me face photo nahi hai, isliye face match nahi ho sakta.');
      failReasons.push('database photo nahi mili');
    }
  }

  // Visa usi passport se juda hona chahiye jo dikhaya gaya hai.
  const passportDoc = docs.find((d) => d.kind === 'Passport');
  if (found.Visa && passportDoc && found.Visa.passportNumber &&
      alnum(found.Visa.passportNumber) !== alnum(passportDoc.fields && passportDoc.fields.idNumber)) {
    add('fail', 'Visa and passport', 'Database me ye visa kisi dusre passport se juda hai.');
    failReasons.push('visa dusre passport se juda hai');
  }

  // Saare documents ek hi insaan ke hone chahiye.
  if (Object.keys(found).length > 1) {
    if (persons.size > 1) {
      add('fail', 'One person in the database', 'Documents database me alag-alag logo ke hain.');
      failReasons.push('documents alag logo ke hain');
    } else if (persons.size === 1) {
      add('pass', 'One person in the database', 'Saare documents ek hi registered person ke hain.');
    }
  }

  const verified = Boolean(found.Passport) && !checks.some((c) => c.state === 'fail');
  if (verified && acceptedEntry && !enrolledNow)
    add('pass', 'Passport accepted',
      'Passport accepted. Database me entry pehle se hai (duplicate nahi bani): ' + acceptedEntry.fullName +
      ', passport ' + acceptedEntry.documentNumber + ', janm ' + showDate(acceptedEntry.dateOfBirth) +
      ', nationality ' + (acceptedEntry.nationality || '-') + ', expiry ' + showDate(acceptedEntry.dateOfExpiry) +
      '.');
  if (verified)
    add('pass', 'Person is real', 'Document ke saare checks pass hain aur person database me registered hai. Document VALID hai.');

  const message = verified
    ? (enrolledNow
        ? 'Passport accepted. Database me entry ho gayi hai.'
        : 'Passport accepted. Database me entry pehle se hai, duplicate nahi bani.')
    : 'Document accept NAHI hua: ' + (failReasons[0] || 'koi check fail hua hai, neeche details dekho') + '.';

  // Audit record save karo (fail ho jaye to bhi jawab nahi rukega).
  await Screening.create({
    checkpoint: (body && body.checkpoint) || {},
    documents: docs.map((d) => ({
      kind: d.kind,
      documentNumber: alnum(d.fields && d.fields.idNumber),
      name: (d.fields && d.fields.name) || ''
    })),
    verified, message, checks
  }).catch((e) => console.error('Screening save nahi hua:', e.message));

  const entry = verified && acceptedEntry ? {
    fullName: acceptedEntry.fullName,
    documentNumber: acceptedEntry.documentNumber,
    dateOfBirth: acceptedEntry.dateOfBirth,
    gender: acceptedEntry.gender || '',
    nationality: acceptedEntry.nationality || '',
    dateOfExpiry: acceptedEntry.dateOfExpiry || '',
    status: acceptedEntry.status,
    source: acceptedEntry.source || 'seed'
  } : null;
  return { status: 200, body: { success: verified, verified, accepted: verified, enrolled: enrolledNow, entry, message, checks, faces: verified ? faces : {} } };
}

module.exports = { verifyDocuments };
