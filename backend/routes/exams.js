import express from "express";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(__filename);

// 🧠 Generate a new exam
router.post("/generate", async (req, res) => {
  try {
    const { subject, numberOfQuestions } = req.body;
    const filePath = path.join(dirname, `../data/questions/${subject}.json`);

    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({ message: "Subject not found" });
    }

    const data = await fs.readJson(filePath);
    const shuffled = data.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, numberOfQuestions);

    const examId = `${subject.toUpperCase()}-${nanoid(8)}`;
    const exam = { examId, questions: selected };

    const savePath = path.join(dirname, `../data/exams/${examId}.json`);
    await fs.ensureDir(path.join(dirname, "../data/exams"));
    await fs.writeJson(savePath, exam);

    // Ensure broadsheets folder exists
    await fs.ensureDir(path.join(dirname, "../data/broadsheets"));

    res.json({ message: "Exam created", examId });
  } catch (error) {
    console.error("Error generating exam:", error);
    res.status(500).json({ message: "Error generating exam" });
  }
});

// 🧠 Get exam questions by ID
router.get("/:examId/questions", async (req, res) => {
  try {
    const { examId } = req.params;
    const filePath = path.join(dirname, `../data/exams/${examId}.json`);

    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({ message: "Exam not found" });
    }

    const data = await fs.readJson(filePath);
    res.json(data.questions);
  } catch (error) {
    console.error("Error loading exam:", error);
    res.status(500).json({ message: "Error loading exam" });
  }
});

// 🗑️ Delete an exam by ID (also removes related files)
router.delete("/:examId", async (req, res) => {
  try {
    const { examId } = req.params;
    const examsDir = path.join(dirname, "../data/exams");
    const examFilePath = path.join(examsDir, `${examId}.json`);

    if (!await fs.pathExists(examFilePath)) {
      return res.status(404).json({ message: "Exam not found" });
    }

    const examData = await fs.readJson(examFilePath);

    // Delete exam JSON file
    await fs.remove(examFilePath);

    // Delete student codes file if exists
    if (examData.codesFile) {
      const codesPath = path.join(dirname, "../", examData.codesFile);
      if (await fs.pathExists(codesPath)) {
        await fs.remove(codesPath);
      }
    }

    // Delete broadsheet file if exists
    const broadsheetPath = path.join(dirname, "../data/broadsheets", `broadsheet_${examId}.txt`);
    if (await fs.pathExists(broadsheetPath)) {
      await fs.remove(broadsheetPath);
    }

    res.json({ message: `Exam ${examId} deleted successfully.` });
  } catch (err) {
    console.error("Error deleting exam:", err);
    res.status(500).json({ message: "Failed to delete exam", error: err.message });
  }
});

export default router;