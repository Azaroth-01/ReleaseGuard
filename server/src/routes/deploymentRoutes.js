
const express = require("express");

const { protect } = require("../middleware/authMiddleware");

const {
  createDeployment,
  getDeployments,
  getDeploymentById,
  updateChecklist,
  submitDeployment,
  reviewDeployment,
  getPendingApprovals,
  getDeploymentAuditLogs,
  startDeployment,
  completeDeployment
} = require("../controllers/deploymentController");

const router = express.Router();

router.use(protect);

router.route("/")
  .post(createDeployment)
  .get(getDeployments);

router.patch("/:id/checklist", updateChecklist);
router.patch("/:id/submit", submitDeployment);
router.patch("/:id/review", reviewDeployment);
router.get("/pending-approvals", getPendingApprovals);
router.get("/:id", getDeploymentById);
router.get("/:id/audit-logs", getDeploymentAuditLogs);
router.patch("/:id/start", startDeployment);
router.patch("/:id/complete", completeDeployment);

module.exports = router;
