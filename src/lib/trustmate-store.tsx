import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Priority = "high" | "medium" | "low";
export type TaskStatus = "todo" | "in_progress" | "done";

export interface TaskItem {
  id: string;
  title: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  category: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: "appointment" | "meeting" | "deadline";
  confirmed: boolean;
}

export interface EmailItem {
  id: string;
  sender: string;
  senderEmail: string;
  subject: string;
  receivedAt: string;
  summary: string;
  body: string;
  suggestedReply: string;
  priority: Priority;
  replied: boolean;
}

export interface DocumentNotice {
  id: string;
  title: string;
  source: string;
  uploadedAt: string;
  rawText: string;
  deadlines: { label: string; date: string }[];
  actionItems: string[];
}

export interface BillRefundItem {
  id: string;
  title: string;
  vendor: string;
  kind: "bill" | "refund";
  amount: number;
  dueDate: string;
  status: "pending" | "paid" | "in_progress" | "refunded";
}

export interface ApprovalItem {
  id: string;
  actionType: "send_email" | "book_appointment" | "submit_form" | "payment";
  title: string;
  summary: string;
  preview: string;
  requestedBy: "AI Assistant" | "User";
  createdAt: string;
  status: "pending" | "approved" | "rejected";
  relatedId?: string;
}

export interface ActivityEntry {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  kind: "task" | "approval" | "ai" | "document" | "bill";
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  language: "bilingual" | "en" | "ta";
  requireApprovalForEmails: boolean;
  requireApprovalForPayments: boolean;
  requireApprovalForBookings: boolean;
}

export interface TrustMateState {
  tasks: TaskItem[];
  events: CalendarEvent[];
  emails: EmailItem[];
  documents: DocumentNotice[];
  bills: BillRefundItem[];
  approvals: ApprovalItem[];
  activity: ActivityEntry[];
  profile: UserProfile;
}

const STORAGE_KEY = "trustmate_ai_state_v1";

