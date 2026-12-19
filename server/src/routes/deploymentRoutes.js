
const express = require("express");

const { protect } = require("../middleware/authMiddleware");

const {
  createDeployment,
  getDeployments,
  getDeploymentById,
  updateChecklist,
  submitDeployment
} = require("../controllers/deploymentController");

const router = express.Router();

router.use(protect);

router.route("/")
  .post(createDeployment)
  .get(getDeployments);

router.patch("/:id/checklist", updateChecklist);
router.patch("/:id/submit", submitDeployment);

router.get("/:id", getDeploymentById);

module.exports = router;
