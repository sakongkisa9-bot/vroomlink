import { createFileRoute } from "@tanstack/react-router";
import {
  assertLogbookWorker,
  getLogbookActor,
  isSameSitePost,
  isUuid,
} from "@/lib/logbook-api.server";
import { withRailwayTransaction } from "@/lib/railway.server";

const statuses = [
  "awaiting_clearance",
  "ready_for_tims",
  "transferred",
] as const;

async function updateTransferStatus({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  if (!isSameSitePost(request))
    return Response.json(
      { error: "Cross-site requests are not allowed." },
      { status: 403 },
    );
  if (!isUuid(params.id))
    return Response.json({ error: "Sale not found." }, { status: 404 });
  const actor = await getLogbookActor(request);
  if (!actor)
    return Response.json({ error: "Sign in to continue." }, { status: 401 });

  let status: unknown;
  try {
    status = ((await request.json()) as { status?: unknown }).status;
  } catch {
    return Response.json(
      { error: "Choose a valid transfer status." },
      { status: 400 },
    );
  }
  if (!statuses.includes(status as (typeof statuses)[number]))
    return Response.json(
      { error: "Choose a valid transfer status." },
      { status: 400 },
    );

  try {
    const updated = await withRailwayTransaction(
      { userId: actor.userId, workerEmail: actor.email },
      async (transaction) => {
        const [sale] = await transaction<{ yard_id: string }[]>`
          select yard_id from vehicle_sales where id = ${params.id}
        `;
        if (!sale) return false;
        const worker = await assertLogbookWorker(
          transaction,
          sale.yard_id,
          actor.userId,
        );
        if (!worker) throw new Error("LOGBOOK_ACCESS_DENIED");
        const [row] = await transaction<{ id: string }[]>`
          update vehicle_sales
          set logbook_transfer_status = ${status as (typeof statuses)[number]}
          where id = ${params.id} and yard_id = ${sale.yard_id}
          returning id
        `;
        return Boolean(row);
      },
    );
    if (!updated)
      return Response.json({ error: "Sale not found." }, { status: 404 });
    return Response.json({ message: "Transfer status updated." });
  } catch (error) {
    if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED")
      return Response.json(
        { error: "Owner or manager access is required." },
        { status: 403 },
      );
    console.error("Could not update logbook transfer status", error);
    return Response.json(
      { error: "Could not update transfer status." },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/sales/$id/logbook-transfer")({
  server: { handlers: { PATCH: updateTransferStatus } },
});