export const INITIAL_STATE: TrustMateState = {
  tasks: [
    { id: "t1", title: "Renew apartment lease & verify deposit clause", dueDate: "2026-12-02", priority: "high", status: "in_progress", category: "Housing" },
    { id: "t2", title: "Pay TANGEDCO electricity bill before late fee", dueDate: "2026-11-30", priority: "high", status: "todo", category: "Bills" },
    { id: "t3", title: "Follow up on IndiGo flight cancellation refund", dueDate: "2026-12-04", priority: "medium", status: "todo", category: "Refunds" },
    { id: "t4", title: "Prepare quarterly dental checkup insurance card", dueDate: "2026-12-05", priority: "low", status: "done", category: "Health" },
  ],
  events: [
    { id: "e1", title: "Dental Checkup — Dr. Kavitha Nair", date: "2026-11-30", time: "10:30 AM", location: "Apollo Dental, Adyar", type: "appointment", confirmed: true },
    { id: "e2", title: "Apartment Lease Renewal Signing", date: "2026-12-02", time: "04:00 PM", location: "Oakwood Residency Office", type: "meeting", confirmed: true },
    { id: "e3", title: "Electricity Bill Payment Cutoff", date: "2026-11-30", time: "11:59 PM", location: "Online Portal (Demo)", type: "deadline", confirmed: true },
  ],
  emails: [
    {
      id: "m1",
      sender: "Oakwood Residency Management",
      senderEmail: "leasing@oakwoodresidency.example",
      subject: "Action Required: 2027 Lease Renewal Confirmation",
      receivedAt: "Today, 9:15 AM",
      summary: "Requests confirmation of 12-month renewal by Dec 2 with a 4% rent adjustment.",
      body: "Dear Harini, your current lease expires on Dec 31, 2026. Please confirm renewal by Dec 2 to lock in the 4% renewal rate and keep your existing security deposit terms.",
      suggestedReply: "Hi Oakwood Team,\n\nThank you for sending the renewal notice. I would like to confirm the 12-month renewal under the existing security deposit terms. Could you please share the final agreement PDF for review?\n\nBest regards,\nHarini",
      priority: "high",
      replied: false,
    },
    {
      id: "m2",
      sender: "IndiGo Customer Support",
      senderEmail: "refunds@goindigo.example",
      subject: "Refund Case #IG-88421 — Processing Update",
      receivedAt: "Yesterday, 6:40 PM",
      summary: "Confirms ₹6,450 refund approved; asks to verify last 4 digits of original card if not credited by Dec 4.",
      body: "Hello Harini, your refund of ₹6,450 for PNR K9M2PL has been approved. It will reflect in 3–5 business days. Reply if you need a bank reference number.",
      suggestedReply: "Hello IndiGo Support,\n\nThanks for the update on Case #IG-88421. Please share the bank reference number (ARN) so I can track the ₹6,450 credit with my bank.\n\nRegards,\nHarini",
      priority: "medium",
      replied: false,
    },
    {
      id: "m3",
      sender: "Dr. Kavitha Nair Clinic",
      senderEmail: "care@apollodental.example",
      subject: "Appointment Reminder — Nov 30 at 10:30 AM",
      receivedAt: "Nov 27, 2:10 PM",
      summary: "Confirms routine dental checkup on Nov 30 and reminds to bring insurance ID.",
      body: "Dear Harini, this is a reminder for your appointment on Nov 30 at 10:30 AM. Please arrive 10 minutes early with your health insurance card.",
      suggestedReply: "Hi team, confirming I will be there on Nov 30 at 10:30 AM. Thank you!",
      priority: "low",
      replied: true,
    },
  ],
  documents: [
    {
      id: "d1",
      title: "TANGEDCO Bi-Monthly Electricity Notice",
      source: "Utility Notice (Sample PDF)",
      uploadedAt: "Today, 8:00 AM",
      rawText: "Consumer No: 09-412-008-1142. Billing Cycle: Oct–Nov 2026. Total Amount Due: ₹2,840. Due Date: 30 Nov 2026. Late payment surcharge of ₹150 applies after due date. Disconnection warning issued after 10 Dec 2026.",
      deadlines: [
        { label: "Standard payment due (no late fee)", date: "2026-11-30" },
        { label: "Final disconnection cutoff", date: "2026-12-10" },
      ],
      actionItems: [
        "Pay ₹2,840 via TANGEDCO portal before Nov 30",
        "Save payment receipt for monthly household expense log",
      ],
    },
    {
      id: "d2",
      title: "Oakwood Residency Lease Renewal Notice",
      source: "Housing Notice (Sample PDF)",
      uploadedAt: "Yesterday, 5:20 PM",
      rawText: "Tenant: Harini S. Unit 4B. Current lease ends 31 Dec 2026. Renewal confirmation required by 02 Dec 2026. Revised monthly rent: ₹28,500. Updated KYC ID copy must be submitted by 15 Dec 2026.",
      deadlines: [
        { label: "Renewal confirmation deadline", date: "2026-12-02" },
        { label: "Updated KYC submission", date: "2026-12-15" },
      ],
      actionItems: [
        "Reply to Oakwood Residency confirming 12-month renewal",
        "Upload updated address proof / KYC copy before Dec 15",
      ],
    },
  ],
  bills: [
    { id: "b1", title: "TANGEDCO Electricity Bill", vendor: "TANGEDCO", kind: "bill", amount: 2840, dueDate: "2026-11-30", status: "pending" },
    { id: "b2", title: "ACT Fibernet Broadband", vendor: "ACT Fibernet", kind: "bill", amount: 1199, dueDate: "2026-12-03", status: "pending" },
    { id: "b3", title: "IndiGo Flight Cancellation Refund", vendor: "IndiGo Airlines", kind: "refund", amount: 6450, dueDate: "2026-12-04", status: "in_progress" },
    { id: "b4", title: "Amazon Order Return Refund", vendor: "Amazon India", kind: "refund", amount: 1850, dueDate: "2026-11-26", status: "refunded" },
  ],
  approvals: [
    {
      id: "a1",
      actionType: "send_email",
      title: "Send Lease Renewal Confirmation Email",
      summary: "Reply to Oakwood Residency confirming 12-month lease renewal.",
      preview: "To: leasing@oakwoodresidency.example\nSubject: Re: Action Required: 2027 Lease Renewal Confirmation\nBody: Hi Oakwood Team, I would like to confirm the 12-month renewal under existing deposit terms...",
      requestedBy: "AI Assistant",
      createdAt: "Today, 10:05 AM",
      status: "pending",
      relatedId: "m1",
    },
    {
      id: "a2",
      actionType: "payment",
      title: "Pay TANGEDCO Electricity Bill (₹2,840)",
      summary: "Demo payment initiation for Consumer #09-412-008-1142 before Nov 30 cutoff.",
      preview: "Payee: TANGEDCO\nAmount: ₹2,840\nMethod: UPI AutoPay (Demo)\nNote: No real bank debit occurs in demo mode.",
      requestedBy: "AI Assistant",
      createdAt: "Today, 10:12 AM",
      status: "pending",
      relatedId: "b1",
    },
  ],
  activity: [
    { id: "act1", title: "Extracted 2 deadlines from TANGEDCO notice", detail: "Payment due Nov 30; disconnection cutoff Dec 10.", timestamp: "Today, 10:12 AM", kind: "document" },
    { id: "act2", title: "Queued lease renewal reply for approval", detail: "Waiting for your explicit confirmation before sending (Demo).", timestamp: "Today, 10:05 AM", kind: "approval" },
    { id: "act3", title: "Completed task: Dental insurance card", detail: "Marked done ahead of Nov 30 appointment.", timestamp: "Yesterday, 7:30 PM", kind: "task" },
  ],
  profile: {
    name: "Harini",
    email: "harini@trustmate.example",
    role: "Product Designer · Chennai",
    language: "bilingual",
    requireApprovalForEmails: true,
    requireApprovalForPayments: true,
    requireApprovalForBookings: true,
  },
};

