import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import TextReceiveCard from "@/components/TextReceiveCard";

export const metadata: Metadata = {
  title: "Receive Text | VanishlyShare",
  description: "Retrieve shared text with a temporary access code.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = {
  searchParams: Promise<{
    code?: string | string[];
  }>;
};

export default async function ReceiveTextPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = Array.isArray(params.code) ? params.code[0] : params.code;
  const code = typeof raw === "string" ? raw : "";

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
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4fffb0]/30 bg-[#4fffb0]/5 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#4fffb0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4fffb0]" />
            One-time or timed
          </span>
        </div>

        {/* Heading */}
        <header className="mb-8 text-center sm:text-left">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            Enter the code.{" "}
            <span className="bg-gradient-to-r from-[#4fffb0] to-[#7cf0ff] bg-clip-text text-transparent">
              Get the text.
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-[#b7b0c9]">
            Type the six-character code you were sent, or open a sharing link.
            The text is only shown when you press Reveal.
          </p>
        </header>

        <TextReceiveCard initialCode={code} />
      </div>
    </main>
  );
}