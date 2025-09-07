import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import usydLogoWhite from "../../assets/USYDLOGO-White.png";
import {
  CheckCircle,
  AlertCircle,
  Briefcase,
  User,
  Sliders,
  Save,
  ArrowLeft,
  Search,
  XCircle,
  Plus,
} from "lucide-react";

const StudentProfileUpdate = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    unikey: "",
  });

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [skillLevels, setSkillLevels] = useState({});

  // Fetch skills and profile data when component mounts
  useEffect(() => {
    fetchSkills();
    fetchProfileData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Fetch available skills from the database
  const fetchSkills = async () => {
    try {
      const { data, error } = await supabase
        .from("skills")
        .select("*")
        .order("name");

      if (error) {
        console.error("Error fetching skills:", error);
        return;
      }

      setAvailableSkills(data || []);
    } catch (error) {
      console.error("Error fetching skills:", error);
    }
  };

  // Fetch profile data for the current user
  const fetchProfileData = async () => {
    try {
      if (!user || !user.id) return;

      // Fetch profile data
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) {
        console.error("Error fetching profile data:", profileError);
        return;
      }

      if (profileData) {
        setFormData({
          full_name: profileData.full_name || "",
          email: profileData.email || "",
          unikey: profileData.unikey || "",
        });

        // Fetch profile skills
        const { data: skillsData, error: skillsError } = await supabase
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
          .eq("profile_id", user.id);

        if (skillsError) {
          console.error("Error fetching profile skills:", skillsError);
          return;
        }

        // Set selected skills and their levels
        if (skillsData && skillsData.length > 0) {
          const skills = skillsData.map((item) => ({
            id: item.skill_id,
            name: item.skills.name,
          }));

          setSelectedSkills(skills);

          // Create a map of skill_id to level
          const levels = {};
          skillsData.forEach((item) => {
            levels[item.skill_id] = item.level;
          });

          setSkillLevels(levels);
        }
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddSkill = (skill) => {
    setSelectedSkills((prev) => [...prev, skill]);
    setSkillLevels((prev) => ({
      ...prev,
      [skill.id]: 3, // Default level is 3 (medium proficiency)
    }));
    setSearchTerm("");
  };

  const handleRemoveSkill = (skillId) => {
    setSelectedSkills((prev) => prev.filter((skill) => skill.id !== skillId));

    // Also remove the level
    const newLevels = { ...skillLevels };
    delete newLevels[skillId];
    setSkillLevels(newLevels);
  };

  const handleSkillLevelChange = (skillId, level) => {
    setSkillLevels((prev) => ({
      ...prev,
      [skillId]: level,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.unikey.trim()) {
      newErrors.unikey = "UniKey is required";
    }

    if (selectedSkills.length === 0) {
      newErrors.skills = "At least one skill is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      setLoading(true);
      try {
        // Update profile information
        const { error: profileError } = await supabase
          .from("profiles")
          .update({
            full_name: formData.full_name,
            email: formData.email,
            unikey: formData.unikey,
            updated_at: new Date().toISOString(),
          })
          .eq("id", user.id);

        if (profileError) {
          console.error("Error updating profile:", profileError);
          setErrors({ submit: "Failed to update profile. Please try again." });
          setLoading(false);
          return;
        }

        // First, delete all existing profile skills
        const { error: deleteError } = await supabase
          .from("profile_skills")
          .delete()
          .eq("profile_id", user.id);

        if (deleteError) {
          console.error("Error deleting existing skills:", deleteError);
          setErrors({ submit: "Failed to update skills. Please try again." });
          setLoading(false);
          return;
        }

        // Then, insert the new profile skills with levels
        if (selectedSkills.length > 0) {
          const skillsToInsert = selectedSkills.map((skill) => ({
            profile_id: user.id,
            skill_id: skill.id,
            level: skillLevels[skill.id] || 3,
          }));

          const { error: insertError } = await supabase
            .from("profile_skills")
            .insert(skillsToInsert);

          if (insertError) {
            console.error("Error inserting skills:", insertError);
            setErrors({ submit: "Failed to update skills. Please try again." });
            setLoading(false);
            return;
          }
        }

        setSuccess(true);
        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } catch (error) {
        console.error("Error:", error);
        setErrors({
          submit: "An unexpected error occurred. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  // Filter skills based on search term
  const filteredSkills = availableSkills.filter(
    (skill) =>
      !selectedSkills.some((s) => s.id === skill.id) &&
      skill.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gray-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <img
                src={usydLogoWhite}
                alt="University of Sydney Logo"
                className="h-10"
              />
            </div>
            <div>
              <div className="bg-green-100 border border-green-300 px-3 py-1 text-green-700 text-sm font-medium rounded">
                Student Account
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Page Title Section */}
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Update Profile
            </h1>
            <p className="text-gray-600">
              Update your personal information and skills
            </p>
          </div>
          <button
            onClick={handleBackToDashboard}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4 flex items-start">
            <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-green-800">
                Profile Updated Successfully
              </h3>
              <p className="mt-1 text-sm text-green-700">
                Your profile has been updated. Redirecting to dashboard...
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {errors.submit && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4 flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-red-800">
                Update Failed
              </h3>
              <p className="mt-1 text-sm text-red-700">{errors.submit}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Personal Information Section */}
          <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm mb-8">
            <div className="bg-gray-800 px-4 py-3 border-b-2 border-gray-200">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <User className="w-5 h-5 mr-2" />
                Personal Information
              </h2>
            </div>

            <div className="p-6 space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${
                    errors.full_name ? "border-red-300" : "border-gray-300"
                  } rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary`}
                />
                {errors.full_name && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.full_name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${
                    errors.email ? "border-red-300" : "border-gray-300"
                  } rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary`}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              {/* UniKey */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  UniKey
                </label>
                <input
                  type="text"
                  name="unikey"
                  value={formData.unikey}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${
                    errors.unikey ? "border-red-300" : "border-gray-300"
                  } rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary`}
                />
                {errors.unikey && (
                  <p className="mt-1 text-sm text-red-600">{errors.unikey}</p>
                )}
              </div>
            </div>
          </div>

          {/* Skills Section */}
          <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm mb-8">
            <div className="bg-gray-800 px-4 py-3 border-b-2 border-gray-200">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Briefcase className="w-5 h-5 mr-2" />
                Skills
              </h2>
            </div>

            <div className="p-6">
              {/* Search and Add Skills */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Add Skills
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search for skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
                  />
                </div>

                {/* Search Results */}
                {searchTerm && filteredSkills.length > 0 && (
                  <div className="mt-2 border border-gray-200 rounded-md max-h-60 overflow-y-auto">
                    {filteredSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="px-3 py-2 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                        onClick={() => handleAddSkill(skill)}
                      >
                        <span>{skill.name}</span>
                        <Plus className="h-4 w-4 text-gray-500" />
                      </div>
                    ))}
                  </div>
                )}

                {searchTerm && filteredSkills.length === 0 && (
                  <div className="mt-2 text-sm text-gray-500">
                    No matching skills found.
                  </div>
                )}
              </div>

              {/* Selected Skills */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Skills ({selectedSkills.length})
                </label>

                {errors.skills && (
                  <p className="mb-2 text-sm text-red-600">{errors.skills}</p>
                )}

                {selectedSkills.length === 0 ? (
                  <div className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-md p-4 text-center">
                    No skills selected. Search and add skills above.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="border border-gray-200 rounded-md p-3"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <div className="font-medium text-gray-800">
                            {skill.name}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <XCircle className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Skill Level Slider */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-gray-500 flex items-center">
                              <Sliders className="h-3 w-3 mr-1" />
                              Proficiency Level: {skillLevels[skill.id] || 3}
                            </span>
                            <span className="text-xs text-gray-500">
                              {skillLevels[skill.id] === 1
                                ? "Beginner"
                                : skillLevels[skill.id] === 2
                                ? "Basic"
                                : skillLevels[skill.id] === 3
                                ? "Intermediate"
                                : skillLevels[skill.id] === 4
                                ? "Advanced"
                                : "Expert"}
                            </span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="5"
                            value={skillLevels[skill.id] || 3}
                            onChange={(e) =>
                              handleSkillLevelChange(
                                skill.id,
                                parseInt(e.target.value)
                              )
                            }
                            className="w-full accent-primary"
                          />
                          <div className="flex justify-between text-xs text-gray-400">
                            <span>1</span>
                            <span>2</span>
                            <span>3</span>
                            <span>4</span>
                            <span>5</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-md transition-colors ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-l-transparent rounded-full mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentProfileUpdate;
