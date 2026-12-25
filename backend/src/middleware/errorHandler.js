// Har error ek hi readable format me jayega:
//   { success: false, message: "insaan ko samajh aane wala message" }
// Server crash nahi hoga, blank page nahi aayega.
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: 'Ye address nahi mila: ' + req.method + ' ' + req.originalUrl +
             '. Sahi API list README me hai, jaise GET /api/health aur POST /api/verify.'
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'Photo bohot badi hai. 3 MB se chhoti photo upload karo.' });
  }
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ success: false, message: 'Request ka data sahi JSON nahi hai. Dobara try karo.' });
  }
  if (err instanceof URIError) {
    return res.status(400).json({ success: false, message: 'URL galat likha gaya hai. Address check karke phir try karo.' });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: status === 500
      ? 'Server par kuch galat ho gaya: ' + err.message + '. Backend terminal me error dekho aur phir try karo.'
      : err.message
  });
}

module.exports = { notFound, errorHandler };
