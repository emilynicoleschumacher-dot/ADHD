import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import AppLayout from "~/components/AppLayout";

export const Route = createFileRoute("/app/tasks")({
  component: TaskBreakdown,
});

interface Task {
  id: string;
  title: string;
  steps: Step[];
  createdAt: string;
}

interface Step {
  id: string;
  text: string;
  done: boolean;
}

// Rule-based breakdown logic (MVP — no AI yet)
function breakDownTask(title: string): string[] {
  const t = title.toLowerCase().trim();

  // Common patterns for task types
  if (t.startsWith("write") || t.startsWith("draft") || t.startsWith("create")) {
    return [
      "Open a blank document or file",
      "Write down everything you already know about this",
      "Write a rough first draft — don't edit yet",
      "Take a short break",
      "Read through what you wrote and make edits",
      "Ask someone to review it",
      "Make final changes and submit",
    ];
  }

  if (t.startsWith("clean") || t.startsWith("organize") || t.startsWith("tidy") || t.startsWith("declutter")) {
    return [
      "Pick one small area to start with",
      "Set a timer for 10 minutes",
      "Sort things into three piles: keep, toss, maybe",
      "Take out the trash/donations",
      "Put the 'keep' items where they belong",
      "Take a break and look at what you did",
      "If you have energy, do another small area",
    ];
  }

  if (t.startsWith("study") || t.startsWith("learn") || t.startsWith("read") || t.startsWith("research")) {
    return [
      "Gather your materials (book, notes, laptop)",
      "Set a focus timer for 25 minutes",
      "Read or study until the timer ends",
      "Write down 3 things you learned",
      "Take a 5-minute break",
      "Review what you just studied",
      "Plan what to study next time",
    ];
  }

  if (t.startsWith("email") || t.startsWith("reply") || t.startsWith("inbox")) {
    return [
      "Open your email inbox",
      "Quickly scan and flag the important ones",
      "Reply to the quickest one (under 2 min)",
      "Take a breath",
      "Reply to one more email",
      "Archive or delete what you're done with",
      "Close your inbox and do something else",
    ];
  }

  if (t.startsWith("call") || t.startsWith("phone") || t.startsWith("make") && t.includes("call")) {
    return [
      "Find the phone number or contact",
      "Write down what you need to say",
      "Take a deep breath",
      "Make the call",
      "Write down what was decided",
      "Do one small follow-up task",
      "Celebrate — calls are hard!",
    ];
  }

  if (t.startsWith("start") || t.startsWith("begin") || t.includes("project")) {
    return [
      "Define what 'done' looks like — one sentence",
      "List the first 3 things you need to do",
      "Pick the smallest one",
      "Set a timer for just 5 minutes",
      "Work on it until the timer goes off",
      "Stop and decide: keep going or take a break",
      "Write down what you'll do next",
    ];
  }

  // Generic breakdown
  return [
    "Get your tools ready (whatever you need)",
    "Set a timer for just 5 minutes",
    `Start with the very first small step of "${title}"`,
    "When the timer ends, check in with yourself",
    "Keep going if you want to, or take a break",
    "Do one more small step",
    "Write down what you accomplished",
  ];
}

// Generate a unique ID
function uid(): string {
  return Math.random().toString(36).substring(2, 10);
}

