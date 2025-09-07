const supabase = require("../utils/supabaseClient");

// Create a new group (admins only)
exports.createGroup = async (req, res) => {
  try {
    const { name, max_size } = req.body;
    const createdBy = req.user?.id;

    if (!name) {
      return res.status(400).json({ error: "Group name is required" });
    }

    const { data, error } = await supabase
      .from("groups")
      .insert([
        {
          name: name,
          max_size: max_size || 0,
          created_by: createdBy,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({ message: "Group created", group: data[0] });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Get all groups (admins)
exports.getAllGroups = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("groups")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return res.status(400).json({ error: error.message });

    return res.status(200).json({ groups: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Get single group by id
exports.getGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("groups")
      .select("*")
      .eq("id", id)
      .single();

    if (error) return res.status(404).json({ error: "Group not found" });

    return res.status(200).json({ group: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Get members of a group
exports.getGroupMembers = async (req, res) => {
  try {
    const { groupId } = req.params;

    // First check if the group exists
    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("*")
      .eq("id", groupId)
      .single();

    if (groupError) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Get all members of the group
    const { data: members, error: membersError } = await supabase
      .from("profiles")
      .select("id, unikey, full_name, email, role")
      .eq("group_id", groupId);

    if (membersError) {
      return res.status(400).json({ error: membersError.message });
    }

    return res.status(200).json({
      group,
      members,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Remove a member from a group
exports.removeGroupMember = async (req, res) => {
  try {
    const { groupId, memberId } = req.params;

    // First check if the group exists
    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("*")
      .eq("id", groupId)
      .single();

    if (groupError) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if the member exists and belongs to the specified group
    const { data: member, error: memberError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", memberId)
      .eq("group_id", groupId)
      .single();

    if (memberError || !member) {
      return res.status(404).json({ error: "Member not found in this group" });
    }

    // Update the profile to remove the group_id
    const { data: updatedMember, error: updateError } = await supabase
      .from("profiles")
      .update({ group_id: null })
      .eq("id", memberId)
      .select();

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    return res.status(200).json({
      success: true,
      message: "Member removed from group",
      member: updatedMember[0],
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
