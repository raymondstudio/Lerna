import type { ReactNode } from "react";

export const metadata = {
  title: "Admin Dashboard | Lerna AI",
  description: "Internal control panel and analytics layer for Lerna AI.",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen w-full bg-[#faf9f5] text-[#1c2321] overflow-hidden font-body">
      {children}
    </div>
  );
}
