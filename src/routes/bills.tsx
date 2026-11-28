import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, ShieldAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTrustMate } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/bills")({
  head: () => ({
    meta: [
      { title: "Bill & Refund Tracker — TrustMate AI" },
      { name: "description", content: "Track upcoming bills and expected refunds with approval-gated demo payments." },
      { property: "og:title", content: "Bill & Refund Tracker — TrustMate AI" },
      { property: "og:description", content: "Monitor household bills and pending refunds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BillsPage,
});

function BillsPage() {
  const { state, queueApproval } = useTrustMate();
  const totalPendingBills = state.bills.filter((b) => b.kind === "bill" && b.status === "pending").reduce((s, b) => s + b.amount, 0);
  const totalExpectedRefunds = state.bills.filter((b) => b.kind === "refund" && b.status !== "refunded").reduce((s, b) => s + b.amount, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Bill & Refund Tracker</h1>
        <p className="text-sm text-muted-foreground">Sample financial tracker (Demo). Payments always require explicit Approval Center confirmation.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Pending Bills</p>
              <p className="text-2xl font-bold">₹{totalPendingBills.toLocaleString("en-IN")}</p>
            </div>
            <ArrowUpRight className="size-6 text-destructive" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Expected Refunds</p>
              <p className="text-2xl font-bold">₹{totalExpectedRefunds.toLocaleString("en-IN")}</p>
            </div>
            <ArrowDownLeft className="size-6 text-primary" />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        {state.bills.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{item.title}</p>
                  <Badge variant={item.kind === "refund" ? "secondary" : "outline"}>{item.kind}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{item.vendor} · Due/Expected {item.dueDate}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-base font-bold">₹{item.amount.toLocaleString("en-IN")}</span>
                <Badge variant={item.status === "paid" || item.status === "refunded" ? "default" : "secondary"}>
                  {item.status.replace("_", " ")}
                </Badge>
                {item.kind === "bill" && item.status === "pending" && (
                  <Button
                    size="sm"
                    onClick={() => {
                      queueApproval({
                        actionType: "payment",
                        title: `Pay ${item.title} (₹${item.amount.toLocaleString("en-IN")})`,
                        summary: `Demo payment to ${item.vendor} before ${item.dueDate}.`,
                        preview: `Payee: ${item.vendor}\nAmount: ₹${item.amount.toLocaleString("en-IN")}\nMode: Demo Payment (no real bank debit)`,
                        requestedBy: "User",
                        relatedId: item.id,
                      });
                      toast.info("Payment queued in Approval Center (Demo)");
                    }}
                  >
                    <ShieldAlert className="mr-1.5 size-3.5" />
                    Pay (Approval)
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}