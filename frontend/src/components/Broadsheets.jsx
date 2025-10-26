import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Broadsheet() {
  const [broadsheet, setBroadsheet] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("http://localhost:5000/api/broadsheet")
      .then(res => setBroadsheet(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const downloadTXT = () => {
    let content = "";
    broadsheet.forEach(exam => {
      content += `Exam: ${exam.examTitle}\n`;
      exam.results.forEach((r, i) => {
        content += `${i + 1}. ${r.name} - ${r.score}\n`;
      });
      content += "\n";
    });
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "broadsheet.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <h2>Loading Broadsheet...</h2>;
  if (!broadsheet.length) return <h2>No results yet</h2>;

  return (
    <div style={{ padding: 30, maxWidth: 700, margin: "auto" }}>
      <h2>Broadsheet</h2>
      {broadsheet.map(exam => (
        <div key={exam.examId} style={{ marginBottom: 30 }}>
          <h3>{exam.examTitle}</h3>
          <ul>
            {exam.results.map((r, i) => (
              <li key={i}>{i + 1}. {r.name} - {r.score}</li>
            ))}
          </ul>
        </div>
      ))}
      <button onClick={downloadTXT} style={{ marginTop: 20 }}>
        Download as TXT
      </button>
    </div>
  );
}
