import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageSquareText,
  ShieldAlert,
  Sparkles as _unused,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTrustMate } from "@/lib/trustmate-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TrustMate AI — Personal AI Staff Dashboard" },
      { name: "description", content: "Your personal AI chief of staff for tasks, deadlines, emails, bills, and safe approvals." },
      { property: "og:title", content: "TrustMate AI — Personal AI Staff" },
      { property: "og:description", content: "Organize everyday tasks, deadlines, bills, and bilingual Tamil & English AI assistance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

void _unused;

function Index() {
  const { state } = useTrustMate();
  const openTasks = state.tasks.filter((t) => t.status !== "done");
  const completedTasks = state.tasks.filter((t) => t.status === "done");
  const pendingApprovals = state.approvals.filter((a) => a.status === "pending");
  const pendingBillsTotal = state.bills
    .filter((b) => b.kind === "bill" && b.status === "pending")
    .reduce((sum, b) => sum + b.amount, 0);

  const upcomingDeadlines = [...state.tasks]
    .filter((t) => t.status !== "done")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <section className="rounded-2xl bg-navy p-6 text-navy-foreground shadow-sm md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wider uppercase text-navy-foreground/75">
              TrustMate AI · Personal Chief of Staff
            </p>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Vanakkam, {state.profile.name} — here is your day at a glance.
            </h1>
            <p className="max-w-2xl text-sm text-navy-foreground/80">
              {pendingApprovals.length} sensitive action(s) await your approval, and{" "}
              {openTasks.length} tasks are active. Nothing external is sent or paid without your explicit confirmation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button asChild variant="secondary">
              <Link to="/assistant">
                <MessageSquareText className="mr-2 size-4" />
                Ask AI Staff
              </Link>
            </Button>
            <Button asChild>
              <Link to="/briefing">
                Daily Briefing
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Tasks</CardTitle>
            <Clock className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openTasks.length}</div>
            <p className="text-xs text-muted-foreground">{completedTasks.length} completed this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approvals</CardTitle>
            <ShieldAlert className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApprovals.length}</div>
            <p className="text-xs text-muted-foreground">Emails, bookings & payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Events</CardTitle>
            <CalendarClock className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{state.events.length}</div>
            <p className="text-xs text-muted-foreground">Next: {state.events[0]?.date ?? "None"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bills Due</CardTitle>
            <Wallet className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{pendingBillsTotal.toLocaleString("en-IN")}</div>
            <p className="text-xs text-muted-foreground">Demo sample billing data</p>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/tasks">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingDeadlines.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{task.title}</p>
                  <p className="text-xs text-muted-foreground">Due {task.dueDate} · {task.category}</p>
                </div>
                <Badge variant={task.priority === "high" ? "destructive" : "secondary"}>
                  {task.priority}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Activity History</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/approvals">Approvals</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.activity.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-lg border p-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <span className="shrink-0 text-xs text-muted-foreground">{item.timestamp}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
