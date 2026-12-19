
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Rocket,
  RefreshCw,
  Eye,
  Calendar,
} from "lucide-react";

import { getDeployments } from "../services/deploymentService";

const statusStyles = {
  draft: "bg-gray-500/10 text-gray-400",
  pending_approval: "bg-yellow-500/10 text-yellow-400",
  approved: "bg-blue-500/10 text-blue-400",
  rejected: "bg-red-500/10 text-red-400",
  in_progress: "bg-purple-500/10 text-purple-400",
  successful: "bg-green-500/10 text-green-400",
  failed: "bg-red-500/10 text-red-400",
};

const formatStatus = (status) =>
  status.replaceAll("_", " ");

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Deployments() {
  const navigate = useNavigate();

  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDeployments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDeployments();
      setDeployments(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load deployments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeployments();
  }, []);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Deployments
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage deployment requests and track their progress.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchDeployments}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => navigate("/deployments/new")}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            New Deployment
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-16 text-gray-400">
          Loading deployments...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5">
          <p className="text-red-400">{error}</p>
          <button
            onClick={fetchDeployments}
            className="mt-3 text-sm text-blue-400 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && deployments.length === 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
          <Rocket size={36} className="mx-auto text-gray-500 mb-4" />

          <h2 className="text-lg font-semibold text-white">
            No deployments yet
          </h2>

          <p className="text-sm text-gray-400 mt-2">
            Create your first deployment request to get started.
          </p>

          <button
            onClick={() => navigate("/deployments/new")}
            className="mt-5 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create Deployment
          </button>
        </div>
      )}

      {/* Deployment list */}
      {!loading && !error && deployments.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">

          <div className="px-6 py-4 border-b border-gray-800">
            <h2 className="font-semibold text-white">
              All Deployments
              <span className="ml-2 text-sm text-gray-500">
                ({deployments.length})
              </span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-400 bg-gray-800/50">
                <tr>
                  <th className="px-6 py-4">Deployment</th>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Environment</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created By</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {deployments.map((deployment) => (
                  <tr
                    key={deployment._id}
                    className="hover:bg-gray-800/40"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">
                        v{deployment.version}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {deployment._id.slice(-8)}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-gray-300">
                      {deployment.serviceId?.name || "Unknown"}
                    </td>

                    <td className="px-6 py-4">
                      <span className="capitalize text-gray-300">
                        {deployment.environment}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                          statusStyles[deployment.status] ||
                          "bg-gray-500/10 text-gray-400"
                        }`}
                      >
                        {formatStatus(deployment.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-300">
                      {deployment.createdBy?.name || "Unknown"}
                    </td>

                    <td className="px-6 py-4 text-gray-400">
                      <span className="flex items-center gap-2">
                        <Calendar size={14} />
                        {formatDate(deployment.createdAt)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() =>
                          navigate(`/deployments/${deployment._id}`)
                        }
                        className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
