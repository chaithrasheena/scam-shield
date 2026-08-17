const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let reports = [];


// ========================================
// HOME
// ========================================

app.get("/", (req, res) => {
    res.json({
        message: "Scam Shield API is running"
    });
});


// ========================================
// GET ALL REPORTS
// ========================================

app.get("/reports", (req, res) => {

    res.status(200).json(reports);

});


// ========================================
// GET ONE REPORT
// ========================================

app.get("/reports/:id", (req, res) => {

    const id = Number(req.params.id);

    const report = reports.find(
        report => report.id === id
    );

    if (!report) {

        return res.status(404).json({
            message: "Report not found"
        });

    }

    res.status(200).json(report);

});


// ========================================
// CREATE REPORT
// ========================================

app.post("/reports", (req, res) => {

    const {
        name,
        phone,
        amount,
        type,
        date,
        transactionId,
        description
    } = req.body;


    // -----------------------------
    // VALIDATION
    // -----------------------------

    if (
        !name ||
        !phone ||
        !amount ||
        !type ||
        !date ||
        !description
    ) {

        return res.status(400).json({
            message: "Please fill all required fields"
        });

    }


    if (!/^[0-9]{10}$/.test(phone)) {

        return res.status(400).json({
            message: "Phone number must contain 10 digits"
        });

    }


    if (Number(amount) <= 0) {

        return res.status(400).json({
            message: "Amount must be greater than 0"
        });

    }


    // -----------------------------
    // CALCULATE RISK
    // -----------------------------

    const riskResult = calculateRisk(
        Number(amount),
        type,
        description
    );


    // -----------------------------
    // CREATE REPORT
    // -----------------------------

    const newReport = {

        id: Date.now(),

        name: name,

        phone: phone,

        amount: Number(amount),

        type: type,

        date: date,

        transactionId: transactionId || "",

        description: description,

        risk: riskResult.level,

        riskScore: riskResult.score,

        riskReasons: riskResult.reasons,

        status: "Reported"

    };


    reports.push(newReport);


    res.status(201).json({

        message: "Report created successfully",

        report: newReport

    });

});


// ========================================
// UPDATE REPORT
// ========================================

app.put("/reports/:id", (req, res) => {

    const id = Number(req.params.id);

    const report = reports.find(
        report => report.id === id
    );


    if (!report) {

        return res.status(404).json({
            message: "Report not found"
        });

    }


    const {
        name,
        phone,
        amount,
        type,
        date,
        transactionId,
        description,
        status
    } = req.body;


    // -----------------------------
    // UPDATE PROVIDED VALUES
    // -----------------------------

    if (name !== undefined) {
        report.name = name;
    }


    if (phone !== undefined) {

        if (!/^[0-9]{10}$/.test(phone)) {

            return res.status(400).json({
                message: "Phone number must contain 10 digits"
            });

        }

        report.phone = phone;
    }


    if (amount !== undefined) {

        if (Number(amount) <= 0) {

            return res.status(400).json({
                message: "Amount must be greater than 0"
            });

        }

        report.amount = Number(amount);
    }


    if (type !== undefined) {
        report.type = type;
    }


    if (date !== undefined) {
        report.date = date;
    }


    if (transactionId !== undefined) {
        report.transactionId = transactionId;
    }


    if (description !== undefined) {
        report.description = description;
    }


    // -----------------------------
    // UPDATE STATUS
    // -----------------------------

    if (status !== undefined) {

        const allowedStatuses = [
            "Reported",
            "Under Review",
            "Investigating",
            "Resolved"
        ];


        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({
                message: "Invalid status"
            });

        }


        report.status = status;

    }


    // -----------------------------
    // RECALCULATE RISK
    // -----------------------------

    const riskResult = calculateRisk(
        report.amount,
        report.type,
        report.description
    );


    report.risk = riskResult.level;

    report.riskScore = riskResult.score;

    report.riskReasons = riskResult.reasons;


    res.status(200).json({

        message: "Report updated successfully",

        report: report

    });

});


// ========================================
// DELETE REPORT
// ========================================

