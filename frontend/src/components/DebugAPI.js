import React, { useState, useEffect } from "react";
import apiService from "../services/apiService";

const DebugAPI = () => {
  const [debugInfo, setDebugInfo] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    testAPIs();
  }, []);

  const testAPIs = async () => {
    try {
      setLoading(true);
      const results = {};

      // Test getUserProfile
      try {
        const profileResponse = await apiService.getUserProfile();
        results.profile = {
          success: true,
          data: profileResponse
        };
      } catch (error) {
        results.profile = {
          success: false,
          error: error.message
        };
      }

      // Test getStudentGroups
      try {
        const groupsResponse = await apiService.getStudentGroups();
        results.groups = {
          success: true,
          data: groupsResponse
        };
      } catch (error) {
        results.groups = {
          success: false,
          error: error.message
        };
      }

      // Test getStudentProjects
      try {
        const projectsResponse = await apiService.getStudentProjects();
        results.projects = {
          success: true,
          data: projectsResponse
        };
      } catch (error) {
        results.projects = {
          success: false,
          error: error.message
        };
      }

      setDebugInfo(results);
    } catch (error) {
      console.error("Debug API test failed:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading debug info...</div>;
  }

  return (
    <div style={{ padding: "20px", fontFamily: "monospace" }}>
      <h2>API Debug Information</h2>
      <button onClick={testAPIs} style={{ marginBottom: "20px", padding: "10px" }}>
        Refresh Debug Info
      </button>
      <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
    </div>
  );
};

export default DebugAPI;
