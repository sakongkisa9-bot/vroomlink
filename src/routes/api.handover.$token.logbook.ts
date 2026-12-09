import { createFileRoute } from "@tanstack/react-router";
import { logbookFileIdFromUrl } from "@/lib/logbook";
import { hashLogbookReleaseToken } from "@/lib/logbook-otp.server";
import { withRailwayTransaction } from "@/lib/railway.server";

const tokenPattern = /^[a-f0-9]{64}$/i;

async function downloadBuyerLogbook({ params }: { params: { token: string } }) {
  if (!tokenPattern.test(params.token))
    return Response.json(
      { error: "Handover link not found or expired." },
      { status: 404 },
    );
  try {
    const result = await withRailwayTransaction({}, async (transaction) => {
      const tokenHash = hashLogbookReleaseToken(params.token);
      await transaction`
        select set_config('app.logbook_release_token_hash', ${tokenHash.toString("hex")}, true)
      `;
      const [release] = await transaction<
        {
          id: string;
          yard_id: string;
          sale_id: string;
          logbook_file_url: string | null;
        }[]
      >`
        select r.id, r.yard_id, r.sale_id, c.logbook_file_url
        from logbook_release_otps r
        join vehicle_sales vs on vs.id = r.sale_id and vs.yard_id = r.yard_id
        join cars c on c.id = vs.car_id and c.dealer_id = vs.yard_id
        where r.token_hash = ${tokenHash}
          and vs.logbook_release_token = ${tokenHash.toString("hex")}
          and r.verified_at is not null and r.expires_at > now()
          and r.downloaded_at is null
        order by r.created_at desc limit 1 for update of r
      `;
      if (!release?.logbook_file_url) return null;
      const fileId = logbookFileIdFromUrl(release.logbook_file_url);
      if (!fileId) return null;
      const [file] = await transaction<
        { content_type: string; data: Buffer }[]
      >`
        select content_type, data from private_logbook_files
        where id = ${fileId} and yard_id = ${release.yard_id}
      `;
      if (!file) return null;
      const [consumed] = await transaction<{ id: string }[]>`
        update logbook_release_otps set downloaded_at = now()
        where id = ${release.id} and downloaded_at is null
          and verified_at is not null and expires_at > now()
        returning id
      `;
      return consumed ? { file, saleId: release.sale_id } : null;
    });
    if (!result)
      return Response.json(
        { error: "Handover link is invalid, expired, or already used." },
        { status: 404 },
      );
    const extension =
      result.file.content_type === "application/pdf"
        ? "pdf"
        : result.file.content_type === "image/jpeg"
          ? "jpg"
          : "png";
    return new Response(new Uint8Array(result.file.data), {
      headers: {
        "content-type": result.file.content_type,
        "content-disposition": `attachment; filename="official-logbook-${result.saleId}.${extension}"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Could not download buyer logbook", error);
    return Response.json(
      { error: "Could not download the official logbook." },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/handover/$token/logbook")({
  server: { handlers: { GET: downloadBuyerLogbook } },
});
