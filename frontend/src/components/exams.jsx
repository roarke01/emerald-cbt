import React, { useState, useEffect } from "react";
import axios from "axios"; // new
import { useNavigate } from "react-router-dom";

export default function Exam() {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const navigate = useNavigate();

  useEffect(() => {
    // Load exam data from localStorage
    const examData = JSON.parse(localStorage.getItem("examData"));
    if (!examData) {
      alert("No exam data found. Please enter your code again.");
      navigate("/");
      return;
    }

    setQuestions(examData.questions);
    setTimeLeft(examData.examDuration * 60); // convert minutes to seconds
    setLoading(false);
  }, [navigate]);

  // Timer countdown
  useEffect(() => {
    if (loading) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, loading]);

  const handleAnswer = (option) => {
    setAnswers({ ...answers, [questions[current].id]: option });
  };

  const next = () => current < questions.length - 1 && setCurrent(current + 1);
  const prev = () => current > 0 && setCurrent(current - 1);

  const handleSubmit = async () => {
    const examData = JSON.parse(localStorage.getItem("examData"));
    const studentName = localStorage.getItem("studentName");
    const completed = JSON.parse(localStorage.getItem("completedExamCodes")) || [];

    if (completed.includes(examData.examCode)) {
      alert("You have already submitted this exam.");
      return;
    }

    // Calculate score
    const score = questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.answer ? 1 : 0);
    }, 0);

    try {
      // Send to backend for broadsheet
      await axios.post("http://localhost:5000/api/submit-result", {
        examId: examData.id,
        examTitle: examData.title,
        name: studentName,
        score,
      });

      // Mark code as completed
      completed.push(examData.examCode);
      localStorage.setItem("completedExamCodes", JSON.stringify(completed));
      localStorage.setItem("examAnswers", JSON.stringify(answers));

      navigate("/result", { state: { answers, questions } });
    } catch (error) {
      console.error("Error submitting result:", error);
      alert("Error submitting exam. Try again.");
    }
  };

  if (loading) return <h2>Loading...</h2>;
  if (!questions.length) return <h2>No questions found</h2>;

  const q = questions[current];
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div style={{ padding: "30px", maxWidth: "700px", margin: "auto" }}>
      <div style={{ textAlign: "right", marginBottom: 20 }}>
        <strong>Time Left: {minutes}:{seconds < 10 ? `0${seconds}` : seconds}</strong>
      </div>

      <h2>{q.question}</h2>
      {q.options.map((opt, i) => (
        <button
          key={i}
          onClick={() => handleAnswer(opt)}
          style={{
            display: "block",
            margin: "10px 0",
            padding: "10px",
            backgroundColor: answers[q.id] === opt ? "#007bff" : "#eee",
            color: answers[q.id] === opt ? "#fff" : "#000",
            width: "100%",
            border: "none",
            borderRadius: "6px",
            textAlign: "left",
          }}
        >
          {opt}
        </button>
      ))}
      <div style={{ marginTop: "20px" }}>
        <button onClick={prev} disabled={current === 0}>Previous</button>
        {current < questions.length - 1 ? (
          <button onClick={next} style={{ marginLeft: "10px" }}>Next</button>
        ) : (
          <button onClick={handleSubmit} style={{ marginLeft: "10px" }}>Submit</button>
        )}
      </div>
      <p style={{ textAlign: "center", marginTop: "20px" }}>
        Question {current + 1} of {questions.length}
      </p>
    </div>
  );
}