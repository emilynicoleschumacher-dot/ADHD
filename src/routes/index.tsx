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
    color: "#ff3cbd",
    bg: "from-pink-100 to-purple-100",
    href: "/app/tasks",
  },
  {
    emoji: "⏱️",
    title: "Flexible Focus Timer",
    description:
      "Pomodoro without the rigidity. Set any duration — 5 minutes or 90 — and go. No alarm blare, no guilt when you need to pause.",
    color: "#0077ff",
    bg: "from-blue-100 to-cyan-100",
    href: "/app/focus",
  },
  {
    emoji: "🫂",
    title: "Reset My Brain",
    description:
      "Overwhelmed? Stuck? Can't start? A quick guided session to cut through the noise and find your next tiny step.",
    color: "#8b5cf6",
    bg: "from-purple-100 to-pink-100",
    href: "/app/reset",
  },
  {
    emoji: "💬",
    title: "Smart Nudges",
    description:
      "Gentle reminders that don't feel like scolding. Friendly, respectful, and aware that sometimes 'later' is the right answer.",
    color: "#22c55e",
    bg: "from-green-100 to-teal-100",
    href: "/app/reminders",
  },
];

function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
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
      <div className="mt-6 animate-bounce-in rounded-3xl bg-white/20 backdrop-blur-sm p-8 text-center border-2 border-white/30">
        <span className="text-5xl">🎉</span>
        <p className="mt-3 text-2xl font-bold text-white" style={{ fontFamily: "'Fredoka', sans-serif" }}>
          You're on the list!
        </p>
        <p className="mt-2 text-white/80 text-lg">
          We'll be in touch when FocusFlow launches. ✨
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
        className="input-field max-w-sm flex-1 bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:border-white"
        required
      />
      <button type="submit" className="btn-primary text-lg whitespace-nowrap"
        style={{
          background: "linear-gradient(135deg, #ff1493, #ff3cbd, #8b5cf6)",
        }}
      >
        Join the waitlist ✨
      </button>
    </form>
  );
}

