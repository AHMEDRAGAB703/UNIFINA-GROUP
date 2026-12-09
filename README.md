# Unifina Group — HR Management System

## Overview

The Unifina Group HR Management System is a full-stack web application developed as an academic project to simulate the internal human resources infrastructure of a fictional Egyptian financial services company. The system provides a secure, role-based platform for HR personnel to manage employee records, monitor attendance, and analyze workforce data across two corporate branches.

The application is built on a three-tier architecture: a relational MySQL database, a Node.js (Express) backend, and a multi-page HTML/CSS/JavaScript frontend. Authentication is handled via JSON Web Tokens (JWT), and all HR-sensitive data is protected behind role-based access control.

---

## Company Context

**Unifina Group** is a fictional financial services company headquartered in Maadi, Cairo, with a second branch in New Cairo. The company operates across four business divisions:

- Investment Management
- Home Financing
- Equipment Leasing
- Insurance

The system manages 52 employees distributed across 25 departments in both branches. All employee data, payroll records, attendance logs, and organizational structure in this repository are entirely fictional and generated for academic demonstration purposes.

---

## System Architecture

```
Client Browser
      |
      | HTTP Requests (JSON)
      v
Express Backend (Node.js)
      |
      | SQL Queries
      v
MySQL Database (unifina_group)
```

The frontend communicates exclusively with the Express backend. The database is never exposed directly to the client. All business logic, authentication, and data validation occur on the backend layer.

---

## Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Database | MySQL Community Server | 8.0.46 |
| Backend Runtime | Node.js | 20 or higher (developed on 26.13.0) |
| Backend Framework | Express | 5.3.0 |
| Database Driver | mysql2 (connection pool) | 3.26.1 |
| Authentication | jsonwebtoken (JWT) | 9.0.3 |
| Password Hashing | bcryptjs | latest at install time |
| Cross-Origin Policy | cors | 2.8.6 |
| Configuration | dotenv | 18.0.10 |
| Frontend | HTML5, CSS3, JavaScript (ES6+) | — |
| Typography | Google Fonts (Playfair Display, Inter) | — |
| Photography | Unsplash (free license) | — |

---

## Database Schema

The database is named `unifina_group` and contains the following tables:

| Table | Purpose |
|---|---|
| `branches` | The two corporate offices (Cairo HQ and New Cairo Branch) |
| `departments` | 25 departments across both branches, organized by business division |
| `employees` | 52 employee records including personal, employment, and compensation data |
| `users` | HR login accounts with hashed passwords and role assignments |
| `rfid_cards` | RFID card assignments mapped to individual employees |
| `shifts` | Shift definitions (Standard Office, Remote Standard, Flexible, etc.) |
| `employee_shifts` | Many-to-many mapping of employees to their assigned shifts |
| `attendance` | Check-in and check-out records from both RFID and system sources |
| `leave_types` | Categories of leave (annual, sick, maternity, paternity, etc.) |
| `leave_requests` | Employee leave requests with approval workflow |
| `work_from_home_requests` | WFH requests with manager review status |
| `payroll` | Monthly payroll records including base salary, overtime, and deductions |
| `rfid_scan_log` | Raw log of all card scan events before processing |
| `rfid_unknown_scans` | Flagged scans from unregistered or inactive cards |

The schema also includes seven database views for pre-joined reporting queries, four triggers for automated data integrity enforcement, and one stored procedure (`sp_process_rfid_scan`) for RFID scan processing logic.

---

## Backend API

The API is served at `http://127.0.0.1:8000` in development. The same Express server also serves the frontend files. The backend was migrated from Python FastAPI to Node.js without changing any URL or response format, so the frontend works unmodified. Interactive Swagger documentation (`/docs`) existed only in the FastAPI version and is not available now.

### Authentication Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT token |
| POST | `/api/auth/signup?admin_code=...` | Admin code required | Create a new HR account (the code is mandatory) |

### Public Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/public/team` | Public | Retrieve all active employees for the public team section |
| POST | `/api/public/contact` | Public | Submit a contact inquiry |

