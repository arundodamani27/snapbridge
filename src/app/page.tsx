import type { Metadata } from "next";
import Link from "next/link";
import {
  Upload,
  FileText,
  ArrowRight,
  Timer,
  KeyRound,
  ShieldCheck,
  QrCode,
} from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "VanishlyShare | Temporary file and text sharing",
  description:
    "Share a file or a note with a 6-character code or QR. No account, and everything deletes itself.",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4fffb0]/60";

const STEPS = [
  {
    num: "1",
    title: "Add your file or text",
    desc: "Files up to 50MB, or paste a note, link, or snippet.",
  },
  {
    num: "2",
    title: "Get your code",
    desc: "A 6-character code and QR are generated instantly.",
  },
  {
    num: "3",
    title: "Open it anywhere",
    desc: "Enter the code or scan the QR on the other device.",
  },
];

const TRUST_POINTS = [
  {
    icon: KeyRound,
    title: "No account",
    desc: "Nothing to sign up for and nothing to install.",
  },
  {
    icon: ShieldCheck,
    title: "Code-gated access",
    desc: "Only someone with the code or QR can open it.",
  },
  {
    icon: Timer,
    title: "Built to vanish",
    desc: "Files expire in ten minutes. Texts can also burn after one read.",
  },
  {
    icon: QrCode,
    title: "Works on any device",
    desc: "Scan the QR or type the code, with no app on either side.",
  },
];

