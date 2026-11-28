import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useTrustMate } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/emails")({
  head: () => ({
    meta: [
      { title: "Email Summary & Reply Drafting — TrustMate AI" },
      { name: "description", content: "Review AI summaries of sample emails and queue reply drafts for approval." },
      { property: "og:title", content: "Email Summary & Drafting — TrustMate AI" },
      { property: "og:description", content: "Summarize emails and draft safe approval-gated replies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailsPage,
});

function EmailsPage() {
  const { state, queueApproval } = useTrustMate();
  const [selectedId, setSelectedId] = useState(state.emails[0]?.id ?? "");
  const selected = state.emails.find((m) => m.id === selectedId) ?? state.emails[0];
  const [draft, setDraft] = useState(selected?.suggestedReply ?? "");

  const selectEmail = (id: string) => {
    setSelectedId(id);
    const found = state.emails.find((m) => m.id === id);
    setDraft(found?.suggestedReply ?? "");
  };

  const handleQueueReply = () => {
    if (!selected || !draft.trim()) return;
    queueApproval({
      actionType: "send_email",
      title: `Send Reply: ${selected.subject}`,
      summary: `Reply to ${selected.sender} (${selected.senderEmail})`,
      preview: `To: ${selected.senderEmail}\nSubject: Re: ${selected.subject}\n\n${draft.trim()}`,
      requestedBy: "User",
      relatedId: selected.id,
    });
    toast.info("Reply queued in Approval Center — review and approve before sending (Demo)");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Email Summary & Reply Drafting</h1>
        <p className="text-sm text-muted-foreground">Realistic sample inbox (Demo). Sending any reply requires Approval Center confirmation.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {state.emails.map((email) => (
            <button
              key={email.id}
              type="button"
              onClick={() => selectEmail(email.id)}
              className={`w-full rounded-xl border p-4 text-left transition-colors ${
                selected?.id === email.id ? "border-primary bg-accent/40" : "bg-card hover:bg-muted/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-primary">{email.sender}</span>
                <Badge variant={email.replied ? "secondary" : "outline"}>{email.replied ? "Replied (Demo)" : email.priority}</Badge>
              </div>
              <p className="mt-1 text-sm font-medium">{email.subject}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{email.summary}</p>
            </button>
          ))}
        </div>

        {selected && (
          <Card className="lg:col-span-7">
            <CardHeader>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail className="size-4 text-primary" />
                <span>{selected.sender} &lt;{selected.senderEmail}&gt;</span>
                <span>· {selected.receivedAt}</span>
              </div>
              <CardTitle className="text-lg">{selected.subject}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl bg-accent/50 p-3.5 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">AI Summary</p>
                <p className="mt-1">{selected.summary}</p>
              </div>
              <p className="text-sm text-muted-foreground">{selected.body}</p>
              <div className="space-y-2 border-t pt-4">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Draft Reply</label>
                <Textarea rows={5} value={draft} onChange={(e) => setDraft(e.target.value)} />
                <div className="flex justify-end">
                  <Button onClick={handleQueueReply}>
                    <Send className="mr-2 size-4" />
                    Queue Reply for Approval (Demo)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}