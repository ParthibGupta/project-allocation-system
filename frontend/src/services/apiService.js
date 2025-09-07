import { supabase } from "../supabaseClient";

// Use environment variable for API URL, with fallback
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

class ApiService {
  constructor() {
    this.token = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    // Get session from Supabase
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      this.token = session.access_token;
    }
    this.initialized = true;
  }

  async updateToken() {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      this.token = session.access_token;
    } else {
      this.token = null;
    }
  }

  getHeaders() {
    const headers = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request(endpoint, method = "GET", data = null) {
    await this.initialize();

    const url = `${API_URL}${endpoint}`;
    const options = {
      method,
      headers: this.getHeaders(),
    };

    if (data && (method === "POST" || method === "PUT")) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "An error occurred");
      }

      return result;
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  // Auth API methods
  async signUp(email, password, usertype, fullname, username) {
    return this.request("/auth/signup", "POST", {
      email,
      password,
      usertype,
      fullname,
      username,
    });
  }

  async signIn(email, password) {
    const result = await this.request("/auth/signin", "POST", {
      email,
      password,
    });

    if (result.data?.session) {
      this.token = result.data.session.access_token;
    }

    return result;
  }

  async signOut() {
    const result = await this.request("/auth/signout", "POST");
    this.token = null;
    return result;
  }

  async getCurrentUser() {
    return this.request("/auth/user");
  }

  // Projects API methods
  async getAllProjects() {
    return this.request("/projects");
  }

  async getSkills() {
    return this.request("/projects/skills");
  }

  async getProjectById(id) {
    return this.request(`/projects/${id}`);
  }

  async createProject(projectData) {
    return this.request("/projects", "POST", projectData);
  }

  async updateProject(id, projectData) {
    return this.request(`/projects/${id}`, "PUT", projectData);
  }

  async deleteProject(id) {
    return this.request(`/projects/${id}`, "DELETE");
  }

  async getProjectGroups(projectId) {
    return this.request(`/projects/${projectId}/groups`);
  }

  // Student API methods
  async getStudentProfile(userId = null) {
    const endpoint = userId
      ? `/students/profile/${userId}`
      : "/students/profile";
    return this.request(endpoint);
  }

  async updateStudentProfile(profileData) {
    return this.request("/students/profile", "PUT", profileData);
  }

  async submitPreferences(preferences) {
    return this.request("/students/preferences", "POST", {
      projectPreferences: preferences,
    });
  }

  async getPreferences(userId = null) {
    const endpoint = userId
      ? `/students/preferences/${userId}`
      : "/students/preferences";
    return this.request(endpoint);
  }

  // Student group methods
  async joinGroup(groupId) {
    return this.request("/students/groups/join", "POST", { groupId });
  }

  async leaveGroup() {
    return this.request("/students/groups/leave", "POST");
  }

  async getStudentGroups() {
    return this.request("/students/groups");
  }

  async getStudentGroupMembers(groupId) {
    return this.request(`/students/groups/${groupId}/members`);
  }

  async getUserProfile() {
    return this.request("/students/profile");
  }

  async getProfileSkills(profileId) {
    return this.request(`/students/profile/${profileId}/skills`);
  }

  async getStudentProjects() {
    return this.request("/students/projects");
  }

  // Admin API methods
  async getAllUsers() {
    return this.request("/admin/users");
  }

  async createGroup(groupData) {
    return this.request("/admin/groups", "POST", groupData);
  }

  async getAllGroups() {
    return this.request("/admin/groups");
  }

  async getGroupMembers(groupId) {
    return this.request(`/admin/groups/${groupId}/members`);
  }

  async removeGroupMember(groupId, memberId) {
    return this.request(
      `/admin/groups/${groupId}/members/${memberId}`,
      "DELETE"
    );
  }

  async allocateProject(projectId, groupId) {
    return this.request("/admin/allocate", "POST", { projectId, groupId });
  }

  async removeAllocation(id) {
    return this.request(`/admin/allocate/${id}`, "DELETE");
  }
}

const apiService = new ApiService();
export default apiService;
