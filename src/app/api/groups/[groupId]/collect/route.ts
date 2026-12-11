import { NextRequest, NextResponse } from "next/server";
import { activityCollector } from "@/lib/engagement/container";
import { demoGroup } from "@/lib/engagement/demoGroup";
import { getCurrentUser } from "@/lib/engagement/fakeAuth";
import { canViewGroup } from "@/lib/engagement/access";

function daysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> },
) {
  const { groupId: raw } = await params;
  const groupId = Number(raw);

  if (!Number.isInteger(groupId) || groupId <= 0) {
    return NextResponse.json({ error: "Invalid group id" }, { status: 400 });
  }

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (!canViewGroup(user, groupId)) {
    return NextResponse.json({ error: "Not permitted for this group" }, { status: 403 });
  }

  const since = request.nextUrl.searchParams.get("since") ?? daysAgo(7);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) {
    return NextResponse.json({ error: "since must be YYYY-MM-DD" }, { status: 400 });
  }

  const result = await activityCollector.collectForGroup({ ...demoGroup, groupId }, since);

  return NextResponse.json(result, {
    status: result.status === "failed" ? 502 : 200,
  });
}