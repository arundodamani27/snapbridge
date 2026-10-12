import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import TextShareCard from "@/components/TextShareCard";

export const metadata: Metadata = {
  title: "Share Text | VanishlyShare",
  description: "Share temporary text using an access code or QR code.",
};

const steps = [
  { n: "1", title: "Paste", desc: "A note, link, or snippet" },
  { n: "2", title: "Get a code", desc: "Short code + QR" },
  { n: "3", title: "Share", desc: "It expires automatically" },
];

export default function ShareTextPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0b0b12] text-white">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px]
                   bg-[radial-gradient(60%_60%_at_50%_0%,rgba(79,255,176,0.14),transparent_70%)]"
      />
      {/* Subtle grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]
                   [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)]
                   [background-size:48px_48px]
                   [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
      />

      <Navbar />

      <div className="relative mx-auto max-w-2xl px-4 py-10 sm:py-16">
        <div className="mb-8 flex items-end justify-end">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4fffb0]/30
                           bg-[#4fffb0]/5 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#4fffb0]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4fffb0] opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#4fffb0]" />
            </span>
            Auto-expires
          </span>
        </div>

        {/* Heading (no card, so the tool is closer to the top) */}
        <header className="mb-8 text-center sm:text-left">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            Send a message that{" "}
            <span className="bg-gradient-to-r from-[#4fffb0] to-[#7cf0ff] bg-clip-text text-transparent">
              disappears.
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-[#b7b0c9]">
            Paste a note, link, or snippet, generate a short access code, and
            share it with the person who needs it.
          </p>
        </header>

        {/* Tool, with a glow wrapper */}
        <div className="rounded-2xl border border-[#2a2a38] bg-[#111118]/80 p-1
                        shadow-[0_20px_80px_rgba(79,255,176,0.08)] backdrop-blur-sm">
          <TextShareCard />
        </div>

        {/* How it works */}
        <ol className="mt-8 grid grid-cols-3 gap-3">
          {steps.map((s) => (
            <li
              key={s.n}
              className="rounded-xl border border-[#2a2a38] bg-[#111118]/60 p-3 sm:p-4"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4fffb0]/10 text-xs font-semibold text-[#4fffb0]">
                {s.n}
              </span>
              <p className="mt-2 text-sm font-semibold text-white">{s.title}</p>
              <p className="mt-0.5 text-xs leading-5 text-[#8f8aa6]">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}