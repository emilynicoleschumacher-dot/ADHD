import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import AppLayout from "~/components/AppLayout";

export const Route = createFileRoute("/app/reset")({
  component: ResetMyBrain,
});

type OverwhelmState =
  | "too-many"
  | "scattered"
  | "stuck"
  | "tired"
  | "ugh"
  | null;

type Feeling = "better" | "same" | "worse" | null;

const overwhelmOptions = [
  {
    id: "too-many" as const,
    emoji: "📋",
    label: "Too many things to do",
    subtitle: "Task paralysis",
  },
  {
    id: "scattered" as const,
    emoji: "🌀",
    label: "Can't focus on anything",
    subtitle: "Scattered",
  },
  {
    id: "stuck" as const,
    emoji: "🔒",
    label: "Stuck on one thing",
    subtitle: "Hyperfocus trap",
  },
  {
    id: "tired" as const,
    emoji: "😴",
    label: "Tired but can't rest",
    subtitle: "Wired but tired",
  },
  {
    id: "ugh" as const,
    emoji: "😩",
    label: "Just... ugh",
    subtitle: "General overwhelm",
  },
];

function ResetMyBrain() {
  return (
    <AppLayout>
      <ResetMyBrainContent />
    </AppLayout>
  );
}

function ResetMyBrainContent() {
  const [step, setStep] = useState<"select" | "action" | "reflect" | "done">(
    "select"
  );
  const [state, setState] = useState<OverwhelmState>(null);
  const [feeling, setFeeling] = useState<Feeling>(null);
  const [priorities, setPriorities] = useState<string[]>(["", "", ""]);
  const [brainDump, setBrainDump] = useState("");
  const [pivotTask, setPivotTask] = useState("");
  const [goodThing, setGoodThing] = useState("");
  const [showMicroAction, setShowMicroAction] = useState(false);

  const handleSelectState = (id: OverwhelmState) => {
    setState(id);
    setStep("action");
    setShowMicroAction(false);
  };

  const handleMicroAction = () => {
    setShowMicroAction(true);
  };

  const handleNext = () => {
    setStep("reflect");
  };

  const handleFeeling = (f: Feeling) => {
    setFeeling(f);
    setStep("done");
  };

  const handleRestart = () => {
    setStep("select");
    setState(null);
    setFeeling(null);
    setPriorities(["", "", ""]);
    setBrainDump("");
    setPivotTask("");
    setGoodThing("");
    setShowMicroAction(false);
  };

  const renderMicroAction = () => {
    switch (state) {
      case "too-many":
        return (
          <div className="space-y-4">
            <p className="text-gray-600">
              Pick 3 things you need to do. You only need to do <strong>1</strong>.
            </p>
            {priorities.map((p, i) => (
              <input
                key={i}
                type="text"
                value={p}
                onChange={(e) => {
                  const next = [...priorities];
                  next[i] = e.target.value;
                  setPriorities(next);
                }}
                placeholder={`Thing ${i + 1}...`}
                className="input-field"
                autoFocus={i === 0}
              />
            ))}
            {priorities.filter(Boolean).length >= 1 && (
              <p className="text-sm text-focusflow-600 font-medium">
                Now pick <strong>just one</strong> of those to start with.
                That's all you need to do.
              </p>
            )}
          </div>
        );

      case "scattered":
        return (
          <div className="space-y-4">
            <p className="text-gray-600">
              Let's do a 5-minute reset. Write down everything in your head
              right now — no filter, no judgment.
            </p>
            <textarea
              value={brainDump}
              onChange={(e) => setBrainDump(e.target.value)}
              placeholder="Everything that's buzzing around in your head..."
              className="input-field min-h-[120px] resize-y"
              autoFocus
            />
            {brainDump.length > 10 && (
              <p className="text-sm text-gray-500">
                Breathe. That's all out now. You don't have to do any of it
                right this second.
              </p>
            )}
          </div>
        );

      case "stuck":
        return (
          <div className="space-y-4">
            <p className="text-gray-600">
              Let's pivot. What's one small thing you can do instead — something
              completely different, even for 2 minutes?
            </p>
            <input
              type="text"
              value={pivotTask}
              onChange={(e) => setPivotTask(e.target.value)}
              placeholder="e.g. Stretch, make tea, open a window"
              className="input-field"
              autoFocus
            />
            {pivotTask && (
              <p className="text-sm text-focusflow-600">
                Great. Do that for 2 minutes. Then decide if you want to go
                back to the original thing.
              </p>
            )}
          </div>
        );

      case "tired":
        return (
          <div className="space-y-4">
            <p className="text-gray-600">
              Let's do a quick body scan. Close your eyes (or soften your gaze)
              and notice:
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-focusflow-500 mt-0.5">1.</span>
                <span>5 things you can hear right now</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-focusflow-500 mt-0.5">2.</span>
                <span>4 things you can feel (your feet on the floor, the air on your skin)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-focusflow-500 mt-0.5">3.</span>
                <span>3 things you can see around you</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-focusflow-500 mt-0.5">4.</span>
                <span>2 things you can smell</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-focusflow-500 mt-0.5">5.</span>
                <span>1 thing you can taste</span>
              </li>
            </ul>
            <p className="text-sm text-gray-500 mt-2">
              Take your time. There's no rush.
            </p>
          </div>
        );

      case "ugh":
        return (
          <div className="space-y-4">
            <p className="text-gray-600">
              That's valid. Let's name one thing that's good right now.
              It can be tiny.
            </p>
            <input
              type="text"
              value={goodThing}
              onChange={(e) => setGoodThing(e.target.value)}
              placeholder="e.g. This coffee is warm. The sun is out. I have a comfy chair."
              className="input-field"
              autoFocus
            />
            {goodThing && (
              <p className="text-sm text-focusflow-600">
                That thing is real. Hold onto it for a moment.
              </p>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const canProceedToReflect = () => {
    switch (state) {
      case "too-many":
        return priorities.some((p) => p.trim());
      case "scattered":
        return brainDump.length > 5;
      case "stuck":
        return pivotTask.trim().length > 0;
      case "tired":
        return true; // body scan doesn't require input
      case "ugh":
        return goodThing.trim().length > 0;
      default:
        return false;
    }
  };

  const getActionLabel = () => {
    switch (state) {
      case "too-many":
        return "Pick your one thing";
      case "scattered":
        return "Brain dump complete";
      case "stuck":
        return "Do the pivot";
      case "tired":
        return "Body scan done";
      case "ugh":
        return "Name the good thing";
      default:
        return "Next";
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-800">🫂 Reset My Brain</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overwhelmed? Let's find your way back, one tiny step at a time.
        </p>
      </div>

      {/* Step 1: Select state */}
      {step === "select" && (
        <div className="animate-fade-in">
          <div className="card mb-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">
              What's going on?
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              No wrong answers. Pick what feels closest.
            </p>
            <div className="space-y-2">
              {overwhelmOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelectState(opt.id)}
                  className="w-full text-left rounded-xl p-4 bg-warm-50 hover:bg-focusflow-50 hover:border-focusflow-200 border border-transparent transition-all duration-150"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{opt.emoji}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {opt.label}
                      </p>
                      <p className="text-xs text-gray-400">{opt.subtitle}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Micro-action */}
      {step === "action" && (
        <div className="animate-fade-in">
          <div className="card mb-4">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">
                {overwhelmOptions.find((o) => o.id === state)?.emoji}
              </span>
              <div>
                <h2 className="text-lg font-semibold text-gray-700">
                  {!showMicroAction
                    ? "Let's try something"
                    : "How's that feeling?"}
                </h2>
                <p className="text-xs text-gray-400">
                  {overwhelmOptions.find((o) => o.id === state)?.label}
                </p>
              </div>
            </div>

            {!showMicroAction ? (
              <div className="space-y-4">
                {state === "too-many" && (
                  <p className="text-gray-600">
                    When everything is urgent, nothing is. Let's pick just 3 things.
                  </p>
                )}
                {state === "scattered" && (
                  <p className="text-gray-600">
                    Your brain is full. Let's get some of it out.
                  </p>
                )}
                {state === "stuck" && (
                  <p className="text-gray-600">
                    You've been in the weeds. Time to change the channel.
                  </p>
                )}
                {state === "tired" && (
                  <p className="text-gray-600">
                    Your body needs a reset before your brain can rest.
                  </p>
                )}
                {state === "ugh" && (
                  <p className="text-gray-600">
                    Sometimes the best thing is to find one small good thing.
                  </p>
                )}
                <button
                  onClick={handleMicroAction}
                  className="btn-primary w-full"
                >
                  Okay, let's do it
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {renderMicroAction()}
                {canProceedToReflect() && (
                  <button
                    onClick={handleNext}
                    className="btn-primary w-full mt-4"
                  >
                    {getActionLabel()} → How do I feel?
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => setStep("select")}
            className="btn-ghost text-sm"
          >
            ← Pick a different feeling
          </button>
        </div>
      )}

      {/* Step 3: Reflect */}
      {step === "reflect" && (
        <div className="animate-fade-in">
          <div className="card mb-4 text-center">
            <span className="text-3xl">🤔</span>
            <h2 className="mt-3 text-lg font-semibold text-gray-700">
              How do you feel now?
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Be honest — no wrong answer here either.
            </p>
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={() => handleFeeling("better")}
                className="flex flex-col items-center gap-2 rounded-xl p-4 bg-green-50 hover:bg-green-100 border border-green-200 transition-all duration-150"
              >
                <span className="text-3xl">😊</span>
                <span className="text-sm font-medium text-green-700">Better</span>
              </button>
              <button
                onClick={() => handleFeeling("same")}
                className="flex flex-col items-center gap-2 rounded-xl p-4 bg-warm-50 hover:bg-warm-100 border border-warm-200 transition-all duration-150"
              >
                <span className="text-3xl">😐</span>
                <span className="text-sm font-medium text-gray-600">Same</span>
              </button>
              <button
                onClick={() => handleFeeling("worse")}
                className="flex flex-col items-center gap-2 rounded-xl p-4 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-all duration-150"
              >
                <span className="text-3xl">😞</span>
                <span className="text-sm font-medium text-amber-700">Worse</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Done */}
      {step === "done" && (
        <div className="animate-fade-in">
          <div className="card mb-4 text-center">
            <span className="text-4xl">
              {feeling === "better" ? "🎉" : feeling === "same" ? "💪" : "🫂"}
            </span>
            <h2 className="mt-3 text-xl font-semibold text-gray-700">
              {feeling === "better" && "That's great! You're in a better place."}
              {feeling === "same" &&
                "That's okay. Sometimes just stopping helps."}
              {feeling === "worse" &&
                "I'm sorry. Let's try something simpler."}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {feeling === "better" && "Momentum is on your side now."}
              {feeling === "same" &&
                "The reset didn't fix everything, but you showed up. That counts."}
              {feeling === "worse" &&
                "Maybe what you need right now is rest, not a tool. That's okay too."}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {(feeling === "better" || feeling === "same") && (
                <>
                  <Link to="/app/focus" className="btn-primary">
                    Start a focus timer
                  </Link>
                  <Link to="/app/tasks" className="btn-secondary">
                    Break down a task
                  </Link>
                </>
              )}
              {feeling === "worse" && (
                <>
                  <Link to="/app/tasks" className="btn-secondary">
                    Try breaking down a tiny task
                  </Link>
                  <button
                    onClick={handleRestart}
                    className="btn-ghost"
                  >
                    Try a different reset
                  </button>
                </>
              )}
            </div>
          </div>

          <button
            onClick={handleRestart}
            className="btn-ghost text-sm w-full text-center"
          >
            ← Start over
          </button>
        </div>
      )}
    </div>
  );
}