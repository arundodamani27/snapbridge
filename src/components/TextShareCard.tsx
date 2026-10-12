"use client";

import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  Check,
  ClipboardPaste,
  Copy,
  Flame,
  Link2,
  Loader2,
  Send,
  Timer,
  TriangleAlert,
} from "lucide-react";

type DeletionMode = "expiry" | "once";

type CreateResponse = {
  success?: boolean;
  accessCode?: string;
  expiresAt?: string;
  deletionMode?: DeletionMode;
  error?: string;
};

const MAX_CHARS = 100_000;

const OPTIONS: {
  value: DeletionMode;
  title: string;
  desc: string;
  icon: typeof Timer;
}[] = [
  {
    value: "expiry",
    title: "Expires in 10 minutes",
    desc: "Can be read multiple times until it expires.",
    icon: Timer,
  },
  {
    value: "once",
    title: "Burn after reading",
    desc: "Deleted after the first read. Unread shares expire in 24 hours.",
    icon: Flame,
  },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4fffb0]/60";

function useCountdown(expiresAt: string, enabled: boolean) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled || !expiresAt) {
      return undefined;
    }

    const target = new Date(expiresAt).getTime();
    const tick = () => setLeft(Math.max(0, target - Date.now()));

    tick();
    const id = window.setInterval(tick, 1000);

    return () => window.clearInterval(id);
  }, [expiresAt, enabled]);

  return left;
}

