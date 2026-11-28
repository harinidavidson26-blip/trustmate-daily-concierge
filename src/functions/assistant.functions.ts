import { createServerFn } from "@tanstack/react-start";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AgentToolAction {
  toolName: "create_task" | "queue_approval" | "add_bill_or_refund" | "none";
  summary: string;
  isSensitive: boolean;
  title: string;
  detail: string;
  dueDate: string;
  priority: "high" | "medium" | "low";
  actionType: "send_email" | "book_appointment" | "submit_form" | "payment" | "none";
  amount: number;
  kind: "bill" | "refund" | "none";
}

export interface AssistantReplyPayload {
  reply: string;
  plan: string[];
  toolActions: AgentToolAction[];
  error?: string;
}

interface AssistantRequestInput {
  messages: ChatHistoryTurn[];
  contextSummary: string;
  preferredLanguage: "bilingual" | "en" | "ta";
}

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "plan", "toolActions"],
  properties: {
    reply: {
      type: "string",
      description: "Helpful, concise response in the same language the user used (Tamil, English, or Tanglish). Never claim a sensitive action was already sent/paid/booked—state clearly if it was queued for Approval Center in demo mode.",
    },
    plan: {
      type: "array",
      items: { type: "string" },
      description: "2 to 4 short step-by-step plan items showing how you handled the request.",
    },
    toolActions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["toolName", "summary", "isSensitive", "title", "detail", "dueDate", "priority", "actionType", "amount", "kind"],
        properties: {
          toolName: { type: "string", enum: ["create_task", "queue_approval", "add_bill_or_refund", "none"] },
          summary: { type: "string" },
          isSensitive: { type: "boolean" },
          title: { type: "string" },
          detail: { type: "string" },
          dueDate: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
          actionType: { type: "string", enum: ["send_email", "book_appointment", "submit_form", "payment", "none"] },
          amount: { type: "number" },
          kind: { type: "string", enum: ["bill", "refund", "none"] },
        },
      },
    },
  },
} as const;

export const runTrustMateAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: AssistantRequestInput) => data)
  .handler(async ({ data }): Promise<AssistantReplyPayload> => {
    const systemPrompt = [
      "You are TrustMate AI, a calm, trustworthy Personal AI Chief of Staff for everyday life.",
      "You fluently understand and reply in Tamil (தமிழ்), English, and Tanglish — always match the user's language.",
      "Follow strict agent rules:",
      "1. Always create a clear step-by-step plan (2-4 concise steps).",
      "2. For safe local actions (creating a task or tracking a bill/refund), emit toolName 'create_task' or 'add_bill_or_refund' with isSensitive: false.",
      "3. For SENSITIVE actions (sending emails, booking appointments, submitting forms, or making payments), NEVER claim they were completed. Emit toolName 'queue_approval' with isSensitive: true, the matching actionType, and a clear preview in 'detail' so the user can approve it in the Approval Center.",
      "4. Be honest about demo mode: external email/bank/calendar integrations are simulated with sample data.",
      `User preferred language setting: ${data.preferredLanguage}.`,
      `Current user workspace snapshot:\n${data.contextSummary}`,
    ].join("\n");

    const inputMessages = data.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const response = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: systemPrompt,
        input: inputMessages,
        text: {
          format: {
            type: "json_schema",
            name: "trustmate_agent_response",
            strict: true,
            schema: RESPONSE_SCHEMA,
          },
        },
      });

      let rawText = "";
      for (const item of response.output ?? []) {
        if (item.type === "message" && Array.isArray(item.content)) {
          for (const part of item.content) {
            if (part.type === "output_text" && typeof part.text === "string") {
              rawText += part.text;
            }
          }
        }
      }
      const parsed = JSON.parse(rawText) as AssistantReplyPayload;
      return {
        reply: parsed.reply || "I'm ready to help with your tasks, emails, bills, or schedule.",
        plan: Array.isArray(parsed.plan) ? parsed.plan : [],
        toolActions: Array.isArray(parsed.toolActions) ? parsed.toolActions : [],
      };
    } catch (err) {
      if (err instanceof GatewayError) {
        return {
          reply: "I couldn't reach the AI service right now. Please try again in a moment.",
          plan: ["Check AI Gateway availability"],
          toolActions: [],
          error: `${err.code}: ${err.message}`,
        };
      }
      return {
        reply: "Something went wrong while processing your request. Please try again.",
        plan: [],
        toolActions: [],
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  });