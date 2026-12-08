import type { Metadata } from "next";
import { AutomationClient } from "@/components/admin/AutomationClient";

export const metadata: Metadata = {
  title: "Automation · Admin",
};

export default function AdminAutomationPage() {
  return <AutomationClient />;
}
