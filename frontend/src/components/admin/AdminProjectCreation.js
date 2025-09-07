import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, CheckCircle, AlertCircle } from "lucide-react";
import apiService from "../../services/apiService";
import usydLogoWhite from "../../assets/USYDLOGO.png";

const AdminProjectCreation = ({ user, onSubmit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    skills: [],
    projectCapacity: 1,
  });

  const [availableSkills, setAvailableSkills] = useState([]);

  // map skillId -> weight
  const [skillWeights, setSkillWeights] = useState({});

  const [errors, setErrors] = useState({});

  // availableSkills will be loaded from backend

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSkillChange = (skill) => {
    setFormData((prev) => ({
      ...prev,
      // store skill IDs in formData.skills
      skills: prev.skills.includes(skill.id)
        ? prev.skills.filter((s) => s !== skill.id)
        : [...prev.skills, skill.id],
    }));
    // initialize weight to 1 when selecting
    setSkillWeights((prev) => ({
      ...prev,
      [skill.id]: prev[skill.id] || 1,
    }));
  };

  const handleWeightChange = (skillId, value) => {
    setSkillWeights((prev) => ({ ...prev, [skillId]: Number(value) }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.projectName?.trim()) {
      newErrors.projectName = "Project name is required";
    }

    if (!formData.description?.trim()) {
      newErrors.description = "Project description is required";
    }

    if (formData.description?.trim() && formData.description?.length < 50) {
      newErrors.description = `Description must be at least 50 characters long (currently: ${formData.description.length} characters)`;
    }

    if (formData.skills.length === 0) {
      newErrors.skills = "At least one required skill is needed";
    }

    if (formData.projectCapacity < 1 || formData.projectCapacity > 10) {
      newErrors.projectCapacity = "Project capacity must be between 1 and 10";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      const submissionData = {
        ...formData,
        createdBy: user?.user_metadata?.username || "Unknown",
        createdAt: new Date().toISOString(),
        status: "active",
      };

      // Submit to backend via apiService
      apiService
        .createProject({
          projectName: submissionData.projectName,
          description: submissionData.description,
          // send skills as objects with id and weight
          skills: submissionData.skills.map((skillNameOrId) => {
            // availableSkills contains objects with id and name
            const found = availableSkills.find(
              (s) => s.name === skillNameOrId || s.id === skillNameOrId
            );
            return {
              id: found?.id || skillNameOrId,
              weight: skillWeights[found?.id || skillNameOrId] || 1,
            };
          }),
          projectCapacity: submissionData.projectCapacity,
        })
        .then((res) => {
          // You may want to navigate or show a toast here
          console.log("Project created", res);
        })
        .catch((err) => {
          console.error("Failed to create project", err);
        });

      // Reset form
      setFormData({
        projectName: "",
        description: "",
        skills: [],
        projectCapacity: 1,
      });
      setSkillWeights({});
    }
  };

  useEffect(() => {
    let mounted = true;
    apiService
      .getSkills()
      .then((res) => {
        if (mounted && res?.skills) setAvailableSkills(res.skills);
      })
      .catch((err) => {
        console.error("Failed to load skills", err);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <img
            src={usydLogoWhite}
            alt="University of Sydney Logo"
            className="h-16 mx-auto mb-2"
          />
          <h2 className="text-2xl text-gray-600 font-normal mb-2">
            Create New Project
          </h2>
          <p className="text-gray-600 text-lg">
            Add a new project to the allocation system
          </p>
        </div>

        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-secondary rounded-md transition-all duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Project Information */}
          <div className="border-2 border-gray-200 rounded-md overflow-hidden shadow-sm">
            <div className="bg-secondary text-white px-5 py-4">
              <h3 className="text-lg font-semibold">Project Information</h3>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-secondary font-medium mb-2">
                  Project Title *
                </label>
                <input
                  type="text"
                  name="projectName"
                  value={formData.projectName || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-secondary"
                  placeholder="Enter project title"
                />
                {errors.projectName && (
                  <p className="mt-1 text-red-600 flex items-center gap-1 text-sm">
                    <AlertCircle className="w-4 h-4" /> {errors.projectName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-secondary font-medium mb-2">
                  Project Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-secondary"
                  rows="5"
                  placeholder="Provide a detailed description of the project, objectives, and expected outcomes..."
                />
                {errors.description && (
                  <p className="mt-1 text-red-600 flex items-center gap-1 text-sm">
                    <AlertCircle className="w-4 h-4" /> {errors.description}
                  </p>
                )}
                <div className="mt-2 flex items-center text-sm">
                  <span className="font-medium text-secondary">
                    Character Count:
                  </span>
                  <span
                    className={`ml-1 ${
                      formData.description?.length >= 50
                        ? "text-green-600"
                        : "text-gray-600"
                    }`}
                  >
                    {formData.description?.length || 0}/50 minimum
                  </span>
                  {formData.description?.length >= 50 && (
                    <span className="text-green-600 ml-2 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Minimum reached
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Project Requirements */}
          <div className="border-2 border-gray-200 rounded-md overflow-hidden shadow-sm">
            <div className="bg-secondary text-white px-5 py-4">
              <h3 className="text-lg font-semibold">Project Requirements</h3>
            </div>

            <div className="p-5">
              <div>
                <label className="block text-secondary font-medium mb-3">
                  Required Skills *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {availableSkills.length > 0 ? (
                    availableSkills.map((skill) => {
                      const selected =
                        formData.skills.includes(skill.name) ||
                        formData.skills.includes(skill.id);
                      return (
                        <div key={skill.id} className="space-y-2">
                          <label
                            className={`flex items-center justify-between px-3 py-2 border-2 rounded-md cursor-pointer transition-all ${
                              selected
                                ? "border-primary bg-red-50 text-primary"
                                : "border-gray-200 text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                className="hidden"
                                checked={selected}
                                onChange={() => handleSkillChange(skill)}
                              />
                              <span>{skill.name}</span>
                            </div>
                            {selected && (
                              <div className="ml-4 text-sm text-secondary">
                                Weight: {skillWeights[skill.id] || 1}
                              </div>
                            )}
                          </label>
                          {selected && (
                            <input
                              type="range"
                              min="1"
                              max="5"
                              value={skillWeights[skill.id] || 1}
                              onChange={(e) =>
                                handleWeightChange(skill.id, e.target.value)
                              }
                              className="w-full"
                            />
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-gray-500">Loading skills...</div>
                  )}
                </div>
                {errors.skills && (
                  <p className="mt-2 text-red-600 flex items-center gap-1 text-sm">
                    <AlertCircle className="w-4 h-4" /> {errors.skills}
                  </p>
                )}
                <div className="mt-3 text-sm">
                  <span className="font-medium text-secondary">
                    Selected Skills:
                  </span>
                  <span className="ml-1 text-gray-600">
                    {formData.skills.length} skill(s) selected
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Project Capacity */}
          <div className="border-2 border-gray-200 rounded-md overflow-hidden shadow-sm">
            <div className="bg-secondary text-white px-5 py-4">
              <h3 className="text-lg font-semibold">Project Capacity</h3>
            </div>

            <div className="p-5">
              <div className="max-w-xs">
                <label className="block text-secondary font-medium mb-2">
                  Project Capacity (Number of Groups) *
                </label>
                <input
                  type="number"
                  name="projectCapacity"
                  value={formData.projectCapacity || 1}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-secondary"
                  min="1"
                  max="10"
                />
                {errors.projectCapacity && (
                  <p className="mt-1 text-red-600 flex items-center gap-1 text-sm">
                    <AlertCircle className="w-4 h-4" /> {errors.projectCapacity}
                  </p>
                )}
                <div className="mt-2 text-sm">
                  <span className="font-medium text-secondary">Capacity:</span>
                  <span className="ml-1 text-gray-600">
                    {formData.projectCapacity} group(s) can work on this project
                    simultaneously
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center mt-8">
            <button
              type="submit"
              className="bg-primary hover:bg-red-700 text-white text-lg font-medium px-8 py-3 min-w-[200px] rounded-md shadow-sm transition-all duration-200 transform hover:translate-y-px"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProjectCreation;