app.delete("/reports/:id", (req, res) => {

    const id = Number(req.params.id);


    const reportIndex =
        reports.findIndex(
            report => report.id === id
        );


    if (reportIndex === -1) {

        return res.status(404).json({
            message: "Report not found"
        });

    }


    const deletedReport =
        reports.splice(
            reportIndex,
            1
        );


    res.status(200).json({

        message: "Report deleted successfully",

        report: deletedReport[0]

    });

});


// ========================================
// RISK ENGINE
// ========================================

function calculateRisk(
    amount,
    type,
    description
) {

    let score = 0;

    let reasons = [];


    const text =
        description.toLowerCase();


    // ====================================
    // 1. AMOUNT
    // ====================================

    if (amount >= 10000) {

        score += 30;

        reasons.push(
            "High amount involved"
        );

    }

    else if (amount >= 5000) {

        score += 20;

        reasons.push(
            "Significant amount involved"
        );

    }

    else if (amount >= 1000) {

        score += 10;

        reasons.push(
            "Money was involved in the incident"
        );

    }


    // ====================================
    // 2. SCAM TYPE
    // ====================================

    if (type === "UPI Scam") {

        score += 20;

        reasons.push(
            "UPI-related fraud reported"
        );

    }


    if (type === "Fake Customer Care") {

        score += 20;

        reasons.push(
            "Fake customer-care interaction"
        );

    }


    if (type === "Phishing") {

        score += 20;

        reasons.push(
            "Possible phishing attempt"
        );

    }


    if (type === "OTP Scam") {

        score += 25;

        reasons.push(
            "OTP-related scam"
        );

    }


    if (type === "QR Code Scam") {

        score += 20;

        reasons.push(
            "QR-code payment scam"
        );

    }


    if (type === "Investment Scam") {

        score += 25;

        reasons.push(
            "Investment-related scam"
        );

    }


    // ====================================
    // 3. OTP / PIN / PASSWORD
    // ====================================

    if (text.includes("otp")) {

        score += 15;

        reasons.push(
            "OTP mentioned"
        );

    }


    if (text.includes("pin")) {

        score += 15;

        reasons.push(
            "PIN mentioned"
        );

    }


    if (text.includes("password")) {

        score += 15;

        reasons.push(
            "Password mentioned"
        );

    }


    // ====================================
    // 4. SUSPICIOUS LINKS
    // ====================================

    if (
        text.includes("link") ||
        text.includes("url") ||
        text.includes("click")
    ) {

        score += 10;

        reasons.push(
            "Suspicious link or click request mentioned"
        );

    }


    // ====================================
    // 5. REMOTE ACCESS
    // ====================================

    if (
        text.includes("remote") ||
        text.includes("screen sharing") ||
        text.includes("anydesk") ||
        text.includes("teamviewer")
    ) {

        score += 20;

        reasons.push(
            "Remote-access or screen-sharing activity mentioned"
        );

    }


    // ====================================
    // 6. URGENCY / PRESSURE
    // ====================================

    if (
        text.includes("urgent") ||
        text.includes("immediately") ||
        text.includes("hurry") ||
        text.includes("now") ||
        text.includes("quickly")
    ) {

        score += 10;

        reasons.push(
            "Urgency or pressure mentioned"
        );

    }


    // ====================================
    // 7. BANK / PAYMENT DETAILS
    // ====================================

    if (
        text.includes("bank") ||
        text.includes("account number") ||
        text.includes("card number") ||
        text.includes("upi id")
    ) {

        score += 10;

        reasons.push(
            "Bank or payment information mentioned"
        );

    }


    // ====================================
    // LIMIT SCORE TO 100
    // ====================================

    if (score > 100) {

        score = 100;

    }


    // ====================================
    // RISK LEVEL
    // ====================================

    let level;


    if (score >= 75) {

        level = "CRITICAL";

    }

    else if (score >= 50) {

        level = "HIGH";

    }

    else if (score >= 25) {

        level = "MEDIUM";

    }

    else {

        level = "LOW";

    }


    // ====================================
    // NO INDICATORS
    // ====================================

    if (reasons.length === 0) {

        reasons.push(
            "No major risk indicators detected"
        );

    }


    return {

        score: score,

        level: level,

        reasons: reasons

    };

}


// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {

    console.log(
        `Scam Shield API running at http://localhost:${PORT}`
    );

});