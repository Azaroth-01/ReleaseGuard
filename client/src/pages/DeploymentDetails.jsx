
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Send,
  RefreshCw,
  Play
} from "lucide-react";

import {
  getDeploymentById,
  updateChecklist,
  submitDeployment,
  startDeployment,
  completeDeployment,
  getDeploymentAuditLogs,
} from "../services/deploymentService";

const statusStyles = {
  draft: "bg-gray-500/10 text-gray-400",
  pending_approval: "bg-yellow-500/10 text-yellow-400",
  approved: "bg-blue-500/10 text-blue-400",
  rejected: "bg-red-500/10 text-red-400",
  in_progress: "bg-purple-500/10 text-purple-400",
  successful: "bg-green-500/10 text-green-400",
  failed: "bg-red-500/10 text-red-400",
};

const formatStatus = (status) => status.replaceAll("_", " ");

export default function DeploymentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [deployment, setDeployment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [auditLogs, setAuditLogs] = useState([]);
const [auditLoading, setAuditLoading] = useState(false);

  const { user } = useAuth();

    const [executionOutcome, setExecutionOutcome] = useState("successful");
    const [executionNotes, setExecutionNotes] = useState("");

  const fetchDeployment = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDeploymentById(id);
      setDeployment(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load deployment details."
      );
    } finally {
      setLoading(false);
    }
  };

 const fetchAuditLogs = async () => {
  try {
    setAuditLoading(true);

    const data = await getDeploymentAuditLogs(id);

    console.log("Is array:", Array.isArray(data));
    console.log("Audit logs:", data);

    setAuditLogs(data);
  } catch (err) {
    console.error("Failed to fetch audit logs:", err);
  } finally {
    setAuditLoading(false);
  }
};

 useEffect(() => {
  fetchDeployment();
  fetchAuditLogs();
}, [id]);

  const completedItems =
    deployment?.checklist?.filter((item) => item.completed).length || 0;

  const totalItems = deployment?.checklist?.length || 0;

  const allRequiredComplete =
    deployment?.checklist?.every(
      (item) => !item.required || item.completed
    ) ?? false;

  const isEditable =
    deployment?.status === "draft" ||
    deployment?.status === "rejected";

  
  const handleChecklistChange = async (itemId, completed) => {
    try {
      setActionLoading(true);
      setError("");

      const updatedDeployment = await updateChecklist(
        id,
        itemId,
        completed
      );

      setDeployment(updatedDeployment);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update checklist."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!allRequiredComplete) {
      setError("Complete all mandatory checklist items first.");
      return;
    }

    const confirmed = window.confirm(
      "Submit this deployment for admin approval?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");

      const updatedDeployment = await submitDeployment(id);

      setDeployment(updatedDeployment);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit deployment."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartDeployment = async () => {
  const confirmed = window.confirm(
    "Are you sure you want to start this deployment?"
  );

  if (!confirmed) return;

  try {
    setActionLoading(true);
    setError("");

    const updatedDeployment = await startDeployment(id);

    setDeployment(updatedDeployment);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to start deployment."
    );
  } finally {
    setActionLoading(false);
  }
};

