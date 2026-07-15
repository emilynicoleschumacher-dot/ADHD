import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import AppLayout from "~/components/AppLayout";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <AppLayout>
      <SettingsPageContent />
    </AppLayout>
  );
}

function SettingsPageContent() {
  const [cleared, setCleared] = useState(false);

  const handleClearAll = () => {
    if (window.confirm("This will delete all your tasks, nudges, and session data. Are you sure?")) {
      localStorage.removeItem("focusflow-tasks");
      localStorage.removeItem("focusflow-nudges");
      localStorage.removeItem("focusflow-sessions");
      setCleared(true);
      setTimeout(() => setCleared(false), 3000);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">⚙️ Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your FocusFlow preferences and data.
        </p>
      </div>

      {/* About */}
      <div className="card mb-4">
        <h2 className="text-base font-semibold text-gray-700 mb-2">About FocusFlow</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          FocusFlow is an AI-powered assistant built for ADHD brains. It helps
          you start tasks you're stuck on, remember what you'd forget, and stay
          in flow without shame or friction.
        </p>
        <p className="mt-2 text-sm text-gray-400">
          Version 0.1.0 · MVP Preview
        </p>
      </div>

      {/* Data management */}
      <div className="card mb-4">
        <h2 className="text-base font-semibold text-gray-700 mb-2">Data</h2>
        <p className="text-sm text-gray-500 mb-3">
          All your data is stored locally in your browser. Nothing is sent to
          a server (yet).
        </p>
        <button
          onClick={handleClearAll}
          className="btn-secondary text-sm border-red-200 text-red-600 hover:bg-red-50"
        >
          Clear all local data
        </button>
        {cleared && (
          <p className="mt-2 text-sm text-green-600 animate-fade-in">
            ✓ All data cleared.
          </p>
        )}
      </div>

      {/* Feature info */}
      <div className="card mb-4">
        <h2 className="text-base font-semibold text-gray-700 mb-2">What's coming</h2>
        <ul className="space-y-2 text-sm text-gray-500">
          <li className="flex items-center gap-2">
            <span className="text-focusflow-500">🧠</span>
            AI-powered task breakdown (real LLM integration)
          </li>
          <li className="flex items-center gap-2">
            <span className="text-focusflow-500">🔐</span>
            Accounts & cloud sync
          </li>
          <li className="flex items-center gap-2">
            <span className="text-focusflow-500">👥</span>
            Body-doubling sessions
          </li>
          <li className="flex items-center gap-2">
            <span className="text-focusflow-500">📊</span>
            Weekly ADHD coaching summaries
          </li>
        </ul>
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap gap-3">
        <Link to="/app/tasks" className="btn-primary text-sm">
          ← Back to tasks
        </Link>
        <Link to="/" className="btn-ghost text-sm">
          Home
        </Link>
      </div>
    </div>
  );
}