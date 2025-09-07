const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const groupController = require("../controllers/groupController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

// Admin routes - all require admin authentication
router.get("/users", requireAuth, requireAdmin, adminController.getAllUsers);
router.post("/groups", requireAuth, requireAdmin, groupController.createGroup);
router.get("/groups", requireAuth, requireAdmin, groupController.getAllGroups);
router.get(
  "/groups/:groupId/members",
  requireAuth,
  requireAdmin,
  groupController.getGroupMembers
);
router.delete(
  "/groups/:groupId/members/:memberId",
  requireAuth,
  requireAdmin,
  groupController.removeGroupMember
);
router.post(
  "/allocate",
  requireAuth,
  requireAdmin,
  adminController.allocateProject
);
router.delete(
  "/allocate/:id",
  requireAuth,
  requireAdmin,
  adminController.removeAllocation
);

module.exports = router;
