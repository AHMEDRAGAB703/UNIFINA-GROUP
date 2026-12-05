// Load the values from the .env file into process.env
require('dotenv').config();

const config = {
  // Which "door number" the server listens on
  port: Number(process.env.PORT) || 8000,

  // Database connection settings
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '1234',
    name: process.env.DB_NAME || 'unifina_group',
  },

  // Login token (JWT) settings
  jwt: {
    secret: process.env.SECRET_KEY || 'unifina-super-secret-key-2025',
    algorithm: 'HS256',
    expiresInSeconds: 60 * 60 * 8, // 8 hours
  },

  // Shared secret the RFID scanner device must send
  scannerSecret: process.env.SCANNER_SECRET || 'rfid-scanner-key-2025',

  // Code required to create a new HR account
  adminSignupCode: process.env.ADMIN_SIGNUP_CODE || 'UNIFINA-ADMIN-2025',
};

module.exports = config;