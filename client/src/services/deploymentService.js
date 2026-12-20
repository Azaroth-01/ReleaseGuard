
import api from "./api";

// Get all accessible deployments
export const getDeployments = async () => {
  const response = await api.get("/deployments");
  return response.data.data.deployments;
};

// Get one deployment
export const getDeploymentById = async (id) => {
  const response = await api.get(`/deployments/${id}`);
  return response.data.data.deployment;
};

// Create deployment
export const createDeployment = async (deploymentData) => {
  const response = await api.post("/deployments", deploymentData);
  return response.data.data.deployment;
};

// Update a checklist item
export const updateChecklist = async (id, itemId, completed) => {
  const response = await api.patch(`/deployments/${id}/checklist`, {
    itemId,
    completed,
  });

  return response.data.data.deployment;
};

// Submit deployment for approval
export const submitDeployment = async (id) => {
  const response = await api.patch(`/deployments/${id}/submit`);
  return response.data.data.deployment;
};

// Get deployment audit logs
export const getDeploymentAuditLogs = async (id) => {
  const response = await api.get(`/deployments/${id}/audit-logs`);
  return response.data.logs;
};

// Get pending approvals (admin)
export const getPendingApprovals = async () => {
  const response = await api.get("/deployments/pending-approvals");
  return response.data.deployments;
};

// Review deployment (admin)
export const reviewDeployment = async (id, decision, comment = "") => {
  const response = await api.patch(`/deployments/${id}/review`, {
    decision,
    comment,
  });

  return response.data.deployment;
};

// Start deployment (admin)
export const startDeployment = async (id) => {
  const response = await api.patch(`/deployments/${id}/start`);
  return response.data.deployment;
};

// Complete deployment (admin)
export const completeDeployment = async (id, outcome, notes = "") => {
  const response = await api.patch(`/deployments/${id}/complete`, {
    outcome,
    notes,
  });

  return response.data.deployment;
};

export const getAllAuditLogs = async () => {
  const response = await api.get("/audit-logs");
  return response.data.logs;
};