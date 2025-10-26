// frontend/src/components/OngoingExams.js
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function OngoingExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch ongoing exams and session info
  const fetchOngoing = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("http://localhost:5000/api/exams/ongoing");
      setExams(res.data); // expected: [{ examId, title, codes: [{code, studentName|null}] }]
    } catch (err) {
      console.error(err);
      setError(err.message || "Error fetching ongoing exams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOngoing();
    const interval = setInterval(fetchOngoing, 10000); // refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading ongoing exams…</div>;
  if (error) return (
    <div style={{ padding: 20, color: "crimson" }}>
      <strong>Error:</strong> {error} <br />
      <button onClick={fetchOngoing}>Retry</button>
    </div>
  );

  return (
    <div style={{ padding: 20 }}>
      <h2>Ongoing Exams & Student Codes</h2>
      {exams.length === 0 && <p>No ongoing exams found.</p>}

      {exams.map(exam => (
        <div key={exam.examId} style={{ marginBottom: 30 }}>
          <h3>{exam.title}</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ border: "1px solid #ddd", padding: 8 }}>Code</th>
                <th style={{ border: "1px solid #ddd", padding: 8 }}>Student</th>
                <th style={{ border: "1px solid #ddd", padding: 8 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {exam.codes.map((c, idx) => (
                <tr key={idx}>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>{c.code}</td>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>{c.studentName || "—"}</td>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    {c.studentName ? "Assigned" : "Unassigned"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
