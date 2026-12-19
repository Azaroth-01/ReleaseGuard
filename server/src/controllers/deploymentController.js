
const Deployment = require("../models/Deployment");
const Service = require("../models/Service");
const mongoose = require("mongoose");

const {
  createDeploymentSchema,
  updateChecklistSchema,
  approvalDecisionSchema,
  executionResultSchema
} = require("../validators/deploymentValidator");

const { createAuditLog } = require("../services/auditService");
const AuditLog = require("../models/AuditLog");

// CREATE DEPLOYMENT
const createDeployment = async (req, res) => {
  try {
    // 1. Validate request body
    const validation = createDeploymentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues
      });
    }

    const {
      serviceId,
      version,
      environment,
      releaseNotes,
      scheduledAt
    } = validation.data;

    // 2. Find service and enforce ownership
    const serviceFilter = { _id: serviceId };

    if (req.user.role !== "admin") {
      serviceFilter.owner = req.user._id;
    }

    const service = await Service.findOne(serviceFilter);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    // 3. Ensure service supports the requested environment
    if (!service.environments.includes(environment)) {
      return res.status(400).json({
        success: false,
        message: `Service is not configured for ${environment}`
      });
    }

    // 4. Create deployment with backend-controlled fields
    const deployment = await Deployment.create({
      serviceId,
      version,
      environment,
      releaseNotes: releaseNotes || "",
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      createdBy: req.user._id,
      status: "draft",

      checklist: [
        {
          title: "Code changes reviewed",
          required: true,
          completed: false
        },
        {
          title: "Automated tests passed",
          required: true,
          completed: false
        },
        {
          title: "Rollback plan prepared",
          required: true,
          completed: false
        },
        {
          title: "Monitoring and alerts verified",
          required: true,
          completed: false
        }
      ]
    });

    // 5. Populate service and creator details
    await deployment.populate([
      { path: "serviceId", select: "name environments" },
      { path: "createdBy", select: "name email" }
    ]);

    await createAuditLog({
        userId: req.user._id,
         action: "DEPLOYMENT_CREATED",
         entityId: deployment._id,
         details: {
         version: deployment.version,
        environment: deployment.environment,
         status: deployment.status
    }
    });

    return res.status(201).json({
      success: true,
      message: "Deployment created successfully",
      data: { deployment }
    });

  } catch (error) {
    console.error("Create deployment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create deployment"
    });
  }

  


};


// GET ALL ACCESSIBLE DEPLOYMENTS
const getDeployments = async (req, res) => {
  try {
    // Developers see deployments they created.
    // Admins can see all deployments.
    const filter = {};

    if (req.user.role !== "admin") {
      filter.createdBy = req.user._id;
    }

    const deployments = await Deployment.find(filter)
      .populate("serviceId", "name environments")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: deployments.length,
      data: { deployments }
    });

  } catch (error) {
    console.error("Get deployments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve deployments"
    });
  }
};



const getDeploymentById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deployment ID"
      });
    }

    const deployment = await Deployment.findOne({
      _id: req.params.id,
      ...getDeploymentAccessFilter(req.user)
    })
      .populate("serviceId", "name environments")
      .populate("createdBy", "name email")
      .populate("approvalHistory.approverId", "name email");

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: { deployment }
    });
  } catch (error) {
    console.error("Get deployment details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve deployment"
    });
  }
};

const updateChecklist = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deployment ID"
      });
    }

    const validation = updateChecklistSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues
      });
    }

    const deployment = await Deployment.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
      status: { $in: ["draft", "rejected"] }
    });

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Editable deployment not found"
      });
    }

    const item = deployment.checklist.id(validation.data.itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Checklist item not found"
      });
    }

    item.completed = validation.data.completed;

    await deployment.save();

    await createAuditLog({
        userId: req.user._id,
        action: "CHECKLIST_UPDATED",
        entityId: deployment._id,
        details: {
  itemId: validation.data.itemId,
  itemTitle: item.title,
  completed: validation.data.completed
}
    });

    return res.status(200).json({
      success: true,
      message: "Checklist updated successfully",
      data: { deployment }
    });
  } catch (error) {
    console.error("Update checklist error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update checklist"
    });
  }
};

const submitDeployment = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deployment ID"
      });
    }

    const deployment = await Deployment.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
      status: { $in: ["draft", "rejected"] }
    });

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Submittable deployment not found"
      });
    }

    const incompleteItems = deployment.checklist.filter(
      (item) => item.required && !item.completed
    );

    if (incompleteItems.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Complete all mandatory checklist items before submission",
        data: {
          incompleteItems: incompleteItems.map((item) => ({
            id: item._id,
            title: item.title
          }))
        }
      });
    }

    deployment.status = "pending_approval";
    deployment.approvalCycle += 1;

    await deployment.save();

    await createAuditLog({
  userId: req.user._id,
  action: "DEPLOYMENT_SUBMITTED",
  entityId: deployment._id,
  details: {
    approvalCycle: deployment.approvalCycle,
    status: deployment.status
  }
});

    return res.status(200).json({
      success: true,
      message: "Deployment submitted for approval",
      data: { deployment }
    });
  } catch (error) {
    console.error("Submit deployment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit deployment"
    });
  }
};