function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Sparkle decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {["✦", "✧", "✦", "✧", "✦"].map((star, i) => (
          <span
            key={i}
            className="absolute text-ff-pink/20 text-2xl sparkle"
            style={{
              top: `${15 + i * 20}%`,
              left: `${10 + i * 18}%`,
              animationDelay: `${i * 0.3}s`,
            }}
          >
            {star}
          </span>
        ))}
        {["✦", "✧", "✦"].map((star, i) => (
          <span
            key={`r-${i}`}
            className="absolute text-ff-blue/20 text-xl sparkle sparkle-delay-1"
            style={{
              top: `${10 + i * 25}%`,
              right: `${8 + i * 15}%`,
            }}
          >
            {star}
          </span>
        ))}
      </div>

      {/* Navigation */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <div className="flex items-center gap-2">
          <span className="text-3xl animate-float">🌊</span>
          <span className="text-xl font-bold gradient-text" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            FocusFlow
          </span>
        </div>
        <Link
          to="/app/tasks"
          className="btn-primary text-sm"
          style={{
            background: "linear-gradient(135deg, #ff3cbd, #8b5cf6)",
          }}
        >
          Open the app ✨
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center px-6 pt-16 pb-12 text-center sm:px-10 sm:pt-24">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/30 backdrop-blur-sm px-5 py-2 text-sm font-bold text-ff-pink-dark border border-ff-pink/30"
          style={{ fontFamily: "'Fredoka', sans-serif" }}>
          ✦ Built for ADHD brains ✦
        </span>
        <h1 className="max-w-3xl text-5xl font-bold tracking-tight sm:text-7xl"
          style={{ fontFamily: "'Fredoka', sans-serif", lineHeight: 1.1 }}>
          <span className="gradient-text">Start tasks</span>
          <br />
          <span className="text-gray-800">you're stuck on.</span>
          <br />
          <span className="gradient-text">Remember</span>
          <span className="text-gray-800"> what you'd forget.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-gray-600">
          FocusFlow is an AI-powered assistant that meets you where you are.
          No judgment, no streaks, no guilt — just tools that actually work
          with your brain, not against it.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/app/tasks" className="btn-primary text-lg px-8 py-4"
            style={{
              background: "linear-gradient(135deg, #ff1493, #ff3cbd, #8b5cf6)",
              boxShadow: "0 4px 20px rgba(255, 20, 147, 0.3)",
            }}
          >
            Try FocusFlow free ✨
          </Link>
          <Link to="/app/reset" className="btn-secondary text-lg px-8 py-4"
            style={{
              borderColor: "#8b5cf6",
              color: "#8b5cf6",
            }}
          >
            I'm overwhelmed — help 🫂
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-400">
          No credit card. No streaks. No shame. 💖
        </p>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto grid max-w-5xl gap-6 px-6 pb-20 sm:grid-cols-2 sm:px-10">
        {features.map((feature) => (
          <Link
            key={feature.title}
            to={feature.href}
            className="card group hover:scale-[1.02] transition-all duration-200"
            style={{
              borderColor: `${feature.color}30`,
            }}
          >
            <div className="flex items-start gap-4">
              <span className="text-4xl animate-float" style={{ animationDelay: `${features.indexOf(feature) * 0.5}s` }}>
                {feature.emoji}
              </span>
              <div>
                <h3 className="text-xl font-bold" style={{ fontFamily: "'Fredoka', sans-serif", color: feature.color }}>
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                  {feature.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* Why section */}
      <section className="relative z-10 py-16 border-t-2 border-ff-pink/20 bg-white/40 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-6 sm:px-10 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            <span className="gradient-text">Most productivity apps</span>
            <br />
            <span className="text-gray-800">assume you're neurotypical</span>
          </h2>
          <p className="mt-4 text-gray-500 leading-relaxed text-lg">
            They're built for people who can <em>just start</em>, who don't
            lose track of time, who don't get paralyzed by a dozen open tabs.
            FocusFlow is different. Every feature was designed with ADHD
            in mind — from the way we ask questions to the colors we use.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3 text-left">
            <div className="rounded-2xl bg-white/60 backdrop-blur-sm p-5 border border-ff-pink/20 hover:border-ff-pink/40 transition-all">
              <span className="text-3xl">🚫</span>
              <p className="mt-2 text-base font-bold text-gray-700" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                No streak counters
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Missing a day isn't failure. We don't keep score.
              </p>
            </div>
            <div className="rounded-2xl bg-white/60 backdrop-blur-sm p-5 border border-ff-blue/20 hover:border-ff-blue/40 transition-all">
              <span className="text-3xl">💚</span>
              <p className="mt-2 text-base font-bold text-gray-700" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                Zero judgment
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Snooze a nudge ten times? We'll ask if you need a different approach, not scold you.
              </p>
            </div>
            <div className="rounded-2xl bg-white/60 backdrop-blur-sm p-5 border border-ff-purple/20 hover:border-ff-purple/40 transition-all">
              <span className="text-3xl">🧠</span>
              <p className="mt-2 text-base font-bold text-gray-700" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                Time-blindness aware
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Timers, nudges, and resets designed for brains that lose track of time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Waitlist CTA */}
      <section className="relative z-10 py-16"
        style={{
          background: "linear-gradient(135deg, #ff3cbd, #8b5cf6, #0077ff)",
        }}
      >
        <div className="mx-auto max-w-2xl px-6 sm:px-10 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl" style={{ fontFamily: "'Fredoka', sans-serif" }}>
            Get early access ✨
          </h2>
          <p className="mt-3 text-white/80 text-lg">
            Be the first to try FocusFlow. We'll let you know when it's ready.
          </p>
          <WaitlistForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-6 text-center border-t-2 border-ff-pink/20 bg-white/40 backdrop-blur-sm">
        <p className="text-sm text-gray-400" style={{ fontFamily: "'Fredoka', sans-serif" }}>
          &copy; {new Date().getFullYear()} FocusFlow. Built for brains that work differently. 💖✨
        </p>
      </footer>
    </div>
  );
}