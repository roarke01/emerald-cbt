import React from "react";
import { useNavigate } from "react-router-dom";

const Result = () => {
  const navigate = useNavigate();

  const examData = JSON.parse(localStorage.getItem("examData"));
  const answers = JSON.parse(localStorage.getItem("examAnswers"));
  const studentName = localStorage.getItem("studentName");

  if (!examData || !answers) return <h2>No results found</h2>;

  const score = examData.questions.reduce((acc, q) => {
    return acc + (answers[q.id] === q.answer ? 1 : 0);
  }, 0);

  return (
    <div style={{ padding: "40px", maxWidth: "700px", margin: "0 auto" }}>
      <h2>Exam Completed!</h2>
      <h3>{studentName}, your score: {score} / {examData.questions.length}</h3>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {examData.questions.map((q, i) => (
          <li key={q.id} style={{ marginBottom: "20px" }}>
            <strong>{i + 1}. {q.question}</strong>
            <p>Your answer: {answers[q.id] || "Not answered"}</p>
            <p>Correct answer: {q.answer}</p>
          </li>
        ))}
      </ul>

      <button onClick={() => navigate("/")}>Back to Exams</button>
    </div>
  );
};

export default Result;
