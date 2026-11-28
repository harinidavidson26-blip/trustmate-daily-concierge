import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, Clock, MapPin, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useTrustMate } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar & Appointment Planner — TrustMate AI" },
      { name: "description", content: "View upcoming appointments and request new bookings with approval guardrails." },
      { property: "og:title", content: "Calendar & Planner — TrustMate AI" },
      { property: "og:description", content: "Manage appointments, meetings, and deadlines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const { state, addEvent, queueApproval } = useTrustMate();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-12-06");
  const [time, setTime] = useState("11:00 AM");
  const [location, setLocation] = useState("");

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (state.profile.requireApprovalForBookings) {
      queueApproval({
        actionType: "book_appointment",
        title: `Book Appointment: ${title.trim()}`,
        summary: `Request external booking for ${date} at ${time}.`,
        preview: `Event: ${title.trim()}\nDate: ${date} at ${time}\nLocation: ${location || "TBD"}\nMode: Demo calendar booking`,
        requestedBy: "User",
      });
      toast.info("Sent to Approval Center for confirmation before booking (Demo)");
    } else {
      addEvent({ title: title.trim(), date, time, location: location || "Online", type: "appointment", confirmed: true });
      toast.success("Appointment added to demo calendar");
    }
    setTitle("");
    setLocation("");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Calendar & Appointment Planner</h1>
        <p className="text-sm text-muted-foreground">Sample schedule with approval-gated external appointment booking.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Book New Appointment (Demo)</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBook} className="grid gap-3 sm:grid-cols-12">
            <Input className="sm:col-span-4" placeholder="Appointment title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input className="sm:col-span-3" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Input className="sm:col-span-2" placeholder="Time" value={time} onChange={(e) => setTime(e.target.value)} />
            <Input className="sm:col-span-3" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
            <div className="flex items-center justify-between sm:col-span-12">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" />
                {state.profile.requireApprovalForBookings ? "Requires Approval Center confirmation before booking" : "Direct demo booking enabled"}
              </span>
              <Button type="submit">Schedule Appointment</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {state.events.map((ev) => (
          <Card key={ev.id}>
            <CardContent className="space-y-2.5 p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold">{ev.title}</h2>
                <Badge variant="secondary">{ev.type}</Badge>
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><CalendarDays className="size-3.5" />{ev.date}</span>
                <span className="flex items-center gap-1"><Clock className="size-3.5" />{ev.time}</span>
                <span className="flex items-center gap-1"><MapPin className="size-3.5" />{ev.location}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}