import React from "react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  return (
    <div style={{ padding: 30, maxWidth: 800, margin: "auto" }}>
      <h1>Admin Dashboard</h1>
      <p>Welcome! Choose an action below:</p>

      <ul style={{ listStyle: "none", padding: 0 }}>
        <li style={{ marginBottom: 15 }}>
          <Link
            to="/admin/create-exam"
            style={{ textDecoration: "none", color: "white", background: "#007bff", padding: "10px 20px", borderRadius: 6 }}
          >
            Create Exam
          </Link>
        </li>

        <li style={{ marginBottom: 15 }}>
          <Link
            to="/admin/exams"
            state={{ isAdmin: true }}
            style={{ textDecoration: "none", color: "white", background: "#28a745", padding: "10px 20px", borderRadius: 6 }}
          >
            View Exams
          </Link>
        </li>

        <li style={{ marginBottom: 15 }}>
          <Link
            to="/admin/broadsheet"
            style={{ textDecoration: "none", color: "white", background: "#ffc107", padding: "10px 20px", borderRadius: 6 }}
          >
            Broadsheets / Results
          </Link>
        </li>

        {/* Added link for Ongoing Exams */}
        <li style={{ marginBottom: 15 }}>
          <Link
            to="/admin/ongoing"
            style={{ textDecoration: "none", color: "white", background: "#17a2b8", padding: "10px 20px", borderRadius: 6 }}
          >
            Ongoing Exams
          </Link>
        </li>
      </ul>
    </div>
  );
}
