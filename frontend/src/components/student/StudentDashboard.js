import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import {
  LogOut,
  User,
  Mail,
  BookOpen,
  Award,
  Briefcase,
  Users,
  ClipboardList,
  FileText,
  Database,
  Building,
  Loader2,
} from "lucide-react";
import apiService from "../../services/apiService";
import usydLogoWhite from "../../assets/USYDLOGO-White.png";

const StudentDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [groupData, setGroupData] = useState(null);
  const [profileSkills, setProfileSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        if (!user || !user.id) {
          console.error("No user ID found");
          setLoading(false);
          return;
        }

        // Get the profile data from the profiles table
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (error) {
          console.error("Error fetching profile data:", error);
        } else {
          console.log("Found profile data:", data);
          setProfileData(data);

          // If user has a group, fetch group data
          if (data.group_id) {
            fetchGroupData(data.group_id);
          }

          // Fetch profile skills
          fetchProfileSkills(user.id);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchProfileSkills = async (profileId) => {
      try {
        // Fetch skills with their levels
        const { data, error } = await supabase
          .from("profile_skills")
          .select(
            `
            skill_id,
            level,
            skills (
              id,
              name
            )
          `
          )
          .eq("profile_id", profileId);

        if (error) {
          console.error("Error fetching profile skills:", error);
        } else {
          console.log("Found profile skills:", data);
          setProfileSkills(data);
        }
      } catch (error) {
        console.error("Error fetching skills:", error);
      }
    };

    const fetchGroupData = async (groupId) => {
      try {
        const { data, error } = await supabase
          .from("groups")
          .select("*")
          .eq("id", groupId)
          .single();

        if (error) {
          console.error("Error fetching group data:", error);
        } else {
          console.log("Found group data:", data);
          setGroupData(data);
        }
      } catch (error) {
        console.error("Error fetching group:", error);
      }
    };

    if (user) {
      fetchProfileData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleViewProjects = () => {
    navigate("/student/projects");
  };

  const handleSubmitPreferences = () => {
    navigate("/student/preferences");
  };

  const handleUpdateProfile = () => {
    navigate("/student/profile");
  };

  const handleViewGroups = () => {
    navigate("/student/groups");
  };

  const handleLogout = () => {
    onLogout();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-800 flex items-center">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex justify-between items-center">
            <div>
              <img
                src={usydLogoWhite}
                alt="University of Sydney Logo"
                className="h-10"
              />
            </div>
            <div className="flex items-center space-x-4">
              <div className="px-3 py-1 bg-green-100 border border-green-300 rounded text-green-700 text-sm font-medium">
                Student Account
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-1.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded transition-colors"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title Section */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Student Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Welcome back,{" "}
            {profileData?.full_name || user?.user_metadata?.name || "Student"}
          </p>
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gray-800 px-4 py-3 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-white flex items-center">
                <Database className="h-4 w-4 mr-2" />
                Group Status
              </h3>
            </div>
            <div className="p-4">
              <p className="text-gray-800 text-sm">
                {profileData?.group_id ? "Assigned" : "Not Assigned"}
              </p>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gray-800 px-4 py-3 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-white flex items-center">
                <User className="h-4 w-4 mr-2" />
                Profile Status
              </h3>
            </div>
            <div className="p-4">
              <p className="text-gray-800 text-sm">
                {profileData ? "Complete" : "Incomplete"}
              </p>
            </div>
          </div>
        </div>

        {/* Student Details Section */}
        <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200 mb-8">
          <div className="bg-gray-800 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Student Details
            </h3>
            <button
              onClick={handleUpdateProfile}
              className="inline-flex items-center px-3 py-1.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded transition-colors"
            >
              Update Profile
            </button>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <div className="text-xs font-medium text-gray-500 mb-1 flex items-center">
                <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                UniKey
              </div>
              <div className="text-sm font-medium text-gray-900">
                {profileData?.unikey || "N/A"}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <div className="text-xs font-medium text-gray-500 mb-1 flex items-center">
                <Mail className="h-3.5 w-3.5 mr-1.5" />
                Email
              </div>
              <div className="text-sm font-medium text-gray-900">
                {profileData?.email || "N/A"}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <div className="text-xs font-medium text-gray-500 mb-1 flex items-center">
                <User className="h-3.5 w-3.5 mr-1.5" />
                Name
              </div>
              <div className="text-sm font-medium text-gray-900">
                {profileData?.full_name || "N/A"}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <div className="text-xs font-medium text-gray-500 mb-1 flex items-center">
                <Award className="h-3.5 w-3.5 mr-1.5" />
                Role
              </div>
              <div className="text-sm font-medium text-gray-900 capitalize">
                {profileData?.role || "Student"}
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              <div className="text-xs font-medium text-gray-500 mb-1 flex items-center">
                <Briefcase className="h-3.5 w-3.5 mr-1.5" />
                Group
              </div>
              <div className="text-sm font-medium text-gray-900">
                {profileData?.group_id
                  ? "Assigned to a group"
                  : "Not assigned to any group"}
              </div>
            </div>
          </div>
        </div>

        {/* Main Action Cards - 2x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* View Projects Card */}
          <div
            className="bg-white shadow rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-md cursor-pointer"
            onClick={handleViewProjects}
          >
            <div className="bg-gray-800 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <Building className="h-5 w-5 mr-2" />
                Available Projects
              </h3>
            </div>
            <div className="p-5">
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                Browse and view all available projects in the system. See
                project details, requirements, and available capacity.
              </p>
              <div className="inline-block px-3 py-1.5 bg-primary text-white text-sm font-medium rounded transition-colors">
                Click to View
              </div>
            </div>
          </div>

          {/* Submit Preferences Card */}
          <div
            className="bg-white shadow rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-md cursor-pointer"
            onClick={handleSubmitPreferences}
          >
            <div className="bg-gray-800 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <ClipboardList className="h-5 w-5 mr-2" />
                Project Preferences
              </h3>
            </div>
            <div className="p-5">
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                Submit your project preferences and group formation details.
                Declare your team and project choices.
              </p>
              <div className="inline-block px-3 py-1.5 bg-primary text-white text-sm font-medium rounded transition-colors">
                Submit Preferences
              </div>
            </div>
          </div>

          {/* View Groups Card */}
          <div
            className="bg-white shadow rounded-lg overflow-hidden border border-gray-200 transition-all hover:shadow-md cursor-pointer"
            onClick={handleViewGroups}
          >
            <div className="bg-gray-800 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <Users className="h-5 w-5 mr-2" />
                View Groups
              </h3>
            </div>
            <div className="p-5">
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                Browse and join available groups. See group members and their
                skills. Manage your group memberships.
              </p>
              <div className="inline-block px-3 py-1.5 bg-primary text-white text-sm font-medium rounded transition-colors">
                View Groups
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
