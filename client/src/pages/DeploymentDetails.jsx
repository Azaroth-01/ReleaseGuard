
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Send,
  RefreshCw,
} from "lucide-react";

import {
  getDeploymentById,
  updateChecklist,
  submitDeployment,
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

  useEffect(() => {
    fetchDeployment();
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

  
