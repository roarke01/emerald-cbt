// frontend/src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Pages / Components (make sure these files exist at the paths below)
import ExamList from "./components/examlist";        // your existing exam list page
import Exam from "./components/exams";              // exam runner page (reads localStorage.examData)
import Result from "./components/results";          // results page
import AdminCreateExam from "./pages/AdminCreateExam"; // <-- add this file at src/pages/AdminCreateExam.js
import StudentAccess from "./pages/StudentAccess"; 
import OngoingExams from "./components/OngoingExams";
    // <-- add this file at src/pages/StudentAccess.js

// Admin Dashboard and Broadsheet
import AdminDashboard from "./pages/AdminDashboard";
import Broadsheet from "./components/Broadsheets"; // <-- add this file at src/components/Broadsheet.js

export default function App() {
  const [examSession, setExamSession] = useState(null);
  const [answers, setAnswers] = useState({});

  return (
    <Router>
      <Routes>
        {/* Home / exam list */}
        <Route path="/" element={<ExamList />} />

        {/* Admin dashboard */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* Admin: create exam UI */}
        <Route path="/admin/create-exam" element={<AdminCreateExam />} />

        {/* Admin: view all exams */}
        <Route path="/admin/exams" element={<ExamList />} />

        {/* Admin: broadsheets/results */}
        <Route path="/admin/broadsheet" element={<Broadsheet />} />
        <Route path="/admin/ongoing" element={<OngoingExams />} />

        {/* Student access: enter name + code */}
        <Route
          path="/student/access"
          element={
            <StudentAccess
              // optional callbacks if you want to lift state
            />
          }
        />

        {/* Exam runner: reads exam payload from localStorage.examData (set by StudentAccess) */}
        <Route
          path="/exam"
          element={
            <Exam
              examSession={examSession}
              setExamSession={setExamSession}
              answers={answers}
              setAnswers={setAnswers}
            />
          }
        />

        {/* Result page */}
        <Route
          path="/result"
          element={<Result answers={answers} examSession={examSession} />}
        />
      </Routes>
    </Router>
  );
}
