import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useTrustMate, type Priority, type TaskStatus } from "@/lib/trustmate-store";
import { toast } from "sonner";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Smart Task Manager — TrustMate AI" },
      { name: "description", content: "Manage priorities, due dates, statuses, and completion checkboxes." },
      { property: "og:title", content: "Smart Task Manager — TrustMate AI" },
      { property: "og:description", content: "Organize everyday tasks with priorities and due dates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const { state, addTask, toggleTaskDone, updateTaskStatus, deleteTask } = useTrustMate();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("2026-12-05");
  const [priority, setPriority] = useState<Priority>("medium");
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), dueDate, priority, status: "todo", category: "Personal" });
    setTitle("");
    toast.success("Task added");
  };

  const filtered = state.tasks.filter((t) => (filter === "all" ? true : t.status === filter));

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Smart Task Manager</h1>
          <p className="text-sm text-muted-foreground">Track priorities, due dates, and completion status.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["all", "todo", "in_progress", "done"] as const).map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : f === "in_progress" ? "In Progress" : f === "todo" ? "To Do" : "Done"}
            </Button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Task</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-12">
            <Input
              className="sm:col-span-6"
              placeholder="What needs to get done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Input className="sm:col-span-3" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            <select
              aria-label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm sm:col-span-2"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <Button type="submit" className="sm:col-span-1">
              <Plus className="size-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-2.5">
        {filtered.map((task) => (
          <Card key={task.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <Checkbox checked={task.status === "done"} onCheckedChange={() => toggleTaskDone(task.id)} />
                <div>
                  <p className={`text-sm font-medium ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground">Due {task.dueDate} · {task.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={task.priority === "high" ? "destructive" : "secondary"}>{task.priority}</Badge>
                <select
                  aria-label="Task status"
                  value={task.status}
                  onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <Button variant="ghost" size="icon" onClick={() => deleteTask(task.id)} aria-label="Delete task">
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}