const express = require('express');
const pool = require('../database');
const { requireString } = require('../utils/validate');

const router = express.Router();

// GET /api/public/team: the list of active employees shown on the public site
router.get('/team', async (req, res) => {
  const [team] = await pool.query(`
    SELECT e.employee_id, CONCAT(e.first_name,' ',e.last_name) AS full_name,
           e.job_title, d.name AS department, d.division, b.branch_name
    FROM employees e
    JOIN departments d ON e.department_id = d.department_id
    JOIN branches b ON e.branch_id = b.branch_id
    WHERE e.status = 'Active'
    ORDER BY e.hire_date
  `);
  res.json(team);
});

// POST /api/public/contact: the contact form. Values arrive in the query string.
router.post('/contact', (req, res) => {
  requireString(req.query, 'name');
  requireString(req.query, 'email');
  requireString(req.query, 'message');
  // phone is optional; nothing is stored (same as the old backend)
  res.json({
    message: 'Thank you for contacting Unifina Group. We will get back to you shortly.',
  });
});

module.exports = router;