
const { z } = require("zod");

const createDeploymentSchema = z.object({
  serviceId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid service ID"),

  version: z.string()
    .trim()
    .min(1, "Version is required")
    .max(50, "Version cannot exceed 50 characters"),

  environment: z.enum([
    "development",
    "staging",
    "production"
  ]),

  releaseNotes: z.string()
    .trim()
    .max(2000, "Release notes cannot exceed 2000 characters")
    .optional(),

  scheduledAt: z.string()
    .datetime({ offset: true })
    .optional()
});

const updateChecklistSchema = z.object({
  itemId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid checklist item ID"),

  completed: z.boolean()
});

const approvalDecisionSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
  comment: z.string().trim().max(500).optional()
});

const executionResultSchema = z.object({
  outcome: z.enum(["successful", "failed"]),
  notes: z.string().trim().max(1000).optional()
});

module.exports = {
  createDeploymentSchema,
  updateChecklistSchema,
  approvalDecisionSchema,
  executionResultSchema
};
