import EngagementDashboard from "@/features/dashboard/EngagementDashboard";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  return <EngagementDashboard groupId={Number(groupId)} />;
}