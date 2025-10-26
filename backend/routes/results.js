const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const RESULTS_FILE = path.join(__dirname, "../data/examResults.json");

// Get broadsheet
router.get("/broadsheet", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf8"));
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load broadsheet" });
  }
});

// Submit a result
router.post("/submit-result", (req, res) => {
  const { examId, examTitle, name, score } = req.body;
  if (!examId || !name || score === undefined) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  let data = [];
  try {
    data = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf8"));
  } catch (err) {
    console.log("Creating new results file");
  }

  let exam = data.find(e => e.examId === examId);
  if (!exam) {
    exam = { examId, examTitle, results: [] };
    data.push(exam);
  }

  // Prevent duplicate for same name in the same exam
  if (exam.results.find(r => r.name === name)) {
    return res.status(400).json({ error: "Student has already submitted this exam" });
  }

  exam.results.push({ name, score });

  fs.writeFileSync(RESULTS_FILE, JSON.stringify(data, null, 2));
  res.json({ message: "Result submitted successfully" });
});

module.exports = router;
