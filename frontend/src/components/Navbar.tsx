import { ArrowRight, CalendarDays, LogOut, ShieldCheck, Ticket } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? "bg-orange-500 text-white shadow-xs"
        : "text-black/75 hover:bg-orange-100/70 hover:text-orange-600"
    }`;

  const initial = user?.name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 border-b border-orange-100/90 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link to="/" className="group flex items-center gap-2 text-black">
          <span className="text-lg font-bold text-orange-400 transition-transform duration-200 group-hover:-translate-x-0.5">
            &lt;
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-orange-600 transition-transform duration-200 group-hover:scale-105">
            <Ticket className="h-4.5 w-4.5" />
          </span>
          <span className="text-lg font-bold text-orange-400 transition-transform duration-200 group-hover:translate-x-0.5">
            &gt;
          </span>
          <span className="ml-1 text-base font-extrabold tracking-tight text-black">
            Ticket<span className="text-orange-500">Desk</span>
          </span>
        </Link>

        {user ? (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <nav className="flex items-center gap-1">
              <NavLink to="/" end className={linkClass}>
                <CalendarDays className="h-4 w-4" />
                Events
              </NavLink>
              <NavLink to="/bookings" className={linkClass}>
                <Ticket className="h-4 w-4" />
                My Bookings
              </NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin" className={linkClass}>
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </NavLink>
              )}
            </nav>

            <div className="hidden items-center gap-2.5 border-l border-orange-200/80 pl-3 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">
                {initial}
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold text-black">{user.name}</p>
                <p
                  className={`text-[10px] font-semibold uppercase tracking-wider ${
                    user.role === "admin" ? "text-orange-500" : "text-black/50"
                  }`}
                >
                  {user.role}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold text-black/80 transition hover:border-orange-400 hover:text-orange-600 active:scale-[0.98]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex items-center rounded-md border border-black/15 bg-white p-2 text-black/80 transition hover:border-orange-400 hover:text-orange-600 sm:hidden"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-md px-3.5 py-2 text-sm font-semibold text-black/75 transition hover:bg-orange-50 hover:text-orange-600"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-md bg-orange-400 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-500 active:scale-[0.98]"
            >
              Create account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
