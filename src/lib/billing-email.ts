import { billingPlan, type PlanTier } from "./billing-plans";

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

export async function sendBillingReceipt(input: {
  to: string;
  invoiceNumber: string;
  yardName: string;
  planTier: PlanTier;
  amountKsh: number;
  paymentMethod: "mpesa" | "paystack";
  reference: string;
  periodStart: string;
  periodEnd: string;
  pendingApproval?: boolean;
}) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    console.error(
      "RESEND_API_KEY is not configured; invoice receipt email was not sent.",
    );
    return;
  }
  const origin = (
    process.env["BETTER_AUTH_URL"] ?? "https://vroomlink.co.ke"
  ).replace(/\/$/, "");
  const plan = billingPlan(input.planTier);
  const amount = new Intl.NumberFormat("en-KE").format(input.amountKsh);
  const rows: [string, string][] = [
    ["Invoice number", input.invoiceNumber],
    ["Yard", input.yardName],
    ["Plan", plan.name],
    ["Amount paid", `KSh ${amount}`],
    ["Payment method", input.paymentMethod === "mpesa" ? "M-Pesa" : "Card"],
    [
      input.paymentMethod === "mpesa"
        ? "M-Pesa receipt"
        : "Transaction reference",
      input.reference,
    ],
    [
      "Billing period",
      `${formatDate(input.periodStart)} to ${formatDate(input.periodEnd)}`,
    ],
  ];
  const statusMessage = input.pendingApproval
    ? "Your payment has been received. Enterprise activation is pending developer approval."
    : "Your subscription has been updated.";
  const html = `<!doctype html><html><body style="margin:0;background:#f3f7f6;font-family:Arial,sans-serif;color:#142d2b"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff;border:1px solid #dce8e5"><tr><td style="padding:28px 32px;background:#123d3a;color:#fff"><div style="font-size:22px;font-weight:700">VroomLink</div><div style="margin-top:8px;color:#b9e8dc">Payment receipt</div></td></tr><tr><td style="padding:30px 32px"><h1 style="margin:0 0 8px;font-size:23px">Thank you for your payment</h1><p style="margin:0 0 24px;color:#55706b">${escapeHtml(statusMessage)}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">${rows.map(([label, value]) => `<tr><td style="padding:11px 0;border-bottom:1px solid #e8efed;color:#607772;font-size:13px">${escapeHtml(label)}</td><td align="right" style="padding:11px 0;border-bottom:1px solid #e8efed;font-size:14px;font-weight:600">${escapeHtml(value)}</td></tr>`).join("")}</table><p style="margin:26px 0 0"><a href="${escapeHtml(origin)}/dealer?billing=history" style="display:inline-block;padding:12px 18px;background:#11796b;color:#fff;text-decoration:none;font-weight:700">View billing history</a></p></td></tr><tr><td style="padding:18px 32px;border-top:1px solid #e8efed;color:#738782;font-size:12px">VroomLink billing · Keep this email for your records.</td></tr></table></td></tr></table></body></html>`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:
          process.env["RESEND_FROM_EMAIL"] ??
          "VroomLink Billing <billing@vroomlink.co.ke>",
        to: [input.to],
        subject: `${input.invoiceNumber} · VroomLink payment receipt`,
        html,
      }),
    });
    if (!response.ok)
      console.error(
        "VroomLink invoice email delivery failed:",
        response.status,
        await response.text(),
      );
  } catch (error) {
    console.error("VroomLink invoice email delivery failed:", error);
  }
}
