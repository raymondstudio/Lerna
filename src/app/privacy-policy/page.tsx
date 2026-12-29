import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { LernaLogo } from "@/components/ui/lerna-logo";

export const metadata: Metadata = {
  title: "Privacy Policy | Lerna AI",
  description: "Learn about how Lerna AI collects, uses, and protects your personal information.",
  alternates: {
    canonical: "https://www.uselerna.app/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-[#141413]">
      <nav className="sticky top-0 z-40 border-b border-[#e5e2da] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2 text-sm font-medium text-[#5c5b57] hover:text-[#141413] transition-colors"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </Link>
          <LernaLogo href="/" size="sm" />
          <div className="hidden w-[110px] sm:block" />
        </div>
      </nav>

      <div className="bg-[#faf9f5] border-b border-[#e5e2da]">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0d5c4d]">
            Legal &amp; Trust
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#141413]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-base text-[#5c5b57]">
            How we handle your data and protect your study materials.
          </p>
          <div className="mt-4 inline-block rounded-full border border-[#cfe5dd] bg-[#eaf4f1] px-3.5 py-1 text-xs font-medium text-[#0d5c4d]">
            Effective Date: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-16">
        <article className="space-y-10 text-base leading-relaxed text-[#454440]">
          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              1. Introduction
            </h2>
            <p>
              Welcome to Lerna AI. We respect your privacy and are committed to protecting the personal information you share with us. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, use our application, or interact with our AI-powered learning platform.
            </p>
            <p>
              Please read this policy carefully to understand our practices regarding your information. If you do not agree with this Privacy Policy, please do not use our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              2. Information We Collect
            </h2>
            <p>We may collect information about you in various ways when you use Lerna AI:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li><strong>Account Information:</strong> When you register, we collect your name, email address, and authentication details (e.g., if you sign in via Google or other providers).</li>
              <li><strong>Uploaded Content:</strong> We securely process the lecture notes, PDFs, slides, and other educational materials you upload to generate study aids.</li>
              <li><strong>Conversations &amp; Prompts:</strong> We record your chat messages, questions, and interactions with your AI tutor to maintain your learning context and study sessions.</li>
              <li><strong>Usage Data:</strong> We automatically collect diagnostic data such as device type, browser type, IP address, and platform usage metrics to ensure reliable service.</li>
              <li><strong>Cookies &amp; Tracking:</strong> We use cookies and similar technologies to remember your preferences and analyze how our platform is used.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              3. How We Use Information
            </h2>
            <p>The information we collect is strictly used to provide and enhance your learning experience:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li><strong>Service Provision:</strong> To create and manage your account, process uploaded documents, and generate accurate AI-driven explanations and quizzes.</li>
              <li><strong>Personalization:</strong> To maintain your persistent study sessions and remember your learning progress across devices.</li>
              <li><strong>Improvement:</strong> To analyze usage patterns, resolve technical issues, and improve platform performance and reliability.</li>
              <li><strong>Communication:</strong> To send you important account updates, security alerts, and technical notices.</li>
              <li><strong>Security &amp; Integrity:</strong> To prevent fraud, detect abuse, and enforce our terms of service.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              4. AI Processing and Third-Party Providers
            </h2>
            <p>
              Lerna AI utilizes advanced artificial intelligence models to provide personalized tutoring, document analysis, and question generation. To deliver these features, your chat inputs and uploaded study materials may be processed by trusted third-party AI infrastructure and language model providers.
            </p>
            <p>
              We have agreements in place to ensure that these third-party providers do not use your personal educational data to train their public or foundational models. Processing is limited to the immediate generation of your requested study materials.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              5. Uploaded Content and Documents
            </h2>
            <p>
              The PDFs, presentations, and documents you upload are parsed and indexed exclusively for your personal workspace. This allows you to query your own materials securely.
            </p>
            <p>
              <strong>Important Note:</strong> While our environment is secure, we strongly advise against uploading highly sensitive, non-educational personal documents (such as financial records, health information, or confidential business IP) to the platform, as it is designed specifically for academic and learning materials.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              6. Data Storage and Security
            </h2>
            <p>
              We implement reasonable administrative, technical, and physical security measures to protect your personal information and uploaded files against unauthorized access, alteration, disclosure, or destruction. Your data is encrypted in transit and at rest.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              7. Data Sharing and Disclosure
            </h2>
            <p>We do not sell your personal information. We only share information in limited circumstances with essential infrastructure vendors, when required by law, or during business transfers.</p>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              8. Your Rights and Choices
            </h2>
            <p>
              You can access, update, or delete specific uploaded materials, conversations, or your account at any time. To request help, contact us below.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-[#efece6] pb-3 font-editorial text-2xl text-[#141413]">
              9. Contact Us
            </h2>
            <div className="rounded-2xl border border-[#e5e2da] bg-[#faf9f5] p-6">
              <p className="font-semibold text-[#141413]">Lerna AI Privacy Team</p>
              <p className="mt-1 text-sm">
                Email:{" "}
                <a href="mailto:support@uselerna.app" className="font-medium text-[#0d5c4d] underline">
                  support@uselerna.app
                </a>
              </p>
            </div>
          </section>
        </article>
      </div>

      <footer className="border-t border-[#e5e2da] bg-[#f7f6f2] px-6 py-10 text-center text-sm text-[#5c5b57]">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4">
          <LernaLogo href="/" size="sm" />
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-[#141413]">Home</Link>
            <Link href="/privacy-policy" className="font-medium text-[#141413]">Privacy Policy</Link>
            <a href="mailto:support@uselerna.app" className="hover:text-[#141413]">Support</a>
          </div>
          <p className="text-xs text-[#8c8a82]">
            © {new Date().getFullYear()} Lerna AI. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
