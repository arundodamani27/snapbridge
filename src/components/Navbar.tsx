"use client";

import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-[#2a2a38] bg-[#0a0a0f]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4fffb0]">
            <svg
              width="14"
              height="14"
              fill="none"
              stroke="#0a0a0f"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="text-lg font-black tracking-tight text-white">
            Vanishly<span className="text-[#4fffb0]">Share</span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/upload"
            className="rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfe5ef] transition hover:text-[#4fffb0]"
          >
            Upload
          </Link>
          <Link
            href="/receive"
            className="rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfe5ef] transition hover:text-[#4fffb0]"
          >
            Receive
          </Link>
          <Link
            href="/receive-text"
            className="rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfe5ef] transition hover:text-[#4fffb0]"
          >
            Receive Text
          </Link>
          <Link
            href="/share-text"
            className="rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfe5ef] transition hover:text-[#4fffb0]"
          >
            Share Text
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center justify-center rounded-lg border border-[#2a2a38] p-2 text-white transition hover:border-[#4fffb0] hover:text-[#4fffb0] md:hidden"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path d="M3 6h18M3 12h18M3 18h18" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-[#2a2a38] bg-[#0a0a0f] md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3">
            <Link
              href="/upload"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#dfe5ef] transition hover:bg-[#111118] hover:text-[#4fffb0]"
            >
              Upload
            </Link>
            <Link
              href="/receive"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#dfe5ef] transition hover:bg-[#111118] hover:text-[#4fffb0]"
            >
              Receive
            </Link>
            <Link
              href="/receive-text"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#dfe5ef] transition hover:bg-[#111118] hover:text-[#4fffb0]"
            >
              Receive Text
            </Link>
            <Link
              href="/share-text"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#dfe5ef] transition hover:bg-[#111118] hover:text-[#4fffb0]"
            >
              Share Text
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}