### HR Endpoints (JWT Required)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/hr/employees/` | HR / Admin | List all employees with optional filters |
| GET | `/api/hr/employees/{id}` | HR / Admin | Retrieve full employee profile by ID |
| GET | `/api/hr/attendance/` | HR / Admin | List attendance records with optional date and branch filters |
| GET | `/api/hr/attendance/late-report` | HR / Admin | Employees with late arrivals aggregated by count |
| POST | `/api/hr/attendance/rfid-scan` | Scanner | Log an RFID card scan as check-in or check-out |

### Query Parameters — Employee Filtering

The `/api/hr/employees/` endpoint supports the following query parameters:

| Parameter | Type | Description |
|---|---|---|
| `search` | string | Partial match on first name, last name, or job title |
| `department` | string | Exact match on department name |
| `arrangement` | string | Filter by work arrangement: On-Site, Hybrid, or Remote |
| `branch` | string | Partial match on branch name |

---

## Frontend Pages

| Page | URL Path | Access | Description |
|---|---|---|---|
| Home | `/index.html` | Public | Landing page with hero, services, trust metrics, and live team section |
| Services | `/services.html` | Public | Detailed breakdown of all four business divisions |
| About | `/about.html` | Public | Company history, mission, and branch information |
| Contact | `/contact.html` | Public | Contact form connected to the backend API |
| Login | `/login.html` | Public | HR authentication portal |
| HR Signup | `/signup.html` | Admin code required | Create new HR user accounts |
| HR Dashboard | `/hr-dashboard.html` | HR only | Full internal HR management interface |

### HR Dashboard Sections

- **Overview** — Summary statistics including total employees, branch count, late arrivals, and attendance records. Displays the ten most recent attendance entries.
- **Employees** — Searchable and filterable employee directory with four filter criteria. Clicking any employee name opens a full profile modal displaying personal information, employment details, compensation, and RFID card status.
- **Attendance** — Complete attendance log with date filtering. Displays check-in and check-out records with scan type, attendance type, and status.
- **Live Status** — Real-time office presence panel showing how many employees are currently checked in, how many arrived late, and how many have checked out. Defaults to the most recent date with available data.
- **Late Report** — Aggregated report of all employees with at least one late arrival, sorted by frequency.

---

## Security Model

| Concern | Implementation |
|---|---|
| Password storage | Passwords are hashed with bcrypt. Accounts that still hold a plain-text password are upgraded to a hash automatically on their first successful login. |
| Authentication | JWT tokens are issued on login with an 8-hour expiration window. |
| Authorization | All HR endpoints verify the JWT token and check that the role claim is `hr` or `admin`. Requests with missing, expired, or invalid tokens receive a 401 or 403 response. |
| Frontend guard | The HR dashboard JavaScript checks for a valid token in localStorage on page load and redirects unauthenticated users to the login page immediately. |
| HR account creation | New HR accounts require the secret admin code. Requests that omit the code are rejected with 403. |
| SQL injection | Every query uses parameter placeholders; user input is never concatenated into SQL. |
| Input validation | Required fields and email format are checked before any database access (422 on failure). |
| Secrets | Database credentials, `SECRET_KEY`, `SCANNER_SECRET` and the admin code live in `backend-node/.env`, which is excluded from Git. |
| Database exposure | The database is never accessible from the frontend. All data flows through the backend API. |

---

## Project Structure

```
unifina/
|
|-- backend-node/
|   |-- server.js                # Entry point: CORS, JSON parsing, routes, static files, error handler
|   |-- config.js                # Reads .env and exposes all settings
|   |-- database.js              # MySQL connection pool
|   |-- package.json             # Dependency list and start scripts
|   |-- .env                     # Secret keys and database credentials (not committed)
|   |
|   |-- middleware/
|   |   |-- authGuard.js         # JWT verification and role enforcement
|   |
|   |-- routes/
|   |   |-- auth.js              # Login and signup endpoints
|   |   |-- employees.js         # Employee list, filters and profile
|   |   |-- attendance.js        # Attendance logs, late report, RFID scan
|   |   |-- public.js            # Public team and contact endpoints
|   |
|   |-- utils/
|   |   |-- httpError.js         # Error type carrying status and message
|   |   |-- validate.js          # Input validation helpers
|   |
|   |-- scripts/
|       |-- test-db.js           # Manual database connection test
|
|-- backend/                     # Legacy FastAPI version, kept for reference only
|
|-- frontend/
|   |-- index.html
|   |-- services.html
|   |-- about.html
|   |-- contact.html
|   |-- login.html
|   |-- signup.html
|   |-- hr-dashboard.html
|   |
|   |-- css/
|       |-- style.css            # Global design system and component styles
|
|-- database/
|   |-- unifina_group.sql        # Complete database schema, seed data, views, triggers
|
|-- .gitignore
|-- README.md
```