interface TrustMateContextValue {
  state: TrustMateState;
  addTask: (task: Omit<TaskItem, "id">) => TaskItem;
  toggleTaskDone: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  addEvent: (event: Omit<CalendarEvent, "id">) => CalendarEvent;
  queueApproval: (item: Omit<ApprovalItem, "id" | "createdAt" | "status">) => ApprovalItem;
  resolveApproval: (id: string, decision: "approved" | "rejected") => void;
  addDocument: (doc: Omit<DocumentNotice, "id" | "uploadedAt">) => DocumentNotice;
  addBillOrRefund: (item: Omit<BillRefundItem, "id">) => BillRefundItem;
  updateProfile: (patch: Partial<UserProfile>) => void;
  resetDemoData: () => void;
}

const TrustMateContext = createContext<TrustMateContextValue | null>(null);

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function TrustMateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TrustMateState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TrustMateState;
        if (parsed && Array.isArray(parsed.tasks)) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const addTask = (task: Omit<TaskItem, "id">) => {
    const created: TaskItem = { ...task, id: `t_${Date.now()}` };
    setState((prev) => ({
      ...prev,
      tasks: [created, ...prev.tasks],
      activity: [
        { id: `act_${Date.now()}`, title: `Added task: ${created.title}`, detail: `Priority: ${created.priority} · Due ${created.dueDate}`, timestamp: nowLabel(), kind: "task" },
        ...prev.activity,
      ],
    }));
    return created;
  };

  const toggleTaskDone = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
      ),
    }));
  };

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }));
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  };

  const addEvent = (event: Omit<CalendarEvent, "id">) => {
    const created: CalendarEvent = { ...event, id: `e_${Date.now()}` };
    setState((prev) => ({
      ...prev,
      events: [...prev.events, created],
      activity: [
        { id: `act_${Date.now()}`, title: `Scheduled: ${created.title}`, detail: `${created.date} at ${created.time}`, timestamp: nowLabel(), kind: "ai" },
        ...prev.activity,
      ],
    }));
    return created;
  };

  const queueApproval = (item: Omit<ApprovalItem, "id" | "createdAt" | "status">) => {
    const created: ApprovalItem = {
      ...item,
      id: `a_${Date.now()}`,
      createdAt: `Today, ${nowLabel()}`,
      status: "pending",
    };
    setState((prev) => ({
      ...prev,
      approvals: [created, ...prev.approvals],
      activity: [
        { id: `act_${Date.now()}`, title: `Approval requested: ${created.title}`, detail: "Paused pending your explicit confirmation.", timestamp: nowLabel(), kind: "approval" },
        ...prev.activity,
      ],
    }));
    return created;
  };

  const resolveApproval = (id: string, decision: "approved" | "rejected") => {
    setState((prev) => {
      const target = prev.approvals.find((a) => a.id === id);
      if (!target || target.status !== "pending") return prev;
      let emails = prev.emails;
      let bills = prev.bills;
      if (decision === "approved" && target.actionType === "send_email" && target.relatedId) {
        emails = prev.emails.map((m) => (m.id === target.relatedId ? { ...m, replied: true } : m));
      }
      if (decision === "approved" && target.actionType === "payment" && target.relatedId) {
        bills = prev.bills.map((b) => (b.id === target.relatedId ? { ...b, status: "paid" } : b));
      }
      return {
        ...prev,
        emails,
        bills,
        approvals: prev.approvals.map((a) => (a.id === id ? { ...a, status: decision } : a)),
        activity: [
          {
            id: `act_${Date.now()}`,
            title: `${decision === "approved" ? "Approved (Demo)" : "Rejected"}: ${target.title}`,
            detail: decision === "approved" ? "Executed in demo mode with your confirmation." : "Action cancelled — nothing was executed.",
            timestamp: nowLabel(),
            kind: "approval",
          },
          ...prev.activity,
        ],
      };
    });
  };

  const addDocument = (doc: Omit<DocumentNotice, "id" | "uploadedAt">) => {
    const created: DocumentNotice = { ...doc, id: `d_${Date.now()}`, uploadedAt: `Today, ${nowLabel()}` };
    setState((prev) => ({
      ...prev,
      documents: [created, ...prev.documents],
      activity: [
        { id: `act_${Date.now()}`, title: `Analyzed document: ${created.title}`, detail: `Extracted ${created.deadlines.length} deadline(s) & ${created.actionItems.length} action(s).`, timestamp: nowLabel(), kind: "document" },
        ...prev.activity,
      ],
    }));
    return created;
  };

  const addBillOrRefund = (item: Omit<BillRefundItem, "id">) => {
    const created: BillRefundItem = { ...item, id: `b_${Date.now()}` };
    setState((prev) => ({
      ...prev,
      bills: [created, ...prev.bills],
      activity: [
        { id: `act_${Date.now()}`, title: `Tracked ${created.kind}: ${created.title}`, detail: `₹${created.amount.toLocaleString("en-IN")} · Due ${created.dueDate}`, timestamp: nowLabel(), kind: "bill" },
        ...prev.activity,
      ],
    }));
    return created;
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const resetDemoData = () => {
    setState(INITIAL_STATE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
  };

  return (
    <TrustMateContext.Provider
      value={{
        state,
        addTask,
        toggleTaskDone,
        updateTaskStatus,
        deleteTask,
        addEvent,
        queueApproval,
        resolveApproval,
        addDocument,
        addBillOrRefund,
        updateProfile,
        resetDemoData,
      }}
    >
      {children}
    </TrustMateContext.Provider>
  );
}

export function useTrustMate() {
  const ctx = useContext(TrustMateContext);
  if (!ctx) throw new Error("useTrustMate must be used within TrustMateProvider");
  return ctx;
}