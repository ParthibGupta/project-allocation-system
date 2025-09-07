const supabase = require("../utils/supabaseClient");

// Update student profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, email, unikey, skills } = req.body;

    // Update profile information
    const profileUpdates = {
      full_name: full_name || "",
      email: email || "",
      unikey: unikey || "",
      updated_at: new Date().toISOString(),
    };

    // Update the profile
    const { data: updatedProfile, error: profileError } = await supabase
      .from("profiles")
      .update(profileUpdates)
      .eq("id", userId)
      .select();

    if (profileError) {
      return res.status(400).json({ error: profileError.message });
    }

    // If skills are provided, update them
    if (skills && Array.isArray(skills)) {
      // First, delete existing skills
      await supabase.from("profile_skills").delete().eq("profile_id", userId);

      // Then insert new skills
      if (skills.length > 0) {
        const skillsToInsert = skills.map((skill) => ({
          profile_id: userId,
          skill_id: skill.skill_id,
          level: skill.level || 3,
        }));

        const { error: skillsError } = await supabase
          .from("profile_skills")
          .insert(skillsToInsert);

        if (skillsError) {
          return res.status(400).json({ error: skillsError.message });
        }
      }
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      profile: updatedProfile[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get student profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;

    // Get profile from the profiles table
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profileError) {
      return res.status(400).json({ error: profileError.message });
    }

    return res.status(200).json({
      profile: profileData || null,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Submit project preferences for the student's group
exports.submitPreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const { projectPreferences } = req.body;

    if (!projectPreferences || !Array.isArray(projectPreferences)) {
      return res
        .status(400)
        .json({ error: "Project preferences must be an array" });
    }

    if (projectPreferences.length > 5) {
      return res
        .status(400)
        .json({ error: "Maximum 5 project preferences allowed" });
    }

    // Get the student's profile to find their group
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("group_id")
      .eq("id", userId)
      .single();

    if (profileError) {
      return res.status(400).json({ error: "Profile not found" });
    }

    if (!profile.group_id) {
      return res
        .status(400)
        .json({ error: "You must be in a group to submit preferences" });
    }

    // Delete existing group preferences
    await supabase
      .from("group_preferences")
      .delete()
      .eq("group_id", profile.group_id);

    // Insert new preferences
    const preferencesData = projectPreferences.map((projectId, index) => ({
      group_id: profile.group_id,
      project_id: projectId,
      rank: index + 1,
    }));

    const { data, error } = await supabase
      .from("group_preferences")
      .insert(preferencesData)
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Group preferences submitted successfully",
      preferences: data,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get group preferences for the student's group
exports.getPreferences = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get the student's profile to find their group
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("group_id")
      .eq("id", userId)
      .single();

    if (profileError) {
      return res.status(400).json({ error: "Profile not found" });
    }

    if (!profile.group_id) {
      return res.status(200).json({ preferences: [] });
    }

    const { data, error } = await supabase
      .from("group_preferences")
      .select(
        `
        rank,
        project_id,
        projects (
          id,
          title,
          description,
          client_name
        )
      `
      )
      .eq("group_id", profile.group_id)
      .order("rank", { ascending: true });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ preferences: data });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get all groups available to students
exports.getGroups = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("groups")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ groups: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Join a group
exports.joinGroup = async (req, res) => {
  try {
    const userId = req.user.id;
    const { groupId } = req.body;

    if (!groupId) {
      return res.status(400).json({ error: "Group ID is required" });
    }

    // Check if the group exists
    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("*")
      .eq("id", groupId)
      .single();

    if (groupError || !group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if the group is full
    const { data: members, error: membersError } = await supabase
      .from("profiles")
      .select("id")
      .eq("group_id", groupId);

    if (membersError) {
      return res.status(400).json({ error: membersError.message });
    }

    if (members.length >= group.max_size) {
      return res.status(400).json({ error: "Group is already full" });
    }

    // Update the user's profile to join the group
    const { data, error } = await supabase
      .from("profiles")
      .update({ group_id: groupId })
      .eq("id", userId)
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Successfully joined the group",
      profile: data[0],
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Leave a group
exports.leaveGroup = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if the user is in a group
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("group_id")
      .eq("id", userId)
      .single();

    if (profileError) {
      return res.status(400).json({ error: profileError.message });
    }

    if (!profile.group_id) {
      return res.status(400).json({ error: "You are not in any group" });
    }

    // Update the profile to leave the group
    const { data, error } = await supabase
      .from("profiles")
      .update({ group_id: null })
      .eq("id", userId)
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Successfully left the group",
      profile: data[0],
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Get members of a specific group
exports.getGroupMembers = async (req, res) => {
  try {
    const { groupId } = req.params;

    if (!groupId) {
      return res.status(400).json({ error: "Group ID is required" });
    }

    // Get all profiles in the group
    const { data, error } = await supabase
      .from("profiles")
      .select("id, unikey, full_name, email, role")
      .eq("group_id", groupId)
      .order("full_name", { ascending: true });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ members: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Get skills for a specific profile
exports.getProfileSkills = async (req, res) => {
  try {
    const { profileId } = req.params;

    if (!profileId) {
      return res.status(400).json({ error: "Profile ID is required" });
    }

    // Get skills for the profile with skill name
    const { data, error } = await supabase
      .from("profile_skills")
      .select(
        `
        profile_id,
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
      return res.status(400).json({ error: error.message });
    }

    return res.status(200).json({ skills: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Get all projects with their skills for students to view
exports.getAllProjectsWithSkills = async (req, res) => {
  try {
    // Get all projects
    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (projectsError) {
      return res.status(400).json({ error: projectsError.message });
    }

    // Get skills for each project
    const projectsWithSkills = await Promise.all(
      projects.map(async (project) => {
        const { data: skillData, error: skillErr } = await supabase
          .from("project_skills")
          .select(`weight, skills(id, name)`)
          .eq("project_id", project.id);

        if (skillErr) {
          console.error("Failed to load project skills", skillErr);
        }

        const skills = (skillData || []).map((row) => ({
          id: row.skills.id,
          name: row.skills.name,
          weight: row.weight,
        }));

        return {
          ...project,
          skills,
        };
      })
    );

    return res.status(200).json({ projects: projectsWithSkills });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
