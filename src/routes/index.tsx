import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const features = [
  {
    emoji: "🧩",
    title: "Task Breakdown",
    description:
      "A big task is just a bunch of tiny steps. Tell us what you need to do, and we'll help you break it down into manageable pieces. One step at a time.",
    href: "/app/tasks",
  },
  {
    emoji: "⏱️",
    title: "Flexible Focus Timer",
    description:
      "Pomodoro without the rigidity. Set any duration — 5 minutes or 90 — and go. No alarm blare, no guilt when you need to pause.",
    href: "/app/focus",
  },
  {
    emoji: "🫂",
    title: "Reset My Brain",
    description:
      "Overwhelmed? Stuck? Can't start? A quick guided session to cut through the noise and find your next tiny step.",
    href: "/app/reset",
  },
  {
    emoji: "💬",
    title: "Smart Nudges",
    description:
      "Gentle reminders that don't feel like scolding. Friendly, respectul, and aware that sometimes 'later' is the right answer.",
    href: "/app/reminders",
  },
];

function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // Store in localStorage for now — backend integration coming later
    try {
      const existing = JSON.parse(localStorage.getItem("focusflow-waitlist") || "[]");
      existing.push({ email: email.trim(), signedUpAt: new Date().toISOString() });
      localStorage.setItem("focusflow-waitlist", JSON.stringify(existing));
    } catch {
      localStorage.setItem("focusflow-waitlist", JSON.stringify([{ email: email.trim(), signedUpAt: new Date().toISOString() }]));
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="mt-6 animate-fade-in rounded-xl bg-white/10 p-6 text-center">
        <span className="text-3xl">🎉</span>
        <p className="mt-2 text-white font-medium">
          You're on the list!
        </p>
        <p className="mt-1 text-sm text-focusflow-200">
          We'll be in touch when FocusFlow launches.
        </p>
      </div>
    );
  }

  return (
    <form
      className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center"
      onSubmit={handleSubmit}
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        className="input-field max-w-sm flex-1 bg-white/10 border-white/20 text-white placeholder:text-focusflow-300 focus:border-white"
        required
      />
      <button type="submit" className="btn-primary bg-white text-focusflow-700 hover:bg-warm-100">
        Join the waitlist
      </button>
    </form>
  );
}

function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Navigation */}
      <header className="flex items-center justify-between px-6 py-4 sm:px-10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌊</span>
          <span className="text-lg font-bold text-focusflow-700">
            FocusFlow
          </span>
        </div>
        <Link
          to="/app/tasks"
          className="btn-primary text-sm"
        >
          Open the app
        </Link>
      </header>

      {/* Hero */}
      <section className="flex flex-col items-center px-6 pt-16 pb-12 text-center sm:px-10 sm:pt-24">
        <span className="mb-6 rounded-full bg-focusflow-100 px-4 py-1.5 text-sm font-medium text-focusflow-700">
          Built for ADHD brains
        </span>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-gray-800 sm:text-6xl">
          Start tasks you're stuck on.
          <br />
          <span className="text-focusflow-600">
            Remember what you'd forget.
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-gray-500">
          FocusFlow is an AI-powered assistant that meets you where you are.
          No judgment, no streaks, no guilt — just tools that actually work
          with your brain, not against it.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/app/tasks" className="btn-primary text-base px-6 py-3.5">
            Try FocusFlow free
          </Link>
          <Link to="/app/reset" className="btn-secondary text-base px-6 py-3.5">
            I'm overwhelmed — help
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-400">
          No credit card. No streaks. No shame.
        </p>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-20 sm:grid-cols-2 sm:px-10">
        {features.map((feature) => (
          <Link
            key={feature.title}
            to={feature.href}
            className="card group hover:shadow-md transition-all duration-200 hover:border-focusflow-200"
          >
            <span className="text-3xl">{feature.emoji}</span>
            <h3 className="mt-3 text-lg font-semibold text-gray-800 group-hover:text-focusflow-700">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              {feature.description}
            </p>
          </Link>
        ))}
      </section>

      {/* Why section */}
      <section className="bg-white py-16 border-t border-warm-100">
        <div className="mx-auto max-w-3xl px-6 sm:px-10 text-center">
          <h2 className="text-2xl font-bold text-gray-800 sm:text-3xl">
            Most productivity apps assume you're neurotypical
          </h2>
          <p className="mt-4 text-gray-500 leading-relaxed">
            They're built for people who can <em>just start</em>, who don't
            lose track of time, who don't get paralyzed by a dozen open tabs.
            FocusFlow is different. Every feature was designed with ADHD
            in mind — from the way we ask questions to the colors we use.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3 text-left">
            <div className="rounded-xl bg-warm-50 p-4">
              <span className="text-2xl">🚫</span>
              <p className="mt-2 text-sm font-medium text-gray-700">
                No streak counters
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Missing a day isn't failure. We don't keep score.
              </p>
            </div>
            <div className="rounded-xl bg-warm-50 p-4">
              <span className="text-2xl">💚</span>
              <p className="mt-2 text-sm font-medium text-gray-700">
                Zero judgment
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Snooze a nudge ten times? We'll ask if you need a different
                approach, not scold you.
              </p>
            </div>
            <div className="rounded-xl bg-warm-50 p-4">
              <span className="text-2xl">🧠</span>
              <p className="mt-2 text-sm font-medium text-gray-700">
                Time-blindness aware
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Timers, nudges, and resets designed for brains that lose
                track of time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Waitlist CTA */}
      <section className="bg-focusflow-600 py-16">
        <div className="mx-auto max-w-2xl px-6 sm:px-10 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Get early access
          </h2>
          <p className="mt-3 text-focusflow-200">
            Be the first to try FocusFlow. We'll let you know when it's ready.
          </p>
          <WaitlistForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6 text-center text-sm text-gray-400 border-t border-warm-100">
        <p>&copy; {new Date().getFullYear()} FocusFlow. Built for brains that work differently.</p>
      </footer>
    </div>
  );
}