const handleCompleteDeployment = async () => {
  const confirmed = window.confirm(
    `Mark this deployment as ${executionOutcome}?`
  );

  if (!confirmed) return;

  try {
    setActionLoading(true);
    setError("");

    const updatedDeployment = await completeDeployment(
      id,
      executionOutcome,
      executionNotes
    );

    setDeployment(updatedDeployment);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to complete deployment."
    );
  } finally {
    setActionLoading(false);
  }
};
const getAuditDetails = (log) => {
  const details = log.details || {};

  switch (log.action) {
    case "DEPLOYMENT_CREATED":
      return [
        { label: "Version", value: details.version },
        { label: "Environment", value: details.environment },
      ];

    case "CHECKLIST_UPDATED":
      return [
        { label: "Checklist Item", value: details.itemTitle },
        {
          label: "Status",
          value: details.completed ? "Completed" : "Incomplete",
        },
      ];

    case "DEPLOYMENT_SUBMITTED":
      return [
        { label: "Approval Cycle", value: details.approvalCycle },
      ];

    case "DEPLOYMENT_APPROVED":
    case "DEPLOYMENT_REJECTED":
      return [
        { label: "Decision", value: details.decision },
        { label: "Comment", value: details.comment },
        { label: "Approval Cycle", value: details.approvalCycle },
      ];

    case "DEPLOYMENT_STARTED":
      return [{ label: "Status", value: "Execution started" }];

    case "DEPLOYMENT_SUCCEEDED":
    case "DEPLOYMENT_FAILED":
      return [
        { label: "Outcome", value: details.outcome },
        { label: "Notes", value: details.notes },
      ];

    default:
      return [];
  }
};



  return (
    <div className="max-w-5xl mx-auto space-y-6">

      <button
        onClick={() => navigate("/deployments")}
        className="flex items-center gap-2 text-gray-400 hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to Deployments
      </button>

      {loading && (
        <div className="text-center py-16 text-gray-400">
          Loading deployment...
        </div>
      )}

      {!loading && error && !deployment && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5">
          <p className="text-red-400">{error}</p>
          <button
            onClick={fetchDeployment}
            className="mt-3 text-blue-400 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && deployment && (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Deployment v{deployment.version}
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                {deployment.serviceId?.name || "Unknown service"}
                {" · "}
                {deployment.environment}
              </p>
            </div>

            <span
              className={`inline-flex w-fit px-3 py-1.5 rounded-full text-sm font-medium capitalize ${
                statusStyles[deployment.status] ||
                "bg-gray-500/10 text-gray-400"
              }`}
            >
              {formatStatus(deployment.status)}
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Deployment Information */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="font-semibold text-white mb-5">
              Deployment Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <p className="text-xs text-gray-500">Service</p>
                <p className="text-white mt-1">
                  {deployment.serviceId?.name || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Version</p>
                <p className="text-white mt-1">
                  {deployment.version}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Environment</p>
                <p className="text-white mt-1 capitalize">
                  {deployment.environment}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Created By</p>
                <p className="text-white mt-1">
                  {deployment.createdBy?.name || "Unknown"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Created At</p>
                <p className="text-white mt-1">
                  {new Date(deployment.createdAt).toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Approval Cycle</p>
                <p className="text-white mt-1">
                  {deployment.approvalCycle}
                </p>
              </div>
            </div>

            {deployment.releaseNotes && (
              <div className="mt-6 pt-5 border-t border-gray-800">
                <p className="text-xs text-gray-500 mb-2">
                  Release Notes
                </p>
                <p className="text-sm text-gray-300 whitespace-pre-wrap">
                  {deployment.releaseNotes}
                </p>
              </div>
            )}
          </div>

          {/* Readiness Checklist */}



{/* Deployment Execution */}
{user?.role === "admin" && (
  <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
    <h2 className="font-semibold text-white mb-2">
      Deployment Execution
    </h2>

    <p className="text-sm text-gray-400 mb-5">
      Manage the execution of this approved deployment.
    </p>

    {deployment.status === "approved" && (
      <button
        onClick={handleStartDeployment}
        disabled={actionLoading}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
      >
        <Play size={16} />
        {actionLoading ? "Starting..." : "Start Deployment"}
      </button>
    )}

    {deployment.status === "in_progress" && (
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Execution Outcome
          </label>

          <select
            value={executionOutcome}
            onChange={(e) => setExecutionOutcome(e.target.value)}
            disabled={actionLoading}
            className="w-full sm:w-64 rounded-lg border border-gray-700 bg-gray-950 px-3 py-2.5 text-white outline-none focus:border-blue-500"
          >
            <option value="successful">Successful</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-2">
            Execution Notes (optional)
          </label>

          <textarea
            value={executionNotes}
            onChange={(e) => setExecutionNotes(e.target.value)}
            maxLength={1000}
            rows={3}
            disabled={actionLoading}
            placeholder="Describe the deployment result..."
            className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-sm text-white outline-none focus:border-blue-500"
          />
        </div>

        <button
          onClick={handleCompleteDeployment}
          disabled={actionLoading}
          className="px-5 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
        >
          {actionLoading ? "Processing..." : "Complete Deployment"}
        </button>
      </div>
    )}

    {(deployment.status === "successful" ||
      deployment.status === "failed") && (
      <div className="space-y-2 text-sm">
        <p className="text-gray-300">
          Execution outcome:{" "}
          <span className="font-semibold capitalize">
            {deployment.execution?.outcome || deployment.status}
          </span>
        </p>

        {deployment.execution?.startedAt && (
          <p className="text-gray-400">
            Started:{" "}
            {new Date(deployment.execution.startedAt).toLocaleString("en-IN")}
          </p>
        )}

        {deployment.execution?.completedAt && (
          <p className="text-gray-400">
            Completed:{" "}
            {new Date(deployment.execution.completedAt).toLocaleString("en-IN")}
          </p>
        )}

        {deployment.execution?.notes && (
          <p className="text-gray-300">
            Notes: {deployment.execution.notes}
          </p>
        )}
      </div>
    )}

    {deployment.status !== "approved" &&
      deployment.status !== "in_progress" &&
      deployment.status !== "successful" &&
      deployment.status !== "failed" && (
        <p className="text-sm text-gray-500">
          Execution controls become available after admin approval.
        </p>
      )}
  </div>
)}


          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5">
              <div>
                <h2 className="font-semibold text-white">
                  Readiness Checklist
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Complete all mandatory checks before requesting approval.
                </p>
              </div>

              <span className="text-sm text-gray-400">
                {completedItems}/{totalItems} completed
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-gray-800 rounded-full mb-6 overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{
                  width: `${
                    totalItems
                      ? (completedItems / totalItems) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="space-y-3">
              {deployment.checklist?.map((item) => (
                <label
                  key={item._id}
                  className={`flex items-center gap-4 p-4 rounded-lg border border-gray-800 ${
                    isEditable
                      ? "cursor-pointer hover:bg-gray-800/50"
                      : "opacity-70"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    disabled={!isEditable || actionLoading}
                    onChange={(e) =>
                      handleChecklistChange(
                        item._id,
                        e.target.checked
                      )
                    }
                    className="w-4 h-4 accent-blue-500"
                  />

                  <div className="flex-1">
                    <p className="text-sm text-white">
                      {item.title}
                    </p>
                    {item.required && (
                      <p className="text-xs text-gray-500 mt-1">
                        Mandatory
                      </p>
                    )}
                  </div>

                  {item.completed ? (
                    <CheckCircle2
                      size={19}
                      className="text-green-400"
                    />
                  ) : (
                    <Circle
                      size={19}
                      className="text-gray-600"
                    />
                  )}
                </label>
              ))}
            </div>

            {/* Submit */}
            {isEditable && (
              <div className="mt-6 pt-5 border-t border-gray-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-sm text-gray-400">
                  {allRequiredComplete
                    ? "All mandatory checks are complete."
                    : "Some mandatory checks are still incomplete."}
                </p>

                <button
                  onClick={handleSubmit}
                  disabled={!allRequiredComplete || actionLoading}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                  {actionLoading
                    ? "Please wait..."
                    : "Submit for Approval"}
                </button>
              </div>
            )}

            {!isEditable && deployment.status === "pending_approval" && (
              <div className="mt-6 p-4 rounded-lg bg-yellow-500/10 text-yellow-400 text-sm">
                This deployment is awaiting admin approval.
              </div>
            )}

            {!isEditable && deployment.status === "rejected" && (
              <div className="mt-6 p-4 rounded-lg bg-red-500/10 text-red-400 text-sm">
                This deployment was rejected. You can update the checklist and resubmit it.
              </div>
            )}
          </div>



{/* Audit History */}
<div className="rounded-xl border border-slate-800 bg-gray-900 p-6">
  <div className="mb-6 flex items-center justify-between">
    <div>
      <h2 className="font-semibold text-white">
        Audit History
      </h2>
      <p className="mt-1 text-sm text-gray-400">
        Complete activity history for this deployment.
      </p>
    </div>

    <button
      onClick={fetchAuditLogs}
      disabled={auditLoading}
      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-blue-400 transition hover:bg-slate-800 hover:text-blue-300 disabled:opacity-50"
    >
      {auditLoading ? "Loading..." : "Refresh"}
    </button>
  </div>

  {auditLoading && auditLogs.length === 0 ? (
    <p className="text-sm text-gray-400">
      Loading audit history...
    </p>
  ) : auditLogs.length === 0 ? (
    <div className="rounded-lg border border-dashed border-slate-700 py-10 text-center">
      <p className="text-sm text-gray-400">
        No audit events recorded yet.
      </p>
    </div>
  ) : (
    <div className="space-y-5">
      {auditLogs.map((log) => {
        const details = getAuditDetails(log).filter(
          (item) =>
            item.value !== undefined &&
            item.value !== null &&
            item.value !== ""
        );

        const isSuccess =
          log.action === "DEPLOYMENT_APPROVED" ||
          log.action === "DEPLOYMENT_SUCCEEDED";

        const isFailure =
          log.action === "DEPLOYMENT_REJECTED" ||
          log.action === "DEPLOYMENT_FAILED";

        return (
          <div
            key={log._id}
            className="relative border-l border-slate-700 pl-5 pb-2 last:pb-0"
          >
            <span
              className={`absolute -left-[5px] top-1 size-2.5 rounded-full ring-4 ring-gray-900 ${
                isSuccess
                  ? "bg-emerald-400"
                  : isFailure
                    ? "bg-red-400"
                    : "bg-blue-400"
              }`}
            />

            <div className="rounded-xl border border-slate-800 bg-[#121216] p-4 transition hover:border-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-white">
                  {log.action.replaceAll("_", " ")}
                </h3>

                <span className="text-xs text-gray-500">
                  {new Date(log.createdAt).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              <p className="mt-1 text-xs text-gray-400">
                By{" "}
                <span className="font-medium text-slate-300">
                  {log.userId?.name || "Unknown user"}
                </span>
              </p>

              {details.length > 0 && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {details.map((item) => (
                    <div key={item.label}>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-1 wrap-break-word text-sm text-slate-300">
                        {String(item.value)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>



          <div className="flex justify-end">
            <button
              onClick={fetchDeployment}
              disabled={actionLoading}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"
            >
              <RefreshCw size={15} />
              Refresh Details
            </button>
          </div>
        </>
      )}
    </div>
  );
}

  
