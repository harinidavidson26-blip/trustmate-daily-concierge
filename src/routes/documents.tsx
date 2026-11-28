import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarClock, CheckSquare, FileText, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useTrustMate } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "Document Reader — TrustMate AI" },
      { name: "description", content: "Extract deadlines and action items from notices and letters." },
      { property: "og:title", content: "Document Reader — TrustMate AI" },
      { property: "og:description", content: "Turn notices into extracted deadlines and tasks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const { state, addDocument, addTask } = useTrustMate();
  const [title, setTitle] = useState("");
  const [rawText, setRawText] = useState("");

  const handleExtract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rawText.trim()) return;
    const dateMatches = rawText.match(/\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b/gi) ?? [];
    const deadlines = dateMatches.length > 0
      ? dateMatches.slice(0, 3).map((d, i) => ({ label: `Extracted deadline #${i + 1}`, date: d }))
      : [{ label: "Review notice deadline", date: "2026-12-07" }];
    const actionItems = [
      `Review "${title.trim()}" and verify key requirements`,
      `Complete required action before ${deadlines[0]?.date ?? "due date"}`,
    ];
    addDocument({ title: title.trim(), source: "Pasted Notice (Demo)", rawText: rawText.trim(), deadlines, actionItems });
    setTitle("");
    setRawText("");
    toast.success("Deadlines & action items extracted");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Document Reader</h1>
        <p className="text-sm text-muted-foreground">Extracts deadlines and action items from sample notices or pasted text.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Scan a Notice (Demo)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleExtract} className="space-y-3">
            <Input placeholder="Notice title (e.g., Bank KYC Renewal Notice)" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Textarea rows={3} placeholder="Paste notice text with dates and requirements..." value={rawText} onChange={(e) => setRawText(e.target.value)} />
            <Button type="submit">Extract Deadlines & Actions</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        {state.documents.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{doc.source}</Badge>
                <span className="text-xs text-muted-foreground">{doc.uploadedAt}</span>
              </div>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="size-4 text-primary" />
                {doc.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">{doc.rawText}</p>
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  <CalendarClock className="size-3.5" /> Extracted Deadlines
                </p>
                {doc.deadlines.map((d, i) => (
                  <div key={i} className="flex justify-between rounded-md border px-3 py-1.5 text-xs">
                    <span>{d.label}</span>
                    <span className="font-semibold">{d.date}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  <CheckSquare className="size-3.5" /> Action Items
                </p>
                {doc.actionItems.map((act, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 text-xs">
                    <span>• {act}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        addTask({ title: act, dueDate: doc.deadlines[0]?.date ?? "2026-12-05", priority: "high", status: "todo", category: "Document" });
                        toast.success("Added to Smart Task Manager");
                      }}
                    >
                      <Plus className="mr-1 size-3" /> Task
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}