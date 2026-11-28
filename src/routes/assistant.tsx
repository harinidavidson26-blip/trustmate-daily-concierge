import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { RotateCcw, ShieldCheck } from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ai-elements/tool";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTrustMate } from "@/lib/trustmate-store";
import { runTrustMateAssistant, type AgentToolAction } from "@/functions/assistant.functions";
import trustmateLogo from "@/assets/trustmate-logo.png";

interface StoredMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  plan?: string[];
  tools?: {
    id: string;
    name: string;
    input: Record<string, unknown>;
    output: string;
    isSensitive: boolean;
  }[];
}

const CHAT_STORAGE_KEY = "trustmate_chat_messages_v1";

const QUICK_PROMPTS = [
  "Summarize my urgent tasks and bills due this week",
  "எனது மின்சார கட்டணத்தை செலுத்த அனுமதி தயார் செய் (Prepare electricity bill payment approval)",
  "Add a high-priority task to renew my passport by Dec 12",
  "Draft and queue an email reply to IndiGo asking for my refund ARN",
];

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant (Tamil & English) — TrustMate AI" },
      { name: "description", content: "Chat with TrustMate AI in Tamil or English to plan tasks, draft replies, and queue safe approvals." },
      { property: "og:title", content: "AI Assistant — TrustMate AI" },
      { property: "og:description", content: "Bilingual Tamil and English personal AI chief of staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  const { state, addTask, queueApproval, addBillOrRefund } = useTrustMate();
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState<"ready" | "submitted">("ready");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredMessage[];
        if (Array.isArray(parsed)) setMessages(parsed);
      }
    } catch {
      // Ignore
    }
    setHydrated(true);
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore
    }
  }, [messages, hydrated]);

  const executeToolActions = (actions: AgentToolAction[]) => {
    return actions
      .filter((a) => a.toolName !== "none")
      .map((a, idx) => {
        let output = a.summary;
        if (a.toolName === "create_task" && !a.isSensitive) {
          addTask({
            title: a.title || "New AI Task",
            dueDate: a.dueDate || "2026-12-05",
            priority: a.priority || "medium",
            status: "todo",
            category: "AI Staff",
          });
          output = `Created task "${a.title}" (due ${a.dueDate || "2026-12-05"}).`;
        } else if (a.toolName === "add_bill_or_refund" && !a.isSensitive) {
          addBillOrRefund({
            title: a.title || "Tracked Item",
            vendor: a.detail || "Demo Vendor",
            kind: a.kind === "refund" ? "refund" : "bill",
            amount: a.amount > 0 ? a.amount : 500,
            dueDate: a.dueDate || "2026-12-05",
            status: a.kind === "refund" ? "in_progress" : "pending",
          });
          output = `Logged ${a.kind} "${a.title}" for ₹${a.amount}.`;
        } else if (a.toolName === "queue_approval" || a.isSensitive) {
          queueApproval({
            actionType: a.actionType === "none" ? "submit_form" : a.actionType,
            title: a.title || "Sensitive Action",
            summary: a.summary || "Requires your explicit confirmation before execution.",
            preview: a.detail || a.summary,
            requestedBy: "AI Assistant",
          });
          output = `Queued in Approval Center (Demo): "${a.title}". Not executed until you approve.`;
        }
        return {
          id: `tool_${Date.now()}_${idx}`,
          name: a.toolName,
          input: { title: a.title, priority: a.priority, dueDate: a.dueDate, actionType: a.actionType, isSensitive: a.isSensitive },
          output,
          isSensitive: a.isSensitive,
        };
      });
  };

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || status === "submitted") return;

    const userMsg: StoredMessage = { id: `u_${Date.now()}`, role: "user", text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setStatus("submitted");

    const contextSummary = [
      `Open tasks (${state.tasks.filter((t) => t.status !== "done").length}): ${state.tasks.filter((t) => t.status !== "done").map((t) => `${t.title} [${t.priority}, due ${t.dueDate}]`).join("; ")}`,
      `Pending bills/refunds: ${state.bills.filter((b) => b.status !== "paid" && b.status !== "refunded").map((b) => `${b.title} ₹${b.amount} (${b.kind}, due ${b.dueDate})`).join("; ")}`,
      `Pending approvals: ${state.approvals.filter((a) => a.status === "pending").length}`,
    ].join("\n");

    try {
      const res = await runTrustMateAssistant({
        data: {
          messages: nextHistory.map((m) => ({ role: m.role, content: m.text })),
          contextSummary,
          preferredLanguage: state.profile.language,
        },
      });
      const executedTools = executeToolActions(res.toolActions ?? []);
      const assistantMsg: StoredMessage = {
        id: `a_${Date.now()}`,
        role: "assistant",
        text: res.reply,
        plan: res.plan,
        tools: executedTools,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `e_${Date.now()}`, role: "assistant", text: "Unable to reach TrustMate AI right now. Please try again." },
      ]);
    } finally {
      setStatus("ready");
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  };

  const handleSubmit = (message: PromptInputMessage) => {
    void sendText(message.text);
  };

  const handleReset = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_STORAGE_KEY);
    textareaRef.current?.focus();
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col p-4 md:p-6">
      <div className="mb-3 flex items-center justify-between gap-3 border-b pb-3">
        <div className="flex items-center gap-3">
          <img src={trustmateLogo} alt="TrustMate AI" width={36} height={36} className="size-9 rounded-lg object-contain" />
          <div>
            <h1 className="text-lg font-bold">TrustMate AI Assistant</h1>
            <p className="text-xs text-muted-foreground">Understands Tamil (தமிழ்) & English · Sensitive actions require your approval</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/approvals">
              <ShieldCheck className="mr-1.5 size-4 text-primary" />
              Approvals ({state.approvals.filter((a) => a.status === "pending").length})
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleReset} disabled={messages.length === 0}>
            <RotateCcw className="mr-1.5 size-4" />
            New chat
          </Button>
        </div>
      </div>

      <Conversation className="flex-1">
        <ConversationContent className="gap-5 px-1">
          {messages.length === 0 ? (
            <div className="mx-auto my-auto flex max-w-xl flex-col items-center py-8 text-center">
              <img src={trustmateLogo} alt="TrustMate AI emblem" width={64} height={64} className="mb-4 size-16 object-contain" />
              <h2 className="text-xl font-bold">Vanakkam, {state.profile.name}! How can I help?</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Ask in English or தமிழ். I create a step-by-step plan, run safe actions, and queue sensitive actions for your approval.
              </p>
              <div className="mt-5 grid w-full gap-2 sm:grid-cols-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendText(q)}
                    className="rounded-xl border bg-card p-3 text-left text-xs font-medium transition-colors hover:border-primary/50 hover:bg-accent/40"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <Message key={m.id} from={m.role}>
                <MessageContent
                  className={
                    m.role === "user"
                      ? "bg-chat-user text-chat-user-foreground rounded-2xl px-4 py-3"
                      : "bg-transparent px-0 py-0 text-foreground"
                  }
                >
                  {m.role === "assistant" && m.plan && m.plan.length > 0 && (
                    <div className="mb-3 rounded-xl border bg-muted/40 p-3">
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary">Step-by-step plan</p>
                      <ol className="list-decimal space-y-1 pl-4 text-xs text-muted-foreground">
                        {m.plan.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {m.role === "assistant" && m.tools && m.tools.length > 0 && (
                    <div className="mb-3 space-y-2">
                      {m.tools.map((t) => (
                        <Tool key={t.id} defaultOpen={false}>
                          <ToolHeader
                            title={t.isSensitive ? `${t.name} (Approval Required)` : t.name}
                            type="dynamic-tool"
                            toolName={t.name}
                            state="output-available"
                          />
                          <ToolContent>
                            <ToolInput input={t.input} />
                            <ToolOutput output={t.output} errorText={undefined} />
                          </ToolContent>
                        </Tool>
                      ))}
                    </div>
                  )}

                  {m.role === "assistant" ? <MessageResponse>{m.text}</MessageResponse> : <p className="text-sm">{m.text}</p>}
                </MessageContent>
              </Message>
            ))
          )}

          {status === "submitted" && (
            <Message from="assistant">
              <MessageContent className="bg-transparent px-0 py-0">
                <Shimmer className="text-sm">Planning your request...</Shimmer>
              </MessageContent>
            </Message>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="pt-3">
        <PromptInput onSubmit={handleSubmit}>
          <PromptInputTextarea
            ref={textareaRef}
            placeholder="Ask TrustMate AI in English or தமிழ் (e.g., 'Remind me to pay ACT bill' or 'எனது பணிகளை சுருக்கமாக சொல்')..."
          />
          <PromptInputFooter className="justify-between">
            <Badge variant="secondary" className="text-xs font-normal">
              Demo Mode · Sensitive actions require approval
            </Badge>
            <PromptInputSubmit status={status} disabled={status === "submitted"} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}