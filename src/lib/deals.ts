export type DealStatus =
  "PENDING" | "DEPOSIT_VERIFIED" | "COMPLETED" | "REJECTED";
export type DealPaymentMethod =
  "MPESA" | "BANK_TRANSFER" | "FINANCING" | "CASH";
export type LeadStatus = "NEW" | "FOLLOWING_UP" | "CONVERTED" | "LOST";

export const DEAL_STATUS_LABEL: Record<DealStatus, string> = {
  PENDING: "Pending Manager Approval",
  DEPOSIT_VERIFIED: "Deposit Verified",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
};

export const DEAL_STATUS_STYLE: Record<DealStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  DEPOSIT_VERIFIED: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  COMPLETED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  REJECTED: "bg-red-500/15 text-red-700 dark:text-red-400",
};

export const PAYMENT_METHOD_LABEL: Record<DealPaymentMethod, string> = {
  MPESA: "M-Pesa",
  BANK_TRANSFER: "Bank transfer",
  FINANCING: "Financing",
  CASH: "Cash",
};

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: "New",
  FOLLOWING_UP: "Following up",
  CONVERTED: "Converted",
  LOST: "Lost",
};

export const isOpenDeal = (status: DealStatus) =>
  status === "PENDING" || status === "DEPOSIT_VERIFIED";

export type BrokerLeadStatus =
  | "NEW"
  | "CONTACTED"
  | "VIEWING_SCHEDULED"
  | "NEGOTIATING"
  | "SOLD"
  | "LOST";

export const BROKER_LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "VIEWING_SCHEDULED",
  "NEGOTIATING",
  "SOLD",
  "LOST",
] as const satisfies readonly BrokerLeadStatus[];

export const BROKER_LEAD_STATUS_LABEL: Record<BrokerLeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  VIEWING_SCHEDULED: "Viewing scheduled",
  NEGOTIATING: "Negotiating",
  SOLD: "Sold",
  LOST: "Lost",
};

export const BROKER_LEAD_STATUS_STYLE: Record<BrokerLeadStatus, string> = {
  NEW: "bg-primary/10 text-primary",
  CONTACTED: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  VIEWING_SCHEDULED: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  NEGOTIATING: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  SOLD: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  LOST: "bg-red-500/15 text-red-700 dark:text-red-400",
};

export const isOpenBrokerLead = (status: BrokerLeadStatus) =>
  status !== "SOLD" && status !== "LOST";
