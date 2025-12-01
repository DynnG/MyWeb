import { useState } from "react";
import "./AttendanceSheet.css"; // reuse same styles as your sheet

export default function EditModal({ record, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({
    idNumber: record.idNumber.toString(),
    firstName: record.firstName,
    lastName: record.lastName,
    course: record.course,
    yearLevel: record.yearLevel,
  });
  const [idNumberError, setIdNumberError] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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

  const handleSaveClick = () => {
    if (!form.idNumber || !/^\d+$/.test(form.idNumber)) {
      setIdNumberError("Please input number");
      return;
    }
    onSave({ ...form, idNumber: parseInt(form.idNumber) });
  };

  return (
    <div
      className="sheet-container fixed inset-0 bg-black bg-opacity-50 z-50"
      style={{ display: "block" }}
    >
      <div className="wrapper" style={{ margin: "100px auto" }}>
        <div className="form-box login">
          <h2>Edit Attendance</h2>

          <div className="input-box">
            <input
              type="text"
              name="idNumber"
              value={form.idNumber}
              onChange={handleChange}
            />
            <label>ID Number</label>
            {idNumberError && (
              <div style={{ color: "#ef4444", fontSize: 12 }}>{idNumberError}</div>
            )}
          </div>

          <div className="input-box">
            <input
              type="text"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
            />
            <label>First Name</label>
          </div>

          <div className="input-box">
            <input
              type="text"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
            />
            <label>Last Name</label>
          </div>

          <div className="input-box">
            <input
              type="text"
              name="course"
              value={form.course}
              onChange={handleChange}
            />
            <label>Course</label>
          </div>

          <div className="input-box">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              {form.yearLevel || "Select Year Level"}
            </button>
            {isDropdownOpen && (
              <div className="dropdown-menu">
                {["1st year", "2nd year", "3rd year", "4th year"].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => handleYearSelect("", y)}
                  >
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between mt-4">
            <button onClick={handleSaveClick} className="btn-pink">
              Save
            </button>
            <button onClick={() => onDelete(record.id)} className="btn-red">
              Delete
            </button>
            <button onClick={onClose} className="btn-gray">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}