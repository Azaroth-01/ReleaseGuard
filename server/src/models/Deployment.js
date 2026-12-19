
const mongoose = require("mongoose");

const checklistItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    required: {
      type: Boolean,
      default: true
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { _id: true }
);

const approvalSchema = new mongoose.Schema(
  {
    approverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    decision: {
      type: String,
      enum: ["approved", "rejected"],
      required: true
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },
    cycle: {
      type: Number,
      required: true
    },
    decidedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const executionSchema = new mongoose.Schema(
  {
    startedAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    outcome: {
      type: String,
      enum: ["successful", "failed", null],
      default: null
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    }
  },
  { _id: false }
);

const deploymentSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },

    version: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50
    },

    environment: {
      type: String,
      enum: ["development", "staging", "production"],
      required: true
    },

    releaseNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },

    scheduledAt: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: [
        "draft",
        "pending_approval",
        "approved",
        "rejected",
        "in_progress",
        "successful",
        "failed"
      ],
      default: "draft"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    checklist: {
      type: [checklistItemSchema],
      default: []
    },

    approvalHistory: {
      type: [approvalSchema],
      default: []
    },

    execution: {
      type: executionSchema,
      default: () => ({})
    },

    approvalCycle: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Indexes for common queries
deploymentSchema.index({ serviceId: 1 });
deploymentSchema.index({ createdBy: 1 });
deploymentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Deployment", deploymentSchema);
