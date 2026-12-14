import { NextRequest, NextResponse } from "next/server";
import { canViewGroup } from "@/lib/engagement/access";
import { getCurrentUser } from "@/lib/engagement/fakeAuth";
import { engagementService, seedDemoData } from "@/lib/engagement/container";
import { Statistic } from "@/lib/engagement/engagementService";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> },
) {
  await seedDemoData();

  const { groupId } = await params;
  const id = Number(groupId);

  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid group id" }, { status: 400 });
  }

  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  if (!canViewGroup(user, id)) {
    return NextResponse.json({ error: "You do not have access to this group" }, { status: 403 });
  }

  const url = request.nextUrl.searchParams;
  const statistic = (url.get("stat") ?? "commits") as Statistic;
  const from = url.get("from") ?? daysAgo(7);
  const to = url.get("to") ?? daysAgo(0);

  if (statistic !== "commits" && statistic !== "logins") {
    return NextResponse.json({ error: "Unknown statistic" }, { status: 400 });
  }

  if (from > to) {
    return NextResponse.json({ error: "Start date must be before end date" }, { status: 400 });
  }

  const data = await engagementService.getGroupActivity(id, statistic, from, to);
  return NextResponse.json(data);
}