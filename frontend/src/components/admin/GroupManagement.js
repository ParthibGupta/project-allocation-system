import React, { useState, useEffect } from "react";
import apiService from "../../services/apiService";
import usydLogoWhite from "../../assets/USYDLOGO-White.png";
import {
  Users,
  UserPlus,
  UserMinus,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  Shield,
  LogOut,
  Database,
} from "lucide-react";

const GroupManagement = ({ user, onLogout }) => {
  const [groups, setGroups] = useState([]);
  const [expandedGroupId, setExpandedGroupId] = useState(null);
  const [groupMembers, setGroupMembers] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupFormData, setGroupFormData] = useState({
    name: "",
    max_size: 5,
  });
  const [createGroupLoading, setCreateGroupLoading] = useState(false);
  const [groupError, setGroupError] = useState("");
  const [removeLoading, setRemoveLoading] = useState(null);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllGroups();
      setGroups(response.groups || []);
    } catch (error) {
      console.error("Error fetching groups:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroupMembers = async (groupId) => {
    try {
      const response = await apiService.getGroupMembers(groupId);

      if (response.error) {
        console.error("Error fetching group members:", response.error);
        return;
      }

      setGroupMembers({
        ...groupMembers,
        [groupId]: response.members || [],
      });
    } catch (error) {
      console.error("Error:", error);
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

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    if (!groupFormData.name.trim()) {
      setGroupError("Group name is required");
      return;
    }

    try {
      setCreateGroupLoading(true);
      setGroupError("");

      await apiService.createGroup({
        name: groupFormData.name.trim(),
        max_size: parseInt(groupFormData.max_size) || 5,
      });

      // Reset form and close modal
      setGroupFormData({ name: "", max_size: 5 });
      setIsGroupModalOpen(false);

      // Refresh groups list
      fetchGroups();
    } catch (error) {
      console.error("Error creating group:", error);
      setGroupError(error.message || "Failed to create group");
    } finally {
      setCreateGroupLoading(false);
    }
  };

  const handleRemoveMember = async (groupId, memberId) => {
    try {
      setRemoveLoading(memberId);

      // Call the API to remove the member
      const response = await apiService.removeGroupMember(groupId, memberId);

      if (response.success) {
        // Update the local state to reflect the change
        setGroupMembers({
          ...groupMembers,
          [groupId]: groupMembers[groupId].filter(
            (member) => member.id !== memberId
          ),
        });
      } else {
        alert("Failed to remove member: " + response.message);
      }
    } catch (error) {
      console.error("Error removing member:", error);
      alert("Failed to remove member. Please try again.");
    } finally {
      setRemoveLoading(null);
    }
  };

  const handleOpenGroupModal = () => {
    setGroupFormData({ name: "", max_size: 5 });
    setGroupError("");
    setIsGroupModalOpen(true);
  };

  const handleCloseGroupModal = () => {
    setIsGroupModalOpen(false);
  };

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-secondary shadow-md">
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
              <div className="bg-red-100 border border-red-300 px-3 py-1 text-red-600 text-sm font-medium rounded">
                <Shield className="inline-block w-4 h-4 mr-1" />
                Admin Account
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
            <p className="text-gray-600">
              Manage student groups for project allocation
            </p>
          </div>
        </div>

        {/* Actions and Search Bar */}
        <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <button
              onClick={handleOpenGroupModal}
              className="bg-primary hover:bg-red-700 text-white px-4 py-2 text-sm font-medium rounded-md shadow-sm transition-all duration-200 flex items-center gap-2 transform hover:translate-y-px"
            >
              <UserPlus className="w-4 h-4" />
              Create New Group
            </button>

            {/* Search Bar */}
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
        </div>

        {/* Groups List */}
        <div className="bg-white border-2 border-gray-200 rounded-md shadow-sm">
          <div className="bg-secondary px-4 py-3 border-b-2 border-gray-200 flex-shrink-0">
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
                            ? `${groupMembers[group.id].length} Members`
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
                        <h4 className="text-sm font-semibold text-secondary mb-3">
                          Group Members
                        </h4>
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
                          <div className="space-y-2">
                            {groupMembers[group.id].map((member) => (
                              <div
                                key={member.id}
                                className="flex justify-between items-center p-3 bg-gray-50 rounded-md border border-gray-200"
                              >
                                <div>
                                  <div className="text-sm font-medium text-secondary">
                                    {member.full_name || "Unnamed Student"}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {member.unikey} | {member.email}
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    handleRemoveMember(group.id, member.id)
                                  }
                                  disabled={removeLoading === member.id}
                                  className={`bg-red-100 hover:bg-red-200 text-red-600 px-2 py-1 rounded text-xs font-medium flex items-center transition-colors ${
                                    removeLoading === member.id
                                      ? "opacity-50 cursor-not-allowed"
                                      : ""
                                  }`}
                                >
                                  <UserMinus className="w-3 h-3 mr-1" />
                                  {removeLoading === member.id
                                    ? "Removing..."
                                    : "Remove"}
                                </button>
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

      {/* Group Creation Modal */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
            <div className="bg-secondary px-5 py-4 flex justify-between items-center rounded-t-lg">
              <h3 className="text-lg font-semibold text-white">
                Create New Group
              </h3>
              <button
                onClick={handleCloseGroupModal}
                className="text-white hover:text-gray-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="p-5 space-y-4">
              <div>
                <label className="block text-secondary font-medium mb-2">
                  Group Name *
                </label>
                <input
                  type="text"
                  value={groupFormData.name}
                  onChange={(e) =>
                    setGroupFormData({
                      ...groupFormData,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-secondary"
                  placeholder="Enter group name"
                />
              </div>

              <div>
                <label className="block text-secondary font-medium mb-2">
                  Maximum Group Size
                </label>
                <input
                  type="number"
                  value={groupFormData.max_size}
                  onChange={(e) =>
                    setGroupFormData({
                      ...groupFormData,
                      max_size: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-secondary"
                  min="1"
                  max="10"
                />
                <div className="mt-1 text-sm text-gray-500">
                  Maximum number of students in this group (1-10).
                </div>
              </div>

              {groupError && (
                <div className="text-red-600 text-sm font-medium py-2 px-3 bg-red-50 border border-red-200 rounded-md">
                  {groupError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleCloseGroupModal}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createGroupLoading}
                  className={`px-4 py-2 bg-primary text-white rounded-md hover:bg-red-700 transition-colors ${
                    createGroupLoading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {createGroupLoading ? "Creating..." : "Create Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupManagement;
