import type { Metadata } from "next";
import { OverviewClient } from "@/components/admin/OverviewClient";

export const metadata: Metadata = {
  title: "Overview · Admin",
};

export default function AdminOverviewPage() {
  return <OverviewClient />;
}
