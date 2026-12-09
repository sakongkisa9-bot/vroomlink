import { createFileRoute } from "@tanstack/react-router";
import {
  assertLogbookWorker,
  getLogbookActor,
  isSameSitePost,
  isUuid,
} from "@/lib/logbook-api.server";
import { withRailwayTransaction } from "@/lib/railway.server";

async function deleteUnlinkedLogbook({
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
    return Response.json({ error: "Logbook not found." }, { status: 404 });
  const actor = await getLogbookActor(request);
  if (!actor)
    return Response.json({ error: "Sign in to continue." }, { status: 401 });

  try {
    const deleted = await withRailwayTransaction(
      { userId: actor.userId, workerEmail: actor.email },
      async (transaction) => {
        const [file] = await transaction<{ yard_id: string }[]>`
          select yard_id from private_logbook_files where id = ${params.id}
        `;
        if (!file) return false;
        const worker = await assertLogbookWorker(
          transaction,
          file.yard_id,
          actor.userId,
          actor.email,
        );
        if (!worker) throw new Error("LOGBOOK_ACCESS_DENIED");
        const [row] = await transaction<{ id: string }[]>`
          delete from private_logbook_files f
          where f.id = ${params.id}
            and not exists (
              select 1 from cars c
              where c.dealer_id = f.yard_id
                and c.logbook_file_url = ${`/api/logbooks/${params.id}`}
            )
          returning f.id
        `;
        return Boolean(row);
      },
    );
    if (!deleted)
      return Response.json(
        { error: "Logbook not found or already attached to a vehicle." },
        { status: 404 },
      );
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED")
      return Response.json(
        { error: "Owner or manager access is required." },
        { status: 403 },
      );
    console.error("Private logbook cleanup failed", error);
    return Response.json(
      { error: "Could not clean up the logbook upload." },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/logbooks/$id")({
  server: {
    handlers: {
      DELETE: deleteUnlinkedLogbook,
    },
  },
});
