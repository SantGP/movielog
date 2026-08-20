// server.js — Express backend for MovieLog.
// Serves the PWA and proxies OMDb requests so the API key stays hidden.

const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const OMDB_KEY = process.env.OMDB_KEY;

// Serve the frontend from the /public folder
app.use(express.static(path.join(__dirname, 'public')));

// Search route: the frontend calls this instead of OMDb directly.
// The API key lives here on the server, never in the browser.
app.get('/api/search', async (req, res) => {
  const query = req.query.q;
  if (!query) {
    return res.status(400).json({ error: 'Missing search query.' });
  }

  try {
    const url = `https://www.omdbapi.com/?apikey=${OMDB_KEY}&s=${encodeURIComponent(query)}&type=movie`;
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong fetching movies.' });
  }
});

// Only listen locally. On Vercel, the app is exported and run as a serverless function.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`MovieLog running on http://localhost:${PORT}`);
  });
}

module.exports = app;

