import type { Metadata } from "next";
import { SubmitJobClient } from "@/components/SubmitJobClient";

export const metadata: Metadata = {
  title: "Kirim Lowongan",
  description:
    "Kirim informasi lowongan kerja resmi untuk perusahaan, UMKM, dan instansi di Kabupaten Kebumen.",
};

export default function SubmitJobPage() {
  return <SubmitJobClient />;
}
