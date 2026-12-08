import { NextResponse } from "next/server";
import {
  createPublicSupabaseClient,
  createServerAdminSupabaseClient,
} from "@/lib/supabase";
import { ADMIN_COOKIE_NAME, recordAuditEvent } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Email dan password wajib diisi." } },
      { status: 400 }
    );
  }

  const publicClient = createPublicSupabaseClient();
  const adminClient = createServerAdminSupabaseClient();
  if (!publicClient || !adminClient) {
    return NextResponse.json(
      {
        error: {
          code: "CONFIG_MISSING",
          message: "Konfigurasi Supabase server belum lengkap.",
        },
      },
      { status: 503 }
    );
  }

  const { data, error } = await publicClient.auth.signInWithPassword({ email, password });
  if (error || !data.session || !data.user) {
    return NextResponse.json(
      { error: { code: "INVALID_CREDENTIALS", message: "Email atau password tidak valid." } },
      { status: 401 }
    );
  }

  // Verify explicit admin_users membership (authenticated non-admin is denied 403)
  const { data: adminRow } = await adminClient
    .from("admin_users")
    .select("role, active")
    .eq("user_id", data.user.id)
    .eq("active", true)
    .single();

  if (!adminRow) {
    return NextResponse.json(
      {
        error: {
          code: "FORBIDDEN",
          message: "Akun ini tidak terdaftar sebagai administrator aktif.",
        },
      },
      { status: 403 }
    );
  }

  await recordAuditEvent({
    actor: data.user.id,
    action: "admin.login",
    redactedChange: { role: adminRow.role },
  });

  const response = NextResponse.json({
    ok: true,
    role: adminRow.role,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, data.session.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
