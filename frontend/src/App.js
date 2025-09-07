import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { supabase } from "./supabaseClient";
import apiService from "./services/apiService";
import Login from "./components/Login";
import Signup from "./components/Signup";
import AdminDashboard from "./components/admin/AdminDashboard";
import StudentDashboard from "./components/student/StudentDashboard";
import StudentProjectPreferences from "./components/student/StudentProjectPreferences";
import StudentProjectPreferencesForm from "./components/student/StudentProjectPreferencesForm";
import StudentProjectsView from "./components/student/StudentProjectsView";
import AdminProjectCreation from "./components/admin/AdminProjectCreation";
import StudentProfileUpdate from "./components/student/StudentProfileUpdate";
import GroupManagement from "./components/admin/GroupManagement";
import StudentGroups from "./components/student/StudentGroups";
import DebugAPI from "./components/DebugAPI";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          const { data: userData } = await supabase.auth.getUser();
          setUser(userData.user);
          setIsAuthenticated(true);

          // Initialize API service with the token
          await apiService.updateToken();
        }
      } catch (error) {
        console.error("Error checking session:", error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleLogin = async (userData) => {
    setIsAuthenticated(true);
    setUser(userData.user);
    await apiService.updateToken();
  };

  const handleSignup = async (userData) => {
    setIsAuthenticated(true);
    setUser(userData.user);
    await apiService.updateToken();
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      await apiService.signOut();
      setIsAuthenticated(false);
      setUser(null);
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // Function to determine which dashboard to show
  const getDashboardComponent = () => {
    if (!user) return null;

    const userType = user.user_metadata?.usertype || "student";

    if (userType === "admin") {
      return <AdminDashboard onLogout={handleLogout} user={user} />;
    } else {
      return <StudentDashboard onLogout={handleLogout} user={user} />;
    }
  };

  // Handle form submissions
  const handleStudentPreferencesSubmit = async (data) => {
    try {
      await apiService.submitPreferences(data.projectPreferences);
      alert("Project preferences submitted successfully!");
    } catch (error) {
      console.error("Error submitting preferences:", error);
      alert("Error submitting preferences. Please try again.");
    }
  };

  const handleProjectCreationSubmit = async (data) => {
    try {
      await apiService.createProject(data);
      alert("Project created successfully!");
    } catch (error) {
      console.error("Error creating project:", error);
      alert("Error creating project. Please try again.");
    }
  };

  const handleProfileUpdateSubmit = async (data) => {
    try {
      await apiService.updateStudentProfile(data);
      console.log("Profile updated:", data);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Error updating profile. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="bg-secondary min-h-screen flex items-center justify-center">
        <div className="text-white text-lg">
          <svg
            className="animate-spin h-8 w-8 text-white mx-auto mb-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className={`min-h-screen bg-secondary ${isAuthenticated ? "" : ""}`}>
        <Routes>
          <Route
            path="/login"
            element={
              !isAuthenticated ? (
                <Login onLogin={handleLogin} />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          />
          <Route
            path="/signup"
            element={
              !isAuthenticated ? (
                <Signup onSignup={handleSignup} />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              isAuthenticated ? (
                getDashboardComponent()
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/student/preferences"
            element={
              isAuthenticated && user?.user_metadata?.usertype === "student" ? (
                <StudentProjectPreferencesForm
                  user={user}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/student/projects"
            element={
              isAuthenticated && user?.user_metadata?.usertype === "student" ? (
                <StudentProjectsView
                  user={user}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/admin/create-project"
            element={
              isAuthenticated && user?.user_metadata?.usertype === "admin" ? (
                <AdminProjectCreation
                  user={user}
                  onSubmit={handleProjectCreationSubmit}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/admin/manage-groups"
            element={
              isAuthenticated && user?.user_metadata?.usertype === "admin" ? (
                <GroupManagement user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/student/profile"
            element={
              isAuthenticated && user?.user_metadata?.usertype === "student" ? (
                <StudentProfileUpdate
                  user={user}
                  onSubmit={handleProfileUpdateSubmit}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/student/groups"
            element={
              isAuthenticated && user?.user_metadata?.usertype === "student" ? (
                <StudentGroups user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route path="/debug" element={<DebugAPI />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
