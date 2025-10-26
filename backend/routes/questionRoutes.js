import express from "express";
import fs from "fs";
import path from "path";

const router = express.Router();

// GET /api/questions
router.get("/", (req, res) => {
  const __dirname = path.resolve();
  const filePath = path.join(__dirname, "data", "questions.json");

  try {
    const data = fs.readFileSync(filePath, "utf8");
    const questions = JSON.parse(data);
    res.json(questions);
  } catch (err) {
    console.error("Error reading questions:", err);
    res.status(500).json({ message: "Failed to load questions" });
  }
});

export default router;
