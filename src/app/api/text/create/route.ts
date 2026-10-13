import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const MAX_TEXT_LENGTH = 100_000;
const EXPIRY_MINUTES = 10;
const ONCE_BACKUP_HOURS = 24;
const generateAccessCode = customAlphabet(
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  6
);

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const { content, deletionMode } = body as {
      content?: unknown;
      deletionMode?: unknown;
    };

    if (typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "Please enter some text to share." },
        { status: 400 }
      );
    }

    if (content.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { error: "Text cannot exceed 100,000 characters." },
        { status: 413 }
      );
    }

    if (deletionMode !== "expiry" && deletionMode !== "once") {
      return NextResponse.json(
        { error: "Choose a valid deletion mode." },
        { status: 400 }
      );
    }

    const now = Date.now();

    // Expiry mode: 10 minutes.
    // One-time mode: delete after reading, with a 24-hour backup expiry.
    const expiresAt = new Date(
      now +
        (deletionMode === "expiry"
          ? EXPIRY_MINUTES * 60 * 1000
          : ONCE_BACKUP_HOURS * 60 * 60 * 1000)
    ).toISOString();

    // Retry in the unlikely event of a duplicate code.
    for (let attempt = 0; attempt < 5; attempt++) {
      const accessCode = generateAccessCode();

      const { data, error } = await supabaseAdmin
        .from("temporary_texts")
        .insert({
          access_code: accessCode,
          content,
          deletion_mode: deletionMode,
          expires_at: expiresAt,
          is_active: true,
        })
        .select("access_code, expires_at, deletion_mode")
        .single();

      if (!error && data) {
        return NextResponse.json(
          {
            success: true,
            accessCode: data.access_code,
            expiresAt: data.expires_at,
            deletionMode: data.deletion_mode,
          },
          {
            headers: { "Cache-Control": "no-store" },
          }
        );
      }

      if (error?.code !== "23505") {
        console.error("Text share creation failed:", error?.message);

        return NextResponse.json(
          { error: "Could not create the text share. Please try again." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: "Could not generate a unique code. Please try again." },
      { status: 500 }
    );
  } catch (error) {
    console.error("Text create route error:", error);

    return NextResponse.json(
      { error: "Invalid request or server error." },
      { status: 500 }
    );
  }
}