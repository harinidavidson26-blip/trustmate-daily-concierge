import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useTrustMate } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings & Profile — TrustMate AI" },
      { name: "description", content: "Manage your profile, Tamil/English language preferences, and approval guardrails." },
      { property: "og:title", content: "Settings & Profile — TrustMate AI" },
      { property: "og:description", content: "Customize TrustMate AI language and safety rules." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { state, updateProfile, resetDemoData } = useTrustMate();
  const { profile } = state;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Settings & Profile</h1>
        <p className="text-sm text-muted-foreground">Personalize your AI staff language and safety approval rules.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Display Name</label>
              <Input value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Email (Demo)</label>
              <Input value={profile.email} onChange={(e) => updateProfile({ email: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Preferred Assistant Language</label>
            <select
              aria-label="Preferred Language"
              value={profile.language}
              onChange={(e) => updateProfile({ language: e.target.value as "bilingual" | "en" | "ta" })}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="bilingual">Bilingual (English + தமிழ்)</option>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Approval Guardrails</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex items-center gap-3 text-sm">
            <Checkbox
              checked={profile.requireApprovalForEmails}
              onCheckedChange={(v) => updateProfile({ requireApprovalForEmails: Boolean(v) })}
            />
            Require explicit approval before sending emails
          </label>
          <label className="flex items-center gap-3 text-sm">
            <Checkbox
              checked={profile.requireApprovalForPayments}
              onCheckedChange={(v) => updateProfile({ requireApprovalForPayments: Boolean(v) })}
            />
            Require explicit approval before initiating bill payments
          </label>
          <label className="flex items-center gap-3 text-sm">
            <Checkbox
              checked={profile.requireApprovalForBookings}
              onCheckedChange={(v) => updateProfile({ requireApprovalForBookings: Boolean(v) })}
            />
            Require explicit approval before booking appointments
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-sm font-medium">Reset Sample Demo Data</p>
            <p className="text-xs text-muted-foreground">Restore the original tasks, emails, notices, bills, and approvals.</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetDemoData();
              toast.success("Demo data restored");
            }}
          >
            <RotateCcw className="mr-1.5 size-4" />
            Reset Demo Data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}