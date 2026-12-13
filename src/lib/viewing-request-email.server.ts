function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendViewingRequestDecisionEmail(input: {
  to: string;
  buyerName: string;
  yardName: string;
  vehicleName: string;
  accepted: boolean;
  note?: string | null;
}): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");

  const subject = input.accepted
    ? `Viewing accepted — ${input.vehicleName}`
    : `Viewing request update — ${input.vehicleName}`;
  const statusText = input.accepted
    ? "Your viewing request has been accepted."
    : "Your viewing request was declined or needs to be rescheduled.";
  const note = input.note?.trim()
    ? `<p><strong>Yard note:</strong> ${escapeHtml(input.note.trim())}</p>`
    : "";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from:
        process.env["RESEND_FROM_EMAIL"] ??
        "VroomLink <notifications@vroomlink.app>",
      to: [input.to],
      subject,
      html: `<p>Hello ${escapeHtml(input.buyerName)},</p><p>${statusText}</p><p><strong>Yard:</strong> ${escapeHtml(input.yardName)}<br/><strong>Vehicle:</strong> ${escapeHtml(input.vehicleName)}</p>${note}<p>Reply to this email if you need help.</p>`,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Viewing request email delivery failed (${response.status}).`,
    );
  }
}
