import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function StudentAccess() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const [usedCodes, setUsedCodes] = useState([]);

  // Load already used codes from localStorage
  useEffect(() => {
    const completed = JSON.parse(localStorage.getItem("completedExamCodes")) || [];
    setUsedCodes(completed);
  }, []);

  const handleAccess = async () => {
    try {
      // Check if this code has already been used
      if (usedCodes.includes(code)) {
        alert("You have already completed this exam. You cannot retake it.");
        return;
      }

      const res = await axios.get(`http://localhost:5000/api/exams/code/${code}`);
      const exam = res.data;

      // Validate code against examCode or studentCodes
      if (exam.examCode !== code && !exam.studentCodes.includes(code)) {
        alert("Invalid code. Please check and try again.");
        return;
      }

      // Save student info and exam data
      localStorage.setItem("studentName", name);
      localStorage.setItem("examData", JSON.stringify(exam));
      navigate("/exam");
    } catch (error) {
      console.error(error);
      alert("Error fetching exam. Please check the code and try again.");
    }
  };

  return (
    <div style={{ padding: 30 }}>
      <h2>Enter Exam Code</h2>
      <input
        type="text"
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      />
      <br />
      <input
        type="text"
        placeholder="Exam Code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={{ width: "60%", padding: 10, marginBottom: 15 }}
      />
      <br />
      <button
        onClick={handleAccess}
        style={{
          marginTop: 20,
          padding: "10px 20px",
          background: "blue",
          color: "white",
          border: "none",
          borderRadius: 5
        }}
      >
        Start Exam
      </button>
    </div>
  );
}

