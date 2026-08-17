# Scam Shield 🛡️

## Scam Incident Protection

Scam Shield is a web application that allows users to report scam incidents and understand their potential risk level.

## Problem Statement

Online scams such as OTP scams, phishing, fake customer-care scams, QR-code scams, UPI scams and investment scams are becoming increasingly common.

Scam Shield provides a simple platform where users can report a scam and receive an automatic risk assessment.

## Features

- Report scam incidents
- Select scam type
- Enter amount involved
- Enter incident date
- Enter transaction ID
- Describe what happened
- Automatic risk score calculation
- Risk levels: LOW, MEDIUM, HIGH and CRITICAL
- View reported incidents
- Search reports
- Update reports
- Delete reports
- Dashboard statistics

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- REST API
- CORS

## API Endpoints

### GET /reports
Returns all scam reports.

### GET /reports/:id
Returns one specific report.

### POST /reports
Creates a new scam report.

### PUT /reports/:id
Updates an existing report.

### DELETE /reports/:id
Deletes a report.

## Risk Assessment Logic

The application calculates a risk score using:

- Amount involved
- Scam type
- Suspicious keywords
- OTP mentions
- Password mentions
- Suspicious links
- Remote access
- Urgency or pressure

### Risk Levels

| Score | Risk |
|---|---|
| 0–29 | LOW |
| 30–49 | MEDIUM |
| 50–69 | HIGH |
| 70+ | CRITICAL |

## Project Structure

```text
ScamShield/
├── Backend/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── index.html
├── script.js
└── style.css

How to Run
Open the Backend folder in the terminal:

cd Backend
npm install
node server.js

The backend runs on:

http://localhost:3000
Then open index.html in the browser.

Conclusion
Scam Shield combines HTML, CSS, JavaScript, Node.js, Express.js and REST APIs to provide a scam reporting and risk assessment system.

Author
Chaithra Sheena