// Load tasks from localStorage
function loadTasks(): Task[] {
  try {
    const data = localStorage.getItem("focusflow-tasks");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

// Save tasks to localStorage
function saveTasks(tasks: Task[]) {
  localStorage.setItem("focusflow-tasks", JSON.stringify(tasks));
}

function TaskBreakdown() {
  return (
    <AppLayout>
      <TaskBreakdownContent />
    </AppLayout>
  );
}

function TaskBreakdownContent() {
  const [input, setInput] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showCelebration, setShowCelebration] = useState<string | null>(null);
  const [showSimplify, setShowSimplify] = useState(false);

  // Load tasks on mount
  useEffect(() => {
    setTasks(loadTasks());
  }, []);

  // Save tasks when they change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const handleBreakDown = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const steps = breakDownTask(trimmed).map((text) => ({
      id: uid(),
      text,
      done: false,
    }));

    const newTask: Task = {
      id: uid(),
      title: trimmed,
      steps,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setActiveTask(newTask);
    setInput("");
    setShowSimplify(false);
  }, [input]);

  const toggleStep = useCallback(
    (taskId: string, stepId: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          const newSteps = t.steps.map((s) =>
            s.id === stepId ? { ...s, done: !s.done } : s
          );
          return { ...t, steps: newSteps };
        })
      );
      // Update active task too
      setActiveTask((prev) => {
        if (!prev || prev.id !== taskId) return prev;
        return {
          ...prev,
          steps: prev.steps.map((s) =>
            s.id === stepId ? { ...s, done: !s.done } : s
          ),
        };
      });
    },
    []
  );

  const handleCelebrate = useCallback((taskId: string) => {
    setShowCelebration(taskId);
    setTimeout(() => setShowCelebration(null), 2000);
  }, []);

  const handleSimplify = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          // Keep only first 3 undone steps
          const undoneSteps = t.steps.filter((s) => !s.done);
          const doneSteps = t.steps.filter((s) => s.done);
          const simplified = undoneSteps.slice(0, 3).map((s, i) => ({
            ...s,
            text:
              i === 2
                ? "... and then just do the next thing"
                : s.text,
          }));
          return { ...t, steps: [...doneSteps, ...simplified] };
        })
      );
      setShowSimplify(true);
      setTimeout(() => setShowSimplify(false), 3000);
    },
    []
  );

  const addStep = useCallback((taskId: string) => {
    const text = prompt("What's the next step?");
    if (!text?.trim()) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          steps: [
            ...t.steps,
            { id: uid(), text: text.trim(), done: false },
          ],
        };
      })
    );
  }, []);

  const startNewTask = useCallback(() => {
    setActiveTask(null);
    setInput("");
  }, []);

  const allDone = activeTask?.steps.every((s) => s.done);

  const focusTimerLink = activeTask
    ? `/app/focus?task=${encodeURIComponent(activeTask.steps.find((s) => !s.done)?.text || activeTask.title)}`
    : "/app/focus";

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">🧩 Task Breakdown</h1>
        <p className="mt-1 text-sm text-gray-500">
          Big tasks are just tiny steps stacked together. Let's find yours.
        </p>
      </div>

      {/* Input area (shown when no active task or when starting fresh) */}
      {!activeTask && (
        <div className="card mb-6">
          <label
            htmlFor="task-input"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            What do you need to do?
          </label>
          <textarea
            id="task-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleBreakDown();
              }
            }}
            placeholder="e.g. Write a blog post about ADHD tools"
            className="input-field min-h-[100px] resize-y"
            autoFocus
          />
          <p className="mt-2 text-xs text-gray-400">
            Be as vague or specific as you want. We'll figure it out.
          </p>
          <button
            onClick={handleBreakDown}
            disabled={!input.trim()}
            className="btn-primary mt-4 w-full disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Break it down for me
          </button>
        </div>
      )}

      {/* Active task breakdown */}
      {activeTask && (
        <div className="space-y-4 animate-fade-in">
          {/* Task header */}
          <div className="card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  {activeTask.title}
                </h2>
                <p className="text-sm text-gray-400 mt-0.5">
                  {activeTask.steps.filter((s) => s.done).length} of{" "}
                  {activeTask.steps.length} steps done
                </p>
              </div>
              <button
                onClick={startNewTask}
                className="btn-ghost text-sm shrink-0"
              >
                ✕ New task
              </button>
            </div>

            {/* Progress bar */}
            <div className="mt-4 h-2 w-full rounded-full bg-warm-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-focusflow-500 transition-all duration-500"
                style={{
                  width: `${(activeTask.steps.filter((s) => s.done).length / activeTask.steps.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Steps */}
          <div className="card space-y-2">
            {activeTask.steps.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-start gap-3 rounded-xl p-3 transition-all duration-200 ${
                  step.done
                    ? "bg-green-50 opacity-70"
                    : "hover:bg-warm-50"
                }`}
              >
                <button
                  onClick={() => {
                    toggleStep(activeTask.id, step.id);
                    if (!step.done) {
                      // Check if all steps would be done
                      const wouldAllBeDone = activeTask.steps.every(
                        (s) => s.id === step.id || s.done
                      );
                      if (wouldAllBeDone) {
                        handleCelebrate(activeTask.id);
                      }
                    }
                  }}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-150 ${
                    step.done
                      ? "border-green-400 bg-green-400 text-white"
                      : "border-gray-300 hover:border-focusflow-400"
                  }`}
                  aria-label={step.done ? "Mark as undone" : "Mark as done"}
                >
                  {step.done && (
                    <svg
                      className="h-3 w-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm leading-relaxed ${
                      step.done
                        ? "text-gray-400 line-through"
                        : "text-gray-700"
                    }`}
                  >
                    <span className="mr-2 text-xs text-gray-300 font-mono">
                      {index + 1}.
                    </span>
                    {step.text}
                  </p>
                </div>
                {/* Focus on this step */}
                {!step.done && (
                  <Link
                    to={focusTimerLink}
                    className="btn-ghost text-xs shrink-0 p-1.5 text-focusflow-600"
                    title="Focus on this step"
                  >
                    ⏱️
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => addStep(activeTask.id)}
              className="btn-secondary text-sm"
            >
              + Add another step
            </button>
            <button
              onClick={() => handleSimplify(activeTask.id)}
              className="btn-ghost text-sm"
            >
              Too many steps? Simplify
            </button>
            <Link
              to={focusTimerLink}
              className="btn-primary text-sm"
            >
              Start with step 1 →
            </Link>
          </div>

          {/* Simplify feedback */}
          {showSimplify && (
            <div className="rounded-xl bg-focusflow-50 border border-focusflow-200 p-4 text-sm text-focusflow-700 animate-fade-in">
              ✨ Simplified! Only 3 steps left. One at a time.
            </div>
          )}

          {/* All done celebration */}
          {allDone && (
            <div className="card border-2 border-green-200 bg-green-50 text-center relative overflow-hidden">
              {showCelebration === activeTask.id && (
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="confetti-piece"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        background: [
                          "#86efac",
                          "#93c5fd",
                          "#fcd34d",
                          "#fca5a5",
                          "#c4b5fd",
                        ][i % 5],
                        animationDelay: `${i * 0.1}s`,
                      }}
                    />
                  ))}
                </div>
              )}
              <span className="text-3xl">🎉</span>
              <h3 className="mt-2 text-lg font-semibold text-green-800">
                You did it!
              </h3>
              <p className="mt-1 text-sm text-green-600">
                All steps complete. That's worth celebrating.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Link to="/app/tasks" className="btn-primary bg-green-600 hover:bg-green-700">
                  Start a new task
                </Link>
                <Link to="/app/focus" className="btn-secondary">
                  Keep the momentum
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Previous tasks */}
      {tasks.length > 0 && !activeTask && (
        <div className="mt-6">
          <h3 className="section-heading">Previous tasks</h3>
          <div className="space-y-2">
            {tasks.map((task) => {
              const doneCount = task.steps.filter((s) => s.done).length;
              return (
                <button
                  key={task.id}
                  onClick={() => setActiveTask(task)}
                  className="card w-full text-left hover:border-focusflow-200 transition-all duration-150"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-gray-700 truncate">
                      {task.title}
                    </span>
                    <span className="text-xs text-gray-400 shrink-0">
                      {doneCount}/{task.steps.length} steps
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <button
            onClick={() => {
              setTasks([]);
              localStorage.removeItem("focusflow-tasks");
            }}
            className="btn-ghost text-xs mt-3 text-gray-400"
          >
            Clear all tasks
          </button>
        </div>
      )}
    </div>
  );
}