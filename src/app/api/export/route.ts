import { applicationsToCsv } from "~/lib/applications-csv";
import { parseListQuery } from "~/lib/list-query";
import { auth } from "~/server/auth";
import { buildOrder, buildWhere } from "~/server/applications/queries";
import { db } from "~/server/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Sign in required.", { status: 401 });
  }

  const url = new URL(request.url);
  const query = parseListQuery({
    q: url.searchParams.get("q"),
    group: url.searchParams.get("group"),
    from: url.searchParams.get("from"),
    to: url.searchParams.get("to"),
    sort: url.searchParams.get("sort"),
    dir: url.searchParams.get("dir"),
    page: "1",
  });

  const applications = await db.application.findMany({
    where: buildWhere(session.user.id, query),
    orderBy: buildOrder(query),
    select: {
      externalId: true,
      company: true,
      role: true,
      locationType: true,
      status: true,
      appliedAt: true,
      jobLink: true,
      applyLink: true,
      keyRequirements: true,
      answersNotes: true,
      coverLetter: true,
    },
  });

  const csv = applicationsToCsv(applications);
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applications-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
