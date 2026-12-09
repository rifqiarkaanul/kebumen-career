import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { JobSubmissionSchema, validateJobCandidate } from "@kebumen-career/domain";
import { createServerAdminSupabaseClient } from "@/lib/supabase";

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  const parsed = JobSubmissionSchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Data pengiriman lowongan belum lengkap atau tidak valid.",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const triage = validateJobCandidate({
    sourceApproved: true,
    title: data.title,
    companyName: data.companyName,
    location: data.district ? `${data.district}, ${data.location}` : data.location,
    description: data.description,
    applicationTarget: data.applicationTarget,
    deadlineLocalDate: data.deadlineLocalDate ?? null,
  });

  const initialStatus =
    triage.status === "rejected" || triage.status === "expired"
      ? "rejected"
      : triage.status === "needs_review"
        ? "quarantined"
        : "received";

  // Keep employer_contact_private out of the public/payload JSON blob
  const publicPayload = {
    companyName: data.companyName,
    title: data.title,
    location: data.location,
    district: data.district ?? null,
    employmentType: data.employmentType ?? null,
    educationLevel: data.educationLevel ?? null,
    salaryMin: data.salaryMin ?? null,
    salaryMax: data.salaryMax ?? null,
    description: data.description,
    applicationMethod: data.applicationMethod,
    applicationTarget: data.applicationTarget,
    deadlineLocalDate: data.deadlineLocalDate ?? null,
    triageStatus: triage.status,
    triageReasons: triage.reasonCodes,
  };

  const supabase = createServerAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: true,
        mode: "dry_run",
        submissionId: `dryrun-${crypto.randomUUID().slice(0, 8)}`,
        status: initialStatus,
        triageStatus: triage.status,
        message:
          "Validasi berhasil (mode dry-run). Saat Supabase aktif, kiriman akan masuk antrean verifikasi admin.",
      },
      { status: 201 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("job_submissions")
    .insert({
      employer_contact_private: data.employerContactPrivate,
      payload: publicPayload,
      status: initialStatus,
      attested_accurate_at: new Date().toISOString(),
    })
    .select("id, status")
    .single();

  if (error) {
    return NextResponse.json(
      { error: { code: "DB_ERROR", message: "Gagal menyimpan pengiriman lowongan." } },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      mode: "live",
      submissionId: inserted.id,
      status: inserted.status,
      triageStatus: triage.status,
      message:
        inserted.status === "rejected"
          ? "Lowongan tidak memenuhi kriteria wilayah/keamanan Kabupaten Kebumen."
          : "Lowongan berhasil diterima dan akan ditinjau tim Kebumen Career sebelum tayang.",
    },
    { status: 201 }
  );
}
