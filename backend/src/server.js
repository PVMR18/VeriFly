// Backend ki main file. Chalane ke liye: npm run dev (nodemon) ya npm start
// DNS wali do lines sabse upar hain: Sir ke laptop par MongoDB Atlas ka
// address default DNS se resolve nahi hota, isliye Google DNS use karte hain.
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

(async () => {
  await connectDB(); // connect na ho to bhi server chalega aur saaf error dega
  app.listen(PORT, () => {
    console.log('Backend running at http://localhost:' + PORT);
    console.log('Health check: http://localhost:' + PORT + '/api/health');
    console.log('Frontend alag terminal me chalao: cd frontend, npm install, npm run dev');
  });
})();
