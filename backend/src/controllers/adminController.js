const supabase = require("../utils/supabaseClient");

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    // This is a placeholder. In a real system, you would use Supabase admin functions
    // which require service role keys, not available in the client
    const { data, error } = await supabase.from("profiles").select("*");

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ users: data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Create a group
exports.createGroup = async (req, res) => {
  try {
    const { groupName } = req.body;

    if (!groupName) {
      return res.status(400).json({ error: "Group name is required" });
    }

    const { data, error } = await supabase
      .from("groups")
      .insert([
        {
          group_name: groupName,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({
      message: "Group created successfully",
      group: data[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get all groups
exports.getAllGroups = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("groups")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ groups: data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Allocate a project to a group
exports.allocateProject = async (req, res) => {
  try {
    const { projectId, groupId } = req.body;

    if (!projectId || !groupId) {
      return res
        .status(400)
        .json({ error: "Project ID and Group ID are required" });
    }

    // Check if project exists
    const { data: projectData, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !projectData) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Check if group exists
    const { data: groupData, error: groupError } = await supabase
      .from("groups")
      .select("*")
      .eq("id", groupId)
      .single();

    if (groupError || !groupData) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if allocation already exists
    const { data: existingAllocation, error: checkError } = await supabase
      .from("project_allocations")
      .select("*")
      .eq("project_id", projectId)
      .eq("group_id", groupId)
      .single();

    if (existingAllocation) {
      return res
        .status(400)
        .json({ error: "This group is already allocated to this project" });
    }

    // Count current allocations for this project
    const { count, error: countError } = await supabase
      .from("project_allocations")
      .select("*", { count: "exact" })
      .eq("project_id", projectId);

    if (countError) {
      return res.status(400).json({ error: countError.message });
    }

    // Check if project capacity has been reached
    if (count >= projectData.capacity) {
      return res
        .status(400)
        .json({ error: "Project capacity has been reached" });
    }

    // Create allocation
    const { data, error } = await supabase
      .from("project_allocations")
      .insert([
        {
          project_id: projectId,
          group_id: groupId,
          allocated_at: new Date().toISOString(),
          allocated_by: req.user.user_metadata.username || req.user.id,
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({
      message: "Project allocated successfully",
      allocation: data[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Remove a project allocation
exports.removeAllocation = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("project_allocations")
      .delete()
      .eq("id", id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ message: "Allocation removed successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
