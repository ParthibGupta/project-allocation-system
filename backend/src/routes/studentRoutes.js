const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");
const { requireAuth, requireStudent } = require("../middleware/authMiddleware");

// Student routes - all require authentication
router.get("/profile", requireAuth, studentController.getProfile);
router.get("/profile/:userId", requireAuth, studentController.getProfile);
router.put(
  "/profile",
  requireAuth,
  requireStudent,
  studentController.updateProfile
);
router.post(
  "/preferences",
  requireAuth,
  requireStudent,
  studentController.submitPreferences
);
router.get("/preferences", requireAuth, studentController.getPreferences);
router.get(
  "/preferences/:userId",
  requireAuth,
  studentController.getPreferences
);

// Group related routes for students
router.get("/groups", requireAuth, requireStudent, studentController.getGroups);
router.post(
  "/groups/join",
  requireAuth,
  requireStudent,
  studentController.joinGroup
);
router.post(
  "/groups/leave",
  requireAuth,
  requireStudent,
  studentController.leaveGroup
);
router.get(
  "/groups/:groupId/members",
  requireAuth,
  requireStudent,
  studentController.getGroupMembers
);
router.get(
  "/profile/:profileId/skills",
  requireAuth,
  studentController.getProfileSkills
);

// Get all projects with skills for students to view
router.get(
  "/projects",
  requireAuth,
  requireStudent,
  studentController.getAllProjectsWithSkills
);

module.exports = router;
