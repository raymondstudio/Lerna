"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type LucideIcon,
  BarChart2, 
  BookOpen, 
  Brain, 
  Cpu, 
  LayoutDashboard, 
  LogOut, 
  Megaphone, 
  Menu, 
  MessageSquare, 
  PanelLeftClose, 
  PanelLeftOpen, 
  Settings, 
  Sparkles, 
  Users, 
  Bell,
  ArrowLeft,
  Activity,
  HelpCircle,
  GraduationCap,
  CreditCard
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

import { OverviewTab } from "./OverviewTab";
import { UsersTab } from "./UsersTab";
import { AnalyticsTab } from "./AnalyticsTab";
import { LearningAnalyticsTab } from "./LearningAnalyticsTab";
import { AiAnalyticsTab } from "./AiAnalyticsTab";
import { MarketingTab } from "./MarketingTab";
import { HealthTab } from "./HealthTab";
import { AgentTab } from "./AgentTab";
import { SupportTab } from "./SupportTab";
import { FeedbackTab } from "./FeedbackTab";
import { AnnouncementsTab } from "./AnnouncementsTab";
import { SettingsTab } from "./SettingsTab";
import { InstitutionsTab } from "./InstitutionsTab";
import { BillingTab } from "./BillingTab";

type NavItem = {
  name: string;
  tab: string;
  icon: LucideIcon;
};

export function AdminDashboardShell() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";
  const { signOut } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navItems: NavItem[] = [
    { name: "Overview", tab: "overview", icon: LayoutDashboard },
    { name: "Users", tab: "users", icon: Users },
    { name: "Institutions", tab: "institutions", icon: GraduationCap },
    { name: "Billing Center", tab: "billing", icon: CreditCard },
    { name: "Analytics", tab: "analytics", icon: BarChart2 },
    { name: "Learning Analytics", tab: "learning", icon: BookOpen },
    { name: "AI Analytics", tab: "ai", icon: Cpu },
    { name: "Marketing", tab: "marketing", icon: Megaphone },
    { name: "System Health", tab: "health", icon: Activity },
    { name: "Support Helpdesk", tab: "support", icon: HelpCircle },
    { name: "Feedback", tab: "feedback", icon: MessageSquare },
    { name: "Announcements", tab: "announcements", icon: Bell },
    { name: "Settings", tab: "settings", icon: Settings },
  ];

  const agentItems: NavItem[] = [
    { name: "AI Pluggable Agents", tab: "agents", icon: Sparkles },
  ];

  const handleTabClick = (tab: string) => {
    router.push(`/admin?tab=${tab}`);
    setMobileSidebarOpen(false);
  };

  const renderActiveContent = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewTab />;
      case "users":
        return <UsersTab />;
      case "institutions":
        return <InstitutionsTab />;
      case "billing":
        return <BillingTab />;
      case "analytics":
        return <AnalyticsTab />;
      case "learning":
        return <LearningAnalyticsTab />;
      case "ai":
        return <AiAnalyticsTab />;
      case "marketing":
        return <MarketingTab />;
      case "health":
        return <HealthTab />;
      case "agents":
        return <AgentTab />;
      case "support":
        return <SupportTab />;
      case "feedback":
        return <FeedbackTab />;
      case "announcements":
        return <AnnouncementsTab />;
      case "settings":
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#faf9f5] text-[#1c2321] border-r border-[#e3dfd5]">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-[#e3dfd5]">
        <Link href="/chat" className="flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0d5c4d] text-white">
            <Brain className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-semibold text-[#1c2321] tracking-tight text-sm leading-tight">Lerna AI</span>
            <span className="text-[9px] text-[#0d5c4d] font-bold uppercase tracking-wider">Admin Center</span>
          </div>
        </Link>
        <Button
          onClick={() => setSidebarOpen(false)}
          variant="ghost"
          size="icon"
          className="hidden md:flex h-8 w-8 text-[#525d58] hover:text-[#1c2321] hover:bg-[#efece6] shrink-0"
        >
          <PanelLeftClose className="h-4.5 w-4.5" />
        </Button>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <div className="text-[10px] font-semibold text-[#646e69] uppercase tracking-widest px-3 mb-2">Control Panel</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => handleTabClick(item.tab)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all font-medium ${
                  isActive 
                    ? "bg-[#e6f2ef] text-[#0d5c4d] border-l-2 border-[#0d5c4d] pl-2 font-semibold" 
                    : "text-[#414a46] hover:bg-[#efece6] hover:text-[#1c2321]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-[#0d5c4d]" : "text-[#646e69]"}`} />
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="space-y-1 pt-4 border-t border-[#e3dfd5]">
          <div className="text-[10px] font-semibold text-[#646e69] uppercase tracking-widest px-3 mb-2">Business Layer</div>
          {agentItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => handleTabClick(item.tab)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all font-medium ${
                  isActive 
                    ? "bg-[#e6f2ef] text-[#0d5c4d] border-l-2 border-[#0d5c4d] pl-2 font-semibold" 
                    : "text-[#414a46] hover:bg-[#efece6] hover:text-[#1c2321]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-[#0d5c4d]" : "text-[#646e69]"}`} />
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer controls */}
      <div className="p-3 border-t border-[#e3dfd5] space-y-1">
        <Link
          href="/chat"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-[#525d58] hover:text-[#1c2321] hover:bg-[#efece6] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#646e69]" />
          Go to Tutor App
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start text-xs text-[#525d58] hover:text-[#1c2321] hover:bg-[#efece6] rounded-xl h-10 px-3"
          onClick={async () => {
            await signOut();
            router.push("/");
          }}
        >
          <LogOut className="mr-3 h-4 w-4 text-[#646e69]" />
          Log out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full bg-[#faf9f5] text-[#1c2321] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-[#faf9f5] transition-all duration-300 ease-in-out shrink-0 ${
          sidebarOpen ? "w-[260px]" : "w-0 overflow-hidden"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar Trigger */}
      {!sidebarOpen && (
        <div className="hidden md:block absolute top-4 left-4 z-40">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="h-10 w-10 text-[#525d58] hover:text-[#1c2321] hover:bg-[#efece6] border border-[#e3dfd5] bg-white/90 backdrop-blur-md rounded-xl shadow-sm"
          >
            <PanelLeftOpen className="h-5 w-5" />
          </Button>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div 
            className="absolute inset-0 bg-[#1c2321]/35 backdrop-blur-sm transition-opacity" 
            onClick={() => setMobileSidebarOpen(false)} 
          />
          <aside className="relative flex w-[260px] flex-col bg-[#faf9f5] h-full animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Content pane */}
      <div className="flex-1 flex flex-col relative min-w-0 h-full overflow-hidden bg-[#faf9f5]">
        {/* Top Header */}
        <header className="flex items-center justify-between p-4 border-b border-[#e3dfd5] bg-white/90 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden h-9 w-9 text-[#525d58] hover:bg-[#efece6] rounded-xl"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-sm font-semibold text-[#1c2321] capitalize hidden md:block">
              Admin / <span className="text-[#0d5c4d] font-bold">{activeTab}</span>
            </h1>
            <span className="font-heading font-semibold text-[#1c2321] text-base md:hidden">Lerna Admin</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-[#646e69] font-semibold uppercase tracking-wider">System Live</span>
          </div>
        </header>

        {/* Scrollable viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 min-h-0 bg-[#faf9f5]">
          <div className="max-w-7xl mx-auto space-y-8">
            {renderActiveContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
