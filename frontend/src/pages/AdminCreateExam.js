import React, { useState, useEffect } from "react";
import axios from "axios";

export default function AdminCreateExam() {
  const [subjects] = useState([
    "History", "Literature", "Economics", "Commerce", "Civic Education",
    "English", "ICT", "Data Processing", "Chemistry", "Accounting",
    "Health Science", "Food and Nutrition", "Mathematics", "Government",
    "Geography", "Visual Arts", "Physics", "Biology"
  ]);

  const [subject, setSubject] = useState("Economics");
  const [topics, setTopics] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [title, setTitle] = useState("");
  const [numQuestionsPerTopic, setNumQuestionsPerTopic] = useState(3);
  const [examDuration, setExamDuration] = useState(30);
  const [numStudents, setNumStudents] = useState(10);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [createdExam, setCreatedExam] = useState(null);

  // Load topics for selected subject
  useEffect(() => {
    axios.get(`http://localhost:5000/api/topics?subject=${subject}`).then((res) => {
      setTopics(res.data);
    });
  }, [subject]);

  // Calculate total questions when topics or numQuestionsPerTopic change
  useEffect(() => {
    const total = selectedTopics.length * numQuestionsPerTopic;
    setTotalQuestions(total > 60 ? 60 : total);
  }, [selectedTopics, numQuestionsPerTopic]);

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async () => {
    if (!title) return alert("Please enter an exam title");
    if (selectedTopics.length === 0) return alert("Select at least one topic");

    try {
      const res = await axios.post("http://localhost:5000/api/exams/create", {
        title,
        subject,
        selectedTopics,
        numQuestionsPerTopic: parseInt(numQuestionsPerTopic),
        examDuration: parseInt(examDuration),
        numStudents: parseInt(numStudents)
      });
      setCreatedExam(res.data);
      alert("✅ Exam created successfully!");
    } catch (error) {
      console.error(error);
      alert("❌ Error creating exam");
    }
  };

  return (
    <div style={{ padding: 30 }}>
      <h2>Create Exam</h2>

      <label>Subject:</label>
      <select
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      >
        {subjects.map((s, idx) => (
          <option key={idx} value={s}>{s}</option>
        ))}
      </select>
      <br />

      <input
        type="text"
        placeholder="Exam Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      />
      <br />

      <input
        type="number"
        placeholder="Number of Questions per Topic"
        value={numQuestionsPerTopic}
        onChange={(e) => setNumQuestionsPerTopic(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      />
      <br />

      <input
        type="number"
        placeholder="Exam Duration (minutes)"
        value={examDuration}
        onChange={(e) => setExamDuration(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      />
      <br />

      <input
        type="number"
        placeholder="Number of Students"
        value={numStudents}
        onChange={(e) => setNumStudents(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      />

      <h3>Select Topics</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {topics.map((topic, idx) => (
          <button
            key={idx}
            onClick={() => toggleTopic(topic)}
            style={{
              padding: "8px 14px",
              borderRadius: 6,
              border: selectedTopics.includes(topic)
                ? "2px solid green"
                : "1px solid gray",
              background: selectedTopics.includes(topic) ? "#c8f7c5" : "white",
              cursor: "pointer"
            }}
          >
            {topic}
          </button>
        ))}
      </div>
      <br />

      <div style={{ marginTop: 10 }}>
        <strong>Total Questions:</strong> {totalQuestions}{" "}
        {totalQuestions === 60 && <span style={{ color: "red" }}>(Max reached)</span>}
      </div>

      <button
        onClick={handleSubmit}
        style={{
          marginTop: 20,
          padding: "10px 20px",
          background: "green",
          color: "white",
          border: "none",
          borderRadius: 5
        }}
      >
        Create Exam
      </button>

      {createdExam && (
        <div style={{ marginTop: 30 }}>
          <h3>✅ Exam Created</h3>
          <p><strong>Title:</strong> {createdExam.title}</p>
          <p><strong>Subject:</strong> {createdExam.subject}</p>
          <p><strong>Total Questions:</strong> {totalQuestions}</p>
          <p><strong>Duration:</strong> {examDuration} mins</p>
          <p><strong>Student Codes:</strong> {numStudents} generated</p>

          {createdExam.codesFile && (
            <a
              href={`http://localhost:5000/${createdExam.codesFile}`}
              download
              style={{ color: "blue", textDecoration: "underline" }}
            >
              📥 Download Student Codes
            </a>
          )}
        </div>
      )}
    </div>
  );
}