---

## Local Setup and Installation

### Prerequisites

- Node.js 20 or higher (includes npm)
- MySQL 8.0 or higher
- A terminal

### Step 1 — Database Setup

Open a MySQL client and run:

```sql
source /path/to/database/unifina_group.sql
```

This will create the `unifina_group` database, all tables, views, triggers, stored procedures, and seed data in a single operation.

Then create the HR login account:

```sql
USE unifina_group;
INSERT INTO users (email, password_hash, full_name, role)
VALUES ('hr@unifina.com.eg', '1234', 'HR Manager', 'hr');
```

### Step 2 — Backend Setup

Open a terminal in the `backend-node` folder and install the dependencies:

```bash
cd backend-node
npm install
```

Create the environment file at `backend-node/.env`:

```
PORT=8000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD
DB_NAME=unifina_group
SECRET_KEY=change-this-secret-key
SCANNER_SECRET=change-this-scanner-key
ADMIN_SIGNUP_CODE=change-this-admin-code
```

Replace `YOUR_PASSWORD` with your MySQL root password and choose your own secret values. The `.env` file is never committed to Git.

### Step 3 — Run the Application

```bash
npm run dev     # development: restarts automatically when files change
npm start       # run once
```

The API and frontend are both served at:

```
http://127.0.0.1:8000
```

Optional: verify the database connection with `node scripts/test-db.js`.

---

## Default Credentials

| Account | Email | Password |
|---|---|---|
| HR Manager | hr@unifina.com.eg | 1234 (stored as a bcrypt hash after the first login) |

To create additional HR accounts, navigate to `/signup.html` and enter the admin code when prompted.

---

## Attendance System Design

The attendance system is designed to support both physical RFID card scanning and remote work system logins. Each attendance record stores the scan source (RFID, System, or Manual), the attendance type (On-Site or Work-From-Home), and the check-in or check-out designation.

The RFID scan endpoint at `POST /api/hr/attendance/rfid-scan` accepts a card UID and a shared scanner secret. It automatically determines whether the scan is a check-in or check-out based on the employee's most recent record for that day. Scans from unregistered or inactive cards are logged to the `rfid_unknown_scans` table and flagged for HR review.

The Express route performs the scan processing itself (card lookup, check-in or check-out decision, late detection, insert). The database stored procedure `sp_process_rfid_scan` still exists in the schema but is not called by the Node backend.

**Known limitation:** the route marks a check-in as late when the hour is 9 or later and the minute is greater than 15, so a 10:05 arrival counts as on time. This matches the original FastAPI behavior and should be replaced with a total-minutes comparison.

---

## Academic Context

This project was developed as a university graduation project. The company, employees, financial data, and organizational structure are entirely fictional. The system demonstrates applied knowledge of relational database design, RESTful API development, JWT-based authentication, role-based access control, and frontend integration with a live backend.

---

## License

This project is submitted for academic evaluation. All code is original work produced for university coursework. The fictional company name, employee data, and organizational structure are created solely for demonstration purposes and bear no relation to any real entity.

---

## Migration Notes

The backend was rewritten from FastAPI (Python) to Express (Node.js) with identical endpoints and JSON output. Differences:

- A missing `Authorization` header now returns 401 instead of 422.
- Passwords are now hashed with bcrypt, so the legacy FastAPI backend (which compares plain text) can no longer log in accounts that have been upgraded.
- The admin code on signup is now mandatory.
- PDF/Excel export libraries from the original dependency list are not used by the current API and were not carried over.
