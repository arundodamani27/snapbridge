
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  try {
    // Protect the cleanup endpoint.
    const secret = process.env.CRON_SECRET;
    const authorization = request.headers.get("authorization");

    if (!secret || authorization !== `Bearer ${secret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const now = new Date().toISOString();

    // Find expired records.
    const { data: expiredFiles, error: fetchError } =
      await supabaseAdmin
        .from("temporary_files")
        .select("id, file_path, expires_at")
        .lt("expires_at", now);

    if (fetchError) {
      throw fetchError;
    }

    let deleted = 0;
    const failed: string[] = [];

    for (const file of expiredFiles ?? []) {
      // Remove the file from Supabase Storage first.
      const { data: removedFiles, error: storageError } =
        await supabaseAdmin.storage
          .from("temp-files")
          .remove([file.file_path]);

      if (storageError) {
        console.error(
          `Storage deletion failed for record ${file.id}:`,
          storageError.message
        );

        failed.push(file.id);
        continue;
      }

      // Don't delete the database record if Storage didn't
      // confirm removal of the expected object.
      const objectRemoved = removedFiles?.some(
        (item) => item.name === file.file_path
      );

      if (!objectRemoved) {
        console.error(
          `Storage did not confirm deletion for record ${file.id}`
        );

        failed.push(file.id);
        continue;
      }

      // Delete only this expired database record.
      const { data: deletedRows, error: deleteError } =
        await supabaseAdmin
          .from("temporary_files")
          .delete()
          .eq("id", file.id)
          .lt("expires_at", now)
          .select("id");

      if (deleteError) {
        console.error(
          `Database deletion failed for record ${file.id}:`,
          deleteError.message
        );

        failed.push(file.id);
        continue;
      }

      if (deletedRows && deletedRows.length > 0) {
        deleted++;
      }
    }

    return NextResponse.json({
      success: failed.length === 0,
      deleted,
      failed,
    });
  } catch (error) {
    console.error("Cleanup failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Cleanup failed",
      },
      { status: 500 }
    );
  }
}
