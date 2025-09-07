import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import apiService from "../../services/apiService";
import usydLogoWhite from "../../assets/USYDLOGO-White.png";
import {
  Building2,
  Users,
  FolderPlus,
  UserCog,
  BarChart4,
  Settings,
  Clock,
  Search,
  UserPlus,
  ChevronLeft,
  Activity,
  Play,
  Download,
  Save,
  AlertTriangle,
  LogOut,
  Shield,
  Database,
} from "lucide-react";

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectGroups, setProjectGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching projects:", error);
      } else {
        setProjects(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectGroups = async (projectId) => {
    try {
      const { data, error } = await supabase
        .from("project_allocations")
        .select(
          `
          *,
          groups (*),
          projects (title)
        `
        )
        .eq("project_id", projectId)
        .eq("status", "active");

      if (error) {
        console.error("Error fetching project groups:", error);
      } else {
        setProjectGroups(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleProjectClick = (project) => {
    setSelectedProject(project);
    fetchProjectGroups(project.id);
  };

  const handleBackToProjects = () => {
    setSelectedProject(null);
    setProjectGroups([]);
  };

  const filteredProjects = projects.filter((project) =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleManageUsers = () => {
    alert("User management system coming soon!");
  };

  const handleCreateProject = () => {
    navigate("/admin/create-project");
  };

  const handleManageGroups = () => {
    navigate("/admin/manage-groups");
  };

  const handleViewReports = () => {
    alert("Reporting system coming soon!");
  };

  const handleSettings = () => {
    alert("System settings coming soon!");
  };

  const handleLogout = () => {
    onLogout();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-secondary shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <img
                src={usydLogoWhite}
                alt="University of Sydney Logo"
                className="h-10"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-red-100 border border-red-300 px-3 py-1 text-red-600 text-sm font-medium rounded">
                <Shield className="inline-block w-4 h-4 mr-1" />
                Admin Account
              </div>
              <button
                onClick={handleLogout}
                className="bg-primary hover:bg-red-700 text-white px-4 py-2 text-sm font-medium rounded-md shadow-sm transition-all duration-200 flex items-center gap-2 transform hover:translate-y-px"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Page Title Section */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-secondary">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back, {user?.user_metadata?.fullname || "Administrator"}
          </p>
        </div>

        {/* Two Column Layout - Dashboard Elements and Projects Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-220px)]">
          {/* Left Side - All Dashboard Elements */}
          <div className="overflow-y-auto">
            {/* Quick Stats Row */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm">
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <Building2 className="w-4 h-4 mr-2" />
                    Total Projects
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-secondary text-sm font-medium">
                    {projects.length} Active
                  </p>
                </div>
              </div>

              <div className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm">
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    Total Students
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-secondary text-sm font-medium">
                    156 Enrolled
                  </p>
                </div>
              </div>
            </div>

            {/* Main Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {/* Create Project Card */}
              <div
                onClick={handleCreateProject}
                className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <FolderPlus className="w-4 h-4 mr-2" />
                    Create New Project
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-xs text-secondary mb-3 leading-relaxed">
                    Add new projects to the allocation system. Define project
                    requirements, skills needed, and capacity limits.
                  </p>
                  <span className="inline-flex items-center gap-1.5 bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow-sm transition-all duration-200 cursor-pointer transform hover:translate-y-px">
                    <FolderPlus className="w-3.5 h-3.5" />
                    Create Project
                  </span>
                </div>
              </div>

              {/* Create Group Card */}
              <div
                onClick={handleManageGroups}
                className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Manage Groups
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-xs text-secondary mb-3 leading-relaxed">
                    Create and manage student groups, view group members, and
                    handle group assignments for project allocation.
                  </p>
                  <span className="inline-flex items-center gap-1.5 bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow-sm transition-all duration-200 cursor-pointer transform hover:translate-y-px">
                    <UserPlus className="w-3.5 h-3.5" />
                    Manage Groups
                  </span>
                </div>
              </div>

              {/* Manage Users Card */}
              <div
                onClick={handleManageUsers}
                className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <UserCog className="w-4 h-4 mr-2" />
                    Manage Users
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-xs text-secondary mb-3 leading-relaxed">
                    Manage student accounts, view profiles, and handle user
                    administration tasks across the system.
                  </p>
                  <span className="inline-flex items-center gap-1.5 bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow-sm transition-all duration-200 cursor-pointer transform hover:translate-y-px">
                    <UserCog className="w-3.5 h-3.5" />
                    Manage Users
                  </span>
                </div>
              </div>

              {/* System Reports Card */}
              <div
                onClick={handleViewReports}
                className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <BarChart4 className="w-4 h-4 mr-2" />
                    System Reports
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-xs text-secondary mb-3 leading-relaxed">
                    Generate comprehensive reports on project allocations,
                    student preferences, and system analytics.
                  </p>
                  <span className="inline-flex items-center gap-1.5 bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow-sm transition-all duration-200 cursor-pointer transform hover:translate-y-px">
                    <BarChart4 className="w-3.5 h-3.5" />
                    View Reports
                  </span>
                </div>
              </div>

              {/* System Settings Card */}
              <div
                onClick={handleSettings}
                className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                  <h3 className="text-sm font-semibold text-white flex items-center">
                    <Settings className="w-4 h-4 mr-2" />
                    System Settings
                  </h3>
                </div>
                <div className="p-4">
                  <p className="text-xs text-secondary mb-3 leading-relaxed">
                    Configure system parameters, manage allocation algorithms,
                    and adjust administrative settings.
                  </p>
                  <span className="inline-flex items-center gap-1.5 bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow-sm transition-all duration-200 cursor-pointer transform hover:translate-y-px">
                    <Settings className="w-3.5 h-3.5" />
                    Configure Settings
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Activity Section */}
            <div className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm mb-6">
              <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                <h3 className="text-sm font-semibold text-white flex items-center">
                  <Activity className="w-4 h-4 mr-2" />
                  Recent System Activity
                </h3>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-gray-50 border border-gray-200 rounded p-3">
                  <div className="text-xs text-secondary mb-1 flex items-center">
                    <FolderPlus className="w-3 h-3 mr-1" />
                    New Project Created
                  </div>
                  <div className="text-sm text-secondary flex items-center">
                    <Clock className="w-3 h-3 mr-1" />2 hours ago
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded p-3">
                  <div className="text-xs text-secondary mb-1 flex items-center">
                    <UserPlus className="w-3 h-3 mr-1" />
                    Student Registration
                  </div>
                  <div className="text-sm text-secondary flex items-center">
                    <Users className="w-3 h-3 mr-1" />5 new students
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded p-3">
                  <div className="text-xs text-secondary mb-1 flex items-center">
                    <Database className="w-3 h-3 mr-1" />
                    Allocation Completed
                  </div>
                  <div className="text-sm text-secondary flex items-center">
                    <Building2 className="w-3 h-3 mr-1" />3 groups assigned
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Section */}
            <div className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm">
              <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200">
                <h3 className="text-sm font-semibold text-white flex items-center">
                  <Activity className="w-4 h-4 mr-2" />
                  Quick Actions
                </h3>
              </div>
              <div className="p-4 flex flex-wrap gap-2">
                <button className="bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-2 rounded-md shadow-sm transition-all duration-200 flex items-center gap-1.5 transform hover:translate-y-px">
                  <Play className="w-3.5 h-3.5" />
                  Run Allocation Algorithm
                </button>
                <button className="bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-2 rounded-md shadow-sm transition-all duration-200 flex items-center gap-1.5 transform hover:translate-y-px">
                  <Download className="w-3.5 h-3.5" />
                  Export Data
                </button>
                <button className="bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-2 rounded-md shadow-sm transition-all duration-200 flex items-center gap-1.5 transform hover:translate-y-px">
                  <Save className="w-3.5 h-3.5" />
                  Backup System
                </button>
                <button className="bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-2 rounded-md shadow-sm transition-all duration-200 flex items-center gap-1.5 transform hover:translate-y-px">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  System Maintenance
                </button>
              </div>
            </div>
          </div>

          {/* Right Side - Projects Panel */}
          <div className="bg-white border-2 border-gray-200 rounded-md overflow-hidden shadow-sm h-full flex flex-col">
            <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200 flex-shrink-0">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Database className="w-5 h-5 mr-2" />
                All Projects
              </h2>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">
              {!selectedProject ? (
                /* Projects List View */
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div className="bg-green-100 border border-green-300 px-3 py-1 text-green-600 text-xs font-medium rounded flex items-center">
                      <Database className="w-3 h-3 mr-1" />
                      {filteredProjects.length} Projects
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div className="mb-4 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search projects by name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 text-sm border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  {/* Projects List */}
                  <div className="space-y-2">
                    {loading ? (
                      <div className="text-center text-secondary py-6">
                        Loading projects...
                      </div>
                    ) : filteredProjects.length === 0 ? (
                      <div className="text-center text-secondary py-6">
                        {searchTerm
                          ? "No projects found matching your search."
                          : "No projects available."}
                      </div>
                    ) : (
                      filteredProjects.map((project) => (
                        <div
                          key={project.id}
                          onClick={() => handleProjectClick(project)}
                          className="bg-gray-50 border-2 border-gray-200 rounded-md p-3 cursor-pointer transition-all hover:bg-gray-100 hover:border-gray-300"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-sm font-semibold text-secondary leading-tight">
                              {project.title}
                            </h3>
                            <div className="bg-blue-100 border border-blue-300 px-2 py-0.5 text-blue-600 text-xs font-medium rounded flex items-center">
                              <Users className="w-3 h-3 mr-1" />
                              Capacity: {project.capacity}
                            </div>
                          </div>

                          {/* Skills Row */}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {project.skills &&
                              project.skills.slice(0, 3).map((skill, index) => (
                                <span
                                  key={index}
                                  className="bg-red-100 border border-red-200 px-1.5 py-0.5 text-red-600 text-xs rounded"
                                >
                                  {skill}
                                </span>
                              ))}
                            {project.skills && project.skills.length > 3 && (
                              <span className="bg-gray-100 border border-gray-200 px-1.5 py-0.5 text-gray-600 text-xs rounded">
                                +{project.skills.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* Project Groups View */
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-secondary">
                      Groups in {selectedProject.title}
                    </h2>
                    <button
                      onClick={handleBackToProjects}
                      className="bg-primary hover:bg-red-700 text-white text-xs font-medium px-3 py-2 rounded-md shadow-sm transition-all duration-200 flex items-center gap-1.5 transform hover:translate-y-px"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Back to Projects
                    </button>
                  </div>

                  {/* Project Info */}
                  <div className="bg-gray-50 border-2 border-gray-200 rounded-md p-4 mb-4">
                    <h3 className="text-sm font-semibold text-secondary mb-2">
                      Project Details
                    </h3>
                    <p className="text-xs text-secondary mb-3 leading-relaxed">
                      {selectedProject.description}
                    </p>
                    <div className="flex gap-3 items-center">
                      <div className="bg-blue-100 border border-blue-300 px-2 py-0.5 text-blue-600 text-xs font-medium rounded flex items-center">
                        <Users className="w-3 h-3 mr-1" />
                        Capacity: {selectedProject.capacity}
                      </div>
                      <div className="bg-green-100 border border-green-300 px-2 py-0.5 text-green-600 text-xs font-medium rounded flex items-center">
                        <Building2 className="w-3 h-3 mr-1" />
                        Groups: {projectGroups.length}
                      </div>
                    </div>
                  </div>

                  {/* Groups List */}
                  <div className="space-y-3">
                    {projectGroups.length === 0 ? (
                      <div className="text-center text-secondary py-6">
                        No groups currently assigned to this project.
                      </div>
                    ) : (
                      projectGroups.map((allocation) => (
                        <div
                          key={allocation.id}
                          className="bg-gray-50 border-2 border-gray-200 rounded-md p-4"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-sm font-semibold text-secondary">
                              {allocation.groups?.group_name || "Unnamed Group"}
                            </h4>
                            <div className="bg-green-100 border border-green-300 px-2 py-0.5 text-green-600 text-xs font-medium rounded flex items-center">
                              <Activity className="w-3 h-3 mr-1" />
                              Active
                            </div>
                          </div>

                          {/* Students in Group */}
                          {allocation.groups?.students && (
                            <div className="mb-2">
                              <div className="text-xs text-secondary mb-1 flex items-center">
                                <Users className="w-3 h-3 mr-1" />
                                Students:
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {allocation.groups.students.map(
                                  (student, index) => (
                                    <span
                                      key={index}
                                      className="bg-yellow-100 border border-yellow-300 px-2 py-0.5 text-yellow-600 text-xs rounded"
                                    >
                                      {student.name ||
                                        student.unikey ||
                                        "Unknown Student"}
                                    </span>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                          {/* Project Preferences */}
                          {allocation.groups?.project_preferences &&
                            allocation.groups.project_preferences.length >
                              0 && (
                              <div>
                                <div className="text-xs text-secondary mb-1 flex items-center">
                                  <Database className="w-3 h-3 mr-1" />
                                  Project Preferences:
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {allocation.groups.project_preferences.map(
                                    (pref, index) => (
                                      <span
                                        key={index}
                                        className="bg-red-100 border border-red-300 px-2 py-0.5 text-red-600 text-xs rounded"
                                      >
                                        {pref}
                                      </span>
                                    )
                                  )}
                                </div>
                              </div>
                            )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
