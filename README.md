# TrustMate AI — Personal AI Staff

**Homingo Hack Days · Challenge A3: "A personal staff for everyone"**

TrustMate AI is a personal AI chief of staff for everyday life. It understands requests in
**Tamil (தமிழ்) and English**, turns them into a step-by-step plan, carries out safe actions
itself, and **pauses every sensitive action** — sending an email, booking an appointment,
submitting a form, making a payment — until you explicitly approve it.

> **Live app:** https://trustmate-daily-concierge.lovable.app
> Everything runs on realistic sample data in Demo Mode. No real email is sent, no real money moves.

---

## 1. Project overview

Most productivity apps give you a to-do list and leave you to do the thinking. TrustMate AI is
built the other way round: you describe what you want in your own words, and the AI acts as a
staff member who plans the work, does the parts that are safe, and brings the risky parts back
to you for a signature.

The workspace is a premium SaaS-style dashboard in a **navy blue, purple and white** theme with
a collapsible sidebar, polished cards, and smooth transitions. Ten screens cover one full
personal-workday loop:

`Dashboard → Briefing → AI Assistant → Tasks / Calendar / Emails / Documents / Bills → Approval Center → Settings`

Two rules shape the whole product:

1. **The agent always shows its plan.** Every assistant reply carries a numbered
   step-by-step plan and a collapsible tool card showing what the AI actually did.
2. **Nothing external happens without you.** Sensitive actions are queued as previews in the
   Approval Center, and the AI is instructed never to claim an action was completed when it
   was only queued.

All state (tasks, emails, notices, bills, approvals, chat history) is saved in your browser's
local storage, so the demo keeps your changes between visits and needs no account or server
database.

---

## 2. Problem statement — A3: A personal staff for everyone

Home life is a management job nobody hired you for. Bills with hidden due dates, lease and KYC
notices written in legal language, refund cases that need a follow-up email, appointments that
need confirming, and a hundred small decisions a day. Paid executive assistants solve this for
a small minority of people. Everyone else solves it with sticky notes, screenshots and memory.

Challenge A3 asks for **a personal staff for everyone**: an AI that behaves like a chief of
staff for ordinary people — taking instructions in the language they think in, planning the
work, and acting on their behalf **without ever taking a risky decision out of their hands**.

TrustMate AI answers that with an agent that is useful *and* auditable: it does the boring
80% of the work, and it never touches your inbox, your calendar or your money without a
yes from you.

---

## 3. Target users and the problem solved

| Who they are | What hurts today | What TrustMate AI changes |
| --- | --- | --- |
| Working professionals & students with household duties | Bills, renewals and refunds slip past deadlines | Deadlines surface on the dashboard, briefing and task list with priorities |
| Tamil-speaking users who mix Tamil and English | Most AI tools answer in English only | The assistant reads and replies in Tamil, English or Tanglish, and the briefing has a one-tap language switch |
| Renters, tenants and families handling paperwork | Notices bury the real deadline in paragraphs | The Document Reader pulls dates and action items out of notice text and turns them into tasks |
| Anyone who has been burned by "AI did something I didn't ask for" | Automation feels unsafe | Every sensitive action is a preview you approve or reject; rejecting executes nothing |
| People who can't afford a personal assistant | Executive support is a luxury | The same chief-of-staff behaviour is available in a browser, free of any real integration |

---

## 4. Main features

