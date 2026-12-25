// MongoDB connection (Mongoose).
// Error aaye to saaf shabdon me batata hai ki kya check karna hai.
const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/netra';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected ho gaya. Database:', mongoose.connection.name);
    return true;
  } catch (err) {
    console.error('MongoDB connect NAHI hua.');
    console.error('Wajah:', err.message);
    console.error('Check karo: 1) backend/.env me MONGO_URI sahi hai?');
    console.error('            2) Internet / MongoDB Atlas chalu hai?');
    console.error('            3) Atlas me Network Access me apna IP allow hai?');
    console.error('Backend phir bhi chalega, lekin database check par saaf error dikhega.');
    return false;
  }
}

const isDBConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, isDBConnected };