function formatMs(ms: number) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function TextShareCard() {
  const [content, setContent] = useState("");
  const [deletionMode, setDeletionMode] = useState<DeletionMode>("expiry");
  const [accessCode, setAccessCode] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  const timeLeft = useCountdown(expiresAt, deletionMode === "expiry");

  const shareUrl =
    typeof window !== "undefined" && accessCode
      ? `${window.location.origin}/receive-text?code=${encodeURIComponent(
          accessCode
        )}`
      : "";

  const nearLimit = content.length > MAX_CHARS * 0.9;

  async function copyText(value: string, type: "code" | "link") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setError("Copy failed. Please copy it manually.");
    }
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      setContent((prev) => (prev + text).slice(0, MAX_CHARS));
    } catch {
      setError("Couldn't read the clipboard. Paste with Ctrl/Cmd+V instead.");
    }
  }

  async function createShare() {
    if (!content.trim()) {
      setError("Enter some text before sharing.");
      return;
    }
    if (content.length > MAX_CHARS) {
      setError("Text cannot exceed 100,000 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setAccessCode("");
    setExpiresAt("");
    setCopied(null);

    try {
      const response = await fetch("/api/text/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, deletionMode }),
      });
      const data: CreateResponse = await response.json();

      if (!response.ok || !data.success || !data.accessCode) {
        throw new Error(data.error || "Could not create text share.");
      }

      setAccessCode(data.accessCode);
      setExpiresAt(data.expiresAt || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Text sharing failed.");
    } finally {
      setLoading(false);
    }
  }

  function startNewShare() {
    setAccessCode("");
    setExpiresAt("");
    setError("");
    setCopied(null);
    setContent("");
  }

  return (
    <section className="w-full rounded-2xl border border-[#2a2a38] bg-[#111119]/90 p-5 text-white shadow-[0_20px_80px_rgba(79,255,176,0.08)] backdrop-blur-sm sm:p-6">
      {!accessCode ? (
        <>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="shared-text" className="text-sm font-medium text-[#dcd8ea]">
              Your text
            </label>
            <button
              type="button"
              onClick={pasteFromClipboard}
              disabled={loading}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-[#8f8aa6] transition hover:text-[#4fffb0] ${focusRing}`}
            >
              <ClipboardPaste size={14} />
              Paste
            </button>
          </div>

          <textarea
            id="shared-text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") createShare();
            }}
            placeholder="Type or paste your text here..."
            maxLength={MAX_CHARS}
            rows={8}
            disabled={loading}
            className="w-full resize-y rounded-xl border border-[#2a2a38] bg-[#0b0b12] p-3 text-sm leading-6 text-white outline-none transition placeholder:text-[#6e6a80] focus:border-[#4fffb0] focus:ring-2 focus:ring-[#4fffb0]/20 disabled:opacity-60"
          />

          <div className="mt-2 flex items-center justify-between text-xs text-[#8f8aa6]">
            <span>Plain text only</span>
            <span className={nearLimit ? "text-amber-400" : ""}>
              {content.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>
          </div>

          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-medium text-[#dcd8ea]">
              When should it be deleted?
            </legend>

            <div className="grid gap-3 sm:grid-cols-2">
              {OPTIONS.map(({ value, title, desc, icon: Icon }) => (
                <label
                  key={value}
                  className="group relative flex cursor-pointer gap-3 rounded-xl border border-[#2a2a38] bg-[#0b0b12]/60 p-3 transition hover:border-[#4fffb0]/40 has-checked:border-[#4fffb0] has-checked:bg-[#4fffb0]/5 has-focus-visible:ring-2 has-focus-visible:ring-[#4fffb0]/60"
                >
                  <input
                    type="radio"
                    name="text-deletion-mode"
                    value={value}
                    checked={deletionMode === value}
                    onChange={() => setDeletionMode(value)}
                    disabled={loading}
                    className="sr-only"
                  />
                  <Icon
                    size={18}
                    className="mt-0.5 shrink-0 text-[#8f8aa6] group-has-checked:text-[#4fffb0]"
                  />
                  <span>
                    <span className="block text-sm font-medium">{title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[#8f8aa6]">
                      {desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            onClick={createShare}
            disabled={loading || !content.trim()}
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4fffb0] px-4 py-3.5 font-semibold text-[#07130e] transition duration-150 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:hover:-translate-y-0.5 ${focusRing}`}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            {loading ? "Creating share..." : "Generate access code"}
          </button>
          <p className="mt-2 text-center text-xs text-[#6e6a80]">
            or press Ctrl/Cmd + Enter
          </p>
        </>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="rounded-2xl border border-[#4fffb0]/30 bg-[#4fffb0]/5 p-4 text-center sm:text-left">
              <p className="text-sm text-[#8f8aa6]">Your access code</p>
              <p className="my-2 select-all break-all font-mono text-3xl font-bold tracking-[0.2em] text-[#4fffb0] sm:text-4xl">
                {accessCode}
              </p>

              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  onClick={() => copyText(accessCode, "code")}
                  className={`inline-flex items-center gap-2 rounded-lg border border-[#2a2a38] bg-[#0b0b12] px-3 py-2 text-sm transition hover:border-[#4fffb0] hover:text-[#4fffb0] ${focusRing}`}
                >
                  {copied === "code" ? <Check size={16} /> : <Copy size={16} />}
                  {copied === "code" ? "Copied" : "Copy code"}
                </button>
                <button
                  type="button"
                  onClick={() => copyText(shareUrl, "link")}
                  className={`inline-flex items-center gap-2 rounded-lg border border-[#2a2a38] bg-[#0b0b12] px-3 py-2 text-sm transition hover:border-[#4fffb0] hover:text-[#4fffb0] ${focusRing}`}
                >
                  {copied === "link" ? <Check size={16} /> : <Link2 size={16} />}
                  {copied === "link" ? "Link copied" : "Copy link"}
                </button>
              </div>
            </div>

            <div className="mx-auto flex flex-col items-center">
              <div className="rounded-xl bg-white p-3 shadow-lg shadow-[#4fffb0]/10">
                <QRCodeCanvas value={shareUrl} size={160} level="M" />
              </div>
              <p className="mt-2 text-xs text-[#8f8aa6]">Scan on the receiving device</p>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-xl border border-[#2a2a38] bg-[#0b0b12] p-3 text-sm"
            aria-live="polite"
          >
            {deletionMode === "expiry" ? (
              <>
                <Timer size={18} className="shrink-0 text-[#4fffb0]" />
                <div>
                  <p className="font-medium">
                    {timeLeft === null
                      ? "Expires in 10 minutes"
                      : timeLeft === 0
                      ? "Expired"
                      : `Expires in ${formatMs(timeLeft)}`}
                  </p>
                  <p className="text-xs text-[#8f8aa6]">Can be read until then.</p>
                </div>
              </>
            ) : (
              <>
                <Flame size={18} className="shrink-0 text-[#4fffb0]" />
                <div>
                  <p className="font-medium">Burns after the first read</p>
                  {expiresAt && (
                    <p className="text-xs text-[#8f8aa6]">
                      If unread, it expires {new Date(expiresAt).toLocaleString()}.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={startNewShare}
            className={`w-full rounded-xl bg-[#222230] px-4 py-3 text-sm font-medium transition hover:bg-[#2d2d3d] ${focusRing}`}
          >
            Create another text share
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-400">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <p className="mt-6 border-t border-[#2a2a38] pt-4 text-xs leading-5 text-[#8f8aa6]">
        Avoid sharing passwords, API keys, or other highly sensitive information.
      </p>
    </section>
  );
}