| Screen | What you can actually do |
| --- | --- |
| **Dashboard** (`/`) | Navy welcome banner with a personal greeting, four live stats (active tasks, pending approvals, upcoming events, bills due in ₹), the four nearest deadlines, and the five most recent activity entries. |
| **AI Assistant** (`/assistant`) | Chat in Tamil or English. Each reply shows a step-by-step plan and collapsible tool cards. Four quick prompts get you started. The conversation is saved in your browser; "New chat" clears it. |
| **Daily Briefing** (`/briefing`) | A one-glance morning summary — top priorities, items waiting for approval, next calendar events, bills and refunds — with an **English / தமிழ்** toggle. |
| **Smart Task Manager** (`/tasks`) | Add tasks with a due date and High/Medium/Low priority, filter by All / To Do / In Progress / Done, tick the completion checkbox, change status, delete. |
| **Calendar & Planner** (`/calendar`) | Sample appointments, meetings and deadlines with time and place. The booking form sends a new appointment to the Approval Center when the booking guardrail is on. |
| **Email Summary & Reply Drafting** (`/emails`) | A sample inbox of three realistic messages, each with an AI summary and a suggested reply. Edit the draft and queue it for approval instead of sending it. |
| **Document Reader** (`/documents`) | Two sample notices with extracted deadlines and action items, plus a form where you paste any notice text; dates are detected and turned into deadlines, and each action item has a "＋ Task" button. |
| **Bill & Refund Tracker** (`/bills`) | Pending-bill and expected-refund totals, four sample entries with status, and a "Pay (Approval)" button that queues a demo payment. |
| **Approval Center** (`/approvals`) | Every pending sensitive action with its full preview, plus **Reject** and **Approve & Execute (Demo)**. Decided items move to a decision history. |
| **Settings & Profile** (`/settings`) | Edit your display name and email, choose Bilingual / English / தமிழ், toggle the three approval guardrails, and restore the original sample data. |

**Agent behaviour, as implemented:** the assistant receives your message plus a live snapshot of
your workspace (open tasks, pending bills and refunds, pending approvals). It returns a
structured answer containing a reply, a 2–4 step plan, and a list of tool actions. Safe actions
(`create_task`, `add_bill_or_refund`) are applied to your workspace immediately; sensitive ones
(`queue_approval`) are only ever added to the Approval Center.

---

## 5. AI tools and technologies used

**AI layer**

| Piece | Where it lives |
| --- | --- |
| Lovable AI Gateway via `@lovable.dev/ai-gateway` (`generateResponse`) | `src/functions/assistant.functions.ts` |
| Model configured for the assistant: `openai/gpt-6-astra` | `src/functions/assistant.functions.ts` |
| Strict JSON-Schema structured output (`reply`, `plan`, `toolActions`) so the agent's answer is always machine-readable | `src/functions/assistant.functions.ts` |
| Agent system prompt: always plan, never claim a sensitive action was completed, be honest about Demo Mode, match the user's language | `src/functions/assistant.functions.ts` |
| AI Elements chat UI — conversation, messages, prompt input, shimmer "planning" state, tool cards with input/output | `src/components/ai-elements/` |
| Graceful fallback: if the AI service is unreachable, the chat says so plainly instead of inventing a result | `src/functions/assistant.functions.ts` |

**Application stack**

| Area | Technology |
| --- | --- |
| Framework | TanStack Start v1 (React 19 + TypeScript), SSR entry in `src/server.ts` |
| Routing | TanStack Router, file-based routes in `src/routes/` |
| Server logic | `createServerFn` server function for the assistant (POST) |
| Data layer | TanStack Query; app state in a React Context + browser `localStorage` |
| Styling | Tailwind CSS v4 with oklch design tokens in `src/styles.css` (navy, violet and white theme) |
| Components | shadcn/ui on Radix UI primitives, lucide-react icons, sonner toasts |
| Motion & text | `motion` for animation, `streamdown` for rendered assistant replies |
| Fonts | DM Sans (body) and Space Grotesk (display), loaded in `src/routes/__root.tsx` |
| Build & tooling | Vite, ESLint, Prettier, Vitest |

> No user accounts, no database server, and no real email, calendar or payment integration exist
> in this build — those are honest Demo Mode stand-ins using sample data.

---

## 6. Demo instructions

**Judges' 3-minute walkthrough**

1. **Open the app** at https://trustmate-daily-concierge.lovable.app — the dashboard greets you
   and shows live stats, the nearest deadlines and the activity history.
2. **Daily Briefing** — click **English / தமிழ்** to see the whole briefing switch language.
3. **AI Assistant** — click the quick prompt *"Prepare electricity bill payment approval"*
   (Tamil), or type your own in either language, for example:
   - `Add a high-priority task to renew my passport by Dec 12`
   - `Draft and queue an email reply to IndiGo asking for my refund ARN`
   The reply shows a numbered plan plus a tool card. Safe actions appear instantly in
   **Tasks**; sensitive ones only appear in **Approval Center**.
