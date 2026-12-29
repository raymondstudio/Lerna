import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "How do saved notes work?",
    answer:
      "Quick Notes in your study session save automatically with a clear Saved status indicator. If you edit on two tabs at once, Lerna keeps your local draft safe and lets you choose which version to keep.",
    defaultOpen: true,
  },
  {
    question: "What makes Lerna different from general AI chat tools?",
    answer:
      "Lerna organizes your PDFs, lecture slides, past-question guides, worked assignments, Pomodoro notes, and Quiz Arena battles inside Courses so every answer stays grounded in what your class actually covers.",
  },
  {
    question: "How do Past-Question Study Guides work?",
    answer:
      "Upload a past exam file (PDF, DOCX, PPTX, or image) in Course Materials. Lerna extracts the questions, builds a structured source-cited study guide, and lets you print it or save it into any course.",
  },
  {
    question: "Can classmates join my Quiz Arena without sharing my files?",
    answer:
      "Yes. Quiz Arena rooms generate a 6-character code where 2 to 4 players answer the generated questions live on a shared timer and leaderboard, while your original uploaded files remain private.",
  },
  {
    question: "What file types are supported?",
    answer:
      "Lerna supports PDF documents, Word files (.docx), PowerPoint decks (.pptx), plain text files, and clear images (.png, .jpg, .webp) of handwritten or printed notes.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. You can create a free account, upload materials, chat with @citations, solve assignments, and keep persistent study sessions across devices at no cost.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Question Header + Deep Emerald Support Card (plud.app inspired) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c4d]">
                Questions &amp; Answers
              </p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-tight leading-[1.08] text-[#141413]">
                Got questions?{" "}
                <span className="italic text-[#5c5b57]">Start here.</span>
              </h2>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-[#0d5c4d] p-7 text-white shadow-[0_18px_40px_-14px_rgba(13,92,77,0.4)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 right-4 select-none font-display text-5xl font-bold tracking-tight text-white/[0.08]"
              >
                LERNA
              </span>

              <h3 className="font-display text-xl font-semibold text-white">
                Still have a question?
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-emerald-100/90">
                Can&apos;t find what you need? Email our team or join our student community and we&apos;ll help right away.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="mailto:support@uselerna.app"
                  className="inline-flex items-center gap-2 border-[1.5px] border-dashed border-white/80 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <span>Contact support</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="https://chat.whatsapp.com/GAnA2Edibt8Dcn54nuVHtI?s=cl&p=a&ilr=0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-[#f5d90a] underline underline-offset-4 hover:text-white"
                >
                  Join student WhatsApp →
                </Link>
              </div>
            </div>
          </div>

          {/* Right Dashed Accordion List (native <details> for progressive disclosure & E2E reliability) */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-dashed divide-[#cfcbc0] rounded-2xl border border-dashed border-[#cfcbc0] bg-[#fbfaf7]">
              {FAQS.map((faq) => (
                <details key={faq.question} open={faq.defaultOpen} className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-semibold text-[#141413] marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30 rounded-md">
                    <span>{faq.question}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-[#5c5b57] transition-transform duration-200 group-open:rotate-180 group-open:text-[#0d5c4d]"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#5c5b57]">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
