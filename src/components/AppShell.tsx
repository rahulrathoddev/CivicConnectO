"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  ShieldCheck,
  Users,
  LogOut,
  Menu,
  X,
  Home,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CivicLogo } from "./CivicLogo";
import type { UserRole } from "@/types";

interface AppShellProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  title?: string;
  subtitle?: string;
}

export function AppShell({
  children,
  requiredRole,
  title,
  subtitle,
}: AppShellProps) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (requiredRole && user.role !== requiredRole) {
        router.replace(user.role === "ADMIN" ? "/admin" : "/dashboard");
      }
    }
  }, [loading, user, requiredRole, router]);

  if (loading || !user || (requiredRole && user.role !== requiredRole)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">
          Loading CivicConnect workspace...
        </p>
      </div>
    );
  }

  const citizenLinks = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/report",
      label: "Report an Issue",
      icon: PlusCircle,
    },
    {
      href: "/complaints",
      label: "My Complaints",
      icon: FileText,
    },
  ];

  const adminLinks = [
    {
      href: "/admin",
      label: "Admin Dashboard",
      icon: ShieldCheck,
    },
    {
      href: "/admin?tab=complaints",
      label: "Manage Complaints",
      icon: FileText,
    },
    {
      href: "/admin?tab=users",
      label: "Registered Users",
      icon: Users,
    },
  ];

  const navLinks = user.role === "ADMIN" ? adminLinks : citizenLinks;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
          <CivicLogo href="/" size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4">
          <div className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {user.role === "ADMIN" ? "Administrator Portal" : "Citizen Portal"}
            </p>
            <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
              {user.name}
            </p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          <Suspense fallback={null}>
            <SidebarNavLinks
              navLinks={navLinks}
              pathname={pathname}
              onNavigate={() => setSidebarOpen(false)}
            />
          </Suspense>

          <div className="pt-4 mt-4 border-t border-slate-100">
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Home className="w-4 h-4 text-slate-400" />
              Public Home
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              {title && (
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-500 truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user.role === "CITIZEN" && (
              <Link
                href="/report"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 shadow-sm transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Report Issue</span>
                <span className="sm:hidden">Report</span>
              </Link>
            )}
            <span
              className={`hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                user.role === "ADMIN"
                  ? "bg-teal-50 text-teal-700 border border-teal-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {user.role === "ADMIN" ? "Admin" : "Citizen"}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

interface NavLinkItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

function SidebarNavLinks({
  navLinks,
  pathname,
  onNavigate,
}: {
  navLinks: NavLinkItem[];
  pathname: string;
  onNavigate: () => void;
}) {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");

  return (
    <>
      {navLinks.map((item) => {
        const Icon = item.icon;
        const [baseHref, query] = item.href.split("?");
        const itemTab = query ? new URLSearchParams(query).get("tab") : null;
        const isActive = itemTab
          ? pathname === baseHref && currentTab === itemTab
          : item.href === "/complaints"
          ? pathname === "/complaints" || pathname.startsWith("/complaints/")
          : pathname === baseHref && !currentTab;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              isActive
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon
                className={`w-4 h-4 ${
                  isActive ? "text-blue-600" : "text-slate-400"
                }`}
              />
              {item.label}
            </span>
            {isActive && <ChevronRight className="w-4 h-4 text-blue-500" />}
          </Link>
        );
      })}
    </>
  );
}
