import { createFileRoute } from "@tanstack/react-router";
import { Check, ShieldAlert, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTrustMate } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/approvals")({
  head: () => ({
    meta: [
      { title: "Approval Center — TrustMate AI" },
      { name: "description", content: "Review previews and approve or reject sensitive AI actions before execution." },
      { property: "og:title", content: "Approval Center — TrustMate AI" },
      { property: "og:description", content: "Explicit human-in-the-loop approval for emails, bookings, forms, and payments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ApprovalsPage,
});

function ApprovalsPage() {
  const { state, resolveApproval } = useTrustMate();
  const pending = state.approvals.filter((a) => a.status === "pending");
  const history = state.approvals.filter((a) => a.status !== "pending");

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Approval Center</h1>
        <p className="text-sm text-muted-foreground">
          Sensitive actions (emails, bookings, forms, payments) always show a preview and wait for your explicit approval. External actions run in Demo Mode.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Pending Your Confirmation ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              No sensitive actions waiting for approval.
            </CardContent>
          </Card>
        ) : (
          pending.map((item) => (
            <Card key={item.id} className="border-primary/40">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="size-4 text-primary" />
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{item.actionType.replace("_", " ")}</Badge>
                    <Badge variant="outline">Demo Preview</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Requested by {item.requestedBy} · {item.createdAt} — {item.summary}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <pre className="whitespace-pre-wrap rounded-xl bg-muted/60 p-3.5 font-sans text-xs text-foreground">
                  {item.preview}
                </pre>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      resolveApproval(item.id, "rejected");
                      toast.info("Action rejected — nothing was executed");
                    }}
                  >
                    <X className="mr-1.5 size-4" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      resolveApproval(item.id, "approved");
                      toast.success("Approved and executed in Demo Mode");
                    }}
                  >
                    <Check className="mr-1.5 size-4" />
                    Approve & Execute (Demo)
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      {history.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Decision History</h2>
          {history.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.createdAt} · {item.summary}</p>
                </div>
                <Badge variant={item.status === "approved" ? "default" : "destructive"}>
                  {item.status === "approved" ? "Approved (Demo)" : "Rejected"}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}