const getDeploymentAccessFilter = (user) => {
  if (user.role === "admin") {
    return {};
  }

  return { createdBy: user._id };
};

const reviewDeployment = async (req, res, next) => {
  try {
    // Only admins can review deployments
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admins can review deployments"
      });
    }

    // Validate deployment ID
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid deployment ID"
      });
    }

    // Validate request body
    const validation = approvalDecisionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validation.error.flatten()
      });
    }

    const { decision, comment = "" } = validation.data;

    const deployment = await Deployment.findById(req.params.id);

    if (!deployment) {
      return res.status(404).json({
        message: "Deployment not found"
      });
    }

    // Only pending deployments can be reviewed
    if (deployment.status !== "pending_approval") {
      return res.status(400).json({
        message: "Deployment is not awaiting approval"
      });
    }

    // Prevent self-approval
    if (deployment.createdBy.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot approve your own deployment"
      });
    }

    // Record the decision
    deployment.approvalHistory.push({
      approverId: req.user._id,
      decision,
      comment,
      cycle: deployment.approvalCycle,
      decidedAt: new Date()
    });

    deployment.status = decision;

    await deployment.save();
    
    await createAuditLog({
  userId: req.user._id,
  action:
    decision === "approved"
      ? "DEPLOYMENT_APPROVED"
      : "DEPLOYMENT_REJECTED",
  entityId: deployment._id,
  details: {
    decision,
    comment,
    approvalCycle: deployment.approvalCycle
  }
});



    return res.status(200).json({
      message: `Deployment ${decision} successfully`,
      deployment
    });
  } catch (error) {
    next(error);
  }
};

const getPendingApprovals = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admins can view pending approvals"
      });
    }

    const deployments = await Deployment.find({
      status: "pending_approval",
      createdBy: { $ne: req.user._id }
    })
      .populate("serviceId", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      count: deployments.length,
      deployments
    });
  } catch (error) {
    next(error);
  }
};

const getDeploymentAuditLogs = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid deployment ID"
      });
    }

    // Verify that the user can access this deployment
    const deployment = await Deployment.findOne({
      _id: req.params.id,
      ...getDeploymentAccessFilter(req.user)
    });

    if (!deployment) {
      return res.status(404).json({
        message: "Deployment not found"
      });
    }

    const logs = await AuditLog.find({
      entityId: deployment._id
    })
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: logs.length,
      logs
    });
  } catch (error) {
    next(error);
  }
};

const startDeployment = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admins can start deployments"
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid deployment ID"
      });
    }

    const deployment = await Deployment.findById(req.params.id);

    if (!deployment) {
      return res.status(404).json({
        message: "Deployment not found"
      });
    }

    if (deployment.status !== "approved") {
      return res.status(400).json({
        message: "Only approved deployments can be started"
      });
    }

    deployment.status = "in_progress";
    deployment.execution.startedAt = new Date();

    await deployment.save();

    await createAuditLog({
      userId: req.user._id,
      action: "DEPLOYMENT_STARTED",
      entityId: deployment._id,
      details: {
        status: deployment.status
      }
    });

    return res.status(200).json({
      message: "Deployment execution started",
      deployment
    });
  } catch (error) {
    next(error);
  }
};

const completeDeployment = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admins can complete deployments"
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid deployment ID"
      });
    }

    const validation = executionResultSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validation.error.flatten()
      });
    }

    const { outcome, notes = "" } = validation.data;

    const deployment = await Deployment.findById(req.params.id);

    if (!deployment) {
      return res.status(404).json({
        message: "Deployment not found"
      });
    }

    if (deployment.status !== "in_progress") {
      return res.status(400).json({
        message: "Only in-progress deployments can be completed"
      });
    }

    deployment.status = outcome;
    deployment.execution.completedAt = new Date();
    deployment.execution.outcome = outcome;
    deployment.execution.notes = notes;

    await deployment.save();

    await createAuditLog({
      userId: req.user._id,
      action:
        outcome === "successful"
          ? "DEPLOYMENT_SUCCEEDED"
          : "DEPLOYMENT_FAILED",
      entityId: deployment._id,
      details: {
        outcome,
        notes
      }
    });

    return res.status(200).json({
      message: `Deployment marked as ${outcome}`,
      deployment
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
