import { createFileRoute } from "@tanstack/react-router";
import {
  completeBillingAttempt,
  failBillingAttempt,
  findMpesaAttempt,
  isMpesaSimulationEnabled,
} from "@/lib/billing.server";

function callbackItems(value: unknown) {
  if (!Array.isArray(value)) return new Map<string, unknown>();
  return new Map(
    value
      .filter(
        (entry): entry is { Name: string; Value?: unknown } =>
          typeof entry === "object" &&
          entry !== null &&
          "Name" in entry &&
          typeof entry.Name === "string",
      )
      .map((entry) => [entry.Name, entry.Value]),
  );
}

async function handleMpesaCallback({ request }: { request: Request }) {
  try {
    if (
      request.headers.get("x-vroomlink-sandbox-simulation") === "1" &&
      !isMpesaSimulationEnabled()
    )
      return Response.json(
        { ResultCode: 1, ResultDesc: "Sandbox simulation is disabled" },
        { status: 403 },
      );
    const body = (await request.json()) as {
      Body?: {
        stkCallback?: {
          ResultCode?: number | string;
          CheckoutRequestID?: string;
          CallbackMetadata?: { Item?: unknown };
        };
      };
    };
    const callback = body.Body?.stkCallback;
    if (!callback?.CheckoutRequestID)
      return Response.json(
        { ResultCode: 1, ResultDesc: "Invalid callback" },
        { status: 400 },
      );
    const attempt = await findMpesaAttempt(callback.CheckoutRequestID);
    if (!attempt)
      return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });

    if (Number(callback.ResultCode) !== 0) {
      await failBillingAttempt("mpesa", attempt.id);
      return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }
    const items = callbackItems(callback.CallbackMetadata?.Item);
    const receipt = items.get("MpesaReceiptNumber");
    const amount = items.get("Amount");
    if (typeof receipt !== "string" || !receipt || typeof amount !== "number")
      return Response.json(
        { ResultCode: 1, ResultDesc: "Missing payment details" },
        { status: 400 },
      );
    await completeBillingAttempt({
      provider: "mpesa",
      attemptId: attempt.id,
      providerReference: receipt,
      amountKsh: amount,
    });
    return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (error) {
    console.error("M-Pesa billing callback processing failed", error);
    return Response.json(
      { ResultCode: 1, ResultDesc: "Callback processing failed" },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/webhooks/mpesa")({
  server: { handlers: { POST: handleMpesaCallback } },
});
