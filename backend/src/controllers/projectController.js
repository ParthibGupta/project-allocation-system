const supabase = require("../utils/supabaseClient");

// Get all projects
exports.getAllProjects = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ projects: data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get all skills
exports.getSkills = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("skills")
      .select(`id, name`)
      .order("name", { ascending: true });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ skills: data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get a single project by ID
exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return res.status(404).json({ error: "Project not found" });
    }

    // also fetch associated skills with weights from project_skills join
    const { data: skillData, error: skillErr } = await supabase
      .from("project_skills")
      .select(`weight, skills(id, name)`)
      .eq("project_id", id);

    if (skillErr) {
      console.error("Failed to load project skills", skillErr);
    }

    const skills = (skillData || []).map((row) => ({
      id: row.skills.id,
      name: row.skills.name,
      weight: row.weight,
    }));

    return res.status(200).json({ project: data, skills });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Create a new project
exports.createProject = async (req, res) => {
  try {
    // skills expected as array of { id: '<skill-id>', weight: <1-5> }
    const { projectName, description, skills, projectCapacity } = req.body;
    const userId = req.user.id;
    // const username = req.user.user_metadata.username || "Unknown";

    if (!projectName || !description || !skills || !projectCapacity) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Insert into projects table
    const { data, error } = await supabase
      .from("projects")
      .insert([
        {
          title: projectName,
          description: description,
          capacity: projectCapacity,
          created_by: userId,
          created_at: new Date().toISOString(),
          status: "active",
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const project = data[0];

    // Insert into project_skills join table if skills provided
    if (skills && Array.isArray(skills) && skills.length > 0) {
      const rows = skills.map((s) => ({
        project_id: project.id,
        skill_id: s.id,
        weight: s.weight || 1,
      }));

      const { error: psErr } = await supabase
        .from("project_skills")
        .insert(rows);
      if (psErr) {
        console.error("Failed to insert project_skills", psErr);
        // continue but warn client
        return res.status(201).json({
          message: "Project created but failed to save skill weights",
          project,
        });
      }
    }

    return res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Update a project
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { projectName, description, skills, projectCapacity, status } =
      req.body;

    const updates = {};
    if (projectName) updates.title = projectName;
    if (description) updates.description = description;
    if (skills) updates.skills = skills;
    if (projectCapacity) updates.capacity = projectCapacity;
    if (status) updates.status = status;

    const { data, error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", id)
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Project updated successfully",
      project: data[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Delete a project
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase.from("projects").delete().eq("id", id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get project groups
exports.getProjectGroups = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { data, error } = await supabase
      .from("project_allocations")
      .select(
        `
        id,
        group_id,
        project_id,
        groups (
          id,
          group_name,
          members
        )
      `
      )
      .eq("project_id", projectId);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ groups: data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
