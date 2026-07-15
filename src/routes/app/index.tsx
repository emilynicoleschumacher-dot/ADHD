import { createFileRoute, redirect } from "@tanstack/react-router";
import AppLayout from "~/components/AppLayout";

export const Route = createFileRoute("/app/")({
  loader: () => {
    throw redirect({ to: "/app/tasks" });
  },
  component: () => (
    <AppLayout>
      <Redirecting />
    </AppLayout>
  ),
});

function Redirecting() {
  return null;
}