import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Check,
  AlertCircle,
  Loader2,
  Users,
  Building,
  Calendar,
} from "lucide-react";
import apiService from "../../services/apiService";
import usydLogoWhite from "../../assets/USYDLOGO.png";

const StudentProjectPreferencesForm = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [currentPreferences, setCurrentPreferences] = useState([]);
  const [selectedPreferences, setSelectedPreferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [groupInfo, setGroupInfo] = useState(null);
  const [debugInfo, setDebugInfo] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [projectsResponse, preferencesResponse, profileResponse] = await Promise.all([
        apiService.getStudentProjects(),
        apiService.getPreferences(),
        apiService.getUserProfile()
      ]);

      console.log("Profile response:", profileResponse); // Debug log
      setProjects(projectsResponse.projects || []);
      setCurrentPreferences(preferencesResponse.preferences || []);
      
      // Set initial selected preferences from current preferences
      const currentProjectIds = preferencesResponse.preferences?.map(p => p.project_id) || [];
      setSelectedPreferences(currentProjectIds);

      // Store debug info
      const debugData = {
        profileResponse,
        preferencesResponse,
        projectsResponse,
        timestamp: new Date().toISOString()
      };
      setDebugInfo(debugData);

      // Get group info
      if (profileResponse.profile?.group_id) {
        console.log("User has group_id:", profileResponse.profile.group_id); // Debug log
        try {
          const groupResponse = await apiService.getStudentGroupMembers(profileResponse.profile.group_id);
          console.log("Group response:", groupResponse); // Debug log
          setGroupInfo({
            id: profileResponse.profile.group_id,
            members: groupResponse.members || []
          });
        } catch (groupError) {
          console.error("Error fetching group members:", groupError);
          // Even if we can't get group members, we still have a group_id
          setGroupInfo({
            id: profileResponse.profile.group_id,
            members: []
          });
        }
      } else {
        console.log("No group_id found in profile:", profileResponse.profile); // Debug log
        setGroupInfo(null);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleProjectToggle = (projectId) => {
    setSelectedPreferences(prev => {
      if (prev.includes(projectId)) {
        return prev.filter(id => id !== projectId);
      } else if (prev.length < 5) {
        return [...prev, projectId];
      }
      return prev;
    });
  };

  const handleRankChange = (projectId, newRank) => {
    setSelectedPreferences(prev => {
      const filtered = prev.filter(id => id !== projectId);
      const newPreferences = [...filtered];
      newPreferences.splice(newRank - 1, 0, projectId);
      return newPreferences;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedPreferences.length === 0) {
      setError("Please select at least one project preference.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      
      await apiService.submitPreferences(selectedPreferences);
      setSuccess(true);
      
      // Refresh preferences
      setTimeout(() => {
        fetchData();
        setSuccess(false);
      }, 2000);
    } catch (error) {
      console.error("Error submitting preferences:", error);
      setError(error.message || "Failed to submit preferences. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  const handleViewProjects = () => {
    navigate("/student/projects");
  };

  const getProjectById = (projectId) => {
    return projects.find(p => p.id === projectId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-indigo-600" />
          <p className="text-gray-600">Loading preferences...</p>
        </div>
      </div>
    );
  }

  if (!groupInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Group Found
          </h3>
          <p className="text-gray-600 mb-4">
            You need to be in a group to submit project preferences. Please join a group first.
          </p>
          <div className="space-y-2">
            <button
              onClick={handleBackToDashboard}
              className="w-full px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => navigate("/student/groups")}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Go to Groups
            </button>
            <button
              onClick={fetchData}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Refresh Data
            </button>
          </div>
          
          {/* Debug Information */}
          {Object.keys(debugInfo).length > 0 && (
            <div className="mt-6 p-4 bg-gray-100 rounded text-left">
              <h4 className="font-semibold mb-2">Debug Information:</h4>
              <pre className="text-xs overflow-auto max-h-40">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToDashboard}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </button>
              <div>
                <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
                  Project Preferences
                </h1>
                <p className="text-sm text-gray-600">
                  Submit your group's top 5 project preferences
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleViewProjects}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                View All Projects
              </button>
              <button
                onClick={onLogout}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Group Info */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Group</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Group Members</h3>
              <div className="space-y-1">
                {groupInfo.members.map((member) => (
                  <div key={member.id} className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    {member.full_name} ({member.unikey})
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Instructions</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Select up to 5 projects in order of preference</li>
                <li>• Rank 1 is your most preferred project</li>
                <li>• You can change your preferences anytime</li>
                <li>• All group members can submit preferences</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Current Preferences */}
        {currentPreferences.length > 0 && (
          <div className="bg-blue-50 rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-semibold text-blue-900 mb-4">Current Preferences</h2>
            <div className="space-y-2">
              {currentPreferences.map((pref, index) => {
                const project = getProjectById(pref.project_id);
                return project ? (
                  <div key={`${pref.project_id}-${pref.rank}`} className="flex items-center justify-between bg-white rounded p-3">
                    <div className="flex items-center">
                      <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-800 text-sm font-medium rounded-full mr-3">
                        {pref.rank}
                      </span>
                      <div>
                        <h4 className="font-medium text-gray-900">{project.title}</h4>
                        {project.client_name && (
                          <p className="text-sm text-gray-600">{project.client_name}</p>
                        )}
                      </div>
                    </div>
                    <Check className="h-5 w-5 text-green-500" />
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <Check className="h-5 w-5 text-green-400 mr-2" />
              <p className="text-green-800">Preferences submitted successfully!</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* Preferences Form */}
        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Select Your Preferences ({selectedPreferences.length}/5)
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {projects.map((project) => {
                const isSelected = selectedPreferences.includes(project.id);
                const currentRank = selectedPreferences.indexOf(project.id) + 1;
                
                return (
                  <div
                    key={project.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => handleProjectToggle(project.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          {isSelected && (
                            <span className="inline-flex items-center justify-center w-6 h-6 bg-indigo-100 text-indigo-800 text-sm font-medium rounded-full mr-3">
                              {currentRank}
                            </span>
                          )}
                          <h3 className="font-medium text-gray-900">{project.title}</h3>
                        </div>
                        
                        {project.client_name && (
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <Building className="h-4 w-4 mr-1" />
                            {project.client_name}
                          </div>
                        )}
                        
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {project.description || "No description available"}
                        </p>
                        
                        {project.skills && project.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {project.skills.slice(0, 3).map((skill) => (
                              <span
                                key={skill.id}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                              >
                                {skill.name}
                              </span>
                            ))}
                            {project.skills.length > 3 && (
                              <span className="text-xs text-gray-500">
                                +{project.skills.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="ml-4">
                        {isSelected ? (
                          <Check className="h-5 w-5 text-indigo-600" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-300 rounded"></div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || selectedPreferences.length === 0}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Star className="h-4 w-4 mr-2" />
                  Submit Preferences
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentProjectPreferencesForm;
