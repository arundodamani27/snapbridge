"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  Flame,
  Loader2,
  Timer,
  TriangleAlert,
} from "lucide-react";

type DeletionMode = "expiry" | "once";

type ReadResponse = {
  success?: boolean;
  text?: string;
  deletionMode?: DeletionMode;
  expiresAt?: string;
  error?: string;
};

async function requestSharedText(accessCode: string): Promise<ReadResponse> {
  const response = await fetch("/api/text/read", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({ accessCode }),
  });

  const data: ReadResponse = await response.json();

  if (!response.ok || !data.success || typeof data.text !== "string") {
    throw new Error(data.error || "Could not retrieve shared text.");
  }
  return data;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4fffb0]/60";

function cleanCode(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 6);
}

function useCountdown(expiresAt: string, enabled: boolean) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!enabled || !expiresAt) {
      return undefined;
    }

    const tick = () => setNow(Date.now());
    tick();

    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt, enabled]);

  if (!enabled || !expiresAt) {
    return null;
  }

  return Math.max(0, new Date(expiresAt).getTime() - now);
}

function formatMs(ms: number) {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

type Props = {
  initialCode?: string;
};

export default function TextReceiveCard({ initialCode = "" }: Props) {
  const [accessCode, setAccessCode] = useState(cleanCode(initialCode));
  const [sharedText, setSharedText] = useState("");
  const [deletionMode, setDeletionMode] = useState<DeletionMode | null>(null);
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [received, setReceived] = useState(false);

  const cameFromLink = Boolean(initialCode);
  const timeLeft = useCountdown(expiresAt, deletionMode === "expiry");

  async function receiveText() {
    const code = accessCode.trim().toUpperCase();

    if (!/^[A-Z0-9_-]{6}$/.test(code)) {
      setError("Enter a valid six-character access code.");
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const data = await requestSharedText(code);
      setSharedText(data.text ?? "");
      setDeletionMode(data.deletionMode ?? "expiry");
      setExpiresAt(data.expiresAt ?? "");
      setReceived(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not retrieve shared text."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copySharedText() {
    try {
      await navigator.clipboard.writeText(sharedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Copy failed. Select the text and copy it manually.");
    }
  }

  function reset() {
    setAccessCode("");
    setSharedText("");
    setDeletionMode(null);
    setExpiresAt("");
    setReceived(false);
    setCopied(false);
    setError("");
  }

  return (
    <section className="w-full rounded-2xl border border-[#2a2a38] bg-[#111119]/90 p-5 text-white shadow-[0_20px_80px_rgba(79,255,176,0.08)] backdrop-blur-sm sm:p-6">
      {!received ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void receiveText();
          }}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="text-access-code"
              className="mb-2 block text-sm font-medium text-[#dcd8ea]"
            >
              Access code
            </label>

            <input
              id="text-access-code"
              value={accessCode}
              onChange={(e) => setAccessCode(cleanCode(e.target.value))}
              placeholder="ABC123"
              maxLength={6}
              autoFocus={!cameFromLink}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              disabled={loading}
              className="w-full rounded-xl border border-[#2a2a38] bg-[#0b0b12] px-4 py-4 text-center font-mono text-3xl font-bold uppercase tracking-[0.3em] text-[#4fffb0] outline-none transition placeholder:text-[#3a3750] focus:border-[#4fffb0] focus:ring-2 focus:ring-[#4fffb0]/20 disabled:opacity-60"
            />
          </div>

          {cameFromLink && (
            <p className="flex items-start gap-2 rounded-xl border border-[#2a2a38] bg-[#0b0b12]/60 p-3 text-xs leading-5 text-[#8f8aa6]">
              <Flame size={15} className="mt-0.5 shrink-0 text-[#4fffb0]" />
              Some shares can only be read once. The text won&apos;t be shown
              or deleted until you press Reveal.
            </p>
          )}

          <button
            type="submit"
            disabled={loading || accessCode.length !== 6}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#4fffb0] px-4 py-3.5 font-semibold text-[#07130e] transition duration-150 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:hover:-translate-y-0.5 ${focusRing}`}
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Eye size={18} />
            )}
            {loading ? "Retrieving..." : "Reveal text"}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div
            className="flex items-center gap-3 rounded-xl border border-[#4fffb0]/30 bg-[#4fffb0]/5 p-3 text-sm"
            aria-live="polite"
          >
            {deletionMode === "once" ? (
              <>
                <Flame size={18} className="shrink-0 text-[#4fffb0]" />
                <div>
                  <p className="font-medium">This share has been deleted</p>
                  <p className="text-xs text-[#8f8aa6]">
                    Copy what you need now. Refreshing the page will lose it.
                  </p>
                </div>
              </>
            ) : (
              <>
                <Timer size={18} className="shrink-0 text-[#4fffb0]" />
                <div>
                  <p className="font-medium">
                    {timeLeft === null
                      ? "Expires soon"
                      : timeLeft === 0
                      ? "Expired"
                      : `Expires in ${formatMs(timeLeft)}`}
                  </p>
                  <p className="text-xs text-[#8f8aa6]">
                    You can reopen it with the same code until then.
                  </p>
                </div>
              </>
            )}
          </div>

          <textarea
            value={sharedText}
            readOnly
            rows={10}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Retrieved shared text"
            className="w-full resize-y rounded-xl border border-[#2a2a38] bg-[#0b0b12] p-3 font-mono text-sm leading-6 outline-none focus:border-[#4fffb0] focus:ring-2 focus:ring-[#4fffb0]/20"
          />

          <button
            type="button"
            onClick={copySharedText}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#4fffb0] px-4 py-3.5 font-semibold text-[#07130e] transition hover:brightness-95 ${focusRing}`}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "Copied" : "Copy text"}
          </button>

          <button
            type="button"
            onClick={reset}
            className={`w-full rounded-xl bg-[#222230] px-4 py-3 text-sm font-medium transition hover:bg-[#2d2d3d] ${focusRing}`}
          >
            Receive another text
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 text-sm text-red-400"
        >
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      <p className="mt-6 border-t border-[#2a2a38] pt-4 text-xs leading-5 text-[#8f8aa6]">
        Only open links and codes from people you trust.
      </p>
    </section>
  );
}