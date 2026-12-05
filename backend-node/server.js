const path = require('path');
const express = require('express');
const cors = require('cors');

const config = require('./config');
const HttpError = require('./utils/httpError');

const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const employeeRoutes = require('./routes/employees');
const attendanceRoutes = require('./routes/attendance');

const app = express();

// 1) CORS: tell browsers which sites may call this API (same policy as before: everyone)
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
);

// 2) Read JSON bodies: turns the request's JSON text into req.body
app.use(express.json());

// 3) API routes, each group under its URL prefix
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/hr/employees', employeeRoutes);
app.use('/api/hr/attendance', attendanceRoutes);

// 4) Any unknown /api/... URL gets a JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({ detail: 'Not Found' });
});

// 5) Serve the website files (HTML, CSS, JS) from the frontend folder.
//    Visiting "/" automatically serves index.html.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 6) Central error handler: every thrown error ends up here
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ detail: err.detail });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ detail: 'Invalid JSON body' });
  }
  console.error(err); // full details only in our terminal
  res.status(500).json({ detail: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`Unifina API running on http://127.0.0.1:${config.port}`);
});