const express = require('express');
const pool = require('../database');
const config = require('../config');
const HttpError = require('../utils/httpError');
const { requireHr } = require('../middleware/authGuard');
const { requireString, optionalInt } = require('../utils/validate');

const router = express.Router();

router.get('/', requireHr, async (req, res) => {
  const { date, branch } = req.query;

  let sql = `
    SELECT a.attendance_id,
           CONCAT(e.first_name,' ',e.last_name) AS full_name,
           b.branch_name AS branch,
           d.name AS department,
           DATE(a.scan_time) AS work_date,
           a.scan_type,
           TIME_FORMAT(TIME(a.scan_time), '%H:%i') AS scan_time,
           a.attendance_type,
           a.scan_source,
           a.status,
           a.reader_location
    FROM attendance a
    JOIN employees e ON a.employee_id = e.employee_id
    JOIN branches b ON a.branch_id = b.branch_id
    JOIN departments d ON e.department_id = d.department_id
    WHERE 1=1
  `;
  const params = [];

  if (date) {
    sql += ' AND DATE(a.scan_time) = ?';
    params.push(date);
  }
  if (branch) {
    sql += ' AND b.branch_name LIKE ?';
    params.push(`%${branch}%`);
  }

  sql += ' ORDER BY a.scan_time DESC';

  const [records] = await pool.query(sql, params);
  res.json(records);
});

router.get('/late-report', requireHr, async (req, res) => {
  const [records] = await pool.query(`
    SELECT CONCAT(e.first_name,' ',e.last_name) AS full_name,
           b.branch_name, d.name AS department,
           COUNT(*) AS late_arrivals
    FROM attendance a
    JOIN employees e ON a.employee_id = e.employee_id
    JOIN branches b ON e.branch_id = b.branch_id
    JOIN departments d ON e.department_id = d.department_id
    WHERE a.scan_type = 'Check-In' AND a.status = 'Late'
    GROUP BY e.employee_id, full_name, b.branch_name, d.name
    HAVING late_arrivals >= 1
    ORDER BY late_arrivals DESC
  `);
  res.json(records);
});

// No requireHr here: the scanner device uses a shared secret, not a login.
router.post('/rfid-scan', async (req, res) => {
  const cardUid = requireString(req.query, 'card_uid');
  const scannerSecret = requireString(req.query, 'scanner_secret');
  const location = req.query.location ?? 'Main Entrance';
  const branchId = optionalInt(req.query.branch_id, 1, 'branch_id');

  if (scannerSecret !== config.scannerSecret) {
    throw new HttpError(403, 'Unauthorized scanner');
  }

  const [cards] = await pool.query(
    `
    SELECT rc.employee_id, rc.is_active,
           CONCAT(e.first_name,' ',e.last_name) AS full_name
    FROM rfid_cards rc
    JOIN employees e ON rc.employee_id = e.employee_id
    WHERE rc.card_uid = ?
  `,
    [cardUid]
  );
  const card = cards[0];
  const now = new Date();

  if (!card || !card.is_active) {
    await pool.query(
      `INSERT INTO rfid_unknown_scans (card_uid, scan_time, reader_location, branch_id, flagged)
       VALUES (?, ?, ?, ?, TRUE)`,
      [cardUid, now, location, branchId]
    );
    return res.json({ result: 'UNKNOWN_OR_INACTIVE', card_uid: cardUid });
  }

  const [lastRows] = await pool.query(
    `
    SELECT scan_type FROM attendance
    WHERE employee_id = ? AND DATE(scan_time) = CURDATE()
    ORDER BY scan_time DESC LIMIT 1
  `,
    [card.employee_id]
  );
  const last = lastRows[0];
  const scanType = !last || last.scan_type === 'Check-Out' ? 'Check-In' : 'Check-Out';

  // Kept identical to the old backend (known bug: 9:10 counts as On Time)
  let status = 'On Time';
  if (scanType === 'Check-In' && now.getHours() >= 9 && now.getMinutes() > 15) {
    status = 'Late';
  }

  await pool.query(
    `
    INSERT INTO attendance
      (employee_id, card_uid, scan_time, scan_type, reader_location,
       scan_source, attendance_type, status, branch_id)
    VALUES (?, ?, ?, ?, ?, 'RFID', 'On-Site', ?, ?)
  `,
    [card.employee_id, cardUid, now, scanType, location, status, branchId]
  );

  res.json({
    result: 'OK',
    employee: card.full_name,
    scan_type: scanType,
    status,
  });
});

module.exports = router;