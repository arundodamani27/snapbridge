import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { accessCode } = await request.json();

    if (!accessCode) {
      return NextResponse.json(
        { error: "Access code required" },
        { status: 400 }
      );
    }

    const normalizedCode = String(accessCode)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);

    if (!normalizedCode) {
      return NextResponse.json(
        { error: "Invalid code" },
        { status: 400 }
      );
    }

    const { data: exactData, error: exactError } = await supabaseAdmin
      .from("temporary_files")
      .select("*")
      .eq("access_code", normalizedCode);

    if (exactError) {
      console.error("File access database error:", exactError.message);

      return NextResponse.json(
        { error: "Failed to look up access code" },
        { status: 500 }
      );
    }

    let data = [...(exactData ?? [])];

    if (data.length === 0) {
      const { data: caseInsensitiveData, error: caseInsensitiveError } =
        await supabaseAdmin
          .from("temporary_files")
          .select("*")
          .ilike("access_code", normalizedCode);

      if (caseInsensitiveError) {
        console.error(
          "File access database lookup fallback error:",
          caseInsensitiveError.message
        );
      }

      data = [...(caseInsensitiveData ?? [])];
    }

    const uniqueData = data.filter(
      (file, index, rows) =>
        rows.findIndex((candidate) => candidate.id === file.id) === index
    );

    if (!uniqueData || uniqueData.length === 0) {
      console.error("File access code not found:", normalizedCode);

      return NextResponse.json(
        { error: "Invalid code" },
        { status: 404 }
      );
    }

    const activeFiles = uniqueData.filter((file) => file.is_active !== false);

    if (activeFiles.length === 0) {
      return NextResponse.json(
        { error: "This share is no longer active." },
        { status: 410 }
      );
    }
    // Expiry check
    const firstFile = activeFiles[0];

    if (
      firstFile.expires_at &&
      new Date(firstFile.expires_at) < new Date()
    ) {
      const filePaths = activeFiles
        .map((file) => file.file_path)
        .filter((path): path is string => Boolean(path));

      const { error: storageError } = await supabaseAdmin.storage
        .from("temp-files")
        .remove(filePaths);

      if (storageError) {
        console.error(
          "Storage delete failed:",
          storageError.message
        );
      }

      await supabaseAdmin
        .from("temporary_files")
        .delete()
        .eq("access_code", normalizedCode);

      return NextResponse.json(
        { error: "File expired. Upload again." },
        { status: 410 }
      );
    }

    const files: {
      fileName: string;
      downloadUrl?: string;
    }[] = [];

    for (const file of activeFiles) {
      const {
        data: signedUrlData,
        error: signedUrlError,
      } = await supabaseAdmin.storage
        .from("temp-files")
        .createSignedUrl(file.file_path, 3600, {
          download: file.file_name,
        });

      if (signedUrlError) {
        continue;
      }

      files.push({
        fileName: file.file_name,
        downloadUrl: signedUrlData?.signedUrl,
      });
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Invalid code" },
        { status: 404 }
      );
    }
   
    // Mark accessed
    await supabaseAdmin
      .from("temporary_files")
      .update({
        is_accessed: true,
      })
      .eq("access_code", normalizedCode);

    return NextResponse.json({
      success: true,
      files,
    });

  } catch {
    return NextResponse.json(
      { error: "Request failed" },
      { status: 500 }
    );
  }
}