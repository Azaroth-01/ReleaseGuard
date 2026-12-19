import { Menu, LogOut, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";


export default function Topbar({ title = "Dashboard", onMenuClick }) {
  const { user, logout } = useAuth();
const navigate = useNavigate();

const handleLogout = () => {
  logout();
  navigate("/login", { replace: true });
};
  
  
    return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 bg-[#0d0d10]/90 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile toggle + current page title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg border border-slate-800 bg-[#121216] p-2 text-slate-300 hover:border-slate-700 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
        </button>

        <h1 className="text-lg font-medium tracking-tight text-slate-100">
          {title}
        </h1>
      </div>

      {/* Right: User profile pill + Logout placeholder */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 rounded-full border border-slate-800/90 bg-[#121216] py-1.5 pl-1.5 pr-3.5">
          <div className="flex size-7 items-center justify-center rounded-full bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30">
            <User className="size-3.5" />
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-medium text-slate-100">
  {user?.name || "User"}
</p>
<p className="text-[11px] text-slate-400">
  {user?.role === "admin" ? "Administrator" : "Developer"}
</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-full border border-slate-800/90 bg-[#121216] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-200"
          title="Log out"
        >
          <LogOut className="size-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}