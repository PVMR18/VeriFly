// Demo (nakli) government records MongoDB me bharne ke liye. Ek baar chalao:
//   npm run seed
// Same number wala record update ho jayega, baaki data delete nahi hoga.
// DNS lines upar hain: laptop par Atlas DNS resolve nahi hota (server.js jaisa hi).
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const mongoose = require('mongoose');
const GovernmentRecord = require('./src/models/GovernmentRecord');
const BlacklistEntry = require('./src/models/BlacklistEntry');

// Naam Sir ki di hui 5 photos se match karke rakhe hain (4 male, 1 female photo),
// taaki sample document par naam/gender photo se alag na lage.
// Number, date of birth, expiry aur status pehle wale demo records jaise hi hain.
const records = [
  // Ek person, teen documents (passport + national ID + driving license) -> full pass demo
  { personId: 'P001', documentType: 'passport', documentNumber: 'Z4829103', fullName: 'Aarav Sharma', dateOfBirth: '1994-05-17', gender: 'Male', nationality: 'IND', dateOfExpiry: '2032-08-14', status: 'ACTIVE', photoUrl: '/sample-photos/aarav-sharma.jpg' },
  { personId: 'P001', documentType: 'national_id', documentNumber: '482910375612', fullName: 'Aarav Sharma', dateOfBirth: '1994-05-17', gender: 'Male', dateOfExpiry: '2035-01-01', status: 'ACTIVE', photoUrl: '/sample-photos/aarav-sharma.jpg' },
  { personId: 'P001', documentType: 'driving_license', documentNumber: 'DL1420110012345', fullName: 'Aarav Sharma', dateOfBirth: '1994-05-17', gender: 'Male', dateOfExpiry: '2031-05-16', status: 'ACTIVE', photoUrl: '/sample-photos/aarav-sharma.jpg' },
  // Dusra person, visa uske passport se juda hua -> pass demo
  { personId: 'P002', documentType: 'passport', documentNumber: 'M7312458', fullName: 'Aditya Rao', dateOfBirth: '1998-11-02', gender: 'Male', nationality: 'IND', dateOfExpiry: '2030-03-21', status: 'ACTIVE', photoUrl: '/sample-photos/aditya-rao.jpg' },
  { personId: 'P002', documentType: 'visa', documentNumber: 'V91827364', fullName: 'Aditya Rao', dateOfBirth: '1998-11-02', gender: 'Male', passportNumber: 'M7312458', dateOfExpiry: '2027-06-30', status: 'ACTIVE', photoUrl: '/sample-photos/aditya-rao.jpg' },
  // Fail wale demo records
  { personId: 'P003', documentType: 'passport', documentNumber: 'K7712094', fullName: 'Rohan Verma', dateOfBirth: '1990-01-25', gender: 'Male', nationality: 'IND', dateOfExpiry: '2024-02-10', status: 'EXPIRED', photoUrl: '/sample-photos/rohan-verma.jpg' },
  { personId: 'P004', documentType: 'passport', documentNumber: 'X1234567', fullName: 'Ananya Singh', dateOfBirth: '1987-07-09', gender: 'Female', nationality: 'IND', dateOfExpiry: '2029-09-09', status: 'BLACKLISTED', photoUrl: '/sample-photos/ananya-singh.jpg' },
  { personId: 'P005', documentType: 'passport', documentNumber: 'R5566778', fullName: 'Imran Khan', dateOfBirth: '1996-04-18', gender: 'Male', nationality: 'IND', dateOfExpiry: '2028-12-01', status: 'REVOKED', photoUrl: '/sample-photos/imran-khan.jpg' },
  { personId: 'P006', documentType: 'passport', documentNumber: 'L3344556', fullName: 'Arjun Patel', dateOfBirth: '1993-09-30', gender: 'Male', nationality: 'IND', dateOfExpiry: '2031-10-10', status: 'LOST_STOLEN' },
  { personId: 'P007', documentType: 'resident_card', documentNumber: 'RP2026007788', fullName: 'Meera Joshi', dateOfBirth: '1999-06-14', gender: 'Female', dateOfExpiry: '2029-06-13', status: 'ACTIVE' },
  { personId: 'P008', documentType: 'passport', documentNumber: 'T9081726', fullName: 'Kiran Reddy', dateOfBirth: '1992-02-29', gender: 'Female', nationality: 'IND', dateOfExpiry: '2033-04-05', status: 'ACTIVE' }
];

const blacklist = [
  { documentNumber: 'X1234567', fullName: 'Ananya Singh', reason: 'Demo: watchlist entry (fictional)', active: true }
];

(async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/netra';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  } catch (err) {
    console.error('Seed FAIL ho gaya: MongoDB connect nahi hua.');
    console.error('Wajah:', err.message);
    console.error('Check karo: backend/.env me MONGO_URI sahi hai? Internet chalu hai? Atlas me IP allow hai?');
    process.exit(1);
  }
  try {
    for (const r of records) {
      await GovernmentRecord.updateOne(
        { documentType: r.documentType, documentNumber: r.documentNumber },
        { $set: { ...r, source: 'seed' } },
        { upsert: true }
      );
    }
    for (const b of blacklist) {
      await BlacklistEntry.updateOne(
        { documentNumber: b.documentNumber },
        { $set: b },
        { upsert: true }
      );
    }
    console.log('Seed ho gaya: ' + records.length + ' demo records aur ' + blacklist.length + ' blacklist entry database "' +
                mongoose.connection.name + '" me save ho gaye.');
    console.log('Ab backend chalao: npm run dev');
  } catch (err) {
    console.error('Seed FAIL ho gaya:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
