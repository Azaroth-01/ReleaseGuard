
const Deployment = require("../models/Deployment");
const Service = require("../models/Service");
const AuditLog = require("../models/AuditLog");

const getDashboardStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";

    // Developers see their own deployments.
    // Admins see deployments across all users.
    const deploymentFilter = isAdmin
      ? {}
      : { createdBy: req.user._id };

    const serviceFilter = isAdmin
      ? {}
      : { owner: req.user._id };

    const [
      totalDeployments,
      successfulDeployments,
      failedDeployments,
      pendingApprovals,
      totalServices,
      recentDeployments,
      recentActivity
    ] = await Promise.all([
      Deployment.countDocuments(deploymentFilter),

      Deployment.countDocuments({
        ...deploymentFilter,
        status: "successful"
      }),

      Deployment.countDocuments({
        ...deploymentFilter,
        status: "failed"
      }),

      Deployment.countDocuments({
        ...deploymentFilter,
        status: "pending_approval"
      }),

      Service.countDocuments(serviceFilter),

      Deployment.find(deploymentFilter)
        .populate("serviceId", "name")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .limit(5),

      AuditLog.find(
        isAdmin
          ? {}
          : {
              entityId: {
                $in: await Deployment.find(deploymentFilter).distinct("_id")
              }
            }
      )
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalDeployments,
          successfulDeployments,
          failedDeployments,
          pendingApprovals,
          totalServices
        },
        recentDeployments,
        recentActivity
      }
    });

  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard data"
    });
  }
};

module.exports = { getDashboardStats };
