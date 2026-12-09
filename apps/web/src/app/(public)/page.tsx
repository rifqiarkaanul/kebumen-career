import { HomeShell } from "@/components/HomeShell";
import { fetchPublicJobs } from "@/lib/public-jobs";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { jobs } = await fetchPublicJobs({ limit: 6 });
  return <HomeShell initialJobs={jobs} />;
}
