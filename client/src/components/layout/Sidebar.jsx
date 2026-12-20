import { NavLink } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  Server,
  Rocket,
  CheckSquare,
  FileText,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";


const navItems = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
    roles: ["admin", "developer"],
  },
  {
    to: "/services",
    label: "Services",
    icon: Server,
    roles: ["admin", "developer"],
  },
  {
    to: "/deployments",
    label: "Deployments",
    icon: Rocket,
    roles: ["admin", "developer"],
  },
  {
    to: "/approvals",
    label: "Approvals",
    icon: CheckSquare,
    roles: ["admin"],
  },
  {
    to: "/audit-logs",
    label: "Audit Logs",
    icon: FileText,
    roles: ["admin"],
  },
];

export default function Sidebar({ isOpen, onClose }) {

    const { user } = useAuth();
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800/80 bg-[#0d0d10] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-violet-600/15 ring-1 ring-violet-500/30">
              <ShieldCheck className="size-4.5 text-violet-400" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-slate-100">
              Release<span className="text-violet-400">Guard</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Navigation links */}
        {/* Navigation links */}
<nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
  {navItems
    .filter((item) => item.roles.includes(user?.role))
    .map((item) => {
      const { to, end, icon: Icon, label } = item;

      return (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onClose}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-violet-500/12 text-violet-300 ring-1 ring-violet-500/25"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={`size-4.5 shrink-0 ${
                  isActive
                    ? "text-violet-400"
                    : "text-slate-500 group-hover:text-slate-300"
                }`}
              />
              <span>{label}</span>
              {isActive && (
                <span className="ml-auto size-1.5 rounded-full bg-violet-400" />
              )}
            </>
          )}
        </NavLink>
      );
    })}
</nav>

        {/* Subtle footer status */}
        <div className="border-t border-slate-800/80 px-4 py-3.5">
          <div className="rounded-xl border border-slate-800/80 bg-[#121216] px-3 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Environment
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-violet-400" />
              <span className="text-xs font-medium text-slate-300">
                Change Management
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}