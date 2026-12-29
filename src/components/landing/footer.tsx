import Link from "next/link";
import { LernaLogo } from "@/components/ui/lerna-logo";

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#e5e2da] bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-8 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 flex flex-col justify-between gap-6">
            <div>
              <LernaLogo href="/" />
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#5c5b57]">
                The calm AI study platform built for real learning—cited tutoring, past-question guides, worked assignments, and live Quiz Arena battles.
              </p>
            </div>
            <p className="text-xs text-[#8c8a82]">
              © {new Date().getFullYear()} Lerna AI. Built for deep understanding.
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <h4 className="font-semibold text-[#141413]">Study Suite</h4>
              <ul className="mt-3.5 space-y-2.5 text-[#5c5b57]">
                <li>
                  <Link href="#features" className="hover:text-[#141413]">
                    AI Chat &amp; @Citations
                  </Link>
                </li>
                <li>
                  <Link href="/course-materials" className="hover:text-[#141413]">
                    Past-Question Guides
                  </Link>
                </li>
                <li>
                  <Link href="/arena" className="hover:text-[#141413]">
                    Quiz Arena
                  </Link>
                </li>
                <li>
                  <Link href="/assignments" className="hover:text-[#141413]">
                    Assignments Solver
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[#141413]">Account</h4>
              <ul className="mt-3.5 space-y-2.5 text-[#5c5b57]">
                <li>
                  <Link href="/register" className="hover:text-[#141413]">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-[#141413]">
                    Log In
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-[#141413]">
                    Pricing Plans
                  </Link>
                </li>
                <li>
                  <Link href="/chat" className="hover:text-[#141413]">
                    Open Workspace
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[#141413]">Help &amp; Legal</h4>
              <ul className="mt-3.5 space-y-2.5 text-[#5c5b57]">
                <li>
                  <Link href="#faq" className="hover:text-[#141413]">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link href="/privacy-policy" className="hover:text-[#141413]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <a href="mailto:support@uselerna.app" className="hover:text-[#141413]">
                    Support
                  </a>
                </li>
                <li>
                  <Link
                    href="https://discord.gg/YneZvF38w"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#141413]"
                  >
                    Discord Community
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Signature oversized cropped brand display watermark inspired by plud.app */}
        <div aria-hidden="true" className="mt-10 overflow-hidden select-none pt-4">
          <div className="bg-gradient-to-b from-[#0d5c4d]/20 via-[#0d5c4d]/8 to-transparent bg-clip-text text-center font-script text-[min(28vw,280px)] leading-[0.78] text-transparent">
            Lerna
          </div>
        </div>
      </div>
    </footer>
  );
}
