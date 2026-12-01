import { Suspense } from "react";
import EngagementDashboard from "@/features/dashboard/EngagementDashboard";

async function DashboardContent({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  return <EngagementDashboard groupId={Number(groupId)} />;
}

export default function DashboardPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading dashboard…</p>}>
      <DashboardContent params={params} />
    </Suspense>
  );
}