4. **Approval Center** — open the pending item and read its preview, then:
   - **Approve & Execute (Demo)** → the linked bill becomes *paid* or the email becomes *replied*, and the decision is logged;
   - **Reject** → nothing changes anywhere, and the history records the rejection.
5. **Documents** — paste any notice containing dates, press *Extract Deadlines & Actions*, then
   turn an action item into a task with the **＋ Task** button.
6. **Emails → Bills → Calendar** — edit a draft reply and queue it, press *Pay (Approval)* on a
   bill, and book an appointment; each one lands in the Approval Center rather than executing.
7. **Settings** — change the preferred language or switch off a guardrail, then press
   **Reset Demo Data** to restore the original sample workspace before the next demo.

**Talking points:** bilingual agent, visible planning, real tool execution for safe work,
human-in-the-loop approval for everything risky, and honest demo labelling.

---

## 7. Installation and run instructions

You need **Node.js** (with npm) — or **Bun** if you prefer it.

```sh
git clone <this-repository-url>
cd trustmate-ai
npm install
npm run dev
```

Open the URL the dev server prints (in this sandbox it is `http://localhost:8080`).

With Bun instead of npm:

```sh
bun install
bun run dev
```

Other useful scripts:

```sh
npm run build      # production build
npm run preview    # serve the production build locally
npm run test       # run the Vitest test suite
npm run lint       # ESLint
npm run format     # Prettier
```

Notes for a clean first run:

- The app opens with realistic sample data (tasks, emails, notices, bills, approvals) and needs
  **no login, API key or database setup on your side** — the AI gateway key is managed by Lovable.
- Your changes are stored in the browser (`localStorage`), so use **Settings → Reset Demo Data**
  or clear site data to start from the original sample workspace.
- If the AI service can't be reached, the assistant tells you so and no action is faked.

---

## 8. Safety and approval workflow

TrustMate AI is built around the idea that a personal AI must earn trust by *not* acting alone.

```
You ask
   ↓
TrustMate plans (2–4 visible steps)
   ↓
Is the action safe?                      Is it sensitive?
  create_task / add_bill_or_refund        send_email · book_appointment
   ↓                                      · submit_form · payment
Applied to your workspace                  Queued as a preview
immediately, and logged                    in the Approval Center
                                              ↓
                                    You Approve → runs in Demo Mode
                                    You Reject  → nothing is executed
```

Guarantees in this build:

- **Preview first.** Every queued action shows exactly what would happen — recipient, subject,
  body, payee, amount, date, location.
- **Explicit approval only.** Nothing runs until you press *Approve & Execute (Demo)*.
- **Rejection is real.** Rejecting changes no task, email or bill; the history records the choice.
- **No false claims.** The agent is instructed never to report a sensitive action as completed,
  and the UI labels every such item as a Demo preview.
- **User-set guardrails.** Settings can require approval before emails, payments or bookings.
- **Full audit trail.** Every action, approval and rejection is written to the activity history
  on the dashboard.

---

## 9. Future improvements

- **Real integrations** for Gmail/Outlook, Google Calendar, and a payment provider, each still
  behind the Approval Center.
- **Accounts and a real database** so the workspace syncs across devices instead of living in
  one browser.
- **PDF and photo upload with OCR** for the Document Reader, so a scanned notice works directly.
- **Voice input in Tamil**, plus replies read aloud.
- **Proactive reminders** and a scheduled morning briefing delivered by message or email.
- **Receipt and statement parsing** for automatic bill detection and refund tracking.
- **More languages and personas** (Telugu, Hindi, Malayalam) and a shared household mode.
- **Stronger safety checks**: per-action spending limits, allow-listed recipients, and a
  reversible "undo" window after approval.

---

## 10. Live app link

**https://trustmate-daily-concierge.lovable.app**

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8ee29c5d-c246-4dfc-bae7-9eb034f4b5f7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back
  into Lovable, ready for your next prompt.
