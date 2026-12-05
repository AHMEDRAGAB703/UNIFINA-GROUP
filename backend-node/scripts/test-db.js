const pool = require('../database');

async function main() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM employees');
  console.log('Employees in database:', rows[0].total);
  const [users] = await pool.query('SELECT COUNT(*) AS total FROM users');
  console.log('Users in database:', users[0].total);
  await pool.end(); // close all lines so the script can exit
}

main().catch((err) => {
  console.error('DB test failed:', err.message);
  process.exit(1);
});