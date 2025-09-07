import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "../../services/apiService";
import toast from "react-hot-toast";
import Toast from "../../ui/Toast";
import usydLogoWhite from "../../assets/USYDLOGO-White.png";
import {
  Users,
  UserPlus,
  ChevronDown,
  ChevronUp,
  Search,
  LogOut,
  Database,
  ArrowLeft,
  Star,
  Mail,
  Briefcase,
  BookOpen,
} from "lucide-react";

const StudentGroups = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [expandedGroupId, setExpandedGroupId] = useState(null);
  const [groupMembers, setGroupMembers] = useState({});
  const [memberSkills, setMemberSkills] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [joinLoading, setJoinLoading] = useState(false);
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [allSkills, setAllSkills] = useState({});
  const [userGroup, setUserGroup] = useState(null);

  useEffect(() => {
    fetchUserProfile();
    fetchAllSkills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Effect to fetch groups when userProfile changes
  useEffect(() => {
    fetchGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile]);

  const fetchAllSkills = async () => {
    try {
      const result = await apiService.getSkills();

      // Create a map for easy lookup
      const skillsMap = {};
      result.skills.forEach((skill) => {
        skillsMap[skill.id] = skill.name;
      });

      setAllSkills(skillsMap);
    } catch (error) {
      console.error("Error fetching skills:", error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      if (!user || !user.id) return;

      const result = await apiService.getUserProfile();
      setUserProfile(result.profile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const result = await apiService.getStudentGroups();
      setGroups(result.groups || []);

      // Find user's group if they have one
      if (userProfile?.group_id) {
        const userGroup = result.groups?.find(
          (g) => g.id === userProfile.group_id
        );
        setUserGroup(userGroup || null);
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroupMembers = async (groupId) => {
    try {
      const result = await apiService.getStudentGroupMembers(groupId);

      setGroupMembers({
        ...groupMembers,
        [groupId]: result.members || [],
      });

      // Fetch skills for each member
      result.members.forEach((member) => {
        fetchMemberSkills(member.id);
      });
    } catch (error) {
      console.error("Error fetching group members:", error);
    }
  };

  const fetchMemberSkills = async (profileId) => {
    try {
      const result = await apiService.getProfileSkills(profileId);

      setMemberSkills({
        ...memberSkills,
        [profileId]: result.skills || [],
      });
    } catch (error) {
      console.error("Error fetching member skills:", error);
    }
  };
  const handleGroupClick = (groupId) => {
    if (expandedGroupId === groupId) {
      setExpandedGroupId(null);
    } else {
      setExpandedGroupId(groupId);
      if (!groupMembers[groupId]) {
        fetchGroupMembers(groupId);
      }
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      if (!user || !user.id) return;

      setJoinLoading(true);

      // Get current members to check if group is full
      if (groupMembers[groupId]) {
        const currentMemberCount = groupMembers[groupId].length;
        const group = groups.find((g) => g.id === groupId);

        if (group && currentMemberCount >= group.max_size) {
          toast.error("This group is already full.");
          setJoinLoading(false);
          return;
        }
      }

      // Call backend API to join the group
      try {
        await apiService.joinGroup(groupId);

        // Refresh user profile and group data
        fetchUserProfile();
        fetchGroupMembers(groupId);
        toast.success("Successfully joined the group!");
      } catch (error) {
        console.error("Error joining group:", error);
        toast.error(error.message || "Failed to join group. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setJoinLoading(false);
    }
  };

  const handleLeaveGroup = async () => {
    try {
      if (!user || !user.id || !userProfile?.group_id) return;

      setLeaveLoading(true);

      // Call backend API to leave the current group
      try {
        await apiService.leaveGroup();

        // Refresh user profile and group data
        fetchUserProfile();
        if (userProfile.group_id) {
          fetchGroupMembers(userProfile.group_id);
        }
        toast.success("Successfully left the group!");
      } catch (error) {
        console.error("Error leaving group:", error);
        toast.error("Failed to leave group. Please try again.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setLeaveLoading(false);
    }
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Toast Notifications */}
      <Toast />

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
            <div className="flex items-center gap-4">
              <div className="bg-green-100 border border-green-300 px-3 py-1 text-green-700 text-sm font-medium rounded">
                Student Account
              </div>
              <button
                onClick={onLogout}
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
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold text-secondary">
              Group Management
            </h1>
            <p className="text-gray-600">Browse and join available groups</p>
          </div>
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-secondary rounded-md transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>

        {/* Current Group Status */}
        <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm p-5 mb-6">
          <h2 className="text-lg font-semibold text-secondary mb-3">
            Your Group Status
          </h2>

          {userProfile?.group_id ? (
            <div>
              <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
                <p className="text-green-700 flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  You are currently a member of{" "}
                  <span className="font-semibold ml-1">
                    {userGroup ? `"${userGroup.name}"` : "a group"}
                  </span>
                </p>
              </div>

              <button
                onClick={handleLeaveGroup}
                disabled={leaveLoading}
                className={`bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors ${
                  leaveLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {leaveLoading ? "Leaving..." : "Leave Current Group"}
              </button>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <p className="text-yellow-700">
                You are not currently a member of any group. Browse the groups
                below to join one.
              </p>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm p-4 mb-6">
          <div className="relative w-full md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search groups by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 text-sm border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Groups List */}
        <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm">
          <div className="bg-gray-800 px-4 py-3 border-b-2 border-gray-200 flex-shrink-0">
            <h2 className="text-lg font-semibold text-white flex items-center">
              <Database className="w-5 h-5 mr-2" />
              All Groups
            </h2>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-3 text-secondary">Loading groups...</p>
              </div>
            ) : filteredGroups.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-secondary">
                  {searchTerm
                    ? "No groups found matching your search."
                    : "No groups available."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredGroups.map((group) => (
                  <div
                    key={group.id}
                    className="border-2 border-gray-200 rounded-md overflow-hidden"
                  >
                    <div
                      onClick={() => handleGroupClick(group.id)}
                      className="bg-gray-50 p-4 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                      <div>
                        <h3 className="text-md font-semibold text-secondary flex items-center">
                          <Users className="w-4 h-4 mr-2" />
                          {group.name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Max Size: {group.max_size}
                        </p>
                      </div>
                      <div className="flex items-center">
                        <div className="bg-blue-100 border border-blue-300 px-3 py-1 text-blue-600 text-sm font-medium rounded mr-3">
                          {groupMembers[group.id]
                            ? `${groupMembers[group.id].length}/${
                                group.max_size
                              } Members`
                            : "View Members"}
                        </div>
                        {expandedGroupId === group.id ? (
                          <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {/* Expanded Group Members View */}
                    {expandedGroupId === group.id && (
                      <div className="p-4 bg-white border-t-2 border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-sm font-semibold text-secondary">
                            Group Members
                          </h4>

                          {/* Join Button - Only show if user is not in this group and group isn't full */}
                          {!userProfile?.group_id &&
                            groupMembers[group.id] &&
                            groupMembers[group.id].length < group.max_size && (
                              <button
                                onClick={() => handleJoinGroup(group.id)}
                                disabled={joinLoading}
                                className={`bg-primary hover:bg-primary/90 text-white px-3 py-1 rounded-md text-sm font-medium flex items-center gap-1 transition-colors ${
                                  joinLoading
                                    ? "opacity-50 cursor-not-allowed"
                                    : ""
                                }`}
                              >
                                <UserPlus className="w-3 h-3" />
                                {joinLoading ? "Joining..." : "Join Group"}
                              </button>
                            )}
                        </div>

                        {!groupMembers[group.id] ? (
                          <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                            <p className="mt-2 text-sm text-secondary">
                              Loading members...
                            </p>
                          </div>
                        ) : groupMembers[group.id].length === 0 ? (
                          <p className="text-sm text-gray-500 py-2">
                            No members in this group yet.
                          </p>
                        ) : (
                          <div className="space-y-4">
                            {groupMembers[group.id].map((member) => (
                              <div
                                key={member.id}
                                className="border border-gray-200 rounded-md"
                              >
                                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-t-md">
                                  <div>
                                    <div className="text-sm font-medium text-secondary">
                                      {member.full_name || "Unnamed Student"}
                                    </div>
                                    <div className="text-xs text-gray-500 flex items-center space-x-2">
                                      <span className="flex items-center">
                                        <BookOpen className="w-3 h-3 mr-1" />
                                        {member.unikey || "N/A"}
                                      </span>
                                      <span className="flex items-center">
                                        <Mail className="w-3 h-3 mr-1" />
                                        {member.email || "N/A"}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {/* Member Skills */}
                                {memberSkills[member.id] &&
                                  memberSkills[member.id].length > 0 && (
                                    <div className="p-3 border-t border-gray-200">
                                      <h5 className="text-xs font-medium text-gray-500 mb-2 flex items-center">
                                        <Briefcase className="w-3 h-3 mr-1" />
                                        Skills
                                      </h5>
                                      <div className="flex flex-wrap gap-1">
                                        {memberSkills[member.id].map(
                                          (skill) => (
                                            <div
                                              key={skill.skill_id}
                                              className="bg-blue-50 border border-blue-100 rounded-full px-2 py-1 text-xs text-blue-600"
                                            >
                                              {skill.skills?.name ||
                                                allSkills[skill.skill_id] ||
                                                "Unknown"}
                                              <span className="ml-1 font-medium">
                                                (Level {skill.level})
                                              </span>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentGroups;
