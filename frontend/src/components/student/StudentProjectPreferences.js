import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import usydLogoWhite from "../../assets/USYDLOGO.png";

const StudentProjectPreferences = ({ user, onSubmit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    groupName: "",
    students: [{ unikey: "", email: "", name: "" }],
    projectPreferences: [],
  });

  const [errors, setErrors] = useState({});

  const projectOptions = [
    "Web Application Development",
    "Mobile App Development",
    "Data Science & Analytics",
    "Machine Learning Project",
    "Cybersecurity Project",
    "IoT Development",
    "Game Development",
    "Cloud Computing Project",
    "Blockchain Application",
    "AI Chatbot Development",
    "E-commerce Platform",
    "Social Media App",
    "Educational Platform",
    "Healthcare Management System",
    "Financial Technology App",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleStudentChange = (index, field, value) => {
    const newStudents = [...formData.students];
    newStudents[index][field] = value;
    setFormData((prev) => ({
      ...prev,
      students: newStudents,
    }));
  };

  const addStudent = () => {
    setFormData((prev) => ({
      ...prev,
      students: [...prev.students, { unikey: "", email: "", name: "" }],
    }));
  };

  const removeStudent = (index) => {
    if (formData.students.length > 1) {
      setFormData((prev) => ({
        ...prev,
        students: prev.students.filter((_, i) => i !== index),
      }));
    }
  };

  const handleProjectPreferenceChange = (project) => {
    setFormData((prev) => ({
      ...prev,
      projectPreferences: prev.projectPreferences.includes(project)
        ? prev.projectPreferences.filter((p) => p !== project)
        : [...prev.projectPreferences, project],
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.groupName.trim()) {
      newErrors.groupName = "Group name is required";
    }

    if (formData.students.length === 0) {
      newErrors.students = "At least one student is required";
    }

    // Validate each student
    formData.students.forEach((student, index) => {
      if (!student.unikey.trim()) {
        newErrors[`student${index}Unikey`] = "UniKey is required";
      }
      if (!student.email.trim()) {
        newErrors[`student${index}Email`] = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(student.email)) {
        newErrors[`student${index}Email`] = "Email is invalid";
      }
      if (!student.name.trim()) {
        newErrors[`student${index}Name`] = "Name is required";
      }
    });

    if (formData.projectPreferences.length === 0) {
      newErrors.projectPreferences =
        "At least one project preference is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      const submissionData = {
        ...formData,
        submittedBy: user?.user_metadata?.username || "Unknown",
        submittedAt: new Date().toISOString(),
        status: "pending",
      };

      onSubmit(submissionData);

      // Reset form
      setFormData({
        groupName: "",
        students: [{ unikey: "", email: "", name: "" }],
        projectPreferences: [],
      });
    }
  };

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  return (
    <div
      className="container fade-in"
      style={{ paddingTop: "40px", background: "#ffffff", minHeight: "100vh" }}
    >
      <div
        className="card"
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          background: "#ffffff",
          border: "none",
          boxShadow: "none",
        }}
      >
        <div className="text-center mb-4">
          <img
            src={usydLogoWhite}
            alt="University of Sydney Logo"
            className="h-16 mx-auto mb-2"
          />
          <h2
            style={{
              fontSize: "24px",
              marginBottom: "16px",
              color: "#666666",
              fontWeight: "400",
            }}
          >
            Group Project Preferences
          </h2>
          <p style={{ color: "#666666", fontSize: "18px" }}>
            Submit your group formation and project preferences
          </p>
        </div>

        {/* Back Button */}
        <div style={{ marginBottom: "24px" }}>
          <button
            onClick={handleBackToDashboard}
            className="btn btn-secondary"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#db4b2f",
              borderColor: "#db4b2f",
              color: "#ffffff",
            }}
          >
            ← Back to Dashboard
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Group Information */}
          <div style={{ marginBottom: "32px" }}>
            <div
              style={{
                background: "#424242",
                color: "#ffffff",
                padding: "16px 20px",
                marginBottom: "20px",
                borderBottom: "2px solid #e0e0e0",
              }}
            >
              <h3 style={{ margin: "0", fontSize: "20px", fontWeight: "600" }}>
                Group Information
              </h3>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "20px",
                border: "2px solid #e0e0e0",
                borderRadius: "0",
              }}
            >
              <div style={{ marginBottom: "20px" }}>
                <label style={{ color: "#000000" }}>Group Name *</label>
                <input
                  type="text"
                  name="groupName"
                  value={formData.groupName}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="Enter your group name"
                />
                {errors.groupName && (
                  <small style={{ color: "#dc3545" }}>{errors.groupName}</small>
                )}
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ color: "#000000" }}>Group Description</label>
                <textarea
                  name="groupDescription"
                  value={formData.groupDescription}
                  onChange={handleInputChange}
                  className="form-control"
                  rows="3"
                  placeholder="Briefly describe your group's focus or approach..."
                />
              </div>
            </div>
          </div>

          {/* Group Members */}
          <div style={{ marginBottom: "32px" }}>
            <div
              style={{
                background: "#424242",
                color: "#ffffff",
                padding: "16px 20px",
                marginBottom: "20px",
                borderBottom: "2px solid #e0e0e0",
              }}
            >
              <h3 style={{ margin: "0", fontSize: "20px", fontWeight: "600" }}>
                Group Members
              </h3>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "20px",
                border: "2px solid #e0e0e0",
                borderRadius: "0",
              }}
            >
              <div style={{ marginBottom: "20px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "16px",
                  }}
                >
                  <label style={{ margin: "0", color: "#000000" }}>
                    Group Members *
                  </label>
                  <button
                    type="button"
                    onClick={addStudent}
                    className="btn btn-primary"
                    style={{
                      padding: "8px 16px",
                      fontSize: "14px",
                      backgroundColor: "#db4b2f",
                      borderColor: "#db4b2f",
                      color: "#ffffff",
                    }}
                  >
                    Add Member
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                    gap: "20px",
                    width: "100%",
                  }}
                >
                  {formData.students.map((student, index) => (
                    <div
                      key={index}
                      style={{
                        background: "#ffffff",
                        padding: "20px",
                        border: "2px solid #e0e0e0",
                        borderRadius: "0",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "16px",
                        }}
                      >
                        <h4
                          style={{
                            margin: "0",
                            color: "#424242",
                            fontSize: "16px",
                            fontWeight: "600",
                          }}
                        >
                          Member {index + 1}
                        </h4>
                        {formData.students.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStudent(index)}
                            className="btn btn-danger"
                            style={{
                              padding: "4px 8px",
                              fontSize: "12px",
                              minWidth: "auto",
                              backgroundColor: "#dc3545",
                              borderColor: "#dc3545",
                              color: "#ffffff",
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div style={{ marginBottom: "16px" }}>
                        <label style={{ color: "#000000" }}>UniKey *</label>
                        <input
                          type="text"
                          value={student.unikey}
                          onChange={(e) =>
                            handleStudentChange(index, "unikey", e.target.value)
                          }
                          className="form-control"
                          placeholder="s1234567"
                        />
                        {errors[`student${index}Unikey`] && (
                          <small style={{ color: "#dc3545" }}>
                            {errors[`student${index}Unikey`]}
                          </small>
                        )}
                      </div>

                      <div style={{ marginBottom: "16px" }}>
                        <label style={{ color: "#000000" }}>Email *</label>
                        <input
                          type="email"
                          value={student.email}
                          onChange={(e) =>
                            handleStudentChange(index, "email", e.target.value)
                          }
                          className="form-control"
                          placeholder="student@uni.edu.au"
                        />
                        {errors[`student${index}Email`] && (
                          <small style={{ color: "#dc3545" }}>
                            {errors[`student${index}Email`]}
                          </small>
                        )}
                      </div>

                      <div>
                        <label style={{ color: "#000000" }}>Full Name *</label>
                        <input
                          type="text"
                          value={student.name}
                          onChange={(e) =>
                            handleStudentChange(index, "name", e.target.value)
                          }
                          className="form-control"
                          placeholder="Full Name"
                        />
                        {errors[`student${index}Name`] && (
                          <small style={{ color: "#dc3545" }}>
                            {errors[`student${index}Name`]}
                          </small>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {errors.students && (
                  <small style={{ color: "#dc3545" }}>{errors.students}</small>
                )}
              </div>
            </div>
          </div>

          {/* Project Preferences */}
          <div style={{ marginBottom: "32px" }}>
            <div
              style={{
                background: "#424242",
                color: "#ffffff",
                padding: "16px 20px",
                marginBottom: "20px",
                borderBottom: "2px solid #e0e0e0",
              }}
            >
              <h3 style={{ margin: "0", fontSize: "20px", fontWeight: "600" }}>
                Project Preferences
              </h3>
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: "20px",
                border: "2px solid #e0e0e0",
                borderRadius: "0",
              }}
            >
              <div style={{ marginBottom: "20px" }}>
                <label style={{ color: "#000000" }}>
                  Select Project Preferences *
                </label>
                <div
                  className="skill-grid"
                  style={{
                    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                    maxHeight: "400px",
                    overflowY: "auto",
                  }}
                >
                  {projectOptions.map((project) => (
                    <label
                      key={project}
                      className={`skill-item ${
                        formData.projectPreferences.includes(project)
                          ? "selected"
                          : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.projectPreferences.includes(project)}
                        onChange={() => handleProjectPreferenceChange(project)}
                      />
                      <span>{project}</span>
                    </label>
                  ))}
                </div>
                {errors.projectPreferences && (
                  <small style={{ color: "#dc3545" }}>
                    {errors.projectPreferences}
                  </small>
                )}
                <div className="info-box">
                  <strong>Selected Projects:</strong>{" "}
                  {formData.projectPreferences.length} project(s) selected
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div style={{ textAlign: "center", marginTop: "40px" }}>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                padding: "16px 40px",
                fontSize: "18px",
                minWidth: "200px",
                backgroundColor: "#db4b2f",
                borderColor: "#db4b2f",
                color: "#ffffff",
              }}
            >
              Submit Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentProjectPreferences;
