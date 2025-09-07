const express = require("express");
const router = express.Router();
const projectController = require("../controllers/projectController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

// Public routes
router.get("/", projectController.getAllProjects);
// Return list of available skills
router.get("/skills", projectController.getSkills);
router.get("/:id", projectController.getProjectById);

// Protected routes
router.post("/", requireAuth, requireAdmin, projectController.createProject);
router.put("/:id", requireAuth, requireAdmin, projectController.updateProject);
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  projectController.deleteProject
);
router.get(
  "/:projectId/groups",
  requireAuth,
  projectController.getProjectGroups
);

module.exports = router;
