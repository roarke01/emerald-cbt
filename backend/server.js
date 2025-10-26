const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/data", express.static(path.join(__dirname, "data"))); // Serve static files (for code download)

// === Paths ===
const baseDataPath = path.join(__dirname, "data");
const examsPath = path.join(baseDataPath, "exams.json");

// === Helper: Load JSON ===
const loadFile = (filePath) => {
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
};

// === ROUTES ===

// ✅ Get topics by subject
app.get("/api/topics", (req, res) => {
  try {
    const subject = req.query.subject || "Economics";
    const topicsPath = path.join(baseDataPath, "topics", `${subject.toLowerCase()}.json`);
    if (!fs.existsSync(topicsPath)) return res.json([]);
    const topics = loadFile(topicsPath);
    res.json(topics);
  } catch (error) {
    res.status(500).json({ error: "Failed to load topics" });
  }
});


// ✅ Create a new exam with student codes + file
app.post("/api/exams/create", (req, res) => {
  try {
    const {
      title,
      subject,
      selectedTopics,
      numQuestionsPerTopic,
      examDuration,
      numStudents
    } = req.body;

    if (!title || !subject || !selectedTopics?.length) {
      return res.status(400).json({ error: "Missing exam data" });
    }

    // Load questions for that subject
    const questionsPath = path.join(baseDataPath, "questions", `${subject.toLowerCase()}.json`);
    const allQuestions = loadFile(questionsPath);

    // Select questions per topic
    const selectedQuestions = [];
    selectedTopics.forEach((topic) => {
      const topicQs = allQuestions.filter((q) => q.topic === topic);
      selectedQuestions.push(...topicQs.slice(0, numQuestionsPerTopic || 3));
    });

    // Load existing exams
    const exams = loadFile(examsPath);

    // Generate student codes
    const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();
    const studentCodes = Array.from({ length: numStudents || 10 }, generateCode);

    // Save codes to a file
    const codesDir = path.join(baseDataPath, "exam_codes");
    if (!fs.existsSync(codesDir)) fs.mkdirSync(codesDir);
    const codesFileName = `exam_${exams.length + 1}_codes.txt`;
    const codesFilePath = path.join(codesDir, codesFileName);
    fs.writeFileSync(codesFilePath, studentCodes.join("\n"));

    // ✅ Each exam still gets one "admin" examCode (used to reference the exam as a whole)
    const examAccessCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const newExam = {
      id: exams.length + 1,
      title,
      subject,
      selectedTopics,
      numQuestionsPerTopic,
      questions: selectedQuestions,
      examDuration,
      numStudents,
      studentCodes, // ✅ All individual student codes stored here
      codesFile: `data/exam_codes/${codesFileName}`,
      examCode: examAccessCode, // ✅ Unique code for identifying the exam itself (admin code)
      createdAt: new Date().toISOString()
    };

    exams.push(newExam);
    fs.writeFileSync(examsPath, JSON.stringify(exams, null, 2));

    res.json(newExam);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create exam" });
  }
});

// ✅ Get all exams
app.get("/api/exams", (req, res) => {
  try {
    const exams = loadFile(examsPath);
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: "Failed to load exams" });
  }
});

// ✅ Get exam by student code (so any student code from list works)
app.get("/api/exams/code/:code", (req, res) => {
  try {
    const exams = loadFile(examsPath);
    const code = req.params.code.toUpperCase();

    // ✅ Match either the examCode (admin) or any student code
    const exam = exams.find(
      (e) => e.examCode === code || e.studentCodes?.includes(code)
    );

    if (!exam) return res.status(404).json({ error: "Invalid exam code" });
    res.json(exam);
  } catch (error) {
    res.status(500).json({ error: "Failed to load exam" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

const resultsRouter = require("./routes/results");
app.use("/api", resultsRouter);

