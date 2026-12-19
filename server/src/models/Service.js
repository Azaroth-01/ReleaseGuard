
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    repositoryUrl: {
      type: String,
      trim: true,
      default: ""
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    environments: {
      type: [{
        type: String,
        enum: ["development", "staging", "production"]
      }],
      default: ["development", "staging", "production"]
    }
  },
  {
    timestamps: true
  }
);

serviceSchema.index({ owner: 1 });

module.exports = mongoose.model("Service", serviceSchema);
