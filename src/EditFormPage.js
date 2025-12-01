import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./AttendanceSheet.css";

export default function EditFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState(null);
    const [idNumberError, setIdNumberError] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [saveStatus, setSaveStatus] = useState("");

    useEffect(() => {
        const fetchRecord = async () => {
        try {
            const res = await fetch(`http://192.168.161.224:5000/api/attendance/${id}`);
            if (res.ok) {
            const data = await res.json();
            setForm({
                ...data,
                idNumber: data.idNumber.toString(),
            });
            } else {
            console.error("Record not found");
            }
        } catch (err) {
            console.error(err);
        }
        };
        fetchRecord();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "idNumber" && value !== "" && !/^\d+$/.test(value)) {
        setIdNumberError("Please input number");
        } else {
        setIdNumberError("");
        }
        setForm({ ...form, [name]: value });
    };

    const handleYearSelect = (year, value) => {
        setForm({ ...form, yearLevel: value });
        setIsDropdownOpen(false);
    };
  
    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.idNumber || !/^\d+$/.test(form.idNumber)) {
        setIdNumberError("Please input number");
        return;
        }

        setSaveStatus("Saving...");
        try {
        const res = await fetch(`http://192.168.161.224:5000/api/attendance/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...form, idNumber: parseInt(form.idNumber) }),
        });

        if (res.ok) {
            setSaveStatus("✓ Changes saved successfully!");
            // redirect after short delay
            setTimeout(() => navigate("/sheet"), 500);
        } else {
            setSaveStatus("✗ Failed to save changes");
        }
        } catch (err) {
        console.error(err);
        setSaveStatus("✗ Error saving changes");
        }
    };

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Are you sure you want to delete this record?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`http://192.168.161.224:5000/api/attendance/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Record deleted successfully");
        navigate("/sheet"); // redirect to attendance sheet
      } else {
        alert("Failed to delete record");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting record");
    }
  };

  if (!form) return <div className="app-bg h-screen flex items-center justify-center p-4">Loading...</div>;

  return (
    <div className="app-bg h-screen flex flex-col items-center justify-center p-4">
      <div className="wrapper">
        <div className="form-box login">
          <h2>Edit Attendance</h2>
          <form onSubmit={handleSave}>
            <div className="input-box">
              <input type="text" name="idNumber" value={form.idNumber} onChange={handleChange} />
              <label>ID Number</label>
              {idNumberError && <div style={{ color: "#ef4444", fontSize: 12 }}>{idNumberError}</div>}
            </div>

            <div className="input-box">
              <input type="text" name="firstName" value={form.firstName} onChange={handleChange} />
              <label>First Name</label>
            </div>

            <div className="input-box">
              <input type="text" name="lastName" value={form.lastName} onChange={handleChange} />
              <label>Last Name</label>
            </div>

            <div className="input-box">
              <input type="text" name="course" value={form.course} onChange={handleChange} />
              <label>Course</label>
            </div>

            <div className="input-box" style={{ flex: 1 }}>
              <button type="button" className="dropdown-btn" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                {form.yearLevel || "Select Year Level"}
              </button>
              {isDropdownOpen && (
                <div className="dropdown-menu">
                  {["1st year", "2nd year", "3rd year", "4th year"].map((y) => (
                    <button key={y} type="button" onClick={() => handleYearSelect("", y)}>
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginTop: 12, display: "flex", gap: "8px" }}>
            <button
                type="submit"
                className="btn-pink"
                style={{ flex: 1 }}
            >
                Save
            </button>

            <button
                type="button"
                onClick={handleDelete}
                style={{
                flex: 1,
                backgroundColor: "rgba(239, 68, 68, 0.2)", // soft red
                color: "#b91c1c",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                borderRadius: "6px",
                padding: "8px 0",
                cursor: "pointer",
                fontWeight: "bold",
                }}
            >
                DELETE
            </button>
            </div>


            {saveStatus && (
              <div
                style={{
                  marginTop: 8,
                  padding: "8px 12px",
                  fontSize: "12px",
                  textAlign: "center",
                  color: saveStatus.includes("✓") ? "#4ade80" : "#ef4444",
                  backgroundColor: saveStatus.includes("✓")
                    ? "rgba(74, 222, 128, 0.1)"
                    : "rgba(239, 68, 68, 0.1)",
                  borderRadius: "6px",
                  border: `1px solid ${
                    saveStatus.includes("✓")
                      ? "rgba(74, 222, 128, 0.3)"
                      : "rgba(239, 68, 68, 0.3)"
                  }`,
                }}
              >
                {saveStatus}
              </div>
            )}
          </form>
        </div>
      </div>

        <button className="back-btn" onClick={() => navigate("/sheet")}>
            ← Back
        </button>
    </div>
  );
}
