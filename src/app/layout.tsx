import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import "highlight.js/styles/github.css";
import "katex/dist/katex.min.css";
import "./globals.css";

const plusJakarta = localFont({
  src: "./fonts/PlusJakartaSans-Latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-jakarta",
});

const newsreader = localFont({
  src: [
    { path: "./fonts/Newsreader-Regular.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/Newsreader-Italic.woff2", weight: "400 600", style: "italic" },
  ],
  display: "swap",
  variable: "--font-newsreader",
});

const damion = localFont({
  src: "./fonts/Damion-Regular.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-damion",
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Latin.woff2",
  weight: "400 600",
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.uselerna.app"),
  title: {
    default: "Lerna AI | Understand your materials. Keep what you learn.",
    template: "%s | Lerna AI",
  },
  description:
    "Your complete AI study partner. Chat with your course materials, generate past-question study guides, solve assignments, challenge classmates in Quiz Arena, and keep every session organized.",
  keywords: [
    "AI tutor",
    "Lerna",
    "smart learning",
    "study app",
    "AI education",
    "past question guides",
    "quiz arena",
    "assignment solver",
    "flashcards",
  ],
  authors: [{ name: "Raymond Iorliam" }],
  creator: "Raymond Iorliam",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.uselerna.app",
    title: "Lerna AI | Understand your materials. Keep what you learn.",
    description:
      "Turn lecture notes, slides, and past papers into cited tutoring, study guides, quizzes, and live study battles.",
    siteName: "Lerna AI",
    images: [
      {
        url: "/assets/redesign/lerna-og-cover.png",
        width: 1200,
        height: 675,
        alt: "Lerna AI — Understand your materials. Keep what you learn.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lerna AI | Understand your materials. Keep what you learn.",
    description:
      "Turn lecture notes, slides, and past papers into cited tutoring, study guides, quizzes, and live study battles.",
    images: ["/assets/redesign/lerna-og-cover.png"],
  },
  alternates: {
    canonical: "https://www.uselerna.app",
  },
  verification: {
    google: "fxKf0VEAWV9KMXuOj1YU-itMeDVSiFQyFJjq6gzozVw",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createSupabaseServerClient();
  let initialSession = null;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase.auth.getSession();
      initialSession = data.session;
    }
  } catch (error) {
    console.warn("[layout] failed to restore initial session", {
      error: error instanceof Error ? error.message : String(error),
    });
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${newsreader.variable} ${damion.variable} ${jetbrainsMono.variable} h-full bg-white text-[#141413] antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden bg-white font-sans text-[#141413] antialiased selection:bg-[#eaf4f1] selection:text-[#0d5c4d]">
        <Providers initialSession={initialSession}>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
