import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback } from "react";
import AppLayout from "~/components/AppLayout";

export const Route = createFileRoute("/app/focus")({
  component: FocusTimer,
  validateSearch: (search: Record<string, string>) => ({
    task: search.task as string | undefined,
  }),
});

const presets = [
  { label: "Quick focus", duration: 10, emoji: "⚡" },
  { label: "Standard", duration: 25, emoji: "🎯" },
  { label: "Deep work", duration: 45, emoji: "🧠" },
  { label: "Hyperfocus", duration: 60, emoji: "🔥" },
] as const;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function FocusTimer() {
  const { task } = Route.useSearch();
  return (
    <AppLayout>
      <FocusTimerContent task={task} />
    </AppLayout>
  );
}

function FocusTimerContent({ task: taskFromSearch }: { task?: string }) {
  const [duration, setDuration] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showBreakOptions, setShowBreakOptions] = useState(false);
  const [activeTask, setActiveTask] = useState(taskFromSearch || "");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load session count from localStorage
  useEffect(() => {
    try {
      const today = new Date().toDateString();
      const data = JSON.parse(localStorage.getItem("focusflow-sessions") || "{}");
      if (data.date === today) {
        setSessionCount(data.count || 0);
      }
    } catch {
      // ignore
    }
  }, []);

  // Save session count
  const saveSession = useCallback(() => {
    const today = new Date().toDateString();
    const newCount = sessionCount + 1;
    setSessionCount(newCount);
    localStorage.setItem(
      "focusflow-sessions",
      JSON.stringify({ date: today, count: newCount })
    );
  }, [sessionCount]);

  // Timer logic
  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            setIsFinished(true);
            setShowBreakOptions(true);
            saveSession();
            // Try browser notification
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("Focus session complete! 🎉", {
                body: "Great work! Take a moment to breathe.",
              });
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isPaused, saveSession]);

  const startTimer = useCallback(() => {
    if (timeLeft === 0) {
      setTimeLeft(duration * 60);
    }
    setIsRunning(true);
    setIsPaused(false);
    setIsFinished(false);
    setShowBreakOptions(false);
  }, [duration, timeLeft]);

  const pauseTimer = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resumeTimer = useCallback(() => {
    setIsPaused(false);
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(duration * 60);
    setIsFinished(false);
    setShowBreakOptions(false);
  }, [duration]);

  const setPreset = useCallback(
    (mins: number) => {
      setDuration(mins);
      setTimeLeft(mins * 60);
      setIsRunning(false);
      setIsPaused(false);
      setIsFinished(false);
      setShowBreakOptions(false);
    },
    []
  );

  const handleDurationChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const mins = parseInt(e.target.value, 10);
      setDuration(mins);
      if (!isRunning) {
        setTimeLeft(mins * 60);
      }
    },
    [isRunning]
  );

  const takeBreak = useCallback(() => {
    setPreset(5);
    startTimer();
  }, [setPreset, startTimer]);

  const keepGoing = useCallback(() => {
    setShowBreakOptions(false);
    setIsFinished(false);
    setTimeLeft(duration * 60);
    startTimer();
  }, [duration, startTimer]);

  // Request notification permission
  const requestNotification = useCallback(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const progress = 1 - timeLeft / (duration * 60);

  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">⏱️ Focus Timer</h1>
        <p className="mt-1 text-sm text-gray-500">
          No rigid rules. Focus for as long as works for you.
        </p>
      </div>

      {/* Task name (optional) */}
      <div className="card mb-4">
        <label
          htmlFor="focus-task"
          className="block text-sm font-medium text-gray-600 mb-1"
        >
          What are you focusing on? (optional)
        </label>
        <input
          id="focus-task"
          type="text"
          value={activeTask}
          onChange={(e) => setActiveTask(e.target.value)}
          placeholder="e.g. Write the intro paragraph"
          className="input-field text-sm"
          disabled={isRunning}
        />
      </div>

      {/* Timer display */}
      <div className="card text-center mb-4">
        <div className="py-6">
          {activeTask && (
            <p className="text-sm text-gray-500 mb-4 truncate max-w-full px-4">
              {activeTask}
            </p>
          )}
          <div className="timer-display">
            {formatTime(timeLeft)}
          </div>
          {isRunning && (
            <p className="mt-2 text-sm text-gray-400">
              {isPaused ? "Paused" : "Focusing..."}
            </p>
          )}
        </div>

        {/* Progress bar */}
        <div className="h-2 w-full rounded-full bg-warm-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-focusflow-500 transition-all duration-1000"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="card mb-4">
        <div className="flex justify-center gap-4">
          {!isRunning ? (
            <button
              onClick={startTimer}
              className="btn-primary text-lg px-8 py-3"
            >
              {timeLeft === 0 ? "Restart" : "Start"}
            </button>
          ) : (
            <>
              <button
                onClick={resetTimer}
                className="btn-ghost"
              >
                ↺ Reset
              </button>
              {isPaused ? (
                <button
                  onClick={resumeTimer}
                  className="btn-primary text-lg px-8 py-3"
                >
                  ▶ Resume
                </button>
              ) : (
                <button
                  onClick={pauseTimer}
                  className="btn-secondary text-lg px-8 py-3"
                >
                  ⏸ Pause
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Duration presets */}
      <div className="card mb-4">
        <p className="text-sm font-medium text-gray-600 mb-3">Duration</p>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.duration}
              onClick={() => setPreset(preset.duration)}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                duration === preset.duration && !isRunning
                  ? "bg-focusflow-100 text-focusflow-700 border-2 border-focusflow-300"
                  : "bg-warm-50 text-gray-600 border-2 border-transparent hover:bg-warm-100"
              }`}
              disabled={isRunning}
            >
              <span className="mr-1">{preset.emoji}</span>
              {preset.label} ({preset.duration}m)
            </button>
          ))}
        </div>

        {/* Custom slider */}
        <div className="mt-4">
          <label className="flex items-center justify-between text-sm text-gray-500">
            <span>Custom: {duration} min</span>
          </label>
          <input
            type="range"
            min={5}
            max={90}
            step={5}
            value={duration}
            onChange={handleDurationChange}
            disabled={isRunning}
            className="mt-2 w-full accent-focusflow-500"
          />
          <div className="flex justify-between text-xs text-gray-300 mt-1">
            <span>5m</span>
            <span>90m</span>
          </div>
        </div>
      </div>

      {/* Session count */}
      <div className="mb-4 text-center">
        <p className="text-sm text-gray-400">
          🎯 {sessionCount} focus session{sessionCount !== 1 ? "s" : ""} today
        </p>
      </div>

      {/* Break options */}
      {showBreakOptions && (
        <div className="card border-2 border-green-200 bg-green-50 animate-fade-in text-center">
          <span className="text-3xl">🎉</span>
          <h3 className="mt-2 text-lg font-semibold text-green-800">
            Session complete!
          </h3>
          <p className="mt-1 text-sm text-green-600">
            Nice work. What would you like to do?
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <button
              onClick={takeBreak}
              className="btn-secondary"
            >
              Take a break (5 min)
            </button>
            <button
              onClick={keepGoing}
              className="btn-primary"
            >
              Keep going
            </button>
          </div>
        </div>
      )}

      {/* Notification permission prompt */}
      {typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "default" && (
          <div className="mt-4 text-center">
            <button
              onClick={requestNotification}
              className="btn-ghost text-xs text-gray-400"
            >
              🔔 Enable notifications when timer ends
            </button>
          </div>
        )}
    </div>
  );
}