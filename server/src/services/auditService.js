const AuditLog = require("../models/AuditLog");

const createAuditLog = async ({
  userId,
  action,
  entityId,
  details = {}
}) => {
  try {
    await AuditLog.create({
      userId,
      action,
      entityType: "Deployment",
      entityId,
      details
    });
  } catch (error) {
    console.error("Audit logging failed:", error.message);
    throw error;
  }
};

module.exports = { createAuditLog };