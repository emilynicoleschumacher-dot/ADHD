import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import AppLayout from "~/components/AppLayout";

export const Route = createFileRoute("/app/reminders")({
  component: NudgesPage,
});

interface Nudge {
  id: string;
  text: string;
  createdAt: number;
  dueAt: number | null; // null = "sometime today"
  snoozeCount: number;
  done: boolean;
  snoozedUntil: number | null;
}

const quickTimes = [
  { label: "15 min", value: 15 * 60 * 1000 },
  { label: "30 min", value: 30 * 60 * 1000 },
  { label: "1 hour", value: 60 * 60 * 1000 },
  { label: "2 hours", value: 2 * 60 * 60 * 1000 },
  { label: "Today", value: null }, // no specific time
] as const;

const snoozeOptions = [
  { label: "5 min", value: 5 * 60 * 1000 },
  { label: "15 min", value: 15 * 60 * 1000 },
  { label: "30 min", value: 30 * 60 * 1000 },
] as const;

function uid(): string {
  return Math.random().toString(36).substring(2, 10);
}

function loadNudges(): Nudge[] {
  try {
    const data = localStorage.getItem("focusflow-nudges");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveNudges(nudges: Nudge[]) {
  localStorage.setItem("focusflow-nudges", JSON.stringify(nudges));
}

function NudgesPage() {
  return (
    <AppLayout>
      <NudgesPageContent />
    </AppLayout>
  );
}

function NudgesPageContent() {
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [text, setText] = useState("");
  const [selectedTime, setSelectedTime] = useState<number | null>(30 * 60 * 1000);
  const [showForm, setShowForm] = useState(false);
  const [toasts, setToasts] = useState<Nudge[]>([]);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | null>(null);

  // Load on mount
  useEffect(() => {
    setNudges(loadNudges());
    if ("Notification" in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  // Save on change
  useEffect(() => {
    saveNudges(nudges);
  }, [nudges]);

  // Check for due nudges every 10 seconds
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const due = nudges.filter(
        (n) =>
          !n.done &&
          !n.snoozedUntil &&
          n.dueAt &&
          n.dueAt <= now &&
          !toasts.find((t) => t.id === n.id)
      );
      if (due.length > 0) {
        setToasts((prev) => [...prev, ...due]);
      }

      // Check snoozed nudges
      const unsnooze = nudges.filter(
        (n) => n.snoozedUntil && n.snoozedUntil <= now && !n.done
      );
      if (unsnooze.length > 0) {
        setNudges((prev) =>
          prev.map((n) =>
            n.snoozedUntil && n.snoozedUntil <= now
              ? { ...n, snoozedUntil: null }
              : n
          )
        );
      }
    };

    check();
    const interval = setInterval(check, 10000);
    return () => clearInterval(interval);
  }, [nudges, toasts]);

  const addNudge = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = text.trim();
      if (!trimmed) return;

      const nudge: Nudge = {
        id: uid(),
        text: trimmed,
        createdAt: Date.now(),
        dueAt: selectedTime ? Date.now() + selectedTime : null,
        snoozeCount: 0,
        done: false,
        snoozedUntil: null,
      };

      setNudges((prev) => [nudge, ...prev]);
      setText("");
      setShowForm(false);

      // Request notification permission
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission().then((p) => setNotifPermission(p));
      }
    },
    [text, selectedTime]
  );

  const dismissNudge = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const snoozeNudge = useCallback(
    (id: string, ms: number) => {
      setNudges((prev) =>
        prev.map((n) =>
          n.id === id
            ? {
                ...n,
                snoozedUntil: Date.now() + ms,
                snoozeCount: n.snoozeCount + 1,
              }
            : n
        )
      );
      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    []
  );

  const markDone = useCallback((id: string) => {
    setNudges((prev) =>
      prev.map((n) => (n.id === id ? { ...n, done: true } : n))
    );
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const deleteNudge = useCallback((id: string) => {
    setNudges((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const requestPermission = useCallback(() => {
    if ("Notification" in window) {
      Notification.requestPermission().then((p) => setNotifPermission(p));
    }
  }, []);

  // Show browser notification when a toast appears
  useEffect(() => {
    toasts.forEach((t) => {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("🌊 FocusFlow nudge", {
          body: `Hey! You wanted to "${t.text}". Want to start now?`,
        });
      }
    });
  }, [toasts.length]);

  const activeNudges = nudges.filter((n) => !n.done);
  const doneNudges = nudges.filter((n) => n.done);

  const snoozeTooMany = (nudge: Nudge) =>
    nudge.snoozeCount >= 3;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">💬 Smart Nudges</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gentle reminders that don't scold you. Snooze as many times as you need.
        </p>
      </div>

      {/* Notification permission */}
      {notifPermission === "default" && (
        <div className="card mb-4 bg-focusflow-50 border-focusflow-200 text-sm">
          <p className="text-focusflow-700">
            🔔 Want nudges to appear even when you're not on this page?
          </p>
          <button
            onClick={requestPermission}
            className="btn-secondary text-sm mt-2"
          >
            Enable notifications
          </button>
        </div>
      )}

      {/* Add nudge form */}
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary w-full mb-4"
        >
          + Add a nudge
        </button>
      ) : (
        <form onSubmit={addNudge} className="card mb-4 space-y-4 animate-fade-in">
          <div>
            <label
              htmlFor="nudge-text"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              What do you want to remember?
            </label>
            <input
              id="nudge-text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. Drink water, take a walk, reply to Sarah"
              className="input-field"
              autoFocus
            />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">When?</p>
            <div className="flex flex-wrap gap-2">
              {quickTimes.map((qt) => (
                <button
                  key={qt.label}
                  type="button"
                  onClick={() => setSelectedTime(qt.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                    selectedTime === qt.value
                      ? "bg-focusflow-100 text-focusflow-700 border border-focusflow-300"
                      : "bg-warm-50 text-gray-600 border border-transparent hover:bg-warm-100"
                  }`}
                >
                  {qt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!text.trim()}
              className="btn-primary flex-1 disabled:opacity-40"
            >
              Set nudge
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-ghost"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Active nudges */}
      {activeNudges.length > 0 && (
        <div className="space-y-2">
          <h2 className="section-heading">
            Upcoming ({activeNudges.length})
          </h2>
          {activeNudges.map((nudge) => {
            const isSnoozed = nudge.snoozedUntil !== null;
            const snoozedTooMuch = snoozeTooMany(nudge);

            return (
              <div
                key={nudge.id}
                className={`card flex items-start gap-3 ${
                  isSnoozed ? "opacity-50" : ""
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm ${
                      isSnoozed ? "text-gray-400" : "text-gray-700"
                    }`}
                  >
                    {nudge.text}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {nudge.dueAt
                      ? `Due ${new Date(nudge.dueAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`
                      : "Today"}
                    {isSnoozed && " · Snoozed"}
                    {nudge.snoozeCount > 0 && ` · Snoozed ${nudge.snoozeCount}x`}
                  </p>

                  {/* Snooze too many times - offer task breakdown */}
                  {snoozedTooMuch && !isSnoozed && (
                    <div className="mt-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs">
                      <p className="text-amber-800">
                        This seems hard. Want to try a different approach?
                      </p>
                      <Link
                        to="/app/tasks"
                        className="text-amber-700 font-medium underline mt-1 inline-block"
                      >
                        Break it down into tiny steps →
                      </Link>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 gap-1">
                  {!isSnoozed && (
                    <>
                      <div className="relative group">
                        <button
                          onClick={() => snoozeNudge(nudge.id, 5 * 60 * 1000)}
                          className="btn-ghost text-xs p-1.5"
                          title="Snooze 5 min"
                        >
                          ⏸
                        </button>
                        <div className="absolute right-0 top-full mt-1 hidden group-hover:flex flex-col bg-white shadow-lg rounded-xl border border-warm-100 p-1 z-10">
                          {snoozeOptions.map((opt) => (
                            <button
                              key={opt.label}
                              onClick={() => snoozeNudge(nudge.id, opt.value)}
                              className="text-left px-3 py-1.5 text-xs text-gray-600 hover:bg-warm-50 rounded-lg whitespace-nowrap"
                            >
                              Snooze {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={() => markDone(nudge.id)}
                        className="btn-ghost text-xs p-1.5 text-green-600"
                        title="Done!"
                      >
                        ✓
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteNudge(nudge.id)}
                    className="btn-ghost text-xs p-1.5 text-gray-300 hover:text-gray-500"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* No active nudges */}
      {activeNudges.length === 0 && !showForm && (
        <div className="card text-center py-8">
          <span className="text-3xl">💬</span>
          <p className="mt-3 text-gray-500 text-sm">
            No nudges yet. Add one to get a gentle reminder when you need it.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary mt-4"
          >
            Add your first nudge
          </button>
        </div>
      )}

      {/* Done nudges */}
      {doneNudges.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => {
              setNudges((prev) => prev.filter((n) => !n.done));
            }}
            className="btn-ghost text-xs text-gray-400"
          >
            Clear completed ({doneNudges.length})
          </button>
        </div>
      )}

      {/* Toast notifications (slide-in) */}
      {toasts.map((toast) => (
        <div key={toast.id} className="nudge-toast">
          <p className="text-sm font-medium text-gray-700">
            Hey! You wanted to:
          </p>
          <p className="mt-1 text-sm text-gray-500">"{toast.text}"</p>
          <p className="mt-1 text-xs text-gray-400">Want to start now?</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                markDone(toast.id);
                // Navigate to tasks with this nudge text
                window.location.href = `/app/tasks?nudge=${encodeURIComponent(toast.text)}`;
              }}
              className="btn-primary text-xs flex-1"
            >
              Yes, let's go
            </button>
            <button
              onClick={() => snoozeNudge(toast.id, 5 * 60 * 1000)}
              className="btn-secondary text-xs"
            >
              Snooze 5 min
            </button>
            <button
              onClick={() => dismissNudge(toast.id)}
              className="btn-ghost text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}