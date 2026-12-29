import { CheckCircle2 } from "lucide-react";

const COMPARISON_ROWS = [
  {
    feature: "Interactive AI tutor with persistent session history",
    lerna: true,
    chatgpt: true,
    notebooklm: false,
  },
  {
    feature: "Past-question upload to source-cited study guides",
    lerna: true,
    chatgpt: false,
    notebooklm: false,
  },
  {
    feature: "Live multiplayer Quiz Arena battles with classmates",
    lerna: true,
    chatgpt: false,
    notebooklm: false,
  },
  {
    feature: "Assignment solver (Answer & Explain) + shareable portfolios",
    lerna: true,
    chatgpt: false,
    notebooklm: false,
  },
  {
    feature: "AI quizzes, active-recall flashcards & missed-question retry",
    lerna: true,
    chatgpt: "partial",
    notebooklm: "partial",
  },
  {
    feature: "@course and @document scoping with clickable citations",
    lerna: true,
    chatgpt: "partial",
    notebooklm: true,
  },
  {
    feature: "Pomodoro focus timer, topic tracker & auto-saved notes",
    lerna: true,
    chatgpt: false,
    notebooklm: false,
  },
  {
    feature: "Dedicated Courses Hub organizing lectures, guides & quizzes",
    lerna: true,
    chatgpt: false,
    notebooklm: true,
  },
];

export function CompareSection() {
  return (
    <section
      id="compare"
      className="relative rounded-t-[36px] sm:rounded-t-[48px] bg-white py-20 sm:py-28 shadow-[0_-18px_50px_-28px_rgba(20,20,19,0.12)]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-script text-[22px] text-[#0d5c4d]">compare</p>
          <h2 className="mt-1 font-editorial text-3xl sm:text-4xl lg:text-[46px] font-normal tracking-tight text-[#141413] text-balance">
            Built to help you{" "}
            <span className="italic text-[#0d5c4d]">actually remember.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5c5b57]">
            Generic chat boxes give fast answers and forget your syllabus. Lerna connects your notes, past papers, practice quizzes, and classmates in one study system.
          </p>
        </div>

        <div className="mt-12 overflow-x-auto pb-2">
          <div className="relative min-w-[660px] overflow-hidden rounded-2xl border border-dashed border-[#cfcbc0] bg-[#fbfaf7]">
            {/* Subtle bottom-right watermark inspired by plud.app */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 right-5 select-none font-display text-5xl font-bold tracking-tight text-[#141413]/[0.04]"
            >
              LERNA
            </span>

            {/* Table Header */}
            <div className="grid grid-cols-12 border-b border-dashed border-[#d9d5ca] bg-[#f4f2ec]/70 px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em]">
              <div className="col-span-6 text-[#5c5b57]">Feature</div>
              <div className="col-span-2 text-center font-display text-[#0d5c4d]">Lerna AI</div>
              <div className="col-span-2 text-center text-[#73716b]">ChatGPT</div>
              <div className="col-span-2 text-center text-[#73716b]">NotebookLM</div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-dashed divide-[#e5e2da]">
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.feature}
                  className="grid grid-cols-12 items-center px-6 py-4 transition-colors hover:bg-white/75"
                >
                  <div className="col-span-6 pr-4 text-sm font-medium text-[#141413]">
                    {row.feature}
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <span className="font-editorial italic text-xl font-medium text-[#0d5c4d]">
                      Yes
                    </span>
                  </div>
                  <div className="col-span-2 flex justify-center">
                    {row.chatgpt ? (
                      <span
                        title={row.chatgpt === "partial" ? "Partial support" : "Supported"}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#d6d2c7] bg-white text-[#73716b]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="text-sm text-[#9c9a92]">—</span>
                    )}
                  </div>
                  <div className="col-span-2 flex justify-center">
                    {row.notebooklm ? (
                      <span
                        title={row.notebooklm === "partial" ? "Partial support" : "Supported"}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#d6d2c7] bg-white text-[#73716b]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="text-sm text-[#9c9a92]">—</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
