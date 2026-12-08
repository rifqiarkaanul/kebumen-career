import type { Metadata } from "next";
import { RunDetailClient } from "@/components/admin/RunDetailClient";

export const metadata: Metadata = {
  title: "Execution Detail · Admin",
};

export default async function AdminRunDetailPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;
  return <RunDetailClient runId={runId} />;
}
