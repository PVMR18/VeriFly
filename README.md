# NETRA — AI-Based Fake Identity & Document Screening System

Border checkpoint ke liye document screening system: document camera se scan ya
upload karo, details OCR se padhi jati hain, MRZ check digits test hote hain,
phir document **MongoDB database** ke record se match hota hai, aur aakhir me
live face document wali photo (aur database photo) se match hota hai.
Result saaf shabdon me milta hai — **VALID** ya **valid nahi, aur kyun**.

> **Honest baat:** asli government database/API student project ke liye
> available nahi hai. Isliye database me **mock (nakli, fictional) government
> records** hain jo `backend/seed.js` se bhare jate hain. Real system me yahi
> jagah authorized government registry API se judegi.

## Tech stack

| Hissa | Technology |
|---|---|
| Frontend | React + Vite, plain CSS (original design bilkul same, koi CSS reset/preflight nahi) |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Dev server | nodemon (`npm run dev`) |
| Photo storage | Demo photos local (`backend/public/sample-photos/`), Cloudinary optional |
| Browser me | Tesseract.js (OCR), face-api.js (face match), pdf.js, Lenis (CDN se) |

## Project structure

```
checkpoint-verify-final/
  frontend/                  React + Vite (http://localhost:5173)
    src/components/          Nav, Hero, Intro, DocScan, Step1Review, Step2Face, Step3Result, OfficerDialog
    src/legacy/checkpoint.js Original behaviour (OCR, MRZ, face, result) - verbatim
    src/styles/design.css    Original stylesheet, byte-identical (design same)
  backend/                   Node + Express + MongoDB (http://localhost:5000)
    src/server.js            Main file (DNS fix sabse upar)
    src/app.js               Express app + readable errors
    src/config/              db.js (MongoDB), cloudinary.js
    src/models/              GovernmentRecord, BlacklistEntry, Screening
    src/routes/api.js        Saari API routes
    src/controllers/         API ke jawab (success + readable message)
    src/services/            verifyService (database check), photoService, uploadService
    src/middleware/          upload (multer), errorHandler (readable errors)
    public/sample-photos/    5 demo persons ki photos (face match ke liye)
    seed.js                  Demo records database me bharne ke liye
    scripts/add-photo.js     Cloudinary par photo upload karne ki command
    .env.example             Copy karke .env banao
```

## Kaise chalaye (exact order)

### 1. Backend (pehla terminal)

```bash
cd backend
npm install
```

Phir `backend/.env.example` ko copy karke `backend/.env` banao aur
`MONGO_URI` me apna MongoDB link rakho (database ka naam `netra` rakha hai):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/netra
REQUIRE_PHOTO=false
```

MongoDB Atlas use kar rahe ho to Atlas wala link rakho, aakhir me `/netra`
ke saath. Phir demo data bharo aur backend chalao:

```bash
npm run seed
npm run dev
```

`npm run dev` nodemon se chalega — code badloge to backend khud restart hoga.
Normal chalane ke liye `npm start` hai.
Sahi chala to terminal me aayega: `MongoDB connected ho gaya` aur
`Backend running at http://localhost:5000`.
Check: browser me `http://localhost:5000/api/health` kholo.

> Laptop par Atlas ka DNS resolve na ho, isliye `src/server.js` aur `seed.js`
> ke sabse upar Google DNS (`8.8.8.8`, `8.8.4.4`) set kiya gaya hai. Ye lines
> mat hatana.

### 2. Frontend (dusra terminal)

```bash
cd frontend
npm install
npm run dev
```

Browser me kholo: **http://localhost:5173**
Backend wala terminal band mat karna, dono saath chalenge.
Frontend ki `/api` requests Vite proxy se backend (5000) par jati hain.

## Testing kaise kare

Sample documents (5 photos ke saath) alag se diye gaye hain:
`sample-documents-final.pdf` / `.zip`. Kisi ek document ko upload/scan karo:

| # | Naam | Passport No. | Date of Birth | Expiry | Expected result |
|---|---|---|---|---|---|
| 1 | Aarav Sharma | Z4829103 | 17/05/1994 | 14/08/2032 | **PASS — VALID (ACTIVE)** |
| 2 | Aditya Rao | M7312458 | 02/11/1998 | 21/03/2030 | **PASS — VALID (ACTIVE)** |
| 3 | Rohan Verma | K7712094 | 25/01/1990 | 10/02/2024 | FAIL — EXPIRED |
| 4 | Ananya Singh | X1234567 | 09/07/1987 | 09/09/2029 | FAIL — BLACKLISTED |
| 5 | Imran Khan | R5566778 | 18/04/1996 | 01/12/2028 | FAIL — REVOKED |

- OCR koi number/naam galat padhe (0/O, 1/I ki galti aam hai) to Step 1 par
  fields haath se theek kar do — check turant dobara chalega aur sahi details
  par **VALID** dikhega.
- Database photo pehle se seed me hai, isliye document photo vs database photo
  face match bhi chalega. Live face scan ke liye wahi person camera ke saamne ho.
- Demo records browser me dekhne ke liye: `http://localhost:5000/api/demo-records`

## Database design (MongoDB, database: `netra`)

