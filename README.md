# Unifina Group — HR Management System

## Overview

The Unifina Group HR Management System is a full-stack web application developed as an academic project to simulate the internal human resources infrastructure of a fictional Egyptian financial services company. The system provides a secure, role-based platform for HR personnel to manage employee records, monitor attendance, and analyze workforce data across two corporate branches.

The application is built on a three-tier architecture: a relational MySQL database, a Python FastAPI backend, and a multi-page HTML/CSS/JavaScript frontend. Authentication is handled via JSON Web Tokens (JWT), and all HR-sensitive data is protected behind role-based access control.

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
FastAPI Backend (Python)
      |
      | SQL Queries
      v
MySQL Database (unifina_group)
```

The frontend communicates exclusively with the FastAPI backend. The database is never exposed directly to the client. All business logic, authentication, and data validation occur on the backend layer.

---

## Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Database | MySQL Community Server | 8.0.46 |
| Backend Framework | FastAPI | 0.136.1 |
| Backend Runtime | Python | 3.12.9 |
| Server | Uvicorn (ASGI) | 0.46.0 |
| Data Validation | Pydantic | 2.13.4 |
| Authentication | python-jose (JWT) | 3.5.0 |
| Password Storage | passlib (bcrypt) | 1.7.4 |
| Database Driver | mysql-connector-python | 9.7.0 |
| PDF Export | fpdf2 | 2.8.7 |
| Excel Export | openpyxl | 3.1.5 |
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

The API is served at `http://127.0.0.1:8000` in development. Full interactive documentation is available at `/docs` via FastAPI's built-in Swagger UI.

### Authentication Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT token |
| POST | `/api/auth/signup` | Admin code required | Create a new HR account |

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
| Password storage | Passwords are stored as plain text in the development database. Production deployment should replace this with bcrypt hashing via passlib. |
| Authentication | JWT tokens are issued on login with an 8-hour expiration window. |
| Authorization | All HR endpoints verify the JWT token and check that the role claim is `hr` or `admin`. Requests with missing, expired, or invalid tokens receive a 401 or 403 response. |
| Frontend guard | The HR dashboard JavaScript checks for a valid token in localStorage on page load and redirects unauthenticated users to the login page immediately. |
| HR account creation | New HR accounts require a secret admin code in addition to the registration form fields. |
| Database exposure | The database is never accessible from the frontend. All data flows through the backend API. |

---

## Project Structure

```
unifina/
|
|-- backend/
|   |-- main.py                  # Application entry point and router registration
|   |-- config.py                # Environment variable loading and constants
|   |-- database.py              # MySQL connection factory
|   |-- requirements.txt         # Python dependency list
|   |-- .env                     # Secret keys and database credentials (not committed)
|   |
|   |-- middleware/
|   |   |-- auth_guard.py        # JWT verification and role enforcement
|   |
|   |-- routers/
|   |   |-- auth.py              # Login and signup endpoints
|   |   |-- employees.py         # Employee CRUD and filtering
|   |   |-- attendance.py        # Attendance logs, late report, RFID scan
|   |   |-- public.py            # Public team and contact endpoints
|   |
|   |-- schemas/
|       |-- user.py              # Pydantic request and response models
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

- Python 3.10 or higher
- MySQL 8.0 or higher
- A terminal with pip available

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

Navigate to the project root and create a virtual environment:

```bash
python -m venv venv
```

Activate it:

```bash
# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Create the environment file at `backend/.env`:

```
DATABASE_URL=mysql+mysqlconnector://root:YOUR_PASSWORD@localhost/unifina_group
SECRET_KEY=unifina-super-secret-key-2025
SCANNER_SECRET=rfid-scanner-key-2025
```

Replace `YOUR_PASSWORD` with your MySQL root password.

### Step 3 — Run the Application

```bash
cd backend
uvicorn main:app --reload
```

The API and frontend will both be served at:

```
http://127.0.0.1:8000
```

API documentation is available at:

```
http://127.0.0.1:8000/docs
```

---

## Default Credentials

| Account | Email | Password |
|---|---|---|
| HR Manager | hr@unifina.com.eg | 1234 |

To create additional HR accounts, navigate to `/signup.html` and enter the admin code when prompted.

---

## Attendance System Design

The attendance system is designed to support both physical RFID card scanning and remote work system logins. Each attendance record stores the scan source (RFID, System, or Manual), the attendance type (On-Site or Work-From-Home), and the check-in or check-out designation.

The RFID scan endpoint at `POST /api/hr/attendance/rfid-scan` accepts a card UID and a shared scanner secret. It automatically determines whether the scan is a check-in or check-out based on the employee's most recent record for that day. Scans from unregistered or inactive cards are logged to the `rfid_unknown_scans` table and flagged for HR review.

The database stored procedure `sp_process_rfid_scan` handles the full scan processing logic at the database level, including late arrival detection based on the employee's assigned shift start time.

---

## Academic Context

This project was developed as a university graduation project. The company, employees, financial data, and organizational structure are entirely fictional. The system demonstrates applied knowledge of relational database design, RESTful API development, JWT-based authentication, role-based access control, and frontend integration with a live backend.

---

## License

This project is submitted for academic evaluation. All code is original work produced for university coursework. The fictional company name, employee data, and organizational structure are created solely for demonstration purposes and bear no relation to any real entity.
