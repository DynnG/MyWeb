import { useState } from "react";

export default function AttendanceForm({ onSubmitSuccess }) {
  const [form, setForm] = useState({
    idNumber: "",
    lastName: "",
    firstName: "",
    course: "",
    yearLevel: "",
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("");
  const [idNumberError, setIdNumberError] = useState("");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showModal, setShowModal] = useState(false);


  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "idNumber") {
      if (value === "" || /^\d+$/.test(value)) {
        setIdNumberError("");
      } else {  
        setIdNumberError("Please input number");
      }
    }
    setForm({ ...form, [name]: value });
  };

  const handleYearSelect = (year, value) => {
    setForm({ ...form, yearLevel: value });
    setIsDropdownOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.idNumber === "" || !/^\d+$/.test(form.idNumber)) {
      setIdNumberError("Please input number");
      return;
    }
    setSubmitStatus("Submitting...");

    try {
      const response = await fetch("http://192.168.161.224:5000/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idNumber: parseInt(form.idNumber),
          firstName: form.firstName,
          lastName: form.lastName,
          course: form.course,
          yearLevel: form.yearLevel,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSubmitStatus("✓ Attendance recorded successfully!");
        setForm({
          idNumber: "",
          lastName: "",
          firstName: "",
          course: "",
          yearLevel: "",
        });
        setTimeout(() => {
          setSubmitStatus("");
          if (onSubmitSuccess) onSubmitSuccess();
        }, 1500);
      } else {
        setSubmitStatus("✗ Failed to submit attendance");
      }
    } catch (error) {
      console.error("Error:", error);
      setSubmitStatus(
        "✗ Error: Could not connect to server. Make sure it's running on port 5000."
      );
    }
  };

  return (
    <div className="app-bg h-screen flex items-center justify-center p-4">
      <div className="wrapper">
        <div className="form-box login">
          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            focusable="false"
            style={{
              display: "block",
              margin: "0 auto 8px",
              width: 40,
              height: 40,
            }}
          >
            <g fill="#b140b8">
              <circle cx="20" cy="22" r="6" />
              <circle cx="44" cy="22" r="6" />
              <circle cx="32" cy="34" r="6" />
              <path
                d="M12 44c0-6 8-10 20-10s20 4 20 10v2H12v-2z"
                fill="#b140b8"
                opacity="0.9"
              />
            </g>
          </svg>

          <h2>Register Form</h2>
          <subtext>Please fill in all required fields to record your attendance.</subtext>

          <form onSubmit={handleSubmit}>
            <div className="input-box">
              <input
                type="text"
                name="idNumber"
                value={form.idNumber}
                onChange={handleChange}
                required
              />
              <label>ID Number</label>
              {idNumberError && (
                <div
                  style={{
                    color: "#ef4444",
                    fontSize: "12px",
                    marginTop: "4px",
                  }}
                >
                  {idNumberError}
                </div>
              )}
            </div>

            <div className="input-box">
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                required
              />
              <label>First Name</label>
            </div>

            <div className="input-box">
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                required
              />
              <label>Last Name</label>
            </div>

            <div className="input-box">
              <input
                type="text"
                name="course"
                value={form.course}
                onChange={handleChange}
                required
              />
              <label>Course</label>
            </div>

            {/* YEAR LEVEL DROPDOWN */}
            <div className="input-box" style={{ flex: 1 }}>
              <button
                type="button"
                className="dropdown-btn"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                {form.yearLevel || "Select Year Level"}

                <svg
                  className="dropdown-icon"
                  aria-hidden="true"
                  width="24"
                  height="24"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m19 9-7 7-7-7"
                  />
                </svg>
              </button>

              {isDropdownOpen && (
                <div id="dropdown" className="dropdown-menu">
                  <ul>
                    <li>
                      <button type="button" onClick={() => handleYearSelect("", "1st year")}>
                        1st Year
                      </button>
                    </li>
                    <li>
                      <button type="button" onClick={() => handleYearSelect("", "2nd year")}>
                        2nd Year
                      </button>
                    </li>
                    <li>
                      <button type="button" onClick={() => handleYearSelect("", "3rd year")}>
                        3rd Year
                      </button>
                    </li>
                    <li>
                      <button type="button" onClick={() => handleYearSelect("", "4th year")}>
                        4th Year
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* SUBMIT SECTION */}
            <div style={{ marginTop: 12 }}>
              <button type="submit" className="btn-pink">
                Submit
              </button>

              {submitStatus && (
                <div
                  style={{
                    marginTop: 8,
                    padding: "8px 12px",
                    fontSize: "12px",
                    textAlign: "center",
                    color: submitStatus.includes("✓") ? "#4ade80" : "#ef4444",
                    backgroundColor: submitStatus.includes("✓")
                      ? "rgba(74, 222, 128, 0.1)"
                      : "rgba(239, 68, 68, 0.1)",
                    borderRadius: "6px",
                    border: `1px solid ${
                      submitStatus.includes("✓")
                        ? "rgba(74, 222, 128, 0.3)"
                        : "rgba(239, 68, 68, 0.3)"
                    }`,
                  }}
                >
                  {submitStatus}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    {/* FLOATING VIEW RECORDS BUTTON */}
    <button
      className="view-records-btn"
      onClick={() => (window.location.href = "/sheet")}
    >
      View Records
    </button>
  </div>
  );
  
}
