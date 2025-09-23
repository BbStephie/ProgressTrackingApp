import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useSelector } from "react-redux";
import Homepage from "./pages/Homepage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import LoginPage from "./pages/LoginPage";
import AdminRegisterPage from "./pages/admin/AdminRegisterPage";
import ChooseUser from "./pages/ChooseUser";
import StudentAssessmentsPage from "./pages/student/StudentAssessmentsPage";
import StudentProgressPage from "./pages/student/StudentProgressPage";
import AssessmentsPage from "./pages/teacher/AssessmentsPage";
import TraineeProgressPage from "./pages/teacher/TraineeProgressPage";
import TeacherProgressPage from "./pages/teacher/TeacherProgressPage";
import Chatbot from "./pages/Chatbot";

const App = () => {
  const { currentRole } = useSelector((state) => state.user);

  return (
    <Router>
      {currentRole === null && (
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/choose" element={<ChooseUser visitor="normal" />} />
          <Route
            path="/chooseasguest"
            element={<ChooseUser visitor="guest" />}
          />

          <Route path="/Adminlogin" element={<LoginPage role="Admin" />} />
          <Route path="/Studentlogin" element={<LoginPage role="Student" />} />
          <Route path="/Teacherlogin" element={<LoginPage role="Teacher" />} />

          <Route path="/Adminregister" element={<AdminRegisterPage />} />
          <Route path="/chat" element={<Chatbot />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      )}

      {currentRole === "Admin" && (
        <>
          <AdminDashboard />
        </>
      )}

      {currentRole === "Student" && (
        <>
          <StudentDashboard />
          <Routes>
            <Route
              path="/Student/assessments"
              element={<StudentAssessmentsPage />}
            />
            <Route path="/Student/progress" element={<StudentProgressPage />} />
          </Routes>
        </>
      )}

      {currentRole === "Teacher" && (
        <>
          <TeacherDashboard />
          <Routes>
            <Route path="/Teacher/assessments" element={<AssessmentsPage />} />
            <Route path="/Teacher/progress" element={<TraineeProgressPage />} />
            <Route
              path="Teacher/teacherProgress"
              element={<TeacherProgressPage />}
            />
          </Routes>
        </>
      )}
    </Router>
  );
};

export default App;
