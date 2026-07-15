import { Link, Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/app/__root")({
  component: AppLayout,
});

const navItems = [
  { to: "/app/tasks", label: "Task Breakdown", emoji: "🧩" },
  { to: "/app/focus", label: "Focus Timer", emoji: "⏱️" },
  { to: "/app/reset", label: "Reset My Brain", emoji: "🫂" },
  { to: "/app/reminders", label: "Nudges", emoji: "💬" },
  { to: "/app/settings", label: "Settings", emoji: "⚙️" },
] as const;

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/app/tasks") {
      return location.pathname === "/app/tasks" || location.pathname === "/app";
    }
    return location.pathname === path;
  };

  return (
    <div className="flex min-h-dvh">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 sm:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white border-r border-warm-100 
          transform transition-transform duration-200 sm:relative sm:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"}`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-warm-100">
          <Link to="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <span className="text-xl">🌊</span>
            <span className="text-base font-bold text-focusflow-700">
              FocusFlow
            </span>
          </Link>
          <button
            className="btn-ghost p-1 sm:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <span className="text-xl">✕</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-150
                    ${
                      isActive(item.to)
                        ? "bg-focusflow-50 text-focusflow-700 border border-focusflow-200"
                        : "text-gray-600 hover:bg-warm-50 hover:text-gray-800 border border-transparent"
                    }`}
                >
                  <span className="text-lg">{item.emoji}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar footer */}
        <div className="px-5 py-4 border-t border-warm-100">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span>←</span>
            Back to home
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-warm-100 bg-white sm:hidden">
          <button
            className="btn-ghost p-1"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <svg
              className="h-6 w-6 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <span className="text-base font-bold text-focusflow-700">FocusFlow</span>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}