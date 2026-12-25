// Express app: API routes + demo photos ki static files + readable errors.
const path = require('path');
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use((req, res, next) => {
  try { decodeURIComponent(req.path); next(); }
  catch (e) { next(new URIError('Malformed URL')); } // galat URL par crash nahi, readable 400
});
app.use(cors());                                     // frontend (5173) backend (5000) se baat kar sake
app.use(express.json({ limit: '200kb' }));           // JSON body, zyada badi request reject hogi readable error ke saath
app.use('/sample-photos', express.static(path.join(__dirname, '..', 'public', 'sample-photos')));
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'NETRA / Checkpoint Verify backend chal raha hai. Frontend http://localhost:5173 par kholo. API check: GET /api/health'
  });
});

app.use(notFound);        // galat address -> readable 404
app.use(errorHandler);    // koi bhi error -> readable JSON, server crash nahi

module.exports = app;
