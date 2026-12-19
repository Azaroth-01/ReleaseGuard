
import { useEffect, useState } from "react";
import {
  Rocket,
  CheckCircle2,
  XCircle,
  Clock,
  Server,
  RefreshCw,
} from "lucide-react";

import { getDashboardData } from "../services/dashboardService";

const statCards = [
  {
    key: "totalDeployments",
    label: "Total Deployments",
    icon: Rocket,
    color: "violet",
  },
  {
    key: "successfulDeployments",
    label: "Successful",
    icon: CheckCircle2,
    color: "emerald",
  },
  {
    key: "failedDeployments",
    label: "Failed",
    icon: XCircle,
    color: "red",
  },
  {
    key: "pendingApprovals",
    label: "Pending Approvals",
    icon: Clock,
    color: "amber",
  },
  {
    key: "totalServices",
    label: "Registered Services",
    icon: Server,
    color: "blue",
  },
];

const colorStyles = {
  violet: "bg-violet-500/10 text-violet-400",
  emerald: "bg-emerald-500/10 text-emerald-400",
  red: "bg-red-500/10 text-red-400",
  amber: "bg-amber-500/10 text-amber-400",
  blue: "bg-blue-500/10 text-blue-400",
};

const statusStyles = {
  draft: "text-slate-400 bg-slate-500/10",
  pending_approval: "text-amber-400 bg-amber-500/10",
  approved: "text-blue-400 bg-blue-500/10",
  rejected: "text-red-400 bg-red-500/10",
  in_progress: "text-violet-400 bg-violet-500/10",
  successful: "text-emerald-400 bg-emerald-500/10",
  failed: "text-red-400 bg-red-500/10",
};

const formatStatus = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString()
    : "—";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");
      const data = await getDashboardData();
      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5">
        <p className="text-sm text-red-400">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-3 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
        >
          <RefreshCw className="size-4" />
          Try again
        </button>
      </div>
    );
  }

  const { stats, recentDeployments, recentActivity } = dashboard;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white">
            Dashboard
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Overview of your deployment activity and release health.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#121216] px-3 py-2 text-sm text-slate-300 hover:border-violet-500/40 hover:text-white"
        >
          <RefreshCw className="size-4" />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.key}
              className="rounded-xl border border-slate-800 bg-[#111114] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{card.label}</p>
                <div className={`rounded-lg p-2 ${colorStyles[card.color]}`}>
                  <Icon className="size-4" />
                </div>
              </div>

              <p className="mt-4 text-3xl font-semibold text-white">
                {stats[card.key] ?? 0}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent deployments */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111114]">
        <div className="border-b border-slate-800 px-5 py-4">
          <h3 className="font-semibold text-white">Recent Deployments</h3>
          <p className="mt-1 text-xs text-slate-400">
            Your latest deployment requests
          </p>
        </div>

        {recentDeployments.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No deployments found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#151519] text-xs text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">Version</th>
                  <th className="px-5 py-3 font-medium">Environment</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Created</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/80">
                {recentDeployments.map((deployment) => (
                  <tr key={deployment._id}>
                    <td className="px-5 py-4 font-medium text-slate-200">
                      {deployment.serviceId?.name || "Unknown service"}
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {deployment.version}
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-400">
                      {deployment.environment}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          statusStyles[deployment.status] ||
                          "bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {formatStatus(deployment.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDate(deployment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent activity */}
      <section className="rounded-xl border border-slate-800 bg-[#111114]">
        <div className="border-b border-slate-800 px-5 py-4">
          <h3 className="font-semibold text-white">Recent Activity</h3>
          <p className="mt-1 text-xs text-slate-400">
            Latest recorded actions
          </p>
        </div>

        {recentActivity.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No recent activity.
          </p>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recentActivity.map((activity) => (
              <div
                key={activity._id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    {formatStatus(activity.action)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {activity.userId?.name || "Unknown user"}
                  </p>
                </div>

                <p className="text-xs text-slate-500">
                  {formatDate(activity.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
