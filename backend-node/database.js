const mysql = require('mysql2/promise');
const config = require('./config');

const pool = mysql.createPool({
  host: config.db.host,
  user: config.db.user,
  password: config.db.password,
  database: config.db.name,
  allowPublicKeyRetrieval: true,

  waitForConnections: true, // if all lines are busy, wait in a queue
  connectionLimit: 10,      // at most 10 lines open at once

  // Make the data look exactly like the old backend's output:
  decimalNumbers: true,     // DECIMAL columns (salary) arrive as numbers, not text
  dateStrings: true,        // DATE/DATETIME arrive as plain text "2025-03-14", not JS Date objects
});

module.exports = pool;