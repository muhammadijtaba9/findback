'use strict';
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { connect } = require('./src/db');
const { seedIfEmpty } = require('./src/seed');

const app = express();

app.use(cors());
app.use(express.json({ limit: '3mb' }));

// Database connection + demo data
connect();
seedIfEmpty();

// API routes
app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'FindBack API' }));
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/items', require('./src/routes/items'));
app.use('/api/claims', require('./src/routes/claims'));
app.use('/api/notifications', require('./src/routes/notifications'));
app.use('/api', require('./src/routes/misc'));
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }));

// Optional: serve the built React app (after "npm run build" in /frontend)
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'The uploaded data is too large. Please use a smaller photo.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request body is not valid JSON.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 4000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FindBack API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
