const express = require('express');
const pool = require('../database');
const HttpError = require('../utils/httpError');
const { requireHr } = require('../middleware/authGuard');

const router = express.Router();

router.get('/', requireHr, async (req, res) => {
  const { department, branch, search, arrangement } = req.query;

  let sql = `
    SELECT e.employee_id, CONCAT(e.first_name,' ',e.last_name) AS full_name,
           e.job_title, e.email, e.phone, e.salary, e.status,
           e.work_arrangement, d.name AS department, b.branch_name
    FROM employees e
    JOIN departments d ON e.department_id = d.department_id
    JOIN branches b ON e.branch_id = b.branch_id
    WHERE 1=1
  `;
  const params = [];

  if (department) {
    sql += ' AND d.name = ?';
    params.push(department);
  }
  if (branch) {
    sql += ' AND b.branch_name LIKE ?';
    params.push(`%${branch}%`);
  }
  if (search) {
    sql += ' AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.job_title LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (arrangement) {
    sql += ' AND e.work_arrangement = ?';
    params.push(arrangement);
  }

  sql += ' ORDER BY b.branch_name, d.name, e.last_name';

  const [employees] = await pool.query(sql, params);
  res.json(employees);
});

router.get('/:employee_id', requireHr, async (req, res) => {
  const { employee_id } = req.params;
  if (!/^\d+$/.test(employee_id)) {
    throw new HttpError(422, 'employee_id must be an integer');
  }

  const [rows] = await pool.query(
    `
    SELECT e.*, CONCAT(e.first_name,' ',e.last_name) AS full_name,
           d.name AS department, d.division, b.branch_name,
           rc.card_uid, rc.is_active AS card_active
    FROM employees e
    JOIN departments d ON e.department_id = d.department_id
    JOIN branches b ON e.branch_id = b.branch_id
    LEFT JOIN rfid_cards rc ON e.employee_id = rc.employee_id
    WHERE e.employee_id = ?
  `,
    [employee_id]
  );

  if (rows.length === 0) {
    throw new HttpError(404, 'Employee not found');
  }
  res.json(rows[0]);
});

module.exports = router;