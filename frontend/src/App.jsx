import React from "react";
import { Routes, Route, useMatch, Navigate } from "react-router-dom"; 
import Home from "./pages/student/Home";
import CoursesList from "./pages/student/CoursesList";
import CourseDetails from "./pages/student/CourseDetails";
import MyEnrollments from "./pages/student/MyEnrollments";
import Player from "./pages/student/Player";
import Loading from "./components/student/Loading";
import Navbar from "./components/student/Navbar";
import AuthPage from "./components/AuthPage";
import InstructorLayout from "./components/educator/InstructorLayout";
import CreateCourse from "./components/educator/CreateCourse";
import EditCourse from "./components/educator/EditCourse";
import Dashboard_educator from "./components/educator/Dashboard_educator";
import MyCourses from "./pages/educator/MyCourses";
import StudentsEnrolled from "./pages/educator/StudentsEnrolled";
import ProtectedRoute from "./pages/ProtectedRoute";

const AppContent = () => {
  const isEducatorRoute = useMatch("/educator/*");
  const isAuthPage = useMatch("/login") || useMatch("/register");

  return (
    <div className="text-default min-h-screen bg-white">
      {/* Show Navbar only if not in educator routes and not on auth pages */}
      {!isEducatorRoute && !isAuthPage && <Navbar />}

      <Routes>
        {/* --- Public Routes --- */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/loading/:path" element={<Loading />} />

        {/* --- STUDENT PROTECTED ROUTES --- */}
        {/* Only accessible if userType === 'student' */}
        <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
          <Route path="/" element={<Home />} />
          <Route path="/course-list" element={<CoursesList />} />
          <Route path="/course/:id" element={<CourseDetails />} />
          <Route path="/my-enrollments" element={<MyEnrollments />} />
          <Route path="/player/:courseId" element={<Player />} />
        </Route>

        {/* --- EDUCATOR PROTECTED ROUTES --- */}
        {/* Only accessible if userType === 'educator' */}
        <Route element={<ProtectedRoute allowedRoles={['INSTRUCTOR']} />}>
          <Route path="/educator" element={<InstructorLayout />}>
            {/* Redirect /educator to /educator/dashboard */}
            <Route index element={<Navigate to="dashboard" replace />} /> 
            <Route path="dashboard" element={<Dashboard_educator />} />
            <Route path="my-courses" element={<MyCourses />} />
            <Route path="create-course" element={<CreateCourse />} />
            <Route path="edit-course/:courseId" element={<EditCourse />} />
            <Route path="student-enrolled" element={<StudentsEnrolled />} />
          </Route>
        </Route>
        
        {/* Fallback: If route doesn't exist, redirect to Home or Login */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </div>
  );
};

const App = () => (
    <AppContent />
);

export default App;