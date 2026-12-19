
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getPendingApprovals,
  reviewDeployment,
} from "../services/deploymentService";

export default function Approvals() {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [comments, setComments] = useState({});

  const fetchApprovals = async () => {
    try {
      setError("");
      const data = await getPendingApprovals();
      setDeployments(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load pending approvals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleReview = async (id, decision) => {
    const action = decision === "approved" ? "approve" : "reject";

    if (
      !window.confirm(`Are you sure you want to ${action} this deployment?`)
    ) {
      return;
    }

    try {
      setActionLoading(id);
      setError("");

      await reviewDeployment(id, decision, comments[id] || "");

      setDeployments((prev) =>
        prev.filter((deployment) => deployment._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || `Failed to ${action} deployment.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <div className="text-gray-400">Loading approvals...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            Pending Approvals
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Review deployment requests before execution.
          </p>
        </div>

        <button
          onClick={fetchApprovals}
          className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {deployments.length === 0 ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-10 text-center">
          <h2 className="text-lg font-medium text-white">
            No pending approvals
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            All deployment requests have been reviewed.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {deployments.map((deployment) => (
            <div
              key={deployment._id}
              className="rounded-xl border border-gray-800 bg-gray-900 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {deployment.serviceId?.name || "Unknown service"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Version {deployment.version} · {deployment.environment}
                  </p>
                </div>

                <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs text-yellow-400">
                  Pending approval
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-gray-500">Requested by</p>
                  <p className="mt-1 text-gray-200">
                    {deployment.createdBy?.name || "Unknown"}
                  </p>
                  <p className="text-gray-400">
                    {deployment.createdBy?.email || ""}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Requested on</p>
                  <p className="mt-1 text-gray-200">
                    {new Date(deployment.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {deployment.releaseNotes && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500">Release notes</p>
                  <p className="mt-1 text-sm text-gray-300">
                    {deployment.releaseNotes}
                  </p>
                </div>
              )}

              <div className="mt-4">
                <Link
                  to={`/deployments/${deployment._id}`}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  View deployment details →
                </Link>
              </div>

              <div className="mt-5 border-t border-gray-800 pt-4">
                <label className="mb-2 block text-sm text-gray-400">
                  Review comment (optional)
                </label>

                <textarea
                  value={comments[deployment._id] || ""}
                  onChange={(e) =>
                    setComments((prev) => ({
                      ...prev,
                      [deployment._id]: e.target.value,
                    }))
                  }
                  maxLength={500}
                  rows={2}
                  placeholder="Add feedback for the developer..."
                  className="w-full rounded-lg border border-gray-700 bg-gray-950 p-3 text-sm text-white outline-none focus:border-blue-500"
                />

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() =>
                      handleReview(deployment._id, "approved")
                    }
                    disabled={actionLoading === deployment._id}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-50"
                  >
                    {actionLoading === deployment._id
                      ? "Processing..."
                      : "Approve"}
                  </button>

                  <button
                    onClick={() =>
                      handleReview(deployment._id, "rejected")
                    }
                    disabled={actionLoading === deployment._id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