const STACK = ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#0b0b12]">
      {/* Background glow + grid (same as share/receive pages) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px]
                   bg-[radial-gradient(60%_60%_at_50%_0%,rgba(79,255,176,0.12),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]
                   [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)]
                   [background-size:48px_48px]
                   [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
      />

      <Navbar />

      {/* Hero */}
      <section className="relative mx-auto max-w-5xl px-6 pb-24 pt-20">
        <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-16">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#2a2a38] bg-[#111118]/60 px-3 py-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#4fffb0] opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#4fffb0]" />
              </span>
              <span className="font-mono text-xs text-[#8f8aa6]">
                No account · Auto-deletes
              </span>
            </div>

            <h1 className="mb-6 max-w-lg text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl">
              Hand off a file or note.{" "}
              <span className="bg-gradient-to-r from-[#4fffb0] to-[#7cf0ff] bg-clip-text text-transparent">
                Then it&apos;s gone.
              </span>
            </h1>

            <p className="mb-10 max-w-md text-lg leading-relaxed text-[#b7b0c9]">
              Drop a file or paste text, get a 6-character code, and open it on
              any device. No account, no history. Everything deletes itself.
            </p>

            {/* Send actions */}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/upload"
                className={`group inline-flex items-center justify-center gap-2 rounded-xl bg-[#4fffb0] px-7 py-3.5 text-sm font-bold tracking-wide text-[#0a0a0f] transition duration-150 hover:bg-[#3aefa0] motion-safe:hover:-translate-y-0.5 ${focusRing}`}
              >
                <Upload size={16} strokeWidth={2.5} />
                Upload a file
                <ArrowRight
                  size={14}
                  strokeWidth={2.5}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>

              <Link
                href="/share-text"
                className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#2a2a38] bg-[#111118] px-7 py-3.5 text-sm font-semibold tracking-wide text-white transition duration-150 hover:border-[#4fffb0] hover:text-[#4fffb0] motion-safe:hover:-translate-y-0.5 ${focusRing}`}
              >
                <FileText size={16} strokeWidth={2} />
                Share text
              </Link>
            </div>

            {/* Receive */}
            <p className="mb-12 text-sm text-[#8f8aa6]">
              Got a code? Receive a{" "}
              <Link
                href="/receive"
                className={`rounded text-[#dfe5ef] underline decoration-[#2a2a38] underline-offset-4 transition hover:text-[#4fffb0] hover:decoration-[#4fffb0] ${focusRing}`}
              >
                file
              </Link>{" "}
              or{" "}
              <Link
                href="/receive-text"
                className={`rounded text-[#dfe5ef] underline decoration-[#2a2a38] underline-offset-4 transition hover:text-[#4fffb0] hover:decoration-[#4fffb0] ${focusRing}`}
              >
                text
              </Link>
              .
            </p>

            <dl className="flex gap-8">
              <div>
                <dt className="sr-only">Max file size</dt>
                <dd className="text-xl font-bold text-white">50MB</dd>
                <p className="text-xs text-[#8f8aa6]" aria-hidden="true">max file size</p>
              </div>
              <div className="w-px bg-[#2a2a38]" aria-hidden="true" />
              <div>
                <dt className="sr-only">Access code length</dt>
                <dd className="text-xl font-bold text-white">6 characters</dd>
                <p className="text-xs text-[#8f8aa6]" aria-hidden="true">access code</p>
              </div>
              <div className="w-px bg-[#2a2a38]" aria-hidden="true" />
              <div>
                <dt className="sr-only">Auto expiry</dt>
                <dd className="text-xl font-bold text-white">10 min</dd>
                <p className="text-xs text-[#8f8aa6]" aria-hidden="true">auto expiry</p>
              </div>
            </dl>
          </div>

          {/* Expiry ring (decorative) */}
          <div
            className="relative hidden h-[220px] w-[220px] shrink-0 lg:block"
            aria-hidden="true"
          >
            <svg
              width="220"
              height="220"
              viewBox="0 0 220 220"
              className="absolute inset-0"
            >
              <circle cx="110" cy="110" r="92" fill="none" stroke="#2a2a38" strokeWidth="2" />
              <circle
                className="ring-drain"
                cx="110"
                cy="110"
                r="92"
                fill="none"
                stroke="#4fffb0"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="578"
                transform="rotate(-90 110 110)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <span className="font-mono text-2xl font-medium tracking-wider text-white">
                X9K2QP
              </span>
              <span className="font-mono text-xs text-[#8f8aa6]">expires in 10 min</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative mx-auto max-w-5xl px-6 pb-24">
        <h2 className="mb-10 text-2xl font-bold text-white">How it works</h2>

        <ol className="relative grid gap-8 sm:grid-cols-3 sm:gap-6">
          <div
            className="absolute left-[16.5%] right-[16.5%] top-5 hidden h-px bg-[#2a2a38] sm:block"
            aria-hidden="true"
          />
          {STEPS.map((step) => (
            <li key={step.num} className="relative">
              <div className="relative z-10 mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#2a2a38] bg-[#111118] font-mono text-sm text-[#4fffb0]">
                {step.num}
              </div>
              <p className="mb-1.5 text-base font-semibold text-white">{step.title}</p>
              <p className="max-w-[26ch] text-sm leading-relaxed text-[#8f8aa6]">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-xs text-[#8f8aa6]">
          Video and audio files aren&apos;t supported.
        </p>
      </section>

      {/* Trust */}
      <section className="relative mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-10 rounded-2xl border border-[#2a2a38] bg-[#111118]/80 p-8 backdrop-blur-sm sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
          <div>
            <h2 className="mb-4 text-2xl font-bold leading-snug text-white">
              Nothing to manage, nothing left behind.
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-[#b7b0c9]">
              Vanishly isn&apos;t trying to be a file host. It&apos;s a hand-off.
              What you share exists just long enough to reach the other
              device, then it&apos;s deleted whether you remember to or not.
            </p>
          </div>

          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-3.5">
                <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#4fffb0]" />
                <div>
                  <p className="mb-1 text-sm font-semibold text-white">{title}</p>
                  <p className="text-sm leading-relaxed text-[#8f8aa6]">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-[#2a2a38] py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-6 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            {STACK.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[#2a2a38] bg-[#111118] px-2.5 py-1 text-xs text-[#8f8aa6]"
              >
                {tech}
              </span>
            ))}
          </div>

          <a
            href="https://github.com/arundodamani27/vanishly"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 rounded text-sm text-[#8f8aa6] transition-colors hover:text-[#4fffb0] ${focusRing}`}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.49.99.11-.77.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.23-3.22-.12-.3-.53-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.87.12 3.17.76.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z" />
            </svg>
            Source
          </a>
        </div>

        <p className="mt-8 text-center text-xs text-[#8f8aa6]">Built by Arun</p>
      </footer>
    </main>
  );
}