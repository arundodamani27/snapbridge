import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    const accessCode =
      body &&
      typeof body === "object" &&
      "accessCode" in body &&
      typeof body.accessCode === "string"
        ? body.accessCode.trim().toUpperCase()
        : "";

    if (!/^[A-Z0-9_-]{6}$/.test(accessCode)) {
      return jsonResponse(
        { error: "Enter a valid six-character access code." },
        400
      );
    }

    const { data: share, error } = await supabaseAdmin
      .from("temporary_texts")
      .select(
        "id, content, deletion_mode, expires_at, is_active"
      )
      .eq("access_code", accessCode)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      console.error("Text lookup failed:", error.message);

      return jsonResponse(
        { error: "Could not retrieve the shared text." },
        500
      );
    }

    if (!share) {
      return jsonResponse(
        { error: "Text not found, already read, or deleted." },
        404
      );
    }

    const now = new Date();

    if (new Date(share.expires_at).getTime() <= now.getTime()) {
      // Remove expired text and make its code unusable.
      const { error: deleteError } = await supabaseAdmin
        .from("temporary_texts")
        .delete()
        .eq("id", share.id);

      if (deleteError) {
        console.error("Expired text cleanup failed:", deleteError.message);
      }

      return jsonResponse(
        { error: "This shared text has expired." },
        410
      );
    }

    if (share.deletion_mode === "once") {
      /*
       * Atomically claim the share. Only one request can change
       * an active row to inactive and receive the text.
       */
      const { data: claimed, error: claimError } = await supabaseAdmin
        .from("temporary_texts")
        .update({ is_active: false })
        .eq("id", share.id)
        .eq("is_active", true)
        .gt("expires_at", now.toISOString())
        .select("id, content, expires_at")
        .maybeSingle();

      if (claimError) {
        console.error("One-time read failed:", claimError.message);

        return jsonResponse(
          { error: "Could not retrieve the shared text." },
          500
        );
      }

      if (!claimed) {
        return jsonResponse(
          { error: "This text has already been read or expired." },
          410
        );
      }

      // Delete the stored content after successfully claiming it.
      const { error: deleteError } = await supabaseAdmin
        .from("temporary_texts")
        .delete()
        .eq("id", claimed.id);

      if (deleteError) {
        // The row is already inactive, so it cannot be read again.
        console.error("Consumed text cleanup failed:", deleteError.message);
      }

      return jsonResponse({
        success: true,
        text: claimed.content,
        deletionMode: "once",
        expiresAt: claimed.expires_at,
      });
    }

    // Expiry mode allows repeated reads until expiration.
    return jsonResponse({
      success: true,
      text: share.content,
      deletionMode: "expiry",
      expiresAt: share.expires_at,
    });
  } catch (error) {
    console.error("Text read route error:", error);

    return jsonResponse(
      { error: "Invalid request or server error." },
      500
    );
  }
}