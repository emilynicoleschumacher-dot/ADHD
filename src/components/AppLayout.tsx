import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

const navItems = [
  { to: "/app/tasks", label: "Task Breakdown", emoji: "🧩" },
  { to: "/app/focus", label: "Focus Timer", emoji: "⏱️" },
  { to: "/app/reset", label: "Reset My Brain", emoji: "🫂" },
  { to: "/app/reminders", label: "Nudges", emoji: "💬" },
  { to: "/app/settings", label: "Settings", emoji: "⚙️" },
] as const;

export default function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/app/tasks") {
      return location.pathname === "/app/tasks" || location.pathname === "/app";
    }
    return location.pathname === path;
  };

  return (
    <div className="flex min-h-dvh"
      style={{
        background: "linear-gradient(135deg, #ffd6e8 0%, #d4e6ff 50%, #ffd6e8 100%)",
      }}
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm sm:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white/95 backdrop-blur-lg border-r-2 border-ff-pink/20
          transform transition-transform duration-200 sm:relative sm:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"}`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b-2 border-ff-pink/20">
          <a href="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <span className="text-2xl">🌊</span>
            <span className="text-lg font-bold gradient-text" style={{ fontFamily: "'Fredoka', sans-serif" }}>
              FocusFlow
            </span>
          </a>
          <button
            className="btn-ghost p-1 sm:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <span className="text-xl">✕</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all duration-200
                    ${
                      isActive(item.to)
                        ? "text-white"
                        : "text-gray-600 hover:bg-white/60 hover:text-gray-800"
                    }`}
                  style={{
                    fontFamily: "'Fredoka', sans-serif",
                    ...(isActive(item.to)
                      ? { background: "linear-gradient(135deg, #ff3cbd, #8b5cf6)", }
                      : {}),
                  }}
                >
                  <span className="text-lg">{item.emoji}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="px-5 py-4 border-t-2 border-ff-pink/20">
          <a
            href="/"
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-ff-pink transition-colors"
            style={{ fontFamily: "'Fredoka', sans-serif" }}
          >
            <span>←</span>
            Back to home
          </a>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-3 px-4 py-3 border-b-2 border-ff-pink/20 bg-white/60 backdrop-blur-sm sm:hidden">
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
          <span className="text-base font-bold gradient-text" style={{ fontFamily: "'Fredoka', sans-serif" }}>FocusFlow</span>
        </header>

        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}