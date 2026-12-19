const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    action: {
      type: String,
      required: true,
      enum: [
        "DEPLOYMENT_CREATED",
        "CHECKLIST_UPDATED",
        "DEPLOYMENT_SUBMITTED",
        "DEPLOYMENT_APPROVED",
        "DEPLOYMENT_REJECTED",
        "DEPLOYMENT_STARTED",
        "DEPLOYMENT_SUCCEEDED",
        "DEPLOYMENT_FAILED"
      ]
    },

    entityType: {
      type: String,
      required: true,
      default: "Deployment"
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Deployment"
    },

    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

auditLogSchema.index({ entityId: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);