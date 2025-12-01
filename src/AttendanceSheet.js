import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // import useNavigate
import "./AttendanceSheet.css";

export default function AttendanceSheet() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate(); // useNavigate hook

  useEffect(() => {
    fetchAttendanceRecords();
    const interval = setInterval(fetchAttendanceRecords, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      const response = await fetch("http://192.168.161.224:5000/api/attendance");
      if (response.ok) {
        const data = await response.json();
        setRecords(data.sort((a, b) => a.id - b.id));
        setError("");
      } else {
        setError("Failed to fetch records");
      }
    } catch (err) {
      setError("Error: Could not connect to server. Make sure it's running on port 5000.");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Navigate to edit page when a row is clicked
  const handleRowClick = (record) => {
    navigate(`/edit/${record.id}`);
  };

  return (
    <div className="sheet-container">
      <div className="sheet-header">
        <h1>Attendance Records</h1>
      </div>

      {loading && <p className="loading">Loading records...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && records.length === 0 && <p className="no-records">No attendance records yet.</p>}

      {!loading && records.length > 0 && (
        <div className="table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>ID Number</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Course</th>
                <th>Year Level</th>
                <th>Submitted At</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr
                  key={record.id}
                  onClick={() => handleRowClick(record)}
                  className="cursor-pointer hover:bg-gray-100"
                >
                  <td>{record.idNumber}</td>
                  <td>{record.firstName}</td>
                  <td>{record.lastName}</td>
                  <td>{record.course}</td>
                  <td>{record.yearLevel}</td>
                  <td>{new Date(record.submittedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="record-count">Total records: {records.length}</p>

      {/* FLOATING VIEW RECORDS BUTTON */}
    <button
      className="view-records-btn"
      onClick={() => (window.location.href = "/")}
    >
      Add Student
    </button>
    </div>
  );
}
