import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createPublicSupabaseClient,
  createServerAdminSupabaseClient,
} from "./supabase";

export const ADMIN_COOKIE_NAME = "kc_admin_access_token";

export interface AdminSession {
  userId: string;
  email: string;
  role: "owner" | "admin";
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const publicClient = createPublicSupabaseClient();
  const adminClient = createServerAdminSupabaseClient();
  if (!publicClient || !adminClient) return null;

  const { data: userData, error: userErr } = await publicClient.auth.getUser(token);
  if (userErr || !userData?.user) return null;

  // Explicit RBAC check against public.admin_users (never trust user metadata)
  const { data: adminRow, error: roleErr } = await adminClient
    .from("admin_users")
    .select("role, active")
    .eq("user_id", userData.user.id)
    .eq("active", true)
    .single();

  if (roleErr || !adminRow) return null;

  return {
    userId: userData.user.id,
    email: userData.user.email ?? "admin",
    role: adminRow.role as "owner" | "admin",
  };
}

export async function requireAdminApi(): Promise<
  { ok: true; session: AdminSession } | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "UNAUTHORIZED",
            message: "Autentikasi administrator aktif diperlukan.",
          },
        },
        { status: 401 }
      ),
    };
  }
  return { ok: true, session };
}

export async function recordAuditEvent(params: {
  actor: string;
  action: string;
  targetId?: string;
  redactedChange?: Record<string, unknown>;
  correlationId?: string;
}): Promise<void> {
  const adminClient = createServerAdminSupabaseClient();
  if (!adminClient) return;
  await adminClient.from("audit_events").insert({
    actor: params.actor,
    action: params.action,
    target_id: params.targetId ?? null,
    redacted_change: params.redactedChange ?? {},
    correlation_id: params.correlationId ?? null,
  });
}
