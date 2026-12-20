import api from "./api";

export const getDashboardData = async () => {
  const response = await api.get("/dashboard");
  return response.data.data;
};

export const getAllAuditLogs = async () => {
  const response = await api.get("/audit-logs");
  return response.data.logs;
};