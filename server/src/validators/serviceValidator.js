
const { z } = require("zod");

const serviceSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Service name must contain at least 2 characters")
    .max(100, "Service name cannot exceed 100 characters"),

  description: z.string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

  repositoryUrl: z.string()
    .trim()
    .url("Enter a valid repository URL")
    .optional()
    .or(z.literal("")),

  environments: z.array(
    z.enum(["development", "staging", "production"])
  ).min(1, "Select at least one environment")
    .optional()
});

module.exports = { serviceSchema };
