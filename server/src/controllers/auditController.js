
const AuditLog = require("../models/AuditLog");

const getAllAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({})
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllAuditLogs,
};
