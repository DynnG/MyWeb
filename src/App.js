import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import AttendanceForm from "./AttendanceForm";
import AttendanceSheet from "./AttendanceSheet";
import EditFormPage from "./EditFormPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AttendanceFormWrapper />} />
        <Route path="/sheet" element={<AttendanceSheet />} />
        <Route path="/edit/:id" element={<EditFormPage />} />
      </Routes>
    </Router>
  );
}

// Wrapper so we can use navigate()
function AttendanceFormWrapper() {
  const navigate = useNavigate();

  const goToSheet = () => {
    navigate("/sheet");
  };

  return <AttendanceForm onSubmitSuccess={goToSheet} />;
}

export default App;
