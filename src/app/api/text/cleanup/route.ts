import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "Cleanup is not configured." },
      { status: 500 }
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("temporary_texts")
    .delete()
    .lte("expires_at", new Date().toISOString())
    .select("id");

  if (error) {
    console.error("Text cleanup failed:", error.message);

    return NextResponse.json(
      { error: "Could not clean expired text." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    deletedCount: data?.length ?? 0,
  });
}