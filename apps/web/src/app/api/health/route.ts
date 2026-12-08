import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "kebumen-career",
    timezone: process.env.APP_TIMEZONE || "Asia/Jakarta",
    publishingEnabled: process.env.PUBLISHING_ENABLED === "true",
    timestamp: new Date().toISOString(),
  });
}