| Collection | Kaam |
|---|---|
| `governmentrecords` | Mock government registry. Ek record = ek document. Fields: `personId` (ek insaan ke saare documents par same), `documentType`, `documentNumber` (type+number unique), `fullName`, `dateOfBirth`, `gender`, `nationality`, `passportNumber` (visa ke liye), `dateOfExpiry`, `status` (ACTIVE / EXPIRED / BLACKLISTED / REVOKED / LOST_STOLEN), `photoUrl` |
| `blacklistentries` | Watchlist. Is number wala document turant fail. |
| `screenings` | Har check ka audit record (kab, konsa document, result, saare checks). |

Seed me kul **11 records** hain: Aarav Sharma ke 3 documents (passport + ID +
license), Aditya Rao ka passport + visa, aur expired / blacklisted / revoked /
lost-stolen / resident card wale demo records.

## API list

Har jawab ek hi format me aata hai: `{ success, message, ... }` —
message hamesha padhne layak hota hai, error par bhi.

| Method | Address | Kaam |
|---|---|---|
| GET | `/api/health` | Backend + MongoDB + Cloudinary status |
| POST | `/api/verify` | Documents database se check. Body: `{ documents: [{kind, fields}], checkpoint }`. Jawab: `{ success, verified, message, checks, faces }` |
| GET | `/api/demo-records` | Demo records ki list (testing ke liye) |
| POST | `/api/upload-photo` | Photo Cloudinary par upload + record se link. Form-data: `photo` (file), `documentNumber` |

Error examples (sab readable):
- Database connect na ho → `503` + "Database connect nahi hai. Backend terminal
  aur .env ka MONGO_URI check karke phir try karo."
- Record na mile → "Number ... ka koi record database me nahi mila. Number
  sahi hai ya nahi check karo (OCR me 0/O ki galti aam hai...)"
- Expired/blacklisted/revoked → wajah ke saath saaf message.
- Galat URL / galat JSON / badi photo → readable `400/404`, server crash nahi hota.

## Cloudinary (optional)

Demo photos local folder se chalti hain, isliye bina Cloudinary ke bhi pura
flow chalega. Photo Cloudinary par rakhni ho to:

1. cloudinary.com par free account banao, dashboard se Cloud Name, API Key,
   API Secret lekar `backend/.env` me bharo (code me kabhi mat likho).
2. Backend restart karo.
3. Photo upload karo:
   - Command se: `cd backend` phir `npm run photo -- Z4829103 face.jpg`
   - Ya API se: `POST /api/upload-photo` (form-data `photo` + `documentNumber`)
4. Photo ka Cloudinary link record ke `photoUrl` me save ho jayega aur face
   match usi se hoga. Dhyan do: photo upload ke baad `npm run seed` dobara
   chalane se `photoUrl` wapas local demo photo par aa jayega.

## Passport accept + database entry (naya flow)

Passport scan hone par ye checks hote hain:

1. **Number format** sahi ho (Indian passport: 1 letter + 7 digit).
2. **MRZ check digit** sahi ho — neeche wali `<<<` lines ka ICAO 7-3-1 check
   digit. Passport ke liye yahi sahi check hai. (Verhoeff checksum sirf
   Aadhaar ke 12-digit number ke liye hota hai, passport par kabhi nahi.)
3. **Expiry** future me ho.
4. Document **blacklist** me na ho.

Saare checks pass hon to passport **seedha ACCEPT** hota hai aur insaan ki
entry database me ban jati hai — naam, passport number, date of birth,
nationality, sex, expiry extract hokar save hote hain, status `ACTIVE`,
`source: "scan-enrolled"` (seed demo data se alag pehchan ke liye). Screen par
message aata hai: *"Passport accepted. Database me entry ho gayi hai."* aur
extract hui details dikhti hain. Dobara wahi passport scan karne par duplicate
entry nahi banti. Expired / blacklisted / revoked / galat MRZ check digit wala
passport accept nahi hota, wajah ke saath saaf message aata hai aur entry nahi
banti. Har check ki screening history bhi save hoti hai.

> **Honest limitation:** bina government API aur passport chip ke asal passport
> ki 100% pushti nahi ho sakti. Ye checks format, MRZ checksum, expiry,
> blacklist aur face match hain. Database mock/demo hai — real system me
> authorized government registry se jodna padega.

## Honest limitations

- Government database **mock** hai (nakli records). Asli passport/Aadhaar/visa
  verification sirf authorized government integration se hoti hai.
- OCR, MRZ check aur face match browser me hote hain (Tesseract.js,
  face-api.js CDN se load hote hain — internet chahiye). Final decision bhi
  browser session me banta hai; real security ke liye server ko signed result
  dena chahiye.
- Chip, hologram jaise physical security features check nahi hote. Achhi
  nakal (skilful forgery) ko ye system asli document se alag nahi kar sakta.
- Liveness (head-turn) basic challenge-response hai, certified anti-spoofing nahi.
- Officer PIN demo ke liye hai, production security nahi.

## Dhyan rahe

- `.env` kabhi GitHub par upload ya share mat karna (`.gitignore` me hai).
- `node_modules/` aur `dist/` bhi upload nahi karne.
- Agar koi secret kabhi ZIP/chat me share ho gaya ho to use turant
  rotate/revoke kar do.
