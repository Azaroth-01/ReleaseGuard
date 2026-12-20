
import { useEffect, useState } from "react";
import { RefreshCw, Activity } from "lucide-react";
import { getAllAuditLogs } from "../services/deploymentService";
import { Link } from "react-router";

function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllAuditLogs();
      setLogs(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch audit logs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const formatAction = (action) =>
    action.replaceAll("_", " ");

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const filteredLogs = logs.filter((log) => {
  const matchesAction =
    actionFilter === "all" || log.action === actionFilter;

  const query = searchQuery.toLowerCase().trim();

  const matchesSearch =
    !query ||
    log.userId?.name?.toLowerCase().includes(query) ||
    log.userId?.email?.toLowerCase().includes(query) ||
    log.entityId?.toLowerCase().includes(query);

  return matchesAction && matchesSearch;
});


const getLogDetails = (log) => {
  const details = log.details || {};

  switch (log.action) {
    case "DEPLOYMENT_CREATED":
      return `Version ${details.version || "N/A"} • ${details.environment || "N/A"}`;

    case "CHECKLIST_UPDATED":
      return `${details.itemTitle || "Checklist item"} • ${
        details.completed ? "Completed" : "Marked incomplete"
      }`;

    case "DEPLOYMENT_SUBMITTED":
      return `Submitted for approval • Cycle ${details.approvalCycle || "N/A"}`;

    case "DEPLOYMENT_APPROVED":
    case "DEPLOYMENT_REJECTED":
      return details.comment
        ? `Comment: ${details.comment}`
        : `Decision: ${details.decision || "N/A"}`;

    case "DEPLOYMENT_STARTED":
      return "Deployment execution started";

    case "DEPLOYMENT_SUCCEEDED":
    case "DEPLOYMENT_FAILED":
      return details.notes || `Outcome: ${details.outcome || "N/A"}`;

    default:
      return "No additional details";
  }
};


  
return (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
        <p className="text-gray-400 mt-1">
          Track all deployment-related activities across ReleaseGuard.
        </p>
      </div>

      <button
        onClick={fetchLogs}
        disabled={loading}
        className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white disabled:opacity-50"
      >
        <RefreshCw size={16} />
        Refresh
      </button>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <p className="text-sm text-gray-400">Total Activities</p>
        <p className="text-3xl font-bold text-white mt-2">
          {logs.length}
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <p className="text-sm text-gray-400">Latest Activity</p>
        <p className="text-sm font-semibold text-white mt-3">
          {logs.length > 0
            ? formatDate(logs[0].createdAt)
            : "No activity yet"}
        </p>
      </div>
    </div>

    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div className="p-5 border-b border-gray-800">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-blue-400" />
            <h2 className="font-semibold text-white">
              Activity History
            </h2>
          </div>


          <input
  type="text"
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
  placeholder="Search user, email or deployment ID..."
  className="w-full sm:w-80 bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
/>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Activities</option>
            <option value="DEPLOYMENT_CREATED">Created</option>
            <option value="CHECKLIST_UPDATED">Checklist Updated</option>
            <option value="DEPLOYMENT_SUBMITTED">Submitted</option>
            <option value="DEPLOYMENT_APPROVED">Approved</option>
            <option value="DEPLOYMENT_REJECTED">Rejected</option>
            <option value="DEPLOYMENT_STARTED">Started</option>
            <option value="DEPLOYMENT_SUCCEEDED">Successful</option>
            <option value="DEPLOYMENT_FAILED">Failed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center text-gray-400">
          Loading audit logs...
        </div>
      ) : error ? (
        <div className="p-10 text-center text-red-400">
          {error}
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="p-10 text-center text-gray-400">
          No activities found for this filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          
<table className="w-full text-sm text-left">
  <thead className="bg-gray-800/60 text-gray-400">
    <tr>
      <th className="px-5 py-4">Action</th>
      <th className="px-5 py-4">User</th>
      <th className="px-5 py-4">Role</th>
      <th className="px-5 py-4">Details</th>
      <th className="px-5 py-4">Deployment ID</th>
      <th className="px-5 py-4">Timestamp</th>
    </tr>
  </thead>

  
<tbody className="divide-y divide-gray-800">
  {filteredLogs.map((log) => (
    <tr key={log._id} className="hover:bg-gray-800/40">
      <td className="px-5 py-4 text-white font-medium">
        {formatAction(log.action)}
      </td>

      <td className="px-5 py-4 text-gray-300">
        {log.userId?.name || "Unknown user"}
      </td>

      <td className="px-5 py-4">
        <span className="capitalize text-gray-300">
          {log.userId?.role || "Unknown"}
        </span>
      </td>

      <td className="px-5 py-4 text-gray-400 min-w-52">
        {getLogDetails(log)}
      </td>

      <td className="px-5 py-4 font-mono text-xs">
        <Link
          to={`/deployments/${log.entityId}`}
          className="text-blue-400 hover:text-blue-300 hover:underline"
        >
          {log.entityId}
        </Link>
      </td>

      <td className="px-5 py-4 text-gray-400 whitespace-nowrap">
        {formatDate(log.createdAt)}
      </td>
    </tr>
  ))}
</tbody>

</table>

        </div>
      )}
    </div>
  </div>
);

}

export default AuditLogs;
