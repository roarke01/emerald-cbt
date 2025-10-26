import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function ExamList({ isAdmin = false }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const location = useLocation();
  const adminFlag = location.state?.isAdmin ?? isAdmin;

  const normalize = (exam) => {
    const id = exam.examId ?? exam.id ?? exam.exam_id ?? exam._id ?? exam.code ?? exam.name;
    const title = exam.examTitle ?? exam.title ?? exam.name ?? exam.subject ?? id;
    return { raw: exam, id, title };
  };

  const fetchExams = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:5000/api/exams");
      if (!res.ok) throw new Error(`Failed to fetch exams (${res.status})`);
      const data = await res.json();
      setExams(Array.isArray(data) ? data.map(normalize) : Object.values(data).map(normalize));
    } catch (err) {
      console.error(err);
      setError(err.message || "Unknown error");
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (examId) => {
    if (!window.confirm("Are you sure you want to delete this exam? This cannot be undone.")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/exams/${examId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to delete exam");
      }
      alert("Exam deleted successfully!");
      fetchExams();
    } catch (err) {
      console.error(err);
      alert("Error deleting exam: " + err.message);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading exams…</div>;

  if (error) return (
    <div style={{ padding: 20 }}>
      <h2>Available Exams</h2>
      <div style={{ color: "crimson", marginBottom: 12 }}>
        <strong>Error:</strong> {error}
      </div>
      <button onClick={fetchExams}>Retry</button>
    </div>
  );

  if (!exams.length) return (
    <div style={{ padding: 20 }}>
      <h2>Available Exams</h2>
      <p>No exams available right now.</p>
    </div>
  );

  return (
    <div style={{ padding: 20 }}>
      <h2>Available Exams</h2>
      <ul>
        {exams.map((ex) => (
          <li key={ex.id || JSON.stringify(ex.raw)} style={{ marginBottom: 10 }}>
            <Link
              to="/student/access"
              state={{ selectedExamId: ex.id, selectedExamTitle: ex.title }}
              style={{ marginRight: 10 }}
            >
              {ex.title}
            </Link>

            {adminFlag && (
              <button
                onClick={() => handleDelete(ex.id)}
                style={{
                  padding: "3px 8px",
                  background: "red",
                  color: "white",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            )}

            <div style={{ fontSize: 12, opacity: 0.7 }}>id: {String(ex.id)}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
