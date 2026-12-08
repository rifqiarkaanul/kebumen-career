import type { Metadata } from "next";
import { JobsShell } from "@/components/JobsShell";

export const metadata: Metadata = {
  title: "Lowongan Kerja",
};

export default function JobsPage() {
  return <JobsShell />;
}
