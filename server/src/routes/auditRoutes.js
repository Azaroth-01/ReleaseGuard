const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const { getAllAuditLogs } = require("../controllers/auditController");

const router = express.Router();

router.use(protect);

router.get("/", authorize("admin"), getAllAuditLogs);

module.exports = router;