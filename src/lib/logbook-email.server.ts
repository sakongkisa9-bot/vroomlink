function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ]!,
  );
}

export async function sendLogbookOtpEmail(input: {
  to: string;
  otp: string;
  yardName: string;
  vehicleName: string;
  requestedByName: string;
  requestedByEmail: string;
}) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");

  const rows: [string, string][] = [
    ["Yard", input.yardName],
    ["Vehicle", input.vehicleName],
    ["Requested by", `${input.requestedByName} (${input.requestedByEmail})`],
  ];
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#142d2b"><h1>Logbook download verification</h1><p>A yard worker requested a logbook download. Share this one-time code only with the requester.</p><p style="font-size:30px;font-weight:700;letter-spacing:8px">${escapeHtml(input.otp)}</p><p>This code expires in 10 minutes and can be used once.</p><table>${rows.map(([label, value]) => `<tr><td style="padding:8px;color:#607772">${escapeHtml(label)}</td><td style="padding:8px;font-weight:600">${escapeHtml(value)}</td></tr>`).join("")}</table><p>If you did not expect this request, do not share the code.</p></body></html>`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from:
        process.env["RESEND_FROM_EMAIL"] ??
        "VroomLink Security <billing@vroomlink.co.ke>",
      to: [input.to],
      subject: `Logbook download OTP · ${input.vehicleName}`,
      html,
    }),
  });
  if (!response.ok)
    throw new Error(`Logbook OTP email delivery failed (${response.status}).`);
}
