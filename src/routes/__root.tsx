import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "~/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      { title: "FocusFlow — built for ADHD brains" },
      {
        name: "description",
        content:
          "FocusFlow is an AI-powered assistant purpose-built for ADHD brains. Start tasks you're stuck on, remember what you'd forget, and stay in flow without shame or friction.",
      },
      { name: "theme-color", content: "#ff3cbd" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"
      style={{
        background: "linear-gradient(135deg, #ffd6e8, #d4e6ff)",
      }}
    >
      <span className="text-6xl animate-bounce-in" style={{ fontFamily: "'Fredoka', sans-serif" }}>🤷</span>
      <h1 className="text-3xl font-bold" style={{ fontFamily: "'Fredoka', sans-serif", color: "#ff3cbd" }}>
        Hmm, this page doesn't exist!
      </h1>
      <p className="text-gray-600 text-lg">No worries — let's get you back on track.</p>
      <a href="/app/tasks" className="btn-primary mt-2 text-lg">
        Go to your tasks ✨
      </a>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}