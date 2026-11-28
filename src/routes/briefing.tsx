import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Calendar, CheckCircle2, ShieldAlert, Sun, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTrustMate } from "@/lib/trustmate-store";

export const Route = createFileRoute("/briefing")({
  head: () => ({
    meta: [
      { title: "Daily Personal Briefing — TrustMate AI" },
      { name: "description", content: "Your concise daily briefing of priorities, schedule, bills, and pending approvals." },
      { property: "og:title", content: "Daily Personal Briefing — TrustMate AI" },
      { property: "og:description", content: "Start your day with a prioritized summary in English or Tamil." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BriefingPage,
});

function BriefingPage() {
  const { state } = useTrustMate();
  const [lang, setLang] = useState<"en" | "ta">("en");
  const highPriority = state.tasks.filter((t) => t.priority === "high" && t.status !== "done");
  const pendingApprovals = state.approvals.filter((a) => a.status === "pending");

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sun className="size-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">
              {lang === "en" ? `Daily Briefing for ${state.profile.name}` : `${state.profile.name}-க்கான இன்றைய சுருக்கம்`}
            </h1>
            <p className="text-sm text-muted-foreground">
              {lang === "en" ? "Curated by TrustMate AI from your tasks, calendar, bills, and approvals." : "உங்கள் பணிகள், சந்திப்புகள், கட்டணங்கள் மற்றும் அனுமதிகளின் சுருக்கம்."}
            </p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <Button size="sm" variant={lang === "en" ? "default" : "outline"} onClick={() => setLang("en")}>English</Button>
          <Button size="sm" variant={lang === "ta" ? "default" : "outline"} onClick={() => setLang("ta")}>தமிழ்</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="size-4 text-primary" />
              {lang === "en" ? "Top Priorities" : "முக்கிய பணிகள்"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {highPriority.map((t) => (
              <div key={t.id} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{t.title}</p>
                <p className="text-xs text-muted-foreground">Due {t.dueDate}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldAlert className="size-4 text-primary" />
              {lang === "en" ? "Waiting for Your Approval" : "உங்கள் அனுமதிக்காக காத்திருப்பவை"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {pendingApprovals.length === 0 ? (
              <p className="text-sm text-muted-foreground">All caught up — no pending approvals.</p>
            ) : (
              pendingApprovals.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-2 rounded-lg border p-3">
                  <span className="text-sm font-medium">{a.title}</span>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/approvals">Review</Link>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="size-4 text-primary" />
              {lang === "en" ? "Next on Calendar" : "அடுத்த சந்திப்புகள்"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {state.events.slice(0, 3).map((e) => (
              <div key={e.id} className="flex justify-between text-sm">
                <span>{e.title}</span>
                <Badge variant="secondary">{e.date}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Wallet className="size-4 text-primary" />
              {lang === "en" ? "Bills & Refunds Snapshot" : "கட்டணங்கள் & பணம் திரும்பப் பெறுதல்"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {state.bills.slice(0, 3).map((b) => (
              <div key={b.id} className="flex justify-between text-sm">
                <span>{b.title}</span>
                <span className="font-semibold">₹{b.amount.toLocaleString("en-IN")}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}