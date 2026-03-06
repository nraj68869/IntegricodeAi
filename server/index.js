require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const requestIp = require('request-ip');
const Violation = require('./models/violation');

const app = express();
app.use(cors());
app.use(express.json());

// FIXED: Use the variable from your .env file
const MONGO_URI = process.env.MONGO_URI;
// FIXED: Removed the second "const PORT = 5000" below to avoid crash
const PORT = process.env.PORT || 5000;

// 1. Connect to MongoDB using the SECURE URI
mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch(err => console.log("❌ MongoDB Connection Error:", err));

app.get('/api/security-check', (req, res) => {
    const clientIp = requestIp.getClientIp(req);
    console.log(`Exam access attempt from Ip: ${clientIp}`);
    res.json({ msg: "IntegriCode Security Hub Active", ip: clientIp });
});

// 2. Route to save cheating alerts
app.post('/api/log-violation', async (req, res) => {
    try {
        const { studentId, type } = req.body;
        const clientIp = requestIp.getClientIp(req);

        const newViolation = new Violation({
            studentId,
            type,
            ipAddress: clientIp
        });

        await newViolation.save();
        console.log(`⚠️ VIOLATION: ${type} by ${studentId}`);
        res.status(200).send("Logged");
    } catch (error) {
        console.error("Error saving violation:", error);
        res.status(500).send("Error");
    }
});

// 3. Route for Admin Dashboard
app.get('/api/violations', async (req, res) => {
    try {
        const records = await Violation.find().sort({ timestamp: -1 });
        res.json(records);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch records" });
